import GlassSelect from "../components/GlassSelect";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FileText,
  Plus,
  Video,
  Headphones,
  Mic,
  Cloud,
  Bot,
  ArrowLeft,
  ExternalLink,
  Save,
  Download,
  Trash2,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import AppShell from "../components/AppShell";
import StudyImport from "../components/StudyImport";
import { listDocuments, removeDocument, saveDocument } from "../lib/documents";
import { downloadText } from "../lib/study";
const courses = {
  1: [
    "C Programming",
    "Digital Logic",
    "Mathematics I",
    "Society and Technology",
    "English I",
  ],
  2: [
    "Data Structures and Algorithms",
    "Microprocessor and Computer Architecture",
    "Mathematics II",
    "Financial Accounting",
    "English II",
  ],
  3: [
    "Object-Oriented Programming in Java",
    "Web Technology",
    "System Analysis and Design",
    "Probability and Statistics",
    "Data Communication",
  ],
  4: [
    "Database Management Systems",
    "Operating Systems",
    "Numerical Methods",
    "Software Engineering",
    "Scripting Language",
  ],
  5: [
    "MIS and E-Business",
    "DotNet Technology",
    "Computer Networking",
    "Introduction to Management",
    "Computer Graphics and Animation",
  ],
  6: [
    "Mobile Programming",
    "Distributed System",
    "Applied Economics",
    "Advanced Java Programming",
    "Network Programming",
  ],
  7: [
    "Cyber Law and Professional Ethics",
    "Cloud Computing",
    "Internship",
    "Elective I",
    "Elective II",
  ],
  8: [
    "Operations Research",
    "Project Work",
    "Elective III",
    "Elective IV",
    "Elective V",
  ],
};

const importTools = [
  ["file", "Document", FileText],
  ["text", "Paste text", Plus],
  ["youtube", "YouTube", Video],
  ["audio", "Voice note", Headphones],
  ["record", "Record", Mic],
  ["drive", "Drive link", Cloud],
];
const type = (d) =>
  /\.docx$/i.test(d.file?.name || "")
    ? "Word"
    : /\.pptx$/i.test(d.file?.name || "")
      ? "Slides"
      : d.source === "drive"
        ? "Drive"
        : d.source === "youtube"
          ? "YouTube"
          : d.source === "audio" || d.source === "record"
            ? "Audio"
            : d.mime?.includes("pdf")
              ? "PDF"
              : d.mime?.startsWith("image")
                ? "Image"
                : "Text";
function safeLink(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}
function DriveImport({ onClose, onAdded }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    ref.current.showModal();
  }, []);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const f = new FormData(e.currentTarget),
        url = safeLink(f.get("url"));
      if (
        !url ||
        !["drive.google.com", "docs.google.com"].includes(new URL(url).hostname)
      )
        throw new Error("Use an HTTPS Google Drive or Google Docs link.");
      if (!f.get("title").trim()) throw new Error("Give this source a title.");
      const d = {
        id: crypto.randomUUID(),
        title: f.get("title").trim(),
        text: f.get("text").trim(),
        program: "BCA",
        semester: 1,
        course: "General study",
        unit: "",
        source: "drive",
        driveUrl: url,
        url,
        mime: "drive",
        file: null,
        size: 0,
        createdAt: Date.now(),
      };
      await saveDocument(d);
      await onAdded(d);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      className="study-import-dialog"
      aria-label="Add Drive source"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <form onSubmit={submit}>
        <div className="study-import-head">
          <div>
            <h2>Drive link</h2>
            <p>
              Save a reference. Paste its text if you want to study it with AI.
            </p>
          </div>
          <button
            type="button"
            className="study-icon"
            aria-label="Close Drive import"
            disabled={busy}
            onClick={onClose}
          >
            <X />
          </button>
        </div>
        <label className="study-field">
          Title
          <input name="title" required maxLength={180} />
        </label>
        <label className="study-field">
          Drive URL
          <input
            name="url"
            type="url"
            required
            placeholder="https://drive.google.com/…"
          />
        </label>
        <label className="study-field">
          Source text
          <textarea
            name="text"
            rows={6}
            maxLength={200000}
            placeholder="Optional: paste the document text for AI study."
          />
        </label>
        <p className="study-muted">
          A link does not automatically extract private Drive content. Your
          access settings stay unchanged.
        </p>
        {error && (
          <p role="alert" className="study-feedback">
            {error}
          </p>
        )}
        <div className="study-import-footer">
          <button
            type="button"
            className="btn btn-outline"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="btn btn-primary"
            disabled={busy}
            data-hover-activate="false"
          >
            <Save />
            {busy ? "Saving…" : "Save source"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
export default function Documents() {
  const [params, setParams] = useSearchParams();
  const sourceId = params.get("source") || "";
  const [docs, setDocs] = useState([]),
    [importKind, setImportKind] = useState(null),
    [query, setQuery] = useState(""),
    [semesterFilter, setSemesterFilter] = useState("all"),
    [draft, setDraft] = useState(null),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [sourceUrl, setSourceUrl] = useState("");
  const selected = docs.find((d) => d.id === sourceId),
    draftRef = useRef(null),
    alive = useRef(true);
  const dirty = Boolean(
    selected &&
    draft &&
    ["title", "text", "semester", "course", "unit"].some(
      (k) => String(draft[k] ?? "") !== String(selected[k] ?? ""),
    ),
  );
  draftRef.current = { dirty };
  const from = params.get("from") || "general",
    back = `/assistant${from !== "general" ? `?source=${encodeURIComponent(from)}` : ""}`;
  async function load() {
    try {
      const data = await listDocuments();
      if (alive.current) setDocs(data);
    } catch {
      if (alive.current)
        setMessage("Could not load local sources. Check browser storage.");
    }
  }
  useEffect(() => {
    alive.current = true;
    load();
    const refresh = () => load();
    window.addEventListener("qzal-documents-changed", refresh);
    return () => {
      alive.current = false;
      window.removeEventListener("qzal-documents-changed", refresh);
    };
  }, []);
  useEffect(() => {
    setDraft(
      selected
        ? {
            title: selected.title || "",
            text: selected.text || "",
            semester: selected.semester ?? 1,
            course: selected.course || "General study",
            unit: selected.unit || "",
          }
        : null,
    );
  }, [selected?.id, selected?.updatedAt]);
  useEffect(() => {
    const requested = params.get("add");
    if (importTools.some(([id]) => id === requested)) setImportKind(requested);
  }, [params.get("add")]);
  useEffect(() => {
    if (!selected) {
      setSourceUrl("");
      return;
    }
    if (selected.file) {
      const u = URL.createObjectURL(selected.file);
      setSourceUrl(u);
      return () => URL.revokeObjectURL(u);
    }
    setSourceUrl(safeLink(selected.driveUrl || selected.url));
  }, [selected?.id, selected?.file, selected?.url, selected?.driveUrl]);
  useEffect(() => {
    const warn = (e) => {
      if (draftRef.current?.dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
  const filtered = useMemo(
    () =>
      docs.filter(
        (d) =>
          (semesterFilter === "all" || String(d.semester) === semesterFilter) &&
          `${d.title || ""} ${d.course || ""} ${d.unit || ""} ${type(d)}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [docs, query, semesterFilter],
  );
  function select(id) {
    if (id === sourceId || busy) return;
    if (dirty && !confirm("Discard unsaved source changes?")) return;
    setMessage("");
    setParams(
      (previous) => {
        const p = new URLSearchParams(previous);
        p.set("source", id);
        p.delete("add");
        return p;
      },
      { replace: true },
    );
  }
  function closeImport() {
    setImportKind(null);
    if (params.has("add"))
      setParams(
        (previous) => {
          const p = new URLSearchParams(previous);
          p.delete("add");
          return p;
        },
        { replace: true },
      );
  }
  async function added(doc) {
    await load();
    setImportKind(null);
    setQuery("");
    setSemesterFilter("all");
    setParams(
      (previous) => {
        const p = new URLSearchParams(previous);
        p.set("source", doc.id);
        p.delete("add");
        return p;
      },
      { replace: true },
    );
    setMessage("Source saved. Review its text, then choose Study with AI.");
  }
  async function save() {
    if (!selected || !draft || busy) return;
    if (!draft.title.trim()) {
      setMessage("Give the source a title.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await saveDocument({
        ...selected,
        ...draft,
        title: draft.title.trim(),
        semester: Number(draft.semester),
        updatedAt: Date.now(),
      });
      await load();
      setMessage("Source and organization saved. AI will use this text.");
    } catch {
      setMessage("Could not save this source. Your draft is still here.");
    } finally {
      setBusy(false);
    }
  }
  async function del(doc) {
    if (
      busy ||
      !confirm(`Delete ${doc.title}? Its saved study history is not deleted.`)
    )
      return;
    setBusy(true);
    try {
      await removeDocument(doc.id);
      if (doc.id === sourceId)
        setParams(
          (previous) => {
            const p = new URLSearchParams(previous);
            p.delete("source");
            return p;
          },
          { replace: true },
        );
      await load();
      setMessage("Source deleted.");
    } catch {
      setMessage("Could not delete this source.");
    } finally {
      setBusy(false);
    }
  }
  const canStudy = Boolean(selected?.text?.trim() && !dirty && !busy);
  const guard = (e) => {
    if (!canStudy) {
      e.preventDefault();
      setMessage(
        dirty
          ? "Save your edits before studying this source."
          : "Add and save source text first, or use General chat.",
      );
    }
  };
  const edit = (key, value) =>
    setDraft((current) => ({ ...current, [key]: value }));
  return (
    <AppShell
      className="source-library"
      title="My documents"
      subtitle="Add → review → organize → study."
      actions={
        <Link
          className="btn btn-outline"
          to={back}
          data-hover-activate={dirty ? "false" : "true"}
          onClick={(e) => {
            if (
              dirty &&
              !confirm("Discard unsaved source changes and return to chat?")
            )
              e.preventDefault();
          }}
        >
          <ArrowLeft />
          Back to chat
        </Link>
      }
    >
      <nav className="library-import-tools" aria-label="Import sources">
        <span>Import</span>
        {importTools.map(([kind, label, Icon]) => (
          <button
            type="button"
            className="flow-control"
            key={kind}
            disabled={busy}
            data-hover-activate="false"
            onClick={() => setImportKind(kind)}
          >
            <Icon />
            {label}
          </button>
        ))}
      </nav>
      {message && (
        <div className="library-message" role="status">
          {message}
        </div>
      )}
      <section className="library-toolbar">
        <label className="library-search">
          <Search />
          <input
            aria-label="Search sources"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sources…"
          />
        </label>
        <GlassSelect
          aria-label="Filter semester"
          value={semesterFilter}
          onChange={(e) => setSemesterFilter(e.target.value)}
        >
          <option value="all">All semesters</option>
          {Object.keys(courses).map((s) => (
            <option key={s} value={s}>
              Semester {s}
            </option>
          ))}
        </GlassSelect>
        <span className="study-muted">
          {filtered.length} source{filtered.length === 1 ? "" : "s"} · local
        </span>
      </section>
      <section className="library-layout">
        <div className="document-list">
          {!filtered.length && (
            <div className="empty-library">
              <FileText />
              <b>
                {docs.length ? "No matching sources" : "Your source library"}
              </b>
              <p>
                {docs.length
                  ? "Try another search or semester."
                  : "Import a source, review its text, then take it into Chat, Notes, Podcast, or Quiz."}
              </p>
              {!docs.length && (
                <button
                  type="button"
                  className="btn btn-primary"
                  data-hover-activate="false"
                  onClick={() => setImportKind("file")}
                >
                  <Plus />
                  Add source
                </button>
              )}
            </div>
          )}
          {filtered.map((doc) => (
            <article
              className={`document-card ${sourceId === doc.id ? "selected" : ""}`}
              key={doc.id}
            >
              <button
                type="button"
                className="document-open"
                aria-label={`Review ${doc.title}`}
                aria-pressed={sourceId === doc.id}
                disabled={busy}
                data-hover-activate={dirty ? "false" : "true"}
                onClick={() => select(doc.id)}
              >
                <span className="document-type">{type(doc)}</span>
                <span>
                  <strong>{doc.title}</strong>
                  <small>
                    {doc.course || "General study"} · S{doc.semester || 1}
                  </small>
                  <small>
                    {doc.text?.trim()
                      ? `${doc.text.trim().split(/\s+/).length} words`
                      : "Needs source text"}
                  </small>
                </span>
              </button>
              <button
                className="document-delete"
                type="button"
                data-hover-activate="false"
                aria-label={`Delete ${doc.title}`}
                disabled={busy}
                onClick={() => del(doc)}
              >
                <Trash2 />
              </button>
            </article>
          ))}
        </div>
        <aside className="document-viewer">
          {!selected ? (
            <div className="viewer-placeholder">
              <FileText />
              <b>{sourceId ? "Source unavailable" : "Review a source"}</b>
              <p>
                {sourceId
                  ? "It may have been removed from this browser. Choose another source."
                  : "Choose a source on the left to see its original and prepare the text for AI."}
              </p>
              <Link className="flow-link" to={back}>
                <Bot />
                General chat
              </Link>
            </div>
          ) : (
            <>
              <div className="viewer-head">
                <div>
                  <span>
                    {type(selected)} · Semester {selected.semester}
                  </span>
                  <h2>{selected.title}</h2>
                </div>
                <div>
                  <Link
                    className="btn btn-primary"
                    to={`/assistant?source=${encodeURIComponent(selected.id)}`}
                    aria-disabled={!canStudy}
                    data-hover-activate={canStudy ? "true" : "false"}
                    onClick={guard}
                  >
                    <Bot />
                    Study with AI
                  </Link>
                  {sourceUrl && (
                    <a
                      className="flow-link"
                      href={sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-hover-activate="false"
                    >
                      <ExternalLink />
                      Original
                    </a>
                  )}
                  <button
                    type="button"
                    className="flow-control"
                    disabled={!selected.text}
                    data-hover-activate="false"
                    onClick={() =>
                      downloadText(selected.text, selected.title, "txt")
                    }
                  >
                    <Download />
                    Text
                  </button>
                </div>
              </div>
              <details className="source-preview">
                <summary data-hover-activate="true">
                  <FileText />
                  Original preview
                </summary>
                {selected.file && selected.mime?.startsWith("image/") ? (
                  <img
                    className="source-image"
                    src={sourceUrl}
                    alt={selected.title}
                  />
                ) : selected.file && selected.mime?.includes("pdf") ? (
                  <iframe
                    className="pdf-frame"
                    src={sourceUrl}
                    title={`Original ${selected.title}`}
                  />
                ) : selected.file && selected.mime?.startsWith("audio/") ? (
                  <audio
                    controls
                    src={sourceUrl}
                    aria-label={`Audio source: ${selected.title}`}
                  />
                ) : (
                  <p className="study-muted">
                    {selected.source === "drive"
                      ? "Drive references open at their original link; paste source text below for AI."
                      : selected.source === "youtube"
                        ? "Open the original video above; its reviewed transcript is below."
                        : "The source text is available below."}
                  </p>
                )}
              </details>
              <details className="source-organization">
                <summary data-hover-activate="true">
                  <SlidersHorizontal />
                  Organization
                </summary>
                {draft && (
                  <div className="form-grid">
                    <label className="field full">
                      Title
                      <input
                        aria-label="Source title"
                        disabled={busy}
                        value={draft.title}
                        maxLength={180}
                        onChange={(e) => edit("title", e.target.value)}
                      />
                    </label>
                    <label className="field">
                      Program
                      <input value="BCA" disabled />
                    </label>
                    <label className="field">
                      Semester
                      <GlassSelect
                        aria-label="Source semester"
                        disabled={busy}
                        value={draft.semester}
                        onChange={(e) => {
                          edit("semester", Number(e.target.value));
                          edit("course", "General study");
                        }}
                      >
                        {Object.keys(courses).map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </GlassSelect>
                    </label>
                    <label className="field full">
                      Course
                      <GlassSelect
                        aria-label="Source course"
                        disabled={busy}
                        value={draft.course}
                        onChange={(e) => edit("course", e.target.value)}
                      >
                        {[
                          ...new Set([
                            "General study",
                            ...(courses[draft.semester] || []),
                            draft.course,
                          ]),
                        ].map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </GlassSelect>
                    </label>
                    <label className="field full">
                      Unit
                      <input
                        aria-label="Source unit"
                        disabled={busy}
                        value={draft.unit}
                        onChange={(e) => edit("unit", e.target.value)}
                      />
                    </label>
                  </div>
                )}
              </details>
              <div className="ocr-editor">
                <div>
                  <strong>Source text</strong>
                  <span>
                    Review and correct before studying.{" "}
                    {dirty
                      ? "Unsaved changes."
                      : "This saved text grounds your AI answers."}
                  </span>
                </div>
                <textarea
                  aria-label="Source text editor"
                  value={draft?.text || ""}
                  disabled={busy}
                  maxLength={200000}
                  onChange={(e) => edit("text", e.target.value)}
                  placeholder="Paste or correct source text here…"
                />
                <div className="source-save-row">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busy || !dirty}
                    data-hover-activate="false"
                    onClick={save}
                  >
                    <Save />
                    {busy ? "Saving…" : "Save source"}
                  </button>
                  {dirty && (
                    <button
                      type="button"
                      className="flow-control"
                      data-hover-activate="false"
                      disabled={busy}
                      onClick={() =>
                        setDraft({
                          title: selected.title || "",
                          text: selected.text || "",
                          semester: selected.semester ?? 1,
                          course: selected.course || "General study",
                          unit: selected.unit || "",
                        })
                      }
                    >
                      Discard
                    </button>
                  )}
                  <span className="study-muted">
                    Chat · Notes · Podcast · Quiz use the same saved source.
                  </span>
                </div>
              </div>
            </>
          )}
        </aside>
      </section>
      {importKind === "drive" ? (
        <DriveImport onClose={closeImport} onAdded={added} />
      ) : (
        importKind && (
          <StudyImport
            initialKind={importKind}
            saveLabel="Save source"
            onClose={closeImport}
            onAdded={added}
          />
        )
      )}
    </AppShell>
  );
}
