// Only provider-discovered IDs enter this plan; no hard-coded model catalogue.
export const MAX_GEMINI_CHECKS = 3;
export const MAX_GROQ_CHECKS = 2;
const specialized =
  /tts|image|audio|veo|embedding|aqa|banana|robotics|computer-use/i;
function rank(model) {
  const id = model.id.toLowerCase(),
    version = Number(id.match(/gemini-(\d+(?:\.\d+)?)/)?.[1] || 0);
  const flash = /flash/.test(id),
    preview = /preview|experimental|\bexp\b/.test(id),
    alias = /latest/.test(id);
  const lite = /lite/.test(id);
  const group = flash
    ? preview
      ? lite
        ? 3
        : 4
      : alias
        ? lite
          ? 5
          : 6
        : lite
          ? 1
          : 2
    : /gemini/.test(id)
      ? 7
      : 8;
  return [
    model.checkCode === "MODEL_UNAVAILABLE" ? 1 : 0,
    group,
    -version,
    /lite/.test(id) ? 1 : 0,
  ];
}
export function modelCheckPlan(
  catalog,
  { provider, requestedModel = "", selectedModel = "" },
) {
  if (requestedModel)
    return catalog.filter((m) => m.id === requestedModel).slice(0, 1);
  const selected = catalog.find((m) => m.id === selectedModel && m.verifiedAt);
  if (provider !== "gemini")
    return [selected, ...catalog]
      .filter(Boolean)
      .filter((m, i, all) => all.findIndex((other) => other.id === m.id) === i)
      .slice(0, MAX_GROQ_CHECKS);
  const candidates = catalog
    .filter((m) => !specialized.test(`${m.id} ${m.name || ""}`))
    .map((model, index) => ({ model, index }))
    .sort((a, b) => {
      const x = rank(a.model),
        y = rank(b.model);
      for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i];
      return a.index - b.index;
    })
    .map((item) => item.model);
  return [selected, ...candidates]
    .filter(Boolean)
    .filter((m, i, all) => all.findIndex((other) => other.id === m.id) === i)
    .slice(0, MAX_GEMINI_CHECKS);
}
export async function verifyModelPlan(
  plan,
  {
    verify,
    onAttempt = () => {},
    onFailure = () => {},
    isCurrent = () => true,
  },
) {
  const attempted = [];
  for (const model of plan) {
    if (!isCurrent()) return null;
    onAttempt(model, attempted.length + 1, plan.length);
    try {
      await verify(model.id);
      if (!isCurrent()) return null;
      attempted.push(model.id);
      return { model: model.id, attempted };
    } catch (error) {
      if (!isCurrent() || error.name === "AbortError") return null;
      attempted.push(model.id);
      onFailure(model, error);
      if (!["MODEL_UNAVAILABLE", "EMPTY_RESPONSE"].includes(error.code))
        throw error;
    }
  }
  if (!isCurrent()) return null;
  const error = new Error(
    `No model answered successfully in ${attempted.length} check${attempted.length === 1 ? "" : "s"}. Other discovered models were not checked. Choose another candidate to check, or review that provider’s account access.`,
  );
  error.code = "NO_WORKING_MODEL";
  throw error;
}
