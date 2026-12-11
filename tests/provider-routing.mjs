import assert from "node:assert/strict";
import { resolveChat, errorResponse, callProvider } from "../server/ai.js";
import {
  publicCatalog,
  PROVIDERS,
  PROVIDER_ORDER,
  serverKey,
} from "../server/chatConfig.js";
import { listModels } from "../server/models.js";
import { transcribe } from "../server/media.js";
import { youtubeTranscript } from "../server/youtube.js";
let calls = [],
  fails = {},
  passed = 0;
const keys = () => {
  for (const p of PROVIDER_ORDER)
    process.env[PROVIDERS[p].env] = "qa-placeholder-" + p;
};
keys();
global.fetch = async (url, o) => {
  const provider = url.includes("generativelanguage")
    ? "gemini"
    : url.includes("groq.com")
      ? "groq"
      : url.includes("openrouter.ai")
        ? "openrouter"
        : (() => {
            throw new Error("Unexpected provider endpoint");
          })();
  const body = typeof o.body === "string" ? JSON.parse(o.body) : o.body;
  calls.push({ provider, url, body, headers: o.headers });
  const s = fails[provider] || 200;
  if (s === "null") return new Response("null", { status: 500 });
  if (s === "nonjson")
    return new Response("<html>nope</html>", { status: 500 });
  if (s === "empty")
    return new Response(
      JSON.stringify(
        provider === "gemini"
          ? { candidates: [{ content: { parts: [] }, finishReason: "STOP" }] }
          : { choices: [{ message: { content: "" } }] },
      ),
      { status: 200 },
    );
  return new Response(
    JSON.stringify(
      s !== 200
        ? { error: { message: "do not leak qa-placeholder-secret" } }
        : provider === "gemini"
          ? { candidates: [{ content: { parts: [{ text: "Mock answer" }] } }] }
          : url.includes("transcriptions")
            ? { text: "Mock transcript" }
            : {
                model:
                  body.model === "openrouter/free"
                    ? "google/gemma-4-31b-it:free"
                    : body.model,
                choices: [{ message: { content: "Mock answer" } }],
              },
    ),
    { status: s },
  );
};
const msg = (text = "Hello") => [{ role: "user", content: text }];
const run = async (body) => {
  calls = [];
  const r = await resolveChat({ messages: msg(), ...body });
  assert(!JSON.stringify(r).includes("qa-placeholder"));
  passed++;
  return r;
};
assert.equal((await run({})).resolution.provider, "groq");
assert.equal(calls[0].body.model, "openai/gpt-oss-20b");
assert.equal(
  (await run({ messages: msg("Think carefully about this proof") })).resolution
    .provider,
  "gemini",
);
assert.equal(
  (await run({ messages: msg("a".repeat(9000)) })).resolution.provider,
  "gemini",
);
for (const p of PROVIDER_ORDER) {
  assert.equal((await run({ provider: p })).resolution.provider, p);
  assert.equal(calls.length, 1);
}
assert.equal(
  (await run({ model: "openai/gpt-oss-120b" })).resolution.model,
  "openai/gpt-oss-120b",
);
fails = { groq: 429 };
assert.equal((await run({})).resolution.provider, "gemini");
assert.equal(calls.map((c) => c.provider).join(","), "groq,gemini");
await assert.rejects(
  () => resolveChat({ provider: "groq", messages: msg() }),
  (e) => e.code === "QUOTA_LIMIT",
);
passed++;
fails = { gemini: 503, groq: 429 };
assert.equal(
  (await run({ messages: msg("think carefully") })).resolution.provider,
  "openrouter",
);
assert.equal(calls.map((c) => c.provider).join(","), "gemini,groq,openrouter");
fails = { gemini: 503, groq: 429, openrouter: 503 };
await assert.rejects(
  () => resolveChat({ messages: msg("think carefully") }),
  (e) => e.code === "ALL_PROVIDERS_UNAVAILABLE",
);
await assert.rejects(
  () => resolveChat({ provider: "mistral", messages: msg() }),
  (e) => e.code === "INVALID_PROVIDER",
);
passed += 2;
fails = {};
delete process.env.GROQ_API_KEY;
assert.equal((await run({})).resolution.provider, "gemini");
keys();
for (const status of [401, 403, 404]) {
  fails = { groq: status };
  calls = [];
  await assert.rejects(() => resolveChat({ messages: msg() }));
  assert.equal(calls.length, 1);
  passed++;
}
fails = {};
const png = {
  mimeType: "image/png",
  data: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0]).toString("base64"),
};
assert.equal((await run({ images: [png] })).resolution.provider, "gemini");
assert(
  calls[0].body.contents
    .at(-1)
    .parts.some((p) => p.inlineData?.mimeType === "image/png"),
);
assert.equal(
  (await run({ images: [png], model: "gemini-2.5-pro" })).resolution.model,
  "gemini-2.5-pro",
);
for (const body of [
  { provider: "groq", images: [png] },
  { model: "openai/gpt-oss-20b", images: [png] },
  { images: [{ ...png, data: "x" }] },
  { provider: "groq", model: "gemini-2.5-pro" },
  { model: "invented" },
]) {
  await assert.rejects(() => resolveChat({ messages: msg(), ...body }));
  passed++;
}
fails = { gemini: 429 };
calls = [];
await assert.rejects(() => resolveChat({ images: [png], messages: msg() }));
assert.equal(calls.length, 1);
passed++;
fails = {};
await run({ provider: "openrouter", model: "openrouter/free" });
assert.deepEqual(calls[0].body.provider.max_price, {
  prompt: 0,
  completion: 0,
});
assert(calls[0].body.messages[0].content.includes("Bipin"));
// Connection-test probes keep Gemini small but give Groq reasoning models room.
calls = [];
await run({ provider: "groq", purpose: "connection-test" });
assert.equal(calls[0].body.max_tokens, 1024);
calls = [];
await run({ provider: "gemini", purpose: "connection-test" });
assert.equal(calls[0].body.generationConfig.maxOutputTokens, 128);
assert.equal((await run({ provider: "gemini" })).text, "Mock answer");
assert.equal(
  (await run({ provider: "gemini", model: "gemini-2.5-flash-lite" })).resolution
    .model,
  "gemini-2.5-flash-lite",
);
const form = new FormData();
form.append(
  "file",
  new File(["dummy-audio"], "test.webm", { type: "audio/webm" }),
);
calls = [];
assert.equal((await transcribe(form)).resolution.provider, "groq");
assert.equal(calls[0].body.get("model"), "whisper-large-v3-turbo");
passed++;
fails = { groq: 429 };
calls = [];
assert.equal((await transcribe(form)).resolution.provider, "gemini");
assert(
  calls[1].body.contents
    .at(-1)
    .parts.some((p) => p.inlineData?.mimeType === "audio/webm"),
);
passed++;
fails = {};
delete process.env.GROQ_API_KEY;
assert.equal((await transcribe(form)).resolution.provider, "gemini");
passed++;
assert(!JSON.stringify(publicCatalog()).includes("qa-placeholder"));
passed++;
for (const p of PROVIDER_ORDER) delete process.env[PROVIDERS[p].env];
await assert.rejects(
  () => resolveChat({ messages: msg() }),
  (e) => e.code === "NO_PROVIDERS",
);
await assert.rejects(
  () => transcribe(form),
  (e) => e.code === "NO_TRANSCRIPTION_PROVIDER",
);
passed += 2;
assert(
  !JSON.stringify(errorResponse(new Error("qa-placeholder-secret"))).includes(
    "qa-placeholder",
  ),
);
passed++;

// --- Hardening checks (same mocked upstream, no live calls) ---
keys();
fails = { groq: "null" };
await assert.rejects(
  () => resolveChat({ provider: "groq", messages: msg() }),
  (e) => e.code === "PROVIDER_RESPONSE",
);
passed++;
fails = { groq: "nonjson" };
await assert.rejects(
  () => resolveChat({ provider: "groq", messages: msg() }),
  (e) => e.code === "PROVIDER_RESPONSE",
);
passed++;
fails = {};
assert.equal(serverKey("__proto__"), "");
assert.equal(serverKey("constructor"), "");
await assert.rejects(
  () => listModels("__proto__"),
  (e) => e.code === "INVALID_PROVIDER",
);
passed++;
assert.equal((await listModels("gemini")).id, "gemini");
passed++;
await assert.rejects(
  () => resolveChat({ messages: msg(), purpose: "exec" }),
  (e) => e.code === "INVALID_PURPOSE",
);
passed++;
await assert.rejects(
  () =>
    callProvider({
      provider: "groq",
      model: "openai/gpt-oss-20b",
      messages: msg(),
      audio: { mimeType: "audio/webm", data: "AA==" },
    }),
  (e) => e.code === "AUDIO_PROVIDER_REQUIRED",
);
passed++;
const noExt = new FormData();
noExt.append(
  "file",
  new File(["dummy-audio"], "recording", { type: "audio/webm" }),
);
assert.equal((await transcribe(noExt)).resolution.provider, "groq");
passed++;
delete process.env.GROQ_API_KEY;
fails = { gemini: "empty" };
const emptyForm = new FormData();
emptyForm.append(
  "file",
  new File(["dummy-audio"], "clip.webm", { type: "audio/webm" }),
);
await assert.rejects(
  () => transcribe(emptyForm),
  (e) => e.code === "NO_SPEECH",
);
passed++;
keys();
fails = {};
{
  const controller = new AbortController();
  controller.abort();
  const originalFetch = global.fetch;
  global.fetch = async (_url, options) => {
    if (options?.signal?.aborted)
      throw Object.assign(new Error("aborted"), { name: "AbortError" });
    return new Response("", { status: 500 });
  };
  await assert.rejects(() =>
    youtubeTranscript("https://youtu.be/abcdefghijk", controller.signal),
  );
  global.fetch = originalFetch;
  passed++;
}
console.log(
  JSON.stringify({
    passed,
    scope: "Mocked upstream requests; no live provider calls or charges",
  }),
);
