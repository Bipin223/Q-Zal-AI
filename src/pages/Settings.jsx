import LocalAdminWorkspace from "../components/LocalAdminWorkspace";
import GlassSelect from "../components/GlassSelect";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Camera,
  Eye,
  EyeOff,
  X,
  Bot,
  Mic,
  PlugZap,
  SlidersHorizontal,
  ChevronDown,
  Check,
  Cloud,
  Database,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Zap,
  Trash2,
  UserRound,
  Palette,
  ArrowUpRight,
  Info,
} from "lucide-react";
import AppShell from "../components/AppShell";
import SettingsPanel from "../components/SettingsPanel";
import AuthorIntro from "../components/AuthorIntro";
import ProfileCropper from "../components/ProfileCropper";
import { AuthorDetails, WebsiteDetails } from "../components/AboutSettings";
import AppearanceSettings from "../components/AppearanceSettings";
import { askAI, fetchModels, useAI } from "../ai";
import { useAuth } from "../auth";
import { clearStudySessions } from "../lib/study";
import { modelCheckPlan, verifyModelPlan } from "../lib/modelVerification";

function Provider({
  id,
  name,
  description,
  config,
  setConfig,
  show,
  setShow,
  status,
  clearKey,
  test,
  resetTest,
  checking,
}) {
  const keyField = id === "gemini" ? "geminiKey" : "groqKey";
  const modelField = id === "gemini" ? "geminiModel" : "groqModel";
  const active = config.provider === id;
  const catalog = config[`${id}Models`] || [];
  const models = catalog.filter((m) => m.verifiedAt);
  const [candidate, setCandidate] = useState("");
  useEffect(() => setCandidate(""), [config[keyField]]);
  const candidateModel = catalog.find((m) => m.id === candidate);
  const audioModels = config.groqAudioModels || [];
  const working =
    status[id] === "Fetching models…" ||
    status[id]?.startsWith("Testing model ");
  const selected = models.some((m) => m.id === config[modelField])
    ? config[modelField]
    : "";
  const modelHelp = `${models.length ? `${models.length} verified chat model${models.length === 1 ? "" : "s"} for this key. Only models that answered a test appear here.` : "No verified chat models yet. Test connection to discover and check one model."} Access and quota can change after a successful check. Account tier is not reported by model discovery. A model name containing “Pro” does not identify your billing plan.`;
  return (
    <div
      className={`provider-line ${active ? "selected" : ""}`}
      role="group"
      aria-labelledby={`${id}-provider-title`}
    >
      <div className="provider-identity">
        <span className="provider-logo">
          {id === "gemini" ? (
            <Sparkles aria-hidden="true" />
          ) : (
            <Zap aria-hidden="true" />
          )}
        </span>
        <div>
          <h3 id={`${id}-provider-title`}>{name}</h3>
          <p>{description}</p>
        </div>
      </div>
      <label className="default-provider" title={`Use ${name} by default`}>
        <input
          type="radio"
          name="default-ai-provider"
          aria-label={`Use ${name} by default`}
          checked={active}
          disabled={checking}
          data-hover-activate="false"
          onChange={() => setConfig((c) => ({ ...c, provider: id }))}
        />
        <span>
          {active ? (
            <>
              <Check aria-hidden="true" />
              Default
            </>
          ) : (
            "Make default"
          )}
        </span>
      </label>
      <div className="provider-fields">
        <div className="field">
          <label htmlFor={`${id}-key`}>
            <KeyRound aria-hidden="true" />
            API key
          </label>
          <div className="key-row">
            <input
              id={`${id}-key`}
              autoComplete="off"
              spellCheck="false"
              type={show[id] ? "text" : "password"}
              value={config[keyField]}
              onChange={(e) => {
                resetTest(id);
                setConfig((c) => ({ ...c, [keyField]: e.target.value }));
              }}
              placeholder={`Paste ${name} API key`}
            />
            <button
              type="button"
              className="provider-icon-control"
              aria-label={`${show[id] ? "Hide" : "Show"} ${name} API key`}
              title={show[id] ? "Hide key" : "Show key"}
              data-hover-activate="false"
              onClick={() => setShow((s) => ({ ...s, [id]: !s[id] }))}
            >
              {show[id] ? (
                <EyeOff aria-hidden="true" />
              ) : (
                <Eye aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="provider-icon-control danger"
              aria-label={`Clear ${name} API key`}
              title="Clear key"
              disabled={checking || !config[keyField]?.trim()}
              data-hover-activate="false"
              onClick={() => {
                resetTest(id);
                clearKey(id);
              }}
            >
              <X aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="field model-field">
          <label htmlFor={`${id}-model`}>
            <Bot aria-hidden="true" />
            Model
          </label>
          <GlassSelect
            id={`${id}-model`}
            aria-label={`${name} model`}
            value={selected}
            disabled={checking || !models.length}
            data-hover-activate="false"
            onChange={(e) => {
              resetTest(id);
              setConfig((c) => ({ ...c, [modelField]: e.target.value }));
            }}
          >
            <option value="" disabled>
              {models.length
                ? "Choose a verified model"
                : "Verify a model first"}
            </option>
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name === model.id
                  ? model.id
                  : `${model.name} · ${model.id}`}
              </option>
            ))}
          </GlassSelect>
        </div>
      </div>
      <div className="provider-footer">
        <button
          type="button"
          className="btn btn-outline"
          aria-label={`Test ${name} connection`}
          data-hover-activate="false"
          disabled={checking || !config[keyField]?.trim()}
          title="Checks use provider quota and may incur paid-account charges."
          onClick={() => test(id)}
        >
          <PlugZap aria-hidden="true" />
          {working ? "Testing…" : "Test connection"}
        </button>
        {working && (
          <button
            type="button"
            className="text-button"
            data-hover-activate="false"
            onClick={() => resetTest(id)}
          >
            Cancel
          </button>
        )}
        <span
          role="status"
          aria-live="polite"
          className={
            /^(Connected|Using)/.test(status[id] || "") ||
            (!status[id] && models.length)
              ? "success"
              : ""
          }
        >
          {status[id] ||
            (models.length
              ? `${models.length} verified model${models.length === 1 ? "" : "s"}`
              : "Not tested")}
        </span>
      </div>
      <details className="provider-options">
        <summary data-hover-activate="false">
          <SlidersHorizontal aria-hidden="true" />
          <span>Model options</span>
          {catalog.length > 0 && <small>{catalog.length} discovered</small>}
          <ChevronDown
            className="provider-options-chevron"
            aria-hidden="true"
          />
        </summary>
        <div className="provider-options-content">
          <p className="field-note">{modelHelp}</p>
          {catalog.length > 0 && (
            <div className="model-checker">
              <label htmlFor={`${id}-candidate`}>Model to check</label>
              <GlassSelect
                id={`${id}-candidate`}
                aria-label={`${name} model to check`}
                value={candidateModel ? candidate : ""}
                disabled={checking}
                onChange={(e) => setCandidate(e.target.value)}
              >
                <option value="" disabled>
                  Choose a model to check
                </option>
                {catalog.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} · {m.id}
                    {m.verifiedAt ? " · Verified" : ""}
                  </option>
                ))}
              </GlassSelect>
              {candidateModel && (
                <span className="field-note">
                  {candidateModel.verifiedAt
                    ? `Last successful check: ${new Date(candidateModel.verifiedAt).toLocaleString()}`
                    : candidateModel.checkError ||
                      "Not verified with this key."}
                </span>
              )}
              <p className="field-note">
                Discovery is not proof of access or a free plan. A candidate
                check uses quota and may incur paid-account charges.
              </p>
              <button
                type="button"
                className="btn btn-outline"
                aria-label={`Check ${name} selected model`}
                data-hover-activate="false"
                disabled={
                  checking || !candidateModel || !config[keyField]?.trim()
                }
                onClick={() => test(id, candidate)}
              >
                <PlugZap aria-hidden="true" />
                Check this model
              </button>
            </div>
          )}
          {id === "groq" && (
            <div className="field transcription-field">
              <label htmlFor="groq-transcription-model">
                <Mic aria-hidden="true" />
                Transcription model
              </label>
              <GlassSelect
                id="groq-transcription-model"
                aria-label="Groq transcription model"
                value={
                  audioModels.some(
                    (m) => m.id === config.groqTranscriptionModel,
                  )
                    ? config.groqTranscriptionModel
                    : ""
                }
                disabled={checking || !audioModels.length}
                onChange={(e) =>
                  setConfig((c) => ({
                    ...c,
                    groqTranscriptionModel: e.target.value,
                  }))
                }
              >
                <option value="" disabled>
                  {audioModels.length
                    ? "Choose a transcription model"
                    : "Fetch audio models first"}
                </option>
                {audioModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </GlassSelect>
              <span className="field-note">
                Used for voice input and recordings. Verified when transcribing.
              </span>
            </div>
          )}
        </div>
      </details>
    </div>
  );
}

const sections = [
  ["author", "Author", UserRound],
  ["ai", "API", KeyRound],
  ["profile", "Profile", UserRound],
  ["appearance", "Appearance", Palette],
  ["workspace", "Workspace", Database],
  ["drive", "Drive", Cloud],
  ["privacy", "Privacy", ShieldCheck],
  ["about", "About website", Info],
];

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const { config, setConfig, clearKey, activeKey, activeModel } = useAI();
  const [params, setParams] = useSearchParams();
  const validSection = (id) =>
    id === "overview" || sections.some(([value]) => value === id);
  const [remembered, setRemembered] = useState(() => {
    try {
      const saved = sessionStorage.getItem("qzal-settings-section");
      return validSection(saved) ? saved : "ai";
    } catch {
      return "ai";
    }
  });
  const requested = params.get("section");
  const section = validSection(requested) ? requested : remembered;
  useEffect(() => {
    setRemembered(section);
    try {
      sessionStorage.setItem("qzal-settings-section", section);
    } catch {}
  }, [section]);
  function chooseSection(id, toggle = true) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.set("section", toggle && section === id ? "overview" : id);
      return next;
    });
  }
  function sectionKeys(event, index) {
    const steps = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 };
    if (event.key in steps || event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? sections.length - 1
            : (index + steps[event.key] + sections.length) % sections.length;
      chooseSection(sections[next][0], false);
      document
        .getElementById(`settings-tab-${sections[next][0]}`)
        ?.focus({ preventScroll: true });
      document
        .getElementById(`settings-tab-${sections[next][0]}`)
        ?.scrollIntoView({
          block: "nearest",
          inline: "nearest",
          behavior: "smooth",
        });
    }
  }
  const [show, setShow] = useState({});
  const [status, setStatus] = useState({});
  const [checking, setChecking] = useState(false);
  const resolutionVersion = useRef(0),
    testBusy = useRef(false);
  const [name, setName] = useState(user?.name || "");
  const [cropImage, setCropImage] = useState(null);
  const fileRef = useRef(null);

  const testVersions = useRef({ gemini: 0, groq: 0 }),
    testControllers = useRef({}),
    alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      Object.values(testControllers.current).forEach((controller) =>
        controller.abort(),
      );
    };
  }, []);
  function resetTest(provider) {
    resolutionVersion.current++;
    testBusy.current = false;
    setChecking(false);
    for (const id of ["gemini", "groq"]) {
      testVersions.current[id]++;
      testControllers.current[id]?.abort();
    }
    setStatus((s) => ({
      ...s,
      ...Object.fromEntries(
        Object.entries(s)
          .filter(
            ([, value]) =>
              value === "Fetching models…" ||
              value?.startsWith("Testing model "),
          )
          .map(([id]) => [id, "Check cancelled."]),
      ),
      [provider]: "",
    }));
  }
  async function test(provider, requestedModel = "") {
    if (testBusy.current) return;
    const run = ++resolutionVersion.current;
    testBusy.current = true;
    setChecking(true);
    let expired = false;
    const current = () =>
      alive.current && resolutionVersion.current === run && !expired;
    const deadline = setTimeout(() => {
      if (!current()) return;
      expired = true;
      Object.values(testControllers.current).forEach((c) => c.abort());
      setStatus((s) =>
        Object.fromEntries(
          Object.entries(s).map(([id, value]) => [
            id,
            value === "Fetching models…" || value?.startsWith("Testing model ")
              ? "Connection check stopped after 30 seconds. The provider or network was slow; your key was not marked invalid. Retry or check one specific model."
              : value,
          ]),
        ),
      );
    }, 30000);
    try {
      const other = provider === "gemini" ? "groq" : "gemini";
      const providers = [
        provider,
        ...(!requestedModel && config[`${other}Key`]?.trim() ? [other] : []),
      ];
      for (const id of providers) {
        if (!current()) return;
        const result = await checkProvider(id, requestedModel, current);
        if (!current()) return;
        if (result) {
          if (!requestedModel) {
            setConfig((c) =>
              c[`${id}Key`]?.trim() !== config[`${id}Key`]?.trim()
                ? c
                : { ...c, provider: id },
            );
            if (id !== provider)
              setStatus((s) => ({
                ...s,
                [provider]: `Using ${id === "groq" ? "Groq" : "Gemini"} · ${result.model}. The first provider could not verify a model.`,
              }));
          }
          return;
        }
      }
    } finally {
      clearTimeout(deadline);
      if (alive.current && resolutionVersion.current === run) {
        testBusy.current = false;
        setChecking(false);
      }
    }
  }
  async function checkProvider(
    provider,
    requestedModel = "",
    workflowCurrent = () => true,
  ) {
    const version = ++testVersions.current[provider];
    testControllers.current[provider]?.abort();
    const controller = new AbortController();
    testControllers.current[provider] = controller;
    const current = () =>
      alive.current &&
      workflowCurrent() &&
      testVersions.current[provider] === version &&
      !controller.signal.aborted;
    const report = (value) => {
      if (current()) setStatus((s) => ({ ...s, [provider]: value }));
    };
    const keyField = `${provider}Key`,
      modelField = `${provider}Model`,
      modelsField = `${provider}Models`;
    const key = config[keyField]?.trim();
    if (!key) return report("Add a key first");
    report("Fetching models…");
    try {
      const cached =
        config[modelsField]?.length &&
        Date.now() - config[`${provider}ModelsFetchedAt`] < 120000;
      const discovered = cached
        ? {
            models: config[modelsField],
            audioModels: provider === "groq" ? config.groqAudioModels : [],
            fetchedAt: config[`${provider}ModelsFetchedAt`],
          }
        : await fetchModels({ provider, key, signal: controller.signal });
      if (!current()) return;
      const prior = config[modelsField] || [];
      const catalog = discovered.models.map((m) => ({
        ...prior.find((old) => old.id === m.id),
        ...m,
      }));
      const plan = modelCheckPlan(catalog, {
        provider,
        requestedModel,
        selectedModel: config[modelField],
      });
      const transcription = discovered.audioModels.some(
        (m) => m.id === config.groqTranscriptionModel,
      )
        ? config.groqTranscriptionModel
        : discovered.audioModels[0]?.id || "";
      setConfig((c) =>
        c[keyField]?.trim() !== key
          ? c
          : {
              ...c,
              [modelsField]: catalog,
              [modelField]: catalog.some(
                (m) => m.id === c[modelField] && m.verifiedAt,
              )
                ? c[modelField]
                : "",
              [`${provider}ModelsFetchedAt`]: discovered.fetchedAt,
              ...(provider === "groq"
                ? {
                    groqAudioModels: discovered.audioModels,
                    groqTranscriptionModel: transcription,
                  }
                : {}),
            },
      );
      if (!plan.length)
        return report(
          requestedModel
            ? "This model is no longer listed. Choose another under “Check another model”."
            : discovered.audioModels.length
              ? "Key accepted. Audio models found, but no compatible chat models are listed."
              : "Key accepted, but no compatible chat models are listed.",
        );
      const result = await verifyModelPlan(plan, {
        isCurrent: current,
        onAttempt: (model, index, total) =>
          report(`Testing model ${index}/${total} · ${model.id} · up to 8s…`),
        verify: (model) =>
          askAI({
            provider,
            model,
            key,
            signal: controller.signal,
            connectionTest: true,
            messages: [{ role: "user", content: "Reply with exactly: OK" }],
          }),
        onFailure: (model, error) => {
          const denied = [
            "MODEL_UNAVAILABLE",
            "PERMISSION_DENIED",
            "INVALID_KEY",
            "QUOTA_LIMIT",
            "EMPTY_RESPONSE",
          ].includes(error.code);
          setConfig((c) =>
            c[keyField]?.trim() !== key
              ? c
              : error.code === "INVALID_KEY"
                ? {
                    ...c,
                    [modelsField]: [],
                    [modelField]: "",
                    ...(provider === "groq"
                      ? { groqAudioModels: [], groqTranscriptionModel: "" }
                      : {}),
                  }
                : {
                    ...c,
                    [modelsField]: c[modelsField].map((m) =>
                      m.id === model.id
                        ? {
                            id: m.id,
                            name: m.name,
                            ...(!denied && m.verifiedAt
                              ? { verifiedAt: m.verifiedAt }
                              : {}),
                            checkError: error.message,
                            checkCode: error.code || "AI_ERROR",
                          }
                        : m,
                    ),
                    [modelField]:
                      denied && c[modelField] === model.id ? "" : c[modelField],
                  },
          );
        },
      });
      if (!result || !current()) return;
      setConfig((c) =>
        c[keyField]?.trim() !== key
          ? c
          : {
              ...c,
              [modelsField]: c[modelsField].map((m) =>
                m.id === result.model
                  ? { id: m.id, name: m.name, verifiedAt: Date.now() }
                  : m,
              ),
              [modelField]: result.model,
            },
      );
      report(
        `Connected · ${result.model}${result.attempted.length > 1 ? ` · ${result.attempted.length} checks` : ""}`,
      );
      return result;
    } catch (error) {
      if (!current()) return;
      if (["INVALID_KEY", "PERMISSION_DENIED"].includes(error.code))
        setConfig((c) =>
          c[keyField]?.trim() !== key
            ? c
            : {
                ...c,
                [modelsField]: [],
                [modelField]: "",
                [`${provider}ModelsFetchedAt`]: 0,
                ...(provider === "groq"
                  ? { groqAudioModels: [], groqTranscriptionModel: "" }
                  : {}),
              },
        );
      report(
        `${error.message}${["INVALID_KEY", "PERMISSION_DENIED", "QUOTA_LIMIT"].includes(error.code) ? " Checks for this provider stopped; fix the key, access, or quota before retrying." : requestedModel ? " No other models were tested. Choose another candidate or use Test connection for automatic selection." : ""}`,
      );
    }
  }

  function uploadAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return alert("Please choose an image file.");
    const reader = new FileReader();
    reader.onload = () => {
      setCropImage(reader.result);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function saveName() {
    const next = name.trim();
    if (next) updateProfile({ name: next });
  }

  const providerProps = {
    config,
    setConfig,
    show,
    setShow,
    status,
    clearKey,
    test,
    resetTest,
    checking,
  };

  return (
    <AppShell
      title="Settings"
      subtitle="A little about the author. A workspace that feels like you."
    >
      {cropImage && (
        <ProfileCropper
          src={cropImage}
          onClose={() => setCropImage(null)}
          onSave={(avatar) => {
            updateProfile({ avatar });
            setCropImage(null);
          }}
        />
      )}
      <div className="settings-minimal settings-hub">
        <AuthorIntro />
        <div
          className="settings-essential"
          aria-label="AI configuration summary"
        >
          <KeyRound aria-hidden="true" />
          <div>
            <b>
              {config.provider === "groq" ? "Groq" : "Gemini"} ·{" "}
              {activeModel
                ? "Model verified"
                : activeKey
                  ? "Choose a model"
                  : "Key not configured"}
            </b>
            <span>
              {activeModel ||
                "Open AI connections to get your study tools ready."}
            </span>
          </div>
          {section !== "ai" && (
            <button
              type="button"
              className="text-button accent"
              data-hover-activate="true"
              onClick={() => chooseSection("ai", false)}
            >
              Manage AI <ArrowUpRight aria-hidden="true" />
            </button>
          )}
        </div>
        <div
          className="settings-category-grid"
          role="tablist"
          aria-label="Settings sections"
          aria-orientation="horizontal"
        >
          {sections.map(([id, label, Icon], index) => (
            <button
              type="button"
              className="settings-category"
              role="tab"
              aria-label={label}
              key={id}
              id={`settings-tab-${id}`}
              aria-selected={section === id}
              aria-expanded={section === id}
              aria-controls="settings-panel"
              tabIndex={
                section === id || (section === "overview" && index === 0)
                  ? 0
                  : -1
              }
              data-hover-activate="true"
              onKeyDown={(event) => sectionKeys(event, index)}
              onClick={() => chooseSection(id)}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <SettingsPanel section={section}>
          {(shown) => (
            <>
              {shown === "author" && <AuthorDetails />}
              {shown === "about" && <WebsiteDetails />}

              {shown === "profile" && (
                <section className="settings-section profile-section">
                  <div className="section-label">
                    <UserRound />
                    <div>
                      <h2>Profile</h2>
                      <p>Your personal details and profile photo</p>
                    </div>
                  </div>
                  <div className="profile-content">
                    <div className="profile-editor">
                      <button
                        className="profile-photo"
                        onClick={() => fileRef.current?.click()}
                        aria-label="Upload profile picture"
                      >
                        {user?.avatar ? (
                          <img src={user.avatar} alt="Profile" />
                        ) : (
                          <span>{user?.name?.[0]?.toUpperCase() || "Q"}</span>
                        )}
                        <i>
                          <Camera />
                        </i>
                      </button>
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={uploadAvatar}
                        hidden
                      />
                      <div className="photo-copy">
                        <b>Profile picture</b>
                        <span>
                          JPG, PNG or WebP. Your photo stays in this browser.
                        </span>
                        <div>
                          <button
                            className="text-button accent"
                            onClick={() => fileRef.current?.click()}
                          >
                            Upload photo
                          </button>
                          {user?.avatar && (
                            <button
                              className="text-button danger"
                              onClick={() => updateProfile({ avatar: null })}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="profile-fields">
                      <div className="field">
                        <label htmlFor="display-name">Display name</label>
                        <div className="inline-save">
                          <input
                            id="display-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onBlur={saveName}
                          />
                          <button
                            className="btn btn-outline"
                            onClick={saveName}
                          >
                            Save
                          </button>
                        </div>
                      </div>
                      <div className="field">
                        <label htmlFor="profile-email">Email address</label>
                        <input
                          id="profile-email"
                          value={user?.email || ""}
                          disabled
                        />
                        <span className="field-note">
                          Email changes are unavailable in preview mode.
                        </span>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {shown === "appearance" && <AppearanceSettings />}

              {shown === "workspace" && (
                <section className="settings-section">
                  <div className="section-label">
                    <Database />
                    <div>
                      <h2>Workspace</h2>
                      <p>Academic structure and private storage</p>
                    </div>
                  </div>
                  <div className="preference-list">
                    <div>
                      <span>
                        <b>Program</b>
                        <small>
                          Used to organize courses and learning material
                        </small>
                      </span>
                      <strong>BCA</strong>
                    </div>
                    <div>
                      <span>
                        <b>Document storage</b>
                        <small>Files and OCR text stay in this browser</small>
                      </span>
                      <strong>Local</strong>
                    </div>
                  </div>
                  <LocalAdminWorkspace />
                </section>
              )}

              {shown === "ai" && (
                <section className="settings-section ai-section">
                  <div className="section-label">
                    <KeyRound />
                    <div>
                      <h2>AI providers</h2>
                      <p>Connect keys. Choose your models.</p>
                    </div>
                    <span className="privacy-note">
                      <ShieldCheck /> Session only
                    </span>
                  </div>
                  <div className="provider-list">
                    <Provider
                      {...providerProps}
                      id="gemini"
                      name="Google Gemini"
                      description="Multimodal document understanding"
                    />
                    <Provider
                      {...providerProps}
                      id="groq"
                      name="Groq"
                      description="Fast open-model inference"
                    />
                  </div>
                </section>
              )}

              {shown === "drive" && (
                <section className="settings-section">
                  <div className="section-label">
                    <Cloud />
                    <div>
                      <h2>Google Drive</h2>
                      <p>
                        Connect cloud storage for direct uploads and sharing
                      </p>
                    </div>
                  </div>
                  <div className="single-action">
                    <span>
                      Drive links work now. Direct uploads require Google OAuth
                      configuration.
                    </span>
                    <button className="btn btn-outline" disabled>
                      Connect Drive
                    </button>
                  </div>
                </section>
              )}

              {shown === "privacy" && (
                <section className="settings-section danger-zone">
                  <div className="section-label">
                    <Trash2 />
                    <div>
                      <h2>Data and privacy</h2>
                      <p>
                        Remove learning activity and API keys from this browser
                      </p>
                    </div>
                  </div>
                  <div className="single-action">
                    <span>
                      This permanently clears local assessments, attempts,
                      mistakes, study sessions, and session keys. Documents and
                      appearance preferences remain.
                    </span>
                    <button
                      className="btn btn-outline danger"
                      onClick={async () => {
                        if (confirm("Clear local Q-Zal learning data?")) {
                          try {
                            await clearStudySessions();
                          } catch {
                            alert(
                              "Could not clear study sessions. Please try again.",
                            );
                            return;
                          }
                          [
                            "qzal-assessments",
                            "qzal-attempts",
                            "qzal-mistakes",
                          ].forEach((key) => localStorage.removeItem(key));
                          sessionStorage.removeItem("qzal-ai-config");
                          location.reload();
                        }
                      }}
                    >
                      Clear local data
                    </button>
                  </div>
                </section>
              )}
            </>
          )}
        </SettingsPanel>
      </div>
    </AppShell>
  );
}
