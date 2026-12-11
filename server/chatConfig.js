// Verified against official provider catalogs/pricing on 2026-10-09.
// Free-tier eligibility is not a guarantee of quota, regional access, or zero
// billing when a server key belongs to a paid account.
export const PROVIDER_ORDER = ["gemini", "groq", "openrouter"];
export const PROVIDERS = {
  gemini: {
    name: "Gemini",
    env: "GEMINI_API_KEY",
    defaultModel: "gemini-3.8-flash",
    imageModel: "gemini-3.8-flash",
    models: [
      {
        id: "gemini-3.8-flash",
        name: "Gemini 3.8 Flash",
        role: "default",
        images: true,
        audio: true,
        thinkingLevel: "low",
      },
      {
        id: "gemini-2.5-flash-lite",
        name: "Gemini 2.5 Flash Lite",
        role: "lightweight",
        images: true,
        audio: true,
      },
      {
        id: "gemini-2.5-pro",
        name: "Gemini 2.5 Pro",
        thinkingBudget: 1024,
        role: "stronger",
        images: true,
        audio: true,
      },
    ],
  },
  groq: {
    name: "Groq",
    env: "GROQ_API_KEY",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    defaultModel: "openai/gpt-oss-20b",
    models: [
      {
        id: "openai/gpt-oss-20b",
        name: "GPT OSS 20B",
        role: "fast",
        images: false,
      },
      {
        id: "openai/gpt-oss-120b",
        name: "GPT OSS 120B",
        role: "stronger",
        images: false,
      },
    ],
  },
  openrouter: {
    name: "OpenRouter",
    env: "OPENROUTER_API_KEY",
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    defaultModel: "google/gemma-4-31b-it:free",
    models: [
      {
        id: "google/gemma-4-31b-it:free",
        name: "Gemma 4 31B · Free",
        role: "default",
        images: false,
      },
      {
        id: "openrouter/free",
        name: "Free Models Router",
        role: "router",
        images: false,
      },
    ],
  },
};
export const TRANSCRIPTION = {
  groq: {
    id: "whisper-large-v3-turbo",
    name: "Whisper Large V3 Turbo",
    endpoint: "https://api.groq.com/openai/v1/audio/transcriptions",
  },
  gemini: { id: PROVIDERS.gemini.defaultModel, name: "Gemini 3.8 Flash" },
};
export const LIMITS = {
  imageBytes: 2 * 1024 * 1024,
  totalImageBytes: 3 * 1024 * 1024,
  imageCount: 2,
  bodyBytes: 4600000,
  messageChars: 120000,
  autoContextChars: 8000,
  autoAttemptMs: 15000,
  autoTotalMs: 60000,
  manualMs: 45000,
};
export function serverKey(provider) {
  return Object.hasOwn(PROVIDERS, provider)
    ? (process.env[PROVIDERS[provider].env] || "").trim()
    : "";
}
export function findModel(id) {
  for (const provider of PROVIDER_ORDER) {
    const model = PROVIDERS[provider].models.find((m) => m.id === id);
    if (model) return { ...model, provider };
  }
  return null;
}
export function publicCatalog() {
  return {
    providers: PROVIDER_ORDER.map((id) => ({
      id,
      name: PROVIDERS[id].name,
      configured: Boolean(serverKey(id)),
      defaultModel: PROVIDERS[id].defaultModel,
      models: PROVIDERS[id].models.map(
        ({ thinkingLevel, thinkingBudget, ...m }) => m,
      ),
    })),
    limits: {
      imageBytes: LIMITS.imageBytes,
      totalImageBytes: LIMITS.totalImageBytes,
      imageCount: LIMITS.imageCount,
    },
    transcriptionAvailable: Boolean(serverKey("groq") || serverKey("gemini")),
    fallbackOrder: PROVIDER_ORDER,
  };
}
