import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readFile, readdir, stat, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AIError } from "./ai.js";
import { videoId, youtubeTranscript } from "./youtube.js";
import { transcribe } from "./media.js";
import { serverKey } from "./chatConfig.js";
const exec = promisify(execFile);
let active = 0;
const failure = (message, code = "YOUTUBE_AUDIO_UNAVAILABLE", status = 422) =>
  new AIError(message, status, code);
export async function downloadYouTubeAudio(value, signal) {
  const id = videoId(value),
    url = `https://www.youtube.com/watch?v=${id}`;
  if (process.env.VERCEL || process.env.YOUTUBE_AUDIO_FALLBACK === "false")
    throw failure(
      "This host cannot run audio extraction. Upload an audio file or import a transcript instead.",
      "AUDIO_FALLBACK_UNSUPPORTED",
      501,
    );
  const folder = await mkdtemp(join(tmpdir(), "qzal-youtube-"));
  const flags = [
    "--ignore-config",
    "--no-playlist",
    "--no-warnings",
    "--socket-timeout",
    "8",
    "--retries",
    "0",
    "--extractor-retries",
    "0",
  ];
  try {
    let metadata;
    try {
      const { stdout } = await exec(
        "yt-dlp",
        [...flags, "--skip-download", "--dump-single-json", "--", url],
        { timeout: 15000, maxBuffer: 2 * 1024 * 1024, signal },
      );
      metadata = JSON.parse(stdout);
    } catch (e) {
      if (e.code === "ENOENT")
        throw failure(
          "Audio fallback needs yt-dlp and FFmpeg installed on the server. Upload audio or a transcript instead.",
          "AUDIO_FALLBACK_UNSUPPORTED",
          501,
        );
      throw failure(
        "YouTube audio is unavailable to this server. Sign-in checks and restricted videos cannot be bypassed. Upload audio you can access, or import a transcript.",
      );
    }
    if (
      metadata.id !== id ||
      metadata.is_live ||
      metadata.live_status === "is_live" ||
      !Number.isFinite(metadata.duration) ||
      metadata.duration <= 0 ||
      metadata.duration > 600
    )
      throw failure(
        "Audio fallback supports non-live videos up to 10 minutes. For longer videos, upload a shorter audio clip.",
        "AUDIO_DURATION_LIMIT",
      );
    if (
      metadata.age_limit >= 18 ||
      (metadata.availability &&
        !["public", "unlisted"].includes(metadata.availability))
    )
      throw failure(
        "This video requires restricted access. Upload material you are permitted to use instead.",
      );
    try {
      await exec(
        "yt-dlp",
        [
          ...flags,
          "--format",
          "bestaudio[ext=m4a]/bestaudio",
          "--max-filesize",
          "24M",
          "--no-progress",
          "--no-part",
          "--output",
          join(folder, "source.%(ext)s"),
          "--",
          url,
        ],
        { timeout: 35000, maxBuffer: 256 * 1024, signal },
      );
    } catch {
      throw failure(
        "YouTube did not provide accessible audio within the download limit. Upload an audio file or import a transcript instead.",
      );
    }
    const names = (await readdir(folder)).filter((n) =>
      /^source\.[a-z0-9]+$/i.test(n),
    );
    if (names.length !== 1)
      throw failure(
        "No usable audio file was returned by YouTube. Upload audio or a transcript instead.",
      );
    const source = join(folder, names[0]),
      info = await stat(source);
    if (!info.isFile() || !info.size || info.size > 25 * 1024 * 1024)
      throw failure(
        "The audio exceeds the 25 MB limit. Upload a smaller clip.",
        "AUDIO_SIZE_LIMIT",
      );
    const output = join(folder, "speech.mp3");
    try {
      await exec(
        "ffmpeg",
        [
          "-nostdin",
          "-hide_banner",
          "-loglevel",
          "error",
          "-y",
          "-i",
          source,
          "-vn",
          "-ac",
          "1",
          "-ar",
          "16000",
          "-b:a",
          "48k",
          output,
        ],
        { timeout: 12000, maxBuffer: 256 * 1024, signal },
      );
    } catch (e) {
      throw failure(
        e.code === "ENOENT"
          ? "FFmpeg is not installed on this server. Upload an audio file instead."
          : "The audio could not be converted. Upload an audio file instead.",
        "AUDIO_CONVERSION_FAILED",
      );
    }
    const final = await stat(output);
    if (!final.size || final.size > 25 * 1024 * 1024)
      throw failure(
        "The converted audio exceeds the 25 MB limit.",
        "AUDIO_SIZE_LIMIT",
      );
    return {
      bytes: await readFile(output),
      title: String(metadata.title || `YouTube study · ${id}`).slice(0, 180),
      url,
    };
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
// Injectable dependencies keep tests isolated from paid providers and downloads.
export function createYouTubeImporter({
  captions = youtubeTranscript,
  download = downloadYouTubeAudio,

  transcription = transcribe,
} = {}) {
  return async function (body, key, signal) {
    let captionError;
    try {
      return { ...(await captions(body?.url, signal)), method: "captions" };
    } catch (e) {
      captionError = e;
      if (
        !body?.audioFallback ||
        ![
          "CAPTIONS_UNAVAILABLE",
          "YOUTUBE_ACCESS_BLOCKED",
          "CAPTION_RESPONSE_EMPTY",
          "YOUTUBE_UNREACHABLE",
        ].includes(e.code)
      )
        throw e;
    }
    if (body.audioFallback !== true) throw captionError;
    if (!serverKey("groq") && !serverKey("gemini"))
      throw failure(
        "Configure Groq or Gemini on the server for audio fallback.",
        "NO_TRANSCRIPTION_PROVIDER",
        503,
      );
    if (active >= 1)
      throw failure(
        "An audio import is already running. Try again shortly.",
        "AUDIO_IMPORT_BUSY",
        429,
      );
    active++;
    try {
      signal?.throwIfAborted();
      const audio = await download(body.url, signal);
      const form = new FormData();
      form.append(
        "file",
        new File([audio.bytes], "youtube-audio.mp3", { type: "audio/mpeg" }),
      );

      signal?.throwIfAborted();
      const result = await transcription(form, undefined, signal);
      return {
        text: result.text.slice(0, 200000),
        title: audio.title,
        url: audio.url,
        method: "audio",
        resolution: result.resolution,
      };
    } finally {
      active--;
    }
  };
}
export const youtubeImport = createYouTubeImporter();
