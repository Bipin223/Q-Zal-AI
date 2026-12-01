import { useRef, useState, useEffect } from "react";
import {
  ShieldCheck,
  PlugZap,
  RefreshCw,
  Check,
  KeyRound,
  Sparkles,
  Zap,
  ExternalLink,
  ArrowRight,
} from "lucide-react";
import { useAI, askAI } from "../ai";
import GlassSelect from "./GlassSelect";
export default function ServerProviders() {
  const { catalog, refresh, catalogError, setConfig, config } = useAI(),
    [status, setStatus] = useState({}),
    [models, setModels] = useState({}),
    [busy, setBusy] = useState("");
  const controller = useRef(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function test(p) {
    if (busy) return;
    setBusy(p.id);
    setStatus((s) => ({ ...s, [p.id]: "Testing…" }));
    controller.current = new AbortController();
    try {
      const result = await askAI({
        provider: p.id,
        model: models[p.id] || p.defaultModel,
        messages: [{ role: "user", content: "Reply with exactly: OK" }],
        connectionTest: true,
        detailed: true,
        signal: controller.current.signal,
      });
      setStatus((s) => ({
        ...s,
        [p.id]: `Connected · ${result.resolution?.modelName || result.resolution?.model || models[p.id] || p.defaultModel}`,
      }));
    } catch (e) {
      setStatus((s) => ({
        ...s,
        [p.id]: e.name === "AbortError" ? "Check cancelled." : e.message,
      }));
    } finally {
      setBusy("");
    }
  }
  return (
    <section className="settings-section ai-section">
      <div className="section-label">
        <KeyRound />
        <div>
          <h2>AI connections</h2>
          <p>
            Gemini · Groq · OpenRouter. Optional, never required for core
            practice.
          </p>
        </div>
        <span className="privacy-note">
          <ShieldCheck />
          Server only
        </span>
      </div>
      <div className="server-provider-guide">
        <p>
          Choose a provider below. Add its key on the server, then test the
          connection.
        </p>
        <button
          type="button"
          className="flow-control"
          data-hover-activate="false"
          disabled={Boolean(busy)}
          onClick={async () => {
            setStatus({});
            await refresh();
          }}
        >
          <RefreshCw />
          Refresh status
        </button>
      </div>
      <div className="provider-auto-control">
        <button
          type="button"
          className="flow-control"
          data-hover-activate="false"
          aria-pressed={config.provider === "auto"}
          onClick={() => setConfig({ provider: "auto", model: "auto" })}
        >
          <ArrowRight /> Use automatic routing
        </button>
        <small>
          Explicit provider and model choices remain available in Study →
          Options.
        </small>
      </div>
      <p className="provider-status-summary" role="status">
        {catalog.providers.some((p) => p.configured)
          ? "A server key is present. Check a connection to confirm that it works."
          : "No server keys are configured yet. Expand the setup guide below."}
      </p>
      <details className="learner-details provider-setup-help">
        <summary>
          <KeyRound /> Setup guide for the site owner
        </summary>
        <ol>
          <li>Create a key in your chosen provider's official console.</li>
          <li>
            On your own computer, copy <code>.env.example</code> to{" "}
            <code>.env.local</code> in the project folder. Add only the keys you
            want to use.
          </li>
          <li>
            Restart the server, then choose <b>Refresh status</b>. On hosted
            deployments, use the host's environment-variable settings and
            redeploy instead.
          </li>
          <li>
            Select a model and choose <b>Test connection</b>. Leave Study on{" "}
            <b>Auto</b> for normal use.
          </li>
        </ol>
        <pre>{`GEMINI_API_KEY=your_gemini_key\nGROQ_API_KEY=your_groq_key\nOPENROUTER_API_KEY=your_openrouter_key`}</pre>
        <p>
          Never use a <code>VITE_</code> prefix for keys, commit them to Git, or
          put them in browser storage. Keys are not included in workspace
          backups. Images need Gemini; voice transcription needs Groq or Gemini.
          Connection checks use provider quota.
        </p>
        <p>
          A static-only upload cannot run the AI routes. Use a server-capable
          host with the included <code>api/</code> routes. Protect real
          deployments with authentication and quotas before connecting funded
          keys.
        </p>
      </details>
      {catalogError && <p role="alert">{catalogError}</p>}
      <div className="provider-list">
        {catalog.providers.map((p) => (
          <article className="ai-provider server-provider" key={p.id}>
            <header>
              <h3>
                <span className="provider-symbol">
                  {p.id === "groq" ? <Zap /> : <Sparkles />}
                </span>
                {p.name}
              </h3>
              <span className={p.configured ? "configured" : "study-muted"}>
                {p.configured ? (
                  <>
                    <Check />
                    Key detected
                  </>
                ) : (
                  "Not set up"
                )}
              </span>
            </header>
            <p className="provider-capabilities">
              {p.id === "gemini"
                ? "Chat · images · transcription"
                : p.id === "groq"
                  ? "Chat · fast responses · transcription"
                  : "Chat · free model routes"}
            </p>
            <div className="provider-key-hint">
              <code>{p.id.toUpperCase()}_API_KEY</code>
              <a
                className="flow-link"
                href={
                  p.id === "gemini"
                    ? "https://aistudio.google.com/apikey"
                    : p.id === "groq"
                      ? "https://console.groq.com/keys"
                      : "https://openrouter.ai/settings/keys"
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Get ${p.name} API key (opens new tab)`}
              >
                Get key <ExternalLink />
              </a>
            </div>
            <label className="study-field">
              Model to check
              <GlassSelect
                aria-label={`${p.name} connection model`}
                value={models[p.id] || p.defaultModel}
                disabled={Boolean(busy)}
                onChange={(e) => {
                  setModels((s) => ({ ...s, [p.id]: e.target.value }));
                  setStatus((s) => ({ ...s, [p.id]: "" }));
                }}
              >
                {p.models.map((m) => (
                  <option value={m.id} key={m.id}>
                    {m.name}
                  </option>
                ))}
              </GlassSelect>
            </label>
            <small>
              {p.id === "openrouter"
                ? "Zero-price routes only. Free limits still apply."
                : "Free-tier eligible models; account quotas and billing settings apply."}
            </small>
            <div className="provider-test-actions">
              <button
                type="button"
                className="flow-control"
                disabled={!p.configured || Boolean(busy)}
                data-hover-activate="false"
                title="A connection check consumes provider quota."
                onClick={() => test(p)}
              >
                <PlugZap />
                {busy === p.id ? "Testing…" : "Test connection"}
              </button>
              {busy === p.id && (
                <button
                  type="button"
                  className="flow-control"
                  onClick={() => controller.current?.abort()}
                >
                  Cancel
                </button>
              )}
              {p.configured && (
                <button
                  type="button"
                  className="flow-control"
                  aria-pressed={
                    config.provider === p.id &&
                    config.model === (models[p.id] || p.defaultModel)
                  }
                  disabled={Boolean(busy)}
                  onClick={() => {
                    setConfig({
                      provider: p.id,
                      model: models[p.id] || p.defaultModel,
                    });
                  }}
                >
                  Use in Study
                </button>
              )}
            </div>
            {status[p.id] && <p role="status">{status[p.id]}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}
