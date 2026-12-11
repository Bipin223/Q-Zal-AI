import { AIError } from "./ai.js";
import {
  cleanCaptionMarkup,
  decodeCaptionEntities,
} from "../src/lib/captionText.js";
const unavailable = (message, code = "CAPTIONS_UNAVAILABLE") =>
  new AIError(message, 422, code);
export function videoId(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new AIError("Enter a valid YouTube video URL.");
  }
  if (
    url.protocol !== "https:" ||
    !["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"].includes(
      url.hostname,
    ) ||
    url.username ||
    url.password ||
    url.port
  )
    throw new AIError("Use an HTTPS YouTube video URL.");
  const id =
    url.hostname === "youtu.be"
      ? url.pathname.split("/")[1]
      : url.pathname === "/watch"
        ? url.searchParams.get("v")
        : /^\/(shorts|embed|live)\//.test(url.pathname)
          ? url.pathname.split("/")[2]
          : "";
  if (!/^[\w-]{11}$/.test(id || ""))
    throw new AIError("This link does not identify a YouTube video.");
  return id;
}
function balancedJSON(source, start) {
  const begin = source[start];
  if (!["{", "["].includes(begin)) return null;
  let depth = 0,
    quoted = false,
    escaped = false;
  for (let i = start; i < source.length; i++) {
    const c = source[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === '"') quoted = false;
      continue;
    }
    if (c === '"') {
      quoted = true;
      continue;
    }
    if (c === "{" || c === "[") depth++;
    if (c === "}" || c === "]") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(source.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}
export function playerData(html) {
  for (const marker of [
    /ytInitialPlayerResponse\s*=\s*/g,
    /"ytInitialPlayerResponse"\s*:\s*/g,
  ]) {
    let match;
    while ((match = marker.exec(html))) {
      const data = balancedJSON(html, marker.lastIndex);
      if (data) return data;
    }
  }
  return null;
}
export function captionTracks(html, player) {
  const tracks =
    player?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
  if (Array.isArray(tracks)) return tracks;
  const match = /"captionTracks"\s*:\s*/.exec(html);
  return match ? balancedJSON(html, match.index + match[0].length) || [] : [];
}
export function parseCaptionResponse(raw) {
  const input = raw.trim();
  if (!input) return "";
  if (input.startsWith("{")) {
    try {
      const data = JSON.parse(input);
      return (
        data.events
          ?.map((e) => e.segs?.map((s) => s.utf8 || "").join("") || "")
          .filter(Boolean)
          .join("\n")
          .trim() || ""
      );
    } catch {
      return "";
    }
  }
  if (!/^<\?xml|^<transcript\b|^<timedtext\b/i.test(input)) return "";
  const parts = [];
  for (const match of input.matchAll(/<(text|p)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    const text = cleanCaptionMarkup(match[2]).trim();
    if (text) parts.push(text);
  }
  return parts.join("\n").trim();
}
async function limitedText(response, max) {
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Empty response");
  let total = 0;
  const chunks = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > max) throw new Error("Response too large");
      chunks.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}
export async function youtubeTranscript(value, signal) {
  const id = videoId(value),
    deadline = AbortSignal.timeout(20000),
    wait = (ms) =>
      signal
        ? AbortSignal.any([signal, deadline, AbortSignal.timeout(ms)])
        : AbortSignal.any([deadline, AbortSignal.timeout(ms)]);
  let html;
  try {
    html = await limitedText(
      await fetch(`https://www.youtube.com/watch?v=${id}`, {
        signal: wait(10000),
        headers: { "Accept-Language": "en-US,en;q=0.9" },
        redirect: "error",
      }),
      3 * 1024 * 1024,
    );
  } catch (e) {
    if (signal?.aborted) throw e;
    throw unavailable(
      "Could not reach YouTube from this server. Try again, paste a transcript, or import a subtitle file.",
      "YOUTUBE_UNREACHABLE",
    );
  }
  const player = playerData(html),
    tracks = captionTracks(html, player);
  if (!tracks.length) {
    const reason = player?.playabilityStatus?.reason || "";
    if (
      /sign in to confirm|confirm you.?re not a bot/i.test(reason) ||
      /Sign in to confirm you.?re not a bot/i.test(html)
    )
      throw unavailable(
        "YouTube blocked automated caption access from this server. Open the video and use Show transcript, then paste it here or import an SRT/VTT file.",
        "YOUTUBE_ACCESS_BLOCKED",
      );
    if (
      player?.playabilityStatus?.status &&
      player.playabilityStatus.status !== "OK"
    )
      throw unavailable(
        "This video is unavailable or requires sign-in. Import a transcript you can access instead.",
        "VIDEO_UNAVAILABLE",
      );
    throw unavailable(
      "No caption tracks were available to this server. Open Show transcript on YouTube, or import an SRT/VTT file.",
    );
  }
  const track =
    tracks.find((t) => t.languageCode === "en" && t.kind !== "asr") ||
    tracks.find((t) => t.languageCode?.startsWith("en")) ||
    tracks[0];
  let base;
  try {
    base = new URL(track.baseUrl);
  } catch {
    throw unavailable(
      "YouTube returned an unsupported caption source. Paste or import a transcript instead.",
    );
  }
  if (
    base.protocol !== "https:" ||
    !["www.youtube.com", "youtube.com"].includes(base.hostname) ||
    base.pathname !== "/api/timedtext" ||
    base.username ||
    base.password ||
    base.port
  )
    throw unavailable(
      "YouTube returned an unsupported caption source. Paste or import a transcript instead.",
    );
  let text = "";
  for (const format of ["json3", "original"]) {
    if (deadline.aborted) break;
    const url = new URL(base);
    if (format === "json3") url.searchParams.set("fmt", "json3");
    try {
      const raw = await limitedText(
        await fetch(url, {
          signal: wait(8000),
          redirect: "error",
        }),
        2 * 1024 * 1024,
      );
      text = parseCaptionResponse(raw);
      if (text) break;
    } catch {}
  }
  if (!text)
    throw unavailable(
      "YouTube listed captions but returned no readable text. Its caption endpoint may be restricted. Paste Show transcript text or import an SRT/VTT file.",
      "CAPTION_RESPONSE_EMPTY",
    );
  const title =
    player?.videoDetails?.title ||
    decodeCaptionEntities(
      html.match(/<meta name="title" content="([^"]+)"/)?.[1] ||
        `YouTube study · ${id}`,
    );
  return {
    text: text.slice(0, 200000),
    title: String(title).slice(0, 180),
    url: `https://www.youtube.com/watch?v=${id}`,
    language: track.languageCode || "",
    captionKind: track.kind === "asr" ? "automatic" : "manual",
  };
}
