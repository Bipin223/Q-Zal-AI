import { AIError, providerRequest } from "./ai.js";
const safeId = (value) =>
  typeof value === "string" && /^[\w./-]{1,120}$/.test(value);
function unique(models) {
  return [...new Map(models.map((m) => [m.id, m])).values()];
}
export async function listModels(provider, suppliedKey) {
  const key = typeof suppliedKey === "string" ? suppliedKey.trim() : "";
  if (!key)
    throw new AIError(
      "Add an API key before fetching models.",
      400,
      "KEY_REQUIRED",
    );
  if (!["gemini", "groq"].includes(provider))
    throw new AIError("Choose Gemini or Groq.", 400, "INVALID_PROVIDER");
  if (provider === "gemini") {
    const models = [];
    const deadline = Date.now() + 8000;
    let pageToken = "";
    const seen = new Set();
    for (let page = 0; page < 20; page++) {
      const url = new URL(
        "https://generativelanguage.googleapis.com/v1beta/models",
      );
      url.searchParams.set("pageSize", "1000");
      if (pageToken) url.searchParams.set("pageToken", pageToken);
      if (Date.now() >= deadline)
        throw new AIError(
          "Model discovery timed out. Try again.",
          503,
          "PROVIDER_TIMEOUT",
        );
      const data = await providerRequest(
        url,
        { method: "GET", headers: { "x-goog-api-key": key } },
        "Gemini",
        Math.max(1, deadline - Date.now()),
      );
      if (!Array.isArray(data.models))
        throw new AIError(
          "Gemini returned an unreadable model list. Try again.",
          503,
          "MODELS_RESPONSE",
        );
      for (const model of data.models) {
        const id =
          typeof model?.name === "string"
            ? model.name.replace(/^models\//, "")
            : "";
        if (
          safeId(id) &&
          !/tts|image|audio|veo|embedding|aqa|banana|robotics|computer-use/i.test(
            `${id} ${model.displayName || ""}`,
          ) &&
          Array.isArray(model.supportedGenerationMethods) &&
          model.supportedGenerationMethods.includes("generateContent")
        )
          models.push({
            id,
            name:
              typeof model.displayName === "string" ? model.displayName : id,
          });
      }
      pageToken = data.nextPageToken || "";
      if (!pageToken)
        return {
          models: unique(models),
          audioModels: [],
          fetchedAt: Date.now(),
        };
      if (typeof pageToken !== "string" || seen.has(pageToken)) break;
      seen.add(pageToken);
    }
    throw new AIError(
      "Gemini returned an incomplete model list. Try fetching it again.",
      503,
      "MODELS_RESPONSE",
    );
  }
  const data = await providerRequest(
    "https://api.groq.com/openai/v1/models",
    { method: "GET", headers: { Authorization: `Bearer ${key}` } },
    "Groq",
    8000,
  );
  if (!Array.isArray(data.data))
    throw new AIError(
      "Groq returned an unreadable model list. Try again.",
      503,
      "MODELS_RESPONSE",
    );
  const models = [],
    audioModels = [];
  // Groq's catalogue mixes task types; keep transcription separate from chat.
  for (const model of data.data) {
    if (!model || !safeId(model.id) || model.active === false) continue;
    const entry = {
      id: model.id,
      name: typeof model.name === "string" ? model.name : model.id,
    };
    if (/whisper|transcri/i.test(model.id)) audioModels.push(entry);
    else if (
      !/tts|orpheus|playai|embedding|guard|safeguard|audio|speech/i.test(
        model.id,
      )
    )
      models.push(entry);
  }
  return {
    models: unique(models),
    audioModels: unique(audioModels),
    fetchedAt: Date.now(),
  };
}
