// Explicit configuration allowlist. Never export unrelated sessionStorage.
const providers = ["gemini", "groq"];
function models(value) {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 200)
    .filter(
      (m) => m && typeof m.id === "string" && /^[\w./-]{1,120}$/.test(m.id),
    )
    .map((m) => ({
      id: m.id,
      name: typeof m.name === "string" ? m.name.slice(0, 160) : m.id,
      ...(Number.isFinite(m.verifiedAt) && m.verifiedAt > 0
        ? { verifiedAt: m.verifiedAt }
        : {}),
    }));
}
export function portableAI(value) {
  if (!value || typeof value !== "object")
    throw new Error("This backup contains invalid AI configuration.");
  const result = { provider: value.provider === "groq" ? "groq" : "gemini" };
  for (const provider of providers) {
    const key = value[`${provider}Key`];
    if (
      key !== undefined &&
      (typeof key !== "string" || key.length > 4096 || /[\r\n\x00]/.test(key))
    )
      throw new Error("This backup contains invalid API key data.");
    result[`${provider}Key`] = (key || "").trim();
    const model = value[`${provider}Model`];
    result[`${provider}Model`] =
      typeof model === "string" && /^[\w./-]{1,120}$/.test(model) ? model : "";
    result[`${provider}Models`] = result[`${provider}Key`]
      ? models(value[`${provider}Models`])
      : [];
    result[`${provider}ModelsFetchedAt`] = Number.isFinite(
      value[`${provider}ModelsFetchedAt`],
    )
      ? value[`${provider}ModelsFetchedAt`]
      : 0;
  }
  result.groqAudioModels = result.groqKey ? models(value.groqAudioModels) : [];
  result.groqTranscriptionModel =
    typeof value.groqTranscriptionModel === "string" &&
    /^[\w./-]{1,120}$/.test(value.groqTranscriptionModel)
      ? value.groqTranscriptionModel
      : "";
  return result;
}
