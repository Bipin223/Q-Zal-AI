import { useEffect, useState } from "react";
import {
  Bookmark,
  Check,
  RotateCcw,
  BookOpen,
  ArrowRight,
  History,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth";
import GlassSelect from "./GlassSelect";
import {
  readProgress,
  progressFor,
  saveProgress,
  resetProgress,
  STATE_LABELS,
  readingPlan,
} from "../lib/library/progress";
export const learnerKey = (user) =>
  user?.id || user?.email?.trim().toLowerCase() || "preview-learner";
export function useReading() {
  const { user } = useAuth(),
    id = learnerKey(user),
    [records, setRecords] = useState(readProgress);
  useEffect(() => {
    const update = () => setRecords(readProgress());
    window.addEventListener("qzal-reading-changed", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("qzal-reading-changed", update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return { id, records };
}
export default function ReadingProgress({ document, onPractice }) {
  const { id, records } = useReading(),
    current = progressFor(records, id, document.id);
  const [form, setForm] = useState(current),
    [message, setMessage] = useState("");
  useEffect(() => {
    setForm(current);
  }, [document.id, current.updatedAt]);
  useEffect(() => setMessage(""), [document.id]);
  const edit = (key, value) => setForm({ ...form, [key]: value });
  return (
    <details className="reading-panel">
      <summary>
        <Bookmark /> Where you stopped{" "}
        <span>{STATE_LABELS[current.status]}</span>
      </summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            saveProgress(id, document.id, {
              status: form.status,
              lastPage: Number(form.lastPage),
              totalPages: Number(form.totalPages),
              bookmark: form.bookmark,
            });
            setMessage("Checkpoint saved.");
          } catch (e) {
            setMessage(e.message);
          }
        }}
      >
        <div className="material-fields">
          <label>
            Status
            <GlassSelect
              aria-label="Reading status"
              value={form.status}
              onChange={(e) => edit("status", e.target.value)}
            >
              {Object.entries(STATE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </GlassSelect>
          </label>
          <label>
            Last page read
            <input
              aria-label="Last page read"
              type="number"
              min="0"
              max="10000"
              value={form.lastPage}
              onChange={(e) => edit("lastPage", e.target.value)}
            />
          </label>
          <label>
            Total pages
            <input
              aria-label="Total pages"
              type="number"
              min="0"
              max="10000"
              value={form.totalPages}
              onChange={(e) => edit("totalPages", e.target.value)}
            />
          </label>
          <label className="material-wide">
            Where you stopped
            <input
              aria-label="Reading bookmark"
              maxLength={300}
              placeholder="e.g. Unit 2 · Normalization · Example 3"
              value={form.bookmark}
              onChange={(e) => edit("bookmark", e.target.value)}
            />
          </label>
        </div>
        {current.totalPages > 0 && (
          <div className="reading-meter">
            <progress
              aria-label="Saved reading progress"
              max={current.totalPages}
              value={current.lastPage}
            />
            <small>
              {current.lastPage} / {current.totalPages} pages
            </small>
          </div>
        )}
        <div className="material-actions">
          <button
            type="submit"
            className="flow-control"
            data-hover-activate="false"
          >
            <Check /> Save checkpoint
          </button>
          <button
            type="button"
            className="flow-control"
            data-hover-activate="false"
            onClick={onPractice}
          >
            <BookOpen /> Practice
          </button>
          {current.updatedAt > 0 && (
            <button
              type="button"
              className="flow-control"
              data-hover-activate="false"
              onClick={() => {
                if (
                  confirm(
                    "Reset your reading checkpoints for this material? Files, questions and quiz results will stay.",
                  )
                ) {
                  resetProgress(id, document.id);
                  setMessage("Reading progress reset.");
                }
              }}
            >
              <RotateCcw /> Reset reading
            </button>
          )}
        </div>
        {message && <p role="status">{message}</p>}
        <small className="study-muted">
          Saved by you. Opening a file does not mark it read; reading progress
          does not change your practice score.
        </small>
      </form>
      {current.events.length > 0 && (
        <details className="reading-events">
          <summary>
            <History /> Checkpoint history
          </summary>
          <ol>
            {current.events
              .slice(-5)
              .reverse()
              .map((e, i) => (
                <li key={`${e.at}-${i}`}>
                  {STATE_LABELS[e.status]}
                  {e.page ? ` · page ${e.page}` : ""} ·{" "}
                  {new Date(e.at).toLocaleString()}
                </li>
              ))}
          </ol>
        </details>
      )}
    </details>
  );
}
export function ReadingNext({ documents, compact = false }) {
  const { id, records } = useReading(),
    plan = readingPlan(documents, records, id).slice(0, compact ? 1 : 3);
  if (!plan.length) return null;
  return (
    <section
      className={`reading-next ${compact ? "compact" : ""}`}
      aria-label="Reading next steps"
    >
      {!compact && (
        <h3>
          <BookOpen /> Your next study step
        </h3>
      )}
      <div>
        {plan.map((p) => (
          <Link
            key={p.document.id}
            to={`/documents?source=${encodeURIComponent(p.document.id)}&study=${p.target}`}
            className="reading-next-card"
          >
            <span>
              <b>{p.action}</b>
              <strong>{p.document.title}</strong>
              <small>{p.reason}</small>
            </span>
            <ArrowRight />
            <span className="sr-only">Reading rule {p.rule}</span>
          </Link>
        ))}
      </div>
      {!compact && (
        <button
          type="button"
          className="flow-control"
          data-hover-activate="false"
          onClick={() => {
            if (
              confirm(
                "Reset all your reading checkpoints in this browser? Materials, question banks and quiz results will stay.",
              )
            )
              resetProgress(id);
          }}
        >
          <RotateCcw /> Reset my reading history
        </button>
      )}
    </section>
  );
}
