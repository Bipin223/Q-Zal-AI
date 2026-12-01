import AddResourceMenu from "../components/AddResourceMenu";
import QuickMenu from "../components/QuickMenu";
import {
  RESOURCE_GROUPS,
  resourceGroup,
  reviewedMCQs,
  scopedQuizzes,
} from "../lib/library/resourceView";
import GlassSelect from "../components/GlassSelect";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Library,
  FolderOpen,
  Code2,
  FolderKanban,
  BookOpen,
  FileText,
  Search,
  ChevronRight,
  BrainCircuit,
  ClipboardCheck,
  ExternalLink,
  Compass,
  Settings2,
  LoaderCircle,
  ListChecks,
  Layers,
  Presentation,
} from "lucide-react";
import AppShell from "../components/AppShell";
import { listDocuments, saveDocument } from "../lib/documents";
import {
  CURRICULA,
  COURSE_STRUCTURES,
  materialLabel,
} from "../lib/library/curriculum";
import {
  packDocument,
  packDocumentId,
  packTextUrl,
  packFileUrl,
} from "../lib/library/semesterPack";
import {
  SEMESTER_SUBJECTS,
  semesterPlan,
  unitNumber,
} from "../lib/library/semesterGuide";
import { listAssessments, masterySummary } from "../lib/learning";
import { sourceQuestions } from "../lib/library/questions";
import { useReading } from "../components/ReadingProgress";
import ChapterCheckpoint, {
  useChapters,
} from "../components/ChapterCheckpoint";
function initialSelection(params) {
  let stored = {};
  try {
    stored = JSON.parse(
      localStorage.getItem("qzal-workspace-selection") || "{}",
    );
  } catch {}
  const curriculum = params.get("curriculum") || stored.curriculum || "tu-2018";
  const valid = CURRICULA.some((c) => c.id === curriculum)
    ? curriculum
    : "tu-2018";
  const semester = Number(params.get("semester") || stored.semester || 6);
  return {
    curriculum: valid,
    semester:
      semester >= 1 && semester <= 8 && Number.isInteger(semester)
        ? semester
        : 6,
  };
}
export default function Dashboard() {
  const [params, setParams] = useSearchParams(),
    navigate = useNavigate();
  const choice = initialSelection(params),
    curriculum = choice.curriculum,
    semester = choice.semester;
  const names = COURSE_STRUCTURES[curriculum]?.[semester] || [],
    subject = [...names, "General study"].includes(params.get("subject"))
      ? params.get("subject")
      : "";
  const definition =
    semester === 6 && curriculum === "tu-2018"
      ? SEMESTER_SUBJECTS.find((s) => s.name === subject)
      : null;
  const unitValue = params.get("unit"),
    unit =
      unitValue !== null && /^\d+$/.test(unitValue) ? Number(unitValue) : null;
  const [catalog, setCatalog] = useState(null),
    [catalogError, setCatalogError] = useState(""),
    [docs, setDocs] = useState([]),
    [error, setError] = useState(""),
    [query, setQuery] = useState(""),
    [kind, setKind] = useState("all"),
    [parts, setParts] = useState({}),
    [busy, setBusy] = useState(""),
    [attempts, setAttempts] = useState([]),
    [assessments, setAssessments] = useState([]),
    [limit, setLimit] = useState(16);
  const { id, records } = useReading(),
    chapters = useChapters();
  useEffect(() => {
    const ctl = new AbortController();
    fetch("/semester6/catalog.json", { signal: ctl.signal })
      .then((r) => {
        if (!r.ok)
          throw Error(
            "Prepared library could not load. Your saved resources are still available.",
          );
        return r.json();
      })
      .then((c) => {
        if (c.version !== 1 || !Array.isArray(c.items))
          throw Error("Invalid library catalog.");
        setCatalog(c);
      })
      .catch((e) => {
        if (e.name !== "AbortError") setCatalogError(e.message);
      });
    return () => ctl.abort();
  }, []);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      listDocuments()
        .then((d) => {
          if (active) setDocs(d);
        })
        .catch(() => {
          if (active)
            setError("Saved resources could not load. Check browser storage.");
        });
      setAttempts(masterySummary().attempts);
      setAssessments(listAssessments());
    };
    refresh();
    const events = [
      "qzal-documents-changed",
      "qzal-learning-changed",
      "storage",
      "focus",
    ];
    events.forEach((e) => window.addEventListener(e, refresh));
    return () => {
      active = false;
      events.forEach((e) => window.removeEventListener(e, refresh));
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(
        "qzal-workspace-selection",
        JSON.stringify({ curriculum, semester }),
      );
    } catch {}
  }, [curriculum, semester]);
  useEffect(() => {
    setQuery("");
    setKind("all");
    setLimit(16);
  }, [curriculum, semester, subject, unit]);
  function select(patch) {
    const next = { curriculum, semester, ...patch };
    Object.keys(next).forEach((k) => {
      if (next[k] === null || next[k] === "") delete next[k];
    });
    setParams(next);
  }
  const scoped = docs.filter(
    (d) =>
      (d.curriculumId || "tu-2018") === curriculum &&
      Number(d.semester) === semester,
  );
  const prepared =
    curriculum === "tu-2018" && semester === 6 ? catalog?.items || [] : [];
  const resources = useMemo(
    () => [
      ...prepared.map((item) => ({
        key: item.id,
        item,
        title: item.title,
        course: item.course,
        unit: item.unitNumber,
        kind: item.materialKind,
        format: item.format,
        docs: scoped.filter(
          (d) => d.catalogId === item.id || d.sourceHash === item.sha256,
        ),
      })),
      ...scoped
        .filter(
          (d) =>
            !prepared.some(
              (i) => d.catalogId === i.id || d.sourceHash === i.sha256,
            ),
        )
        .map((d) => ({
          key: d.id,
          title: d.title,
          course: d.course,
          unit: unitNumber(
            d.unit,
            SEMESTER_SUBJECTS.find((s) => s.name === d.course),
          ),
          kind: d.materialKind,
          format: d.mime?.includes("pdf") ? "pdf" : "text",
          docs: [d],
        })),
    ],
    [catalog, docs, curriculum, semester],
  );
  const subjectResources = resources.filter(
    (r) =>
      !subject ||
      (subject === "General study"
        ? !names.includes(r.course)
        : r.course === subject),
  );
  const visible = subjectResources.filter(
    (r) =>
      (unit === null || r.unit === unit) &&
      `${r.title} ${r.course} ${r.kind}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const quizzes = scopedQuizzes(assessments, docs, {
    curriculum,
    semester,
    subject,
    unit,
    learnerId: id,
    getUnit: (d) =>
      unitNumber(
        d.unit,
        SEMESTER_SUBJECTS.find((s) => s.name === d.course),
      ),
  }).filter((a) =>
    `${a.title} ${a.documentTitle || ""}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const groups = RESOURCE_GROUPS.map(([key, label]) => ({
    key,
    label,
    items:
      key === "quizzes"
        ? quizzes
        : key === "mcqs"
          ? visible.filter((r) => reviewedMCQs(r) > 0)
          : visible.filter((r) => resourceGroup(r) === key),
  }));
  const planningDocs = [
    ...docs,
    ...prepared
      .filter((i) => !docs.some((d) => d.sourceHash === i.sha256))
      .map((i) => ({
        id: i.id,
        semester: 6,
        curriculumId: "tu-2018",
        course: i.course,
        unit: i.unit,
        materialKind: i.materialKind,
        originalName: i.originalName,
        questions: [],
      })),
  ];
  const rows = definition
    ? semesterPlan({
        subject: definition.code,
        documents: planningDocs,
        attempts,
        records,
        learnerId: id,
        chapters,
      })
    : [];
  const next = rows[0];
  async function open(resource, practice = false) {
    if (busy) return;
    setBusy(resource.key);
    setError("");
    try {
      let doc = practice
        ? resource.docs.find((d) => reviewedMCQs({ docs: [d] }) > 0)
        : null;
      const reviewedDoc = doc;
      doc ||= resource.docs[0];
      if (resource.item && !reviewedDoc) {
        const item = resource.item,
          part = item.parts.find(
            (p) => p.index === Number(parts[item.id] || 1),
          );
        if (!part || !packTextUrl(part.url))
          throw Error("Invalid resource part.");
        const current = await listDocuments();
        doc = current.find((d) => d.id === packDocumentId(item, part));
        if (!doc) {
          const r = await fetch(part.url);
          if (!r.ok) throw Error("Could not load this resource. Try again.");
          doc = packDocument(item, part, await r.json());
          await saveDocument(doc);
        }
      }
      if (!doc) throw Error("Choose a saved resource.");
      navigate(
        `/learn?source=${encodeURIComponent(doc.id)}${practice ? "&practice=1" : ""}`,
      );
    } catch (e) {
      setError(e.message || "Could not open resource. Check browser storage.");
    } finally {
      setBusy("");
    }
  }
  const uploadLink = `/documents?${new URLSearchParams({ add: "file", placement: "library", curriculum, semester: String(semester), ...(subject ? { course: subject } : {}), ...(unit > 0 && definition?.units[unit - 1] ? { unit: `Unit ${unit} · ${definition.units[unit - 1]}` } : {}) })}`;
  const groupIcons = {
    notes: BookOpen,
    mcqs: ListChecks,
    quizzes: ClipboardCheck,
    "past-paper": FileText,
    syllabus: Library,
    program: Code2,
    slides: Presentation,
    reference: Layers,
    project: FolderKanban,
  };
  const shown = groups.filter((g) =>
    kind === "all" ? g.items.length > 0 : g.key === kind,
  );
  return (
    <AppShell
      className="learning-workspace resource-first"
      title="Library"
      subtitle=""
    >
      <div className="resource-topbar">
        <GlassSelect
          aria-label="Choose semester"
          cardLayout
          value={semester}
          onChange={(e) => select({ semester: Number(e.target.value) })}
        >
          {Array.from({ length: 8 }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              Semester {i + 1}
            </option>
          ))}
        </GlassSelect>
        <span className="resource-total" aria-live="polite">
          {resources.length} files
        </span>
        <AddResourceMenu
          onChoose={(kind) => {
            const url = new URL(uploadLink, location.origin);
            url.searchParams.set("add", kind);
            navigate(url.pathname + url.search);
          }}
        />
        <QuickMenu label="More">
          <Link to="/documents">
            <Settings2 />
            Manage
          </Link>
          <Link to="/getting-started">
            <Compass />
            Tour
          </Link>
          <label className="resource-curriculum">
            Curriculum
            <select
              aria-label="Library curriculum"
              value={curriculum}
              onChange={(e) => select({ curriculum: e.target.value })}
            >
              {CURRICULA.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </QuickMenu>
      </div>
      {catalogError && (
        <p role="alert">
          {catalogError}{" "}
          <button onClick={() => location.reload()}>Retry</button>
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <nav className="resource-categories" aria-label="Resource categories">
        {[{ key: "all", label: "All", items: visible }, ...groups].map((g) => {
          const Icon = groupIcons[g.key] || Layers;
          return (
            <button
              key={g.key}
              aria-pressed={kind === g.key}
              onClick={() => {
                setKind(g.key);
                setLimit(16);
              }}
              data-hover-activate="false"
            >
              <Icon />
              <span>{g.label}</span>
              <small>{g.items.length}</small>
            </button>
          );
        })}
      </nav>
      <div className="resource-filters">
        <label className="workspace-search">
          <Search />
          <input
            aria-label="Search library resources"
            placeholder="Search…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(16);
            }}
          />
        </label>
        <GlassSelect
          aria-label="Subject filter"
          value={subject}
          onChange={(e) => select({ subject: e.target.value })}
        >
          <option value="">All subjects</option>
          {names.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
          {resources.some((r) => !names.includes(r.course)) && (
            <option value="General study">General study</option>
          )}
        </GlassSelect>
        {definition?.units.length > 0 && (
          <GlassSelect
            aria-label="Chapter filter"
            value={unit === null ? "" : unit}
            onChange={(e) => select({ subject, unit: e.target.value })}
          >
            <option value="">All chapters</option>
            {definition.units.map((title, i) => (
              <option key={i + 1} value={i + 1}>
                Unit {i + 1} · {title}
              </option>
            ))}
            <option value="0">General</option>
          </GlassSelect>
        )}
      </div>
      {next && (
        <details className="resource-guidance">
          <summary>
            <BrainCircuit />
            <b>Next step</b>
            <span>Unit {next.unit}</span>
            <ChevronRight />
          </summary>
          <div>
            <strong>{next.action}</strong>
            <p>{next.explanation}</p>
            <small>Rule {next.rule}</small>
            <button
              className="flow-link"
              onClick={() => select({ subject, unit: next.unit })}
            >
              Unit {next.unit}
              <ChevronRight />
            </button>
          </div>
        </details>
      )}
      {unit > 0 && definition?.units[unit - 1] && (
        <div className="resource-checkpoint">
          <h2>
            Unit {unit} · {definition.units[unit - 1]}
          </h2>
          <ChapterCheckpoint subject={definition.code} unit={unit} />
        </div>
      )}
      <div className="resource-sections">
        {shown.map((g) => {
          const Icon = groupIcons[g.key];
          return (
            <section
              className="resource-section"
              key={g.key}
              aria-label={g.label}
            >
              <details
                className="resource-disclosure"
                key={`${semester}-${kind}-${g.key}`}
              >
                <summary>
                  <span className="resource-group-title">
                    <Icon />
                    {g.label}
                    <small>{g.items.length}</small>
                  </span>
                  <ChevronRight className="resource-group-chevron" />
                </summary>
                <div className="resource-rows">
                  {g.items.slice(0, limit).map((r) =>
                    g.key === "quizzes" ? (
                      <Link
                        className="resource-row quiz-row"
                        key={r.id}
                        to={`/assessments?assessment=${encodeURIComponent(r.id)}`}
                      >
                        <ClipboardCheck />
                        <span>
                          <b>{r.title}</b>
                          <small>
                            {r.questions?.length || 0} questions ·{" "}
                            {r.origin === "ai" ? "AI draft" : "Saved set"}
                          </small>
                        </span>
                        <ChevronRight />
                      </Link>
                    ) : (
                      <article className="resource-row" key={r.key}>
                        <button
                          className="resource-open"
                          disabled={!!busy}
                          data-hover-activate="false"
                          onClick={() => open(r, g.key === "mcqs")}
                          aria-label={`${g.key === "mcqs" ? "Practice" : "Read"} ${r.title}`}
                        >
                          {busy === r.key ? (
                            <LoaderCircle className="spin" />
                          ) : (
                            <Icon />
                          )}
                          <span>
                            <b>{r.title}</b>
                            <small>
                              {subject
                                ? r.unit
                                  ? `Unit ${r.unit}`
                                  : "General"
                                : r.course}
                              {g.key === "mcqs"
                                ? ` · ${reviewedMCQs(r)} reviewed`
                                : ""}
                            </small>
                          </span>
                          <ChevronRight />
                        </button>
                        <QuickMenu
                          label={`Options: ${r.title}`}
                          className="resource-row-menu"
                        >
                          <button
                            data-menu-close
                            disabled={!!busy}
                            onClick={() => open(r)}
                          >
                            <BookOpen />
                            Read
                          </button>
                          <button
                            data-menu-close
                            disabled={!!busy}
                            onClick={() => open(r, true)}
                          >
                            <ClipboardCheck />
                            Practice
                          </button>
                          {r.item?.parts.length > 1 && (
                            <label>
                              Section
                              <select
                                aria-label={`Text section for ${r.title}`}
                                value={parts[r.key] || 1}
                                onChange={(e) =>
                                  setParts({
                                    ...parts,
                                    [r.key]: e.target.value,
                                  })
                                }
                              >
                                {r.item.parts.map((p) => (
                                  <option key={p.index} value={p.index}>
                                    Part {p.index} · {p.startPage}–{p.endPage}
                                  </option>
                                ))}
                              </select>
                            </label>
                          )}
                          {r.item && packFileUrl(r.item.fileUrl) && (
                            <a
                              href={r.item.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink />
                              Original
                            </a>
                          )}
                          <small>
                            {r.format?.toUpperCase()} · {materialLabel(r.kind)}
                          </small>
                        </QuickMenu>
                      </article>
                    ),
                  )}
                </div>
                {!g.items.length && (
                  <div className="resource-zero">
                    <Icon />
                    <span>
                      {g.key === "mcqs"
                        ? "No reviewed MCQs"
                        : g.key === "quizzes"
                          ? "No saved quizzes"
                          : "No files yet"}
                    </span>
                    {(g.key === "mcqs" || g.key === "quizzes") && (
                      <details>
                        <summary>How?</summary>
                        <p>
                          {g.key === "mcqs"
                            ? "Open a resource → Practice. Review questions before using them as assessment evidence."
                            : "Create a practice set from a resource. Only sets linked to this semester appear here."}
                        </p>
                      </details>
                    )}
                  </div>
                )}
                {g.items.length > limit && (
                  <button
                    className="flow-link"
                    onClick={() => setLimit(limit + 16)}
                  >
                    Show more
                    <ChevronRight />
                  </button>
                )}
              </details>
            </section>
          );
        })}
      </div>
      {!shown.length && (
        <div className="resource-zero">
          <FolderOpen />
          <span>{query || subject ? "No matches" : "No files yet"}</span>
        </div>
      )}
    </AppShell>
  );
}
