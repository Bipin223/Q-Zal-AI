import { publicCatalog, PROVIDERS } from "./chatConfig.js";
import { AIError } from "./ai.js";
export async function listModels(provider) {
  const catalog = publicCatalog();
  if (!Object.hasOwn(PROVIDERS, provider))
    throw new AIError("Choose a supported provider.", 400, "INVALID_PROVIDER");
  const item = catalog.providers.find((p) => p.id === provider);
  return { ...item, audioModels: [], fetchedAt: Date.now() };
}
export { publicCatalog };
