import { useEffect, useState } from "react";
import {
  Archive,
  BookOpen,
  Plus,
  Check,
  Search,
  Download,
  LoaderCircle,
  ChevronDown,
} from "lucide-react";
import GlassSelect from "./GlassSelect";
import { packDocument, packDocumentId } from "../lib/library/semesterPack";
import { saveDocument, listDocuments } from "../lib/documents";
export default function SemesterPack({
  documents,
  onAdded,
  initiallyOpen = false,
  initialSubject = "all",
  locked = false,
}) {
  const [open, setOpen] = useState(initiallyOpen),
    [catalog, setCatalog] = useState(null),
    [error, setError] = useState(""),
    [subject, setSubject] = useState(initialSubject),
    [query, setQuery] = useState(""),
    [limit, setLimit] = useState(12),
    [parts, setParts] = useState({}),
    [busy, setBusy] = useState(""),
    [status, setStatus] = useState("");
  useEffect(() => {
    if (!open || catalog) return;
    setError("");
    const ctl = new AbortController();
    fetch("/semester6/catalog.json", { signal: ctl.signal })
      .then((r) => {
        if (!r.ok)
          throw Error(
            "Resource pack unavailable. Check that semester6 is included in this deployment.",
          );
        return r.json();
      })
      .then((c) => {
        if (c.version !== 1 || !Array.isArray(c.items))
          throw Error("Invalid resource catalog.");
        setCatalog(c);
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      });
    return () => ctl.abort();
  }, [open, catalog]);
  async function add(item) {
    if (busy || locked) return;
    setBusy(item.id);
    setStatus("");
    try {
      const part = item.parts.find(
        (p) => p.index === Number(parts[item.id] || 1),
      );
      const id = packDocumentId(item, part);
      const existing = (await listDocuments()).find((d) => d.id === id);
      if (existing) {
        onAdded(existing);
        setStatus("Already saved. Your edits were preserved.");
        return;
      }
      const r = await fetch(part.url);
      if (!r.ok) throw Error("Could not load prepared text. Try again.");
      const doc = packDocument(item, part, await r.json());
      await saveDocument(doc);
      onAdded(doc);
      setStatus(
        `Added ${doc.title}. Read the text, then review questions before practice.`,
      );
    } catch (e) {
      setStatus(e.message || "Could not save. Check browser storage space.");
    } finally {
      setBusy("");
    }
  }
  const filtered =
    catalog?.items.filter(
      (i) =>
        (subject === "all" || i.courseCode === subject) &&
        `${i.title} ${i.course} ${i.unit} ${i.archivePath}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    ) || [];
  return (
    <section
      className="semester-pack panel"
      aria-label="Sixth semester resource pack"
    >
      <button
        className="pack-heading"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Archive />
        <span>
          <b>Sixth-semester resource pack</b>
          <small>Notes, syllabi, programs and project references</small>
        </span>
        <ChevronDown className={open ? "rotated" : ""} />
      </button>
      {open && (
        <div className="pack-body">
          {locked && (
            <p role="status">
              Save or discard your source edits before opening another resource.
            </p>
          )}
          <p className="study-muted">
            Choose a resource → add it to your materials → read and check its
            text. Questions stay drafts until reviewed.
          </p>
          {error && <p role="alert">{error}</p>}
          {!catalog && !error && (
            <p role="status">
              <LoaderCircle className="pack-spin" /> Loading catalog…
            </p>
          )}
          {catalog && (
            <>
              <div className="pack-toolbar">
                <GlassSelect
                  aria-label="Pack subject"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    setLimit(12);
                  }}
                >
                  <option value="all">All six subjects</option>
                  {catalog.subjects.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name}
                    </option>
                  ))}
                </GlassSelect>
                <label className="pack-search">
                  <Search />
                  <input
                    aria-label="Search resource pack"
                    placeholder="Search notes, units or programs…"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setLimit(12);
                    }}
                  />
                </label>
              </div>
              <small>
                {filtered.length} resources · {catalog.report.duplicateFiles}{" "}
                exact duplicates consolidated · Originals load only when opened
              </small>
              <div className="pack-grid">
                {filtered.slice(0, limit).map((item) => {
                  const selected = Number(parts[item.id] || 1),
                    part = item.parts.find((p) => p.index === selected),
                    saved = documents.some(
                      (d) => d.id === packDocumentId(item, part),
                    );
                  return (
                    <article className="pack-card" key={item.id}>
                      <div className="pack-label">
                        <BookOpen />
                        <small>
                          {item.format.toUpperCase()} · {item.courseCode}
                        </small>
                      </div>
                      <h3>{item.title}</h3>
                      <p>{item.unit || item.course}</p>
                      <small>
                        {item.pageCount}{" "}
                        {item.format === "pdf"
                          ? "pages"
                          : item.format === "pptx"
                            ? "slides"
                            : "source units"}{" "}
                        · {(item.size / 1048576).toFixed(1)} MB
                        {item.ocrPages ? " · OCR: check against original" : ""}
                      </small>
                      {item.unavailablePages > 0 && (
                        <small className="pack-warning">
                          {item.unavailablePages} pages need original review
                        </small>
                      )}
                      {item.aliases.length > 0 && (
                        <small>
                          {item.aliases.length + 1} identical copies → one
                          resource
                        </small>
                      )}
                      {item.parts.length > 1 && (
                        <GlassSelect
                          aria-label={`Text part for ${item.title}`}
                          value={String(selected)}
                          onChange={(e) =>
                            setParts({
                              ...parts,
                              [item.id]: Number(e.target.value),
                            })
                          }
                        >
                          {item.parts.map((p) => (
                            <option value={String(p.index)} key={p.index}>
                              Part {p.index}: pages {p.startPage}–{p.endPage}
                            </option>
                          ))}
                        </GlassSelect>
                      )}
                      <div className="pack-card-actions">
                        <button
                          type="button"
                          className="btn btn-outline"
                          data-hover-activate="false"
                          disabled={!!busy || locked}
                          onClick={() => add(item)}
                        >
                          {busy === item.id ? (
                            <LoaderCircle className="pack-spin" />
                          ) : saved ? (
                            <Check />
                          ) : (
                            <Plus />
                          )}
                          {saved ? "Open saved" : "Add to materials"}
                        </button>
                        <a
                          href={item.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flow-control"
                          aria-label={`Open original ${item.title}`}
                        >
                          <Download />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
              {!filtered.length && (
                <p>No matching resources. Try another subject or search.</p>
              )}
              {filtered.length > limit && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setLimit(limit + 12)}
                >
                  Show more resources
                </button>
              )}
            </>
          )}
          {status && (
            <p role="status" className="library-message">
              {status}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
