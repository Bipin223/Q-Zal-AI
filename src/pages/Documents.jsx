import AddResourceMenu, { IMPORT_KINDS } from "../components/AddResourceMenu";
import { SEMESTER_SUBJECTS, unitNumber } from "../lib/library/semesterGuide";
import SemesterPack from "../components/SemesterPack";
import { packFileUrl } from "../lib/library/semesterPack";
import { persistSourceQuestions } from "../lib/library/sourceBank";
import { unitsFor, isDBMS } from "../lib/planner/syllabusMap";
import GlassSelect from "../components/GlassSelect";
import QuickMenu from "../components/QuickMenu";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FileText,
  FolderOpen,
  BookOpen,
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
import {
  CURRICULA,
  COURSE_STRUCTURES,
  MATERIAL_KINDS,
  curriculumOf,
  materialLabel,
} from "../lib/library/curriculum";
import ReadingProgress, {
  ReadingNext,
  useReading,
} from "../components/ReadingProgress";
import SourceQuestions from "../components/SourceQuestions";
import LibraryPractice from "../components/LibraryPractice";
import { progressFor, STATE_LABELS } from "../lib/library/progress";
const courses = COURSE_STRUCTURES["tu-2018"];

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
            <span className="import-local">Local reference</span>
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
            rows={4}
            maxLength={200000}
            placeholder="Optional: paste the document text for AI study."
          />
        </label>
        <details className="import-help">
          <summary>Link privacy</summary>
          <p>
            Private Drive content is not extracted automatically. Access
            settings stay unchanged. Paste source text to use it in study tools.
          </p>
        </details>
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
  const reading = useReading();
  const sourceId = params.get("source") || "";
  const [docs, setDocs] = useState([]),
    [importKind, setImportKind] = useState(null),
    [query, setQuery] = useState(""),
    [semesterFilter, setSemesterFilter] = useState("all"),
    [curriculumFilter, setCurriculumFilter] = useState("tu-2018"),
    [courseFilter, setCourseFilter] = useState("all"),
    [kindFilter, setKindFilter] = useState("all"),
    [sortOrder, setSortOrder] = useState("recent"),
    [practice, setPractice] = useState(null),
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
    [
      "title",
      "text",
      "semester",
      "course",
      "unit",
      "curriculumId",
      "materialKind",
      "examYear",
      "syllabusUnitId",
    ].some(
      (k) =>
        String(draft[k] ?? "") !==
        String(
          selected[k] ??
            (k === "curriculumId"
              ? "tu-2018"
              : k === "materialKind"
                ? "reference"
                : ""),
        ),
    ),
  );
  draftRef.current = { dirty };
  const from = params.get("from") || "general",
    back =
      params.get("placement") === "library"
        ? `/dashboard?${new URLSearchParams({ curriculum: params.get("curriculum") || "tu-2018", semester: params.get("semester") || "6", ...(params.get("course") ? { subject: params.get("course") } : {}) })}`
        : `/assistant${from !== "general" ? `?source=${encodeURIComponent(from)}` : ""}`;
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
            curriculumId: curriculumOf(selected),
            materialKind: selected.materialKind || "reference",
            examYear: selected.examYear || "",
            syllabusUnitId: selected.syllabusUnitId || "",
          }
        : null,
    );
  }, [selected?.id, selected?.updatedAt]);
  useEffect(() => {
    if (selected && curriculumOf(selected) !== curriculumFilter) {
      setCurriculumFilter(curriculumOf(selected));
      setCourseFilter("all");
      setKindFilter("all");
    }
  }, [selected?.id]);
  function chooseCurriculum(value) {
    if (
      dirty &&
      !confirm("Discard unsaved source changes and switch curriculum?")
    )
      return;
    setCurriculumFilter(value);
    setCourseFilter("all");
    setKindFilter("all");
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.delete("source");
        next.delete("study");
        return next;
      },
      { replace: true },
    );
  }
  useEffect(() => {
    const requested = params.get("add");
    if (IMPORT_KINDS.includes(requested)) setImportKind(requested);
  }, [params.get("add")]);
  useEffect(() => {
    if (!selected) {
      setSourceUrl("");
      return;
    }
    if (selected.file instanceof Blob) {
      const u = URL.createObjectURL(selected.file);
      setSourceUrl(u);
      return () => URL.revokeObjectURL(u);
    }
    setSourceUrl(
      packFileUrl(selected.catalogFileUrl) ||
        safeLink(selected.driveUrl || selected.url),
    );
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
  useEffect(() => {
    const target = params.get("study");
    if (!selected || !["reading", "questions"].includes(target)) return;
    const timer = setTimeout(() => {
      const panel = document.querySelector(
        target === "reading" ? ".reading-panel" : ".source-questions",
      );
      if (panel) panel.open = true;
      panel?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [selected?.id, params.get("study")]);
  const filtered = useMemo(
    () =>
      docs
        .filter(
          (d) =>
            curriculumOf(d) === curriculumFilter &&
            (semesterFilter === "all" ||
              String(d.semester) === semesterFilter) &&
            (courseFilter === "all" || d.course === courseFilter) &&
            (kindFilter === "all" ||
              (d.materialKind || "reference") === kindFilter) &&
            `${d.title || ""} ${d.course || ""} ${d.unit || ""} ${d.examYear || ""} ${materialLabel(d.materialKind)} ${type(d)}`
              .toLowerCase()
              .includes(query.toLowerCase()),
        )
        .sort((a, b) =>
          sortOrder === "title"
            ? String(a.title).localeCompare(String(b.title))
            : sortOrder === "semester"
              ? Number(a.semester) - Number(b.semester) ||
                String(a.course).localeCompare(String(b.course)) ||
                b.createdAt - a.createdAt
              : (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt),
        ),
    [
      docs,
      query,
      semesterFilter,
      curriculumFilter,
      courseFilter,
      kindFilter,
      sortOrder,
    ],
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
    // Only an explicit "Add" action from a selected folder supplies placement;
    // browse filters and PDF content never silently classify assessment scope.
    const requestedCurriculum = params.get("curriculum"),
      requestedSemester = Number(params.get("semester"));
    const placement =
      params.get("placement") === "library" &&
      CURRICULA.some((c) => c.id === requestedCurriculum) &&
      Number.isInteger(requestedSemester) &&
      requestedSemester >= 1 &&
      requestedSemester <= 8;
    const requestedCourse = params.get("course");
    const placedCourse = COURSE_STRUCTURES[requestedCurriculum]?.[
      requestedSemester
    ]?.includes(requestedCourse)
      ? requestedCourse
      : "General study";
    const mappedSubject =
      requestedSemester === 6 && requestedCurriculum === "tu-2018"
        ? SEMESTER_SUBJECTS.find((s) => s.name === placedCourse)
        : null;
    const placedUnit = unitNumber(params.get("unit"), mappedSubject);
    doc = {
      ...doc,
      curriculumId: curriculumFilter,
      semester:
        semesterFilter === "all" ? doc.semester : Number(semesterFilter),
      // A library filter is not an assessment subject classification.
      course: doc.course || "General study",
      materialKind: kindFilter === "all" ? "reference" : kindFilter,
      questions: doc.questions || [],
      ...(placement
        ? {
            curriculumId: requestedCurriculum,
            semester: requestedSemester,
            course: placedCourse,
            unit: placedUnit
              ? `Unit ${placedUnit} · ${mappedSubject.units[placedUnit - 1]}`
              : "",
          }
        : {}),
    };
    await saveDocument(doc);
    await load();
    setImportKind(null);
    setQuery("");
    setSemesterFilter("all");
    setCourseFilter("all");
    setParams(
      (previous) => {
        const p = new URLSearchParams(previous);
        p.set("source", doc.id);
        p.delete("add");
        return p;
      },
      { replace: true },
    );
    setMessage(
      "Source saved. Confirm its course in Organization and review questions before assessment use.",
    );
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
      const next = {
        ...selected,
        ...draft,
        title: draft.title.trim(),
        semester: Number(draft.semester),
        updatedAt: Date.now(),
        extraction: selected.extraction
          ? {
              ...selected.extraction,
              textEdited:
                selected.extraction.textEdited || draft.text !== selected.text,
            }
          : null,
      };
      await persistSourceQuestions(next, selected.questions || [], selected);
      await load();
      setMessage("Source and organization saved. Question mappings refreshed.");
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
      title="Manage resources"
      subtitle=""
      actions={
        <Link
          className="btn btn-outline"
          to={back}
          data-hover-activate={dirty ? "false" : "true"}
          onClick={(e) => {
            if (dirty && !confirm("Discard unsaved source changes?"))
              e.preventDefault();
          }}
        >
          <ArrowLeft />
          {params.get("placement") === "library" ? "Library" : "Chat"}
        </Link>
      }
    >
      {params.get("placement") === "library" && (
        <p className="workspace-placement">
          <FolderOpen />
          Semester {params.get("semester")} ·{" "}
          {params.get("course") || "General"}
          {params.get("unit") ? ` · ${params.get("unit")}` : ""}
        </p>
      )}
      <div className="material-add-row">
        <AddResourceMenu
          disabled={busy}
          onChoose={(kind) => setImportKind(kind)}
        />
      </div>
      {message && (
        <div className="library-message" role="status">
          {message}
        </div>
      )}
      <SemesterPack
        locked={dirty}
        documents={docs}
        initiallyOpen={params.get("pack") === "semester6"}
        initialSubject={params.get("packSubject") || "all"}
        onAdded={(doc) => {
          load();
          setQuery("");
          setSemesterFilter("all");
          setCourseFilter("all");
          setKindFilter("all");
          setParams({ source: doc.id });
        }}
      />
      <details className="learner-details semester-browser">
        <summary>
          <FileText /> Browse semesters{" "}
          <small>
            {CURRICULA.find((c) => c.id === curriculumFilter)?.name}
          </small>
        </summary>
        <section
          className="semester-library"
          aria-label="Semester study library"
        >
          <div className="semester-library-head">
            <GlassSelect
              aria-label="Library curriculum"
              value={curriculumFilter}
              onChange={(e) => chooseCurriculum(e.target.value)}
            >
              {CURRICULA.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </GlassSelect>
            <a
              className="flow-link"
              href={CURRICULA.find((c) => c.id === curriculumFilter).url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink /> Syllabus
            </a>
            <button
              type="button"
              className="flow-control"
              data-hover-activate="false"
              disabled={dirty || !filtered.length}
              onClick={() => setPractice("all")}
            >
              <FileText /> Practice set
            </button>
          </div>
          <nav className="semester-chips" aria-label="Choose semester">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={semesterFilter === String(n)}
                data-hover-activate="false"
                onClick={() => {
                  setSemesterFilter(
                    semesterFilter === String(n) ? "all" : String(n),
                  );
                  setCourseFilter("all");
                }}
              >
                <b>S{n}</b>
                <small>
                  {
                    docs.filter(
                      (d) =>
                        curriculumOf(d) === curriculumFilter &&
                        Number(d.semester) === n,
                    ).length
                  }{" "}
                  materials
                </small>
              </button>
            ))}
          </nav>
        </section>
      </details>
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
          onChange={(e) => {
            setSemesterFilter(e.target.value);
            setCourseFilter("all");
          }}
        >
          <option value="all">All semesters</option>
          {Object.keys(courses).map((s) => (
            <option key={s} value={s}>
              Semester {s}
            </option>
          ))}
        </GlassSelect>
        <QuickMenu
          className="material-filter-menu"
          Icon={SlidersHorizontal}
          label={`Filters${courseFilter !== "all" || kindFilter !== "all" ? " · active" : ""}`}
        >
          <label>
            Subject
            <GlassSelect
              aria-label="Filter subject"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
            >
              <option value="all">All subjects</option>
              {[
                ...new Set([
                  ...(semesterFilter === "all"
                    ? Object.values(COURSE_STRUCTURES[curriculumFilter]).flat()
                    : COURSE_STRUCTURES[curriculumFilter][semesterFilter]),
                  ...docs
                    .filter(
                      (d) =>
                        curriculumOf(d) === curriculumFilter &&
                        (semesterFilter === "all" ||
                          String(d.semester) === semesterFilter),
                    )
                    .map((d) => d.course)
                    .filter(Boolean),
                ]),
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </GlassSelect>
          </label>
          <label>
            Material type
            <GlassSelect
              aria-label="Filter material kind"
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value)}
            >
              <option value="all">All materials</option>
              {MATERIAL_KINDS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </GlassSelect>
          </label>
          <label>
            Sort by
            <GlassSelect
              aria-label="Sort materials"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="recent">Recently updated</option>
              <option value="title">Title A–Z</option>
              <option value="semester">Semester & subject</option>
            </GlassSelect>
          </label>
          <button
            type="button"
            className="flow-control"
            onClick={() => {
              setCourseFilter("all");
              setKindFilter("all");
              setSortOrder("recent");
            }}
          >
            Reset filters
          </button>
        </QuickMenu>
        <span className="study-muted">
          {filtered.length} source{filtered.length === 1 ? "" : "s"} · local
        </span>
      </section>
      {(semesterFilter !== "all" ||
        courseFilter !== "all" ||
        kindFilter !== "all") && (
        <small className="library-import-hint">
          Filters only change this view. Set a material’s course in
          Organization.
        </small>
      )}
      {filtered.length > 0 && (
        <details className="learner-details library-reading-queue">
          <summary>
            <BookOpen /> Reading queue & checkpoints
          </summary>
          <ReadingNext documents={filtered} />
        </details>
      )}
      <section className="library-layout">
        <div className="document-list">
          {!filtered.length && (
            <div className="empty-library">
              <FileText />
              <b>
                {docs.length
                  ? "No matching sources"
                  : "Add your first material"}
              </b>
              <p>
                {docs.length
                  ? "Try another search or semester."
                  : "Upload a document, check its text, then save."}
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
                    {doc.course || "General study"} · S{doc.semester || 1} ·{" "}
                    {materialLabel(doc.materialKind)}
                  </small>
                  <small className="material-reading-state">
                    {
                      STATE_LABELS[
                        progressFor(reading.records, reading.id, doc.id).status
                      ]
                    }
                    {doc.examYear ? ` · ${doc.examYear}` : ""}
                  </small>
                  <small className="material-word-count">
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
                  : "Select a material to read, review questions or start practice."}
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
                {packFileUrl(selected.catalogFileUrl) && (
                  <p className="study-muted">
                    Prepared original · use “Original” above to open the file.
                    It is not downloaded until requested.{" "}
                    {selected.extraction?.selectedPageRange &&
                      `This text covers source units ${selected.extraction.selectedPageRange.join("–")}.`}
                  </p>
                )}
                <summary data-hover-activate="true">
                  <FileText />
                  Original preview
                </summary>
                {selected.file instanceof Blob &&
                selected.mime?.startsWith("image/") ? (
                  <img
                    className="source-image"
                    src={sourceUrl}
                    alt={selected.title}
                  />
                ) : selected.file instanceof Blob &&
                  selected.mime?.includes("pdf") ? (
                  <iframe
                    className="pdf-frame"
                    src={sourceUrl}
                    title={`Original ${selected.title}`}
                  />
                ) : selected.file instanceof Blob &&
                  selected.mime?.startsWith("audio/") ? (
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
                    <label className="field full">
                      Curriculum
                      <GlassSelect
                        aria-label="Source curriculum"
                        value={draft.curriculumId}
                        onChange={(e) => {
                          edit("curriculumId", e.target.value);
                          edit("syllabusUnitId", "");
                          edit("course", "General study");
                        }}
                      >
                        {CURRICULA.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </GlassSelect>
                    </label>
                    <label className="field">
                      Material type
                      <GlassSelect
                        aria-label="Source material kind"
                        value={draft.materialKind}
                        onChange={(e) => edit("materialKind", e.target.value)}
                      >
                        {MATERIAL_KINDS.map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </GlassSelect>
                    </label>
                    <label className="field">
                      Paper year
                      <input
                        aria-label="Source paper year"
                        maxLength={20}
                        placeholder="e.g. 2081 BS / 2024 AD"
                        value={draft.examYear}
                        onChange={(e) => edit("examYear", e.target.value)}
                      />
                    </label>
                    <label className="field">
                      Custom subject / elective
                      <input
                        aria-label="Custom source subject"
                        maxLength={180}
                        placeholder="Optional subject name"
                        value={
                          draft.course === "General study" ? "" : draft.course
                        }
                        onChange={(e) => (
                          edit("course", e.target.value || "General study"),
                          edit("syllabusUnitId", "")
                        )}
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
                          edit("syllabusUnitId", "");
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
                        onChange={(e) => {
                          edit("course", e.target.value);
                          edit("syllabusUnitId", "");
                        }}
                      >
                        {[
                          ...new Set([
                            "General study",
                            ...(COURSE_STRUCTURES[
                              draft.curriculumId || "tu-2018"
                            ][draft.semester] || []),
                            draft.course,
                          ]),
                        ].map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </GlassSelect>
                    </label>
                    {isDBMS(draft) &&
                      unitsFor(draft.curriculumId).length > 0 && (
                        <label className="field full">
                          Syllabus unit
                          <GlassSelect
                            aria-label="Source syllabus unit"
                            value={draft.syllabusUnitId || ""}
                            onChange={(e) =>
                              edit("syllabusUnitId", e.target.value)
                            }
                          >
                            <option value="">Unmapped / whole subject</option>
                            {unitsFor(draft.curriculumId).map((u) => (
                              <option key={u.id} value={u.id}>
                                Unit {u.number} · {u.name}
                              </option>
                            ))}
                          </GlassSelect>
                        </label>
                      )}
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
              {selected.extraction && (
                <details className="core-note">
                  <summary>
                    Saved extraction report · {selected.extraction.pageCount}{" "}
                    pages
                  </summary>
                  {selected.extraction.warnings.map((w, i) => (
                    <p key={i}>{w}</p>
                  ))}
                  {selected.extraction.textEdited && (
                    <p>
                      Source text was edited after extraction. Verify page
                      references against the original.
                    </p>
                  )}
                  {selected.extraction.pages.map((p) => (
                    <details key={p.page}>
                      <summary>
                        Page {p.page} · {p.method} · {p.characters} characters
                      </summary>
                      <pre
                        style={{
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {p.text || "No readable text recovered."}
                      </pre>
                    </details>
                  ))}
                </details>
              )}
              <ReadingProgress
                key={`reading:${selected.id}`}
                document={selected}
                onPractice={() => setPractice(selected.id)}
              />
              {dirty ? (
                <p className="study-muted">
                  Save source changes before editing linked questions.
                </p>
              ) : (
                <SourceQuestions
                  key={`questions:${selected.id}`}
                  document={selected}
                  onChanged={load}
                  onPractice={() => setPractice(selected.id)}
                />
              )}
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
                          curriculumId: curriculumOf(selected),
                          materialKind: selected.materialKind || "reference",
                          examYear: selected.examYear || "",
                          syllabusUnitId: selected.syllabusUnitId || "",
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
      {practice && (
        <LibraryPractice
          documents={
            practice === "all"
              ? filtered
              : docs.filter((d) => curriculumOf(d) === curriculumOf(selected))
          }
          initialId={practice === "all" ? null : practice}
          onClose={() => setPractice(null)}
        />
      )}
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
