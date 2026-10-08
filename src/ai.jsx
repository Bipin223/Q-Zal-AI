import { createContext, useContext, useMemo, useState } from "react";
const AIContext = createContext(null);
const defaults = {
  provider: "gemini",
  geminiKey: "",
  groqKey: "",
  geminiModel: "",
  groqModel: "",
  geminiModels: [],
  groqModels: [],
  groqAudioModels: [],
  groqTranscriptionModel: "",
  geminiModelsFetchedAt: 0,
  groqModelsFetchedAt: 0,
};
function cleanModels(value) {
  if (!Array.isArray(value)) return [];
  return [
    ...new Map(
      value
        .filter(
          (m) => m && typeof m.id === "string" && /^[\w./-]{1,120}$/.test(m.id),
        )
        .map((m) => [
          m.id,
          {
            id: m.id,
            name: typeof m.name === "string" ? m.name : m.id,
            ...(Number.isFinite(m.verifiedAt) && m.verifiedAt > 0
              ? { verifiedAt: m.verifiedAt }
              : {}),
            ...(typeof m.checkError === "string"
              ? { checkError: m.checkError.slice(0, 300) }
              : {}),
            ...(typeof m.checkCode === "string"
              ? { checkCode: m.checkCode.slice(0, 60) }
              : {}),
          },
        ]),
    ).values(),
  ];
}
function read() {
  try {
    const value = {
      ...defaults,
      ...JSON.parse(sessionStorage.getItem("qzal-ai-config")),
    };
    for (const provider of ["gemini", "groq"]) {
      value[`${provider}Key`] =
        typeof value[`${provider}Key`] === "string"
          ? value[`${provider}Key`]
          : "";
      value[`${provider}Models`] = value[`${provider}Key`].trim()
        ? cleanModels(value[`${provider}Models`])
        : [];
    }
    value.groqAudioModels = value.groqKey.trim()
      ? cleanModels(value.groqAudioModels)
      : [];
    return value;
  } catch {
    return defaults;
  }
}
export function AIProvider({ children }) {
  const [config, setState] = useState(read);
  const setConfig = (next) =>
    setState((current) => {
      let value = {
        ...current,
        ...(typeof next === "function" ? next(current) : next),
      };
      for (const provider of ["gemini", "groq"]) {
        const field = `${provider}Key`;
        if (
          !value[field]?.trim() ||
          value[field]?.trim() !== current[field]?.trim()
        ) {
          value = {
            ...value,
            [`${provider}Models`]: [],
            [`${provider}Model`]: "",
            [`${provider}ModelsFetchedAt`]: 0,
          };
          if (provider === "groq") {
            value.groqAudioModels = [];
            value.groqTranscriptionModel = "";
          }
        }
      }
      try {
        sessionStorage.setItem("qzal-ai-config", JSON.stringify(value));
      } catch {
        /* Configuration still works in memory. */
      }
      return value;
    });
  const provider = config.provider === "groq" ? "groq" : "gemini";
  const activeKey = config[`${provider}Key`];
  const activeModel = config[`${provider}Models`].some(
    (m) => m.id === config[`${provider}Model`] && m.verifiedAt,
  )
    ? config[`${provider}Model`]
    : "";
  return (
    <AIContext.Provider
      value={useMemo(
        () => ({
          config,
          setConfig,
          activeKey,
          activeModel,
          clearKey: (provider) =>
            setConfig((c) => ({ ...c, [`${provider}Key`]: "" })),
        }),
        [config, activeKey, activeModel],
      )}
    >
      {children}
    </AIContext.Provider>
  );
}
export const useAI = () => useContext(AIContext);
export async function fetchModels({ provider, key, signal }) {
  let response;
  try {
    response = await fetch("/api/models", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-qzal-ai-key": key.trim(),
      },
      body: JSON.stringify({ provider }),
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(12000)])
        : AbortSignal.timeout(12000),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error(
      "Could not fetch the provider’s model list. Check your connection and try again.",
    );
  }
  let data;
  try {
    data = JSON.parse(await response.text());
  } catch {
    throw new Error(
      `Model discovery returned a webpage (HTTP ${response.status}). This deployment must include /api/models.`,
    );
  }
  if (!response.ok) {
    const error = new Error(data.error || "Could not fetch models.");
    error.code = data.code;
    throw error;
  }
  if (!Array.isArray(data.models) || !Array.isArray(data.audioModels))
    throw new Error("The model list was unreadable. Try again.");
  return {
    ...data,
    models: cleanModels(data.models),
    audioModels: cleanModels(data.audioModels),
  };
}
export async function askAI({
  provider,
  model,
  key,
  messages,
  signal,
  connectionTest = false,
}) {
  if (!key?.trim()) throw new Error("Add an API key in Settings first.");
  if (!model)
    throw new Error(
      "Test your API key in Settings to fetch and select a model first.",
    );
  let response;
  try {
    response = await fetch("/api/ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-qzal-ai-key": key.trim(),
      },
      body: JSON.stringify({
        provider,
        model,
        messages,
        ...(connectionTest ? { purpose: "connection-test" } : {}),
      }),
      signal: signal
        ? AbortSignal.any([
            signal,
            AbortSignal.timeout(connectionTest ? 12000 : 55000),
          ])
        : AbortSignal.timeout(connectionTest ? 12000 : 55000),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    const failure = new Error(
      error.name === "TimeoutError"
        ? connectionTest
          ? "This model did not respond within 12 seconds. Your key was not marked invalid."
          : "The AI request timed out. Try again."
        : "Could not reach the AI server. Check your connection and try again.",
    );
    failure.code =
      error.name === "TimeoutError"
        ? "PROVIDER_TIMEOUT"
        : "PROVIDER_UNREACHABLE";
    throw failure;
  }
  const raw = await response.text();
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(
      response.status === 404 || response.ok
        ? "The AI endpoint is missing or returned a webpage. This deployment must include /api/ai; a static-only host cannot run AI requests."
        : `The AI server or preview tunnel returned a non-JSON response (HTTP ${response.status}). Try again or restart the preview server. This does not verify whether your key is valid.`,
    );
  }
  if (!response.ok) {
    const error = new Error(
      data.error || `AI request failed (HTTP ${response.status}).`,
    );
    error.code = data.code;
    throw error;
  }
  if (typeof data.text !== "string" || !data.text.trim())
    throw new Error(
      "The provider returned no answer. Choose another model and try again.",
    );
  return data.text;
}
