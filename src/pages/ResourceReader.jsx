import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Bot,
  ExternalLink,
  Settings2,
  Copy,
  AlignLeft,
  FileText,
} from "lucide-react";
import AppShell from "../components/AppShell";
import { listDocuments } from "../lib/documents";
import { packFileUrl } from "../lib/library/semesterPack";
import { semesterSubject, unitNumber } from "../lib/library/semesterGuide";
import ReadingProgress from "../components/ReadingProgress";
import ChapterCheckpoint from "../components/ChapterCheckpoint";
import LibraryPractice from "../components/LibraryPractice";
import FormattedSource from "../components/FormattedSource";
import {
  createReadingHandoff,
  SELECTION_LIMIT,
} from "../lib/library/readingHandoff";
export default function ResourceReader() {
  const navigate = useNavigate(),
    body = useRef(null);
  const [raw, setRaw] = useState(false),
    [selection, setSelection] = useState("");
  const [selectionMessage, setSelectionMessage] = useState("");
  const [params] = useSearchParams(),
    source = params.get("source"),
    [doc, setDoc] = useState(null),
    [loaded, setLoaded] = useState(false),
    [error, setError] = useState(""),
    [page, setPage] = useState(0),
    [practice, setPractice] = useState(params.get("practice") === "1"),
    [original, setOriginal] = useState("");
  useEffect(() => {
    let alive = true;
    setLoaded(false);
    setDoc(null);
    setPage(0);
    const refresh = () =>
      listDocuments()
        .then((all) => {
          if (alive) {
            setDoc(all.find((d) => d.id === source) || null);
            setLoaded(true);
          }
        })
        .catch(() => {
          if (alive) {
            setError("Could not read browser storage.");
            setLoaded(true);
          }
        });
    refresh();
    window.addEventListener("qzal-documents-changed", refresh);
    return () => {
      alive = false;
      window.removeEventListener("qzal-documents-changed", refresh);
    };
  }, [source]);
  useEffect(() => {
    let url = "";
    if (doc?.file instanceof Blob) url = URL.createObjectURL(doc.file);
    else if (packFileUrl(doc?.catalogFileUrl)) url = doc.catalogFileUrl;
    setOriginal(url);
    return () => {
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    };
  }, [doc]);
  const subject = semesterSubject(doc),
    unit = unitNumber(doc?.unit, subject),
    back = new URLSearchParams({
      curriculum: doc?.curriculumId || "tu-2018",
      semester: String(doc?.semester || 6),
      ...(doc?.course ? { subject: doc.course } : {}),
      ...(unit ? { unit: String(unit) } : {}),
    });
  const text = doc?.text || "",
    matches = [
      ...text.matchAll(
        /^--- (?:OCR )?(Page|Slide|Source unit) (\d+) ---\s*$/gm,
      ),
    ];
  const sections = matches.length
    ? matches.map((m, i) => ({
        label: `${m[1]} ${m[2]}`,
        text: text.slice(m.index, matches[i + 1]?.index || text.length),
      }))
    : [{ label: "Full text", text }];
  const activeSection = sections[Math.min(page, sections.length - 1)];
  useEffect(() => {
    setSelection("");
    setSelectionMessage("");
  }, [source, page, raw]);
  useEffect(() => {
    function capture() {
      const selected = window.getSelection();
      if (
        !selected ||
        selected.isCollapsed ||
        !body.current?.contains(selected.anchorNode) ||
        !body.current?.contains(selected.focusNode)
      ) {
        setSelection("");
        return;
      }
      setSelection(selected.toString().trim());
      setSelectionMessage("");
    }
    document.addEventListener("selectionchange", capture);
    return () => document.removeEventListener("selectionchange", capture);
  }, []);
  function askSelection() {
    try {
      const id = createReadingHandoff(sessionStorage, {
        sourceId: doc.id,
        title: doc.title,
        page: activeSection.label,
        quote: selection,
      });
      navigate(`/assistant?source=${encodeURIComponent(doc.id)}&reading=${id}`);
    } catch (e) {
      setSelectionMessage(
        e.message || "Could not prepare the passage. Check browser storage.",
      );
    }
  }
  async function copySelection() {
    try {
      await navigator.clipboard.writeText(selection);
      setSelectionMessage("Copied");
    } catch {
      setSelectionMessage("Use your browser’s Copy action.");
    }
  }
  return (
    <AppShell
      className="resource-reader"
      title={doc?.title || "Resource reader"}
      subtitle=""
    >
      <Link className="flow-link" to={`/dashboard?${back}`}>
        <ArrowLeft />
        Library
      </Link>
      {error && <p role="alert">{error}</p>}
      {!loaded ? (
        <p role="status">Loading resource…</p>
      ) : !doc ? (
        <div className="workspace-empty">
          <BookOpen />
          <h2>Resource not found on this browser</h2>
          <p>
            Open it from the library first, or restore your workspace backup.
          </p>
        </div>
      ) : (
        <>
          <div className="reader-actions material-actions">
            <button
              className="btn btn-primary"
              data-hover-activate="false"
              onClick={() => setPractice(true)}
            >
              <ClipboardCheck />
              Practice
            </button>
            <Link
              className="btn btn-outline"
              to={`/assistant?source=${encodeURIComponent(doc.id)}`}
            >
              <Bot />
              Ask AI
            </Link>
            {original && (
              <a
                className="flow-link"
                href={original}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink />
                Original
              </a>
            )}
            <Link
              className="flow-link"
              to={`/documents?source=${encodeURIComponent(doc.id)}&study=questions`}
            >
              <Settings2 />
              Manage
            </Link>
          </div>
          <ReadingProgress
            document={doc}
            onPractice={() => setPractice(true)}
          />
          <section className="panel reader-content" aria-label="Resource text">
            <div className="reader-page-tools">
              <label>
                Source page
                <select
                  aria-label="Reader source page"
                  value={Math.min(page, sections.length - 1)}
                  onChange={(e) => setPage(Number(e.target.value))}
                >
                  {sections.map((s, i) => (
                    <option value={i} key={i}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <details>
                <summary>Source info</summary>
                <small>
                  {doc.extraction?.textEdited
                    ? "Text was edited after extraction. Check the original for exact wording."
                    : "Extracted text may contain OCR errors. Formatting is inferred, not an exact PDF layout. Raw text preserves the extraction; page labels refer to the original source."}
                </small>
              </details>
            </div>
            <div className="reader-view-tools" aria-label="Reading view">
              <span className="reader-source-label">{activeSection.label}</span>
              <button className="btn btn-outline" onClick={() => setRaw(!raw)}>
                {raw ? <AlignLeft /> : <FileText />}
                {raw ? "Formatted" : "Raw text"}
              </button>
            </div>
            <div
              className="reader-selection-tools"
              aria-label="Selected passage actions"
            >
              {selection ? (
                <>
                  <small>{selection.length.toLocaleString()} characters</small>
                  <button
                    className="btn btn-outline"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={copySelection}
                  >
                    <Copy />
                    Copy
                  </button>
                  <button
                    className="btn btn-primary"
                    data-hover-activate="false"
                    disabled={selection.length > SELECTION_LIMIT}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={askSelection}
                  >
                    <Bot />
                    Ask AI
                  </button>
                  {selection.length > SELECTION_LIMIT && (
                    <small>Select up to 6,000 characters.</small>
                  )}
                </>
              ) : (
                <small>Select text to copy or ask AI.</small>
              )}
              <span role="status">{selectionMessage}</span>
            </div>
            <div
              ref={body}
              className="reader-text-body"
              tabIndex={0}
              aria-label="Source passage"
            >
              {raw || doc.originalName?.toLowerCase().endsWith(".java") ? (
                <pre
                  className={
                    doc.originalName?.toLowerCase().endsWith(".java")
                      ? "reader-code"
                      : "reader-raw"
                  }
                >
                  {activeSection.text}
                </pre>
              ) : (
                <FormattedSource text={activeSection.text} />
              )}
            </div>
            <div className="material-actions">
              <button
                className="btn btn-outline"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                Previous page
              </button>
              <span>
                {page + 1} / {sections.length}
              </span>
              <button
                className="btn btn-outline"
                disabled={page >= sections.length - 1}
                onClick={() => setPage(page + 1)}
              >
                Next page
              </button>
            </div>
          </section>
          {subject && unit > 0 && (
            <section className="panel">
              <h3>
                Unit {unit} · {subject.units[unit - 1]}
              </h3>
              <ChapterCheckpoint subject={subject.code} unit={unit} />
            </section>
          )}
          {practice && (
            <LibraryPractice
              documents={[doc]}
              initialId={doc.id}
              onClose={() => setPractice(false)}
            />
          )}
        </>
      )}
    </AppShell>
  );
}
