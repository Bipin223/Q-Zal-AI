import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
} from "react";
const AIContext = createContext(null);
function readChoice() {
  try {
    return {
      provider: localStorage.getItem("qzal-chat-provider") || "auto",
      model: localStorage.getItem("qzal-chat-model") || "auto",
    };
  } catch {
    return { provider: "auto", model: "auto" };
  }
}
// Delete prototype browser credentials without reading/transmitting their values.
function purgeLegacyKeys() {
  for (const name of ["sessionStorage", "localStorage"]) {
    try {
      const store = globalThis[name];
      for (const key of [
        "qzal-ai-config",
        "geminiKey",
        "groqKey",
        "openrouterKey",
        "mistralKey",
        "qzal-chat-model",
      ])
        store.removeItem(key);
    } catch {}
  }
}
export function AIProvider({ children }) {
  const [choice, setChoice] = useState(readChoice),
    [catalog, setCatalog] = useState({
      providers: [],
      transcriptionAvailable: false,
    }),
    [catalogError, setCatalogError] = useState(""),
    [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/models", {
        cache: "no-store",
        signal: AbortSignal.timeout(7000),
      });
      let data;
      try {
        data = await r.json();
      } catch {
        throw new Error(
          "The server did not return a readable status. Check the API routes are running.",
        );
      }
      if (!r.ok || !data || !Array.isArray(data.providers))
        throw new Error(
          (data && data.error) || "Provider status unavailable.",
        );
      setCatalog(data);
      setCatalogError("");
      return data;
    } catch (e) {
      setCatalogError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    purgeLegacyKeys();
    refresh();
  }, [refresh]);
  const setConfig = useCallback(
    (next) =>
      setChoice((current) => {
        const patch = typeof next === "function" ? next(current) : next;
        return {
          provider: patch.provider ?? current.provider,
          model: patch.model ?? current.model,
        };
      }),
    [],
  );
  useEffect(() => {
    try {
      localStorage.setItem("qzal-chat-provider", choice.provider);
      localStorage.setItem("qzal-chat-model", choice.model);
    } catch {}
  }, [choice]);
  useEffect(() => {
    if (!catalog.providers.length) return;
    setChoice((c) => {
      const p =
        c.provider === "auto"
          ? null
          : catalog.providers.find((p) => p.id === c.provider);
      const validProvider = c.provider === "auto" || p;
      const model =
        c.model === "auto" ||
        catalog.providers.some(
          (x) =>
            (!p || x.id === p.id) && x.models.some((m) => m.id === c.model),
        );
      return validProvider && model ? c : { provider: "auto", model: "auto" };
    });
  }, [catalog]);
  const ready =
    choice.provider === "auto"
      ? catalog.providers.some((p) => p.configured)
      : Boolean(
          catalog.providers.find((p) => p.id === choice.provider)?.configured,
        );
  const config = {
    ...choice,
    catalog,
    providers: catalog.providers,
    transcriptionAvailable: catalog.transcriptionAvailable,
  };
  return (
    <AIContext.Provider
      value={useMemo(
        () => ({
          config,
          setConfig,
          catalog,
          refresh,
          catalogError,
          loading,
          ready,
          activeModel: choice.model,
        }),
        [
          config,
          setConfig,
          catalog,
          refresh,
          catalogError,
          loading,
          ready,
          choice.model,
        ],
      )}
    >
      {children}
    </AIContext.Provider>
  );
}
export const useAI = () => useContext(AIContext);
export async function askAI({
  provider = "auto",
  model = "auto",
  messages,
  images = [],
  signal,
  connectionTest = false,
  detailed = false,
}) {
  let response;
  try {
    response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider,
        model,
        messages,
        ...(images.length ? { images } : {}),
        ...(connectionTest ? { purpose: "connection-test" } : {}),
      }),
      signal: signal
        ? AbortSignal.any([
            signal,
            AbortSignal.timeout(connectionTest ? 12000 : 75000),
          ])
        : AbortSignal.timeout(connectionTest ? 12000 : 75000),
    });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new Error(
      e.name === "TimeoutError"
        ? "The AI request timed out. Try again."
        : "Could not reach the AI server.",
    );
  }
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(
      "The AI endpoint did not return JSON. This host must run the server API routes.",
    );
  }
  if (!response.ok) {
    const e = new Error(data.error || "AI request failed.");
    e.code = data.code;
    throw e;
  }
  if (typeof data.text !== "string" || !data.text.trim())
    throw new Error("The provider returned no answer.");
  return detailed ? data : data.text;
}
