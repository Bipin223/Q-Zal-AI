import { unitsFor, isDBMS } from "../lib/planner/syllabusMap";
import { useReading } from "./ReadingProgress";
import { readWritten, sourceVersion } from "../lib/library/writtenPractice";
import { useState } from "react";
import { Plus, ScanText, Pencil, Trash2, Save, BookOpen } from "lucide-react";
import GlassSelect from "./GlassSelect";
import { useAuth } from "../auth";
import { isLocalAdmin } from "../lib/localAdmin";
import { TOPICS } from "../lib/expert/knowledge";
import {
  blankQuestion,
  sourceQuestions,
  extractQuestionDrafts,
  validSourceQuestion,
  QUESTION_LABELS,
} from "../lib/library/questions";
import { persistSourceQuestions } from "../lib/library/sourceBank";
export default function SourceQuestions({ document, onChanged, onPractice }) {
  const reading = useReading();
  const written = readWritten();
  const { user } = useAuth(),
    admin = isLocalAdmin(user),
    items = sourceQuestions(document);
  const [editing, setEditing] = useState(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const edit = (k, v) => setEditing({ ...editing, [k]: v });
  async function persist(qs) {
    setBusy(true);
    setMessage("");
    try {
      await persistSourceQuestions(document, qs);
      setEditing(null);
      await onChanged();
      setMessage("Questions saved.");
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="source-questions">
      <summary>
        <BookOpen /> Linked questions{" "}
        <span>
          {items.filter((q) => q.reviewStatus === "reviewed").length} ready
        </span>
      </summary>
      <div className="material-actions">
        <button
          type="button"
          className="flow-control"
          data-hover-activate="false"
          onClick={onPractice}
        >
          <BookOpen /> Practice this material
        </button>
        {admin && (
          <>
            <button
              type="button"
              className="flow-control"
              data-hover-activate="false"
              disabled={busy}
              onClick={() => {
                setEditing(blankQuestion(document.unit, document.examYear));
                setMessage("");
              }}
            >
              <Plus /> Add question
            </button>
            <button
              type="button"
              className="flow-control"
              data-hover-activate="false"
              disabled={busy || !document.text}
              onClick={() => {
                const found = extractQuestionDrafts(document.text, items).map(
                  (q) => ({
                    ...q,
                    unit: document.unit || "",
                    examYear: document.examYear || "",
                  }),
                );
                if (found.length) persist([...items, ...found]);
                else
                  setMessage(
                    "No new numbered question candidates found. Add a question manually.",
                  );
              }}
            >
              <ScanText /> Find questions
            </button>
          </>
        )}
      </div>
      {!items.length && (
        <p className="study-muted">
          Add questions from this material to build practice sets.
        </p>
      )}
      {admin && (
        <small className="study-muted">
          Review wording and answer keys before making questions ready. Finding
          questions only creates drafts. Reviewed MCQs mapped to a
          sixth-semester unit can inform its chapter guide. DBMS topic diagnosis
          stays separate and requires explicit DBMS topic mapping.
        </small>
      )}
      {message && <p role="status">{message}</p>}
      {admin && editing && (
        <form
          className="source-question-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!validSourceQuestion(editing)) {
              setMessage(
                "Complete the question. Reviewed MCQs need four distinct options and an explained answer.",
              );
              return;
            }
            persist([...items.filter((q) => q.id !== editing.id), editing]);
          }}
        >
          <div className="material-fields">
            <label>
              Question type
              <GlassSelect
                aria-label="Source question type"
                value={editing.kind}
                onChange={(e) => edit("kind", e.target.value)}
              >
                {Object.entries(QUESTION_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </GlassSelect>
            </label>
            <label>
              Review
              <GlassSelect
                aria-label="Source question review"
                value={editing.reviewStatus}
                onChange={(e) => edit("reviewStatus", e.target.value)}
              >
                <option value="draft">Draft</option>
                <option value="reviewed">Ready · reviewed</option>
              </GlassSelect>
            </label>
            <label>
              Marks
              <input
                aria-label="Source question marks"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={editing.marks}
                onChange={(e) => edit("marks", Number(e.target.value))}
              />
            </label>
            <label>
              Paper year
              <input
                aria-label="Source question year"
                maxLength={20}
                value={editing.examYear}
                onChange={(e) => edit("examYear", e.target.value)}
              />
            </label>
            <label>
              Chapter / unit
              <input
                aria-label="Question chapter"
                maxLength={300}
                value={editing.unit}
                onChange={(e) => edit("unit", e.target.value)}
              />
            </label>
            <label>
              Source location
              <input
                aria-label="Question source location"
                maxLength={120}
                placeholder="Page 2 · Q4 · Group B"
                value={editing.locator}
                onChange={(e) => edit("locator", e.target.value)}
              />
            </label>
            <label className="material-wide">
              Question
              <textarea
                required
                aria-label="Source question text"
                maxLength={2000}
                value={editing.question}
                onChange={(e) => edit("question", e.target.value)}
              />
            </label>
            {editing.kind === "mcq" && (
              <>
                {editing.options.map((o, i) => (
                  <label key={i}>
                    Option {i + 1}
                    <input
                      aria-label={`Source option ${i + 1}`}
                      maxLength={1000}
                      required
                      value={o}
                      onChange={(e) =>
                        edit(
                          "options",
                          editing.options.map((x, j) =>
                            j === i ? e.target.value : x,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
                <label>
                  Correct option
                  <GlassSelect
                    aria-label="Source correct option"
                    value={editing.answer}
                    onChange={(e) => edit("answer", Number(e.target.value))}
                  >
                    {[0, 1, 2, 3].map((i) => (
                      <option key={i} value={i}>
                        Option {i + 1}
                      </option>
                    ))}
                  </GlassSelect>
                </label>
              </>
            )}
            <label>
              Expert topic · optional
              <GlassSelect
                aria-label="Source expert topic"
                value={editing.topicId}
                onChange={(e) => edit("topicId", e.target.value)}
              >
                <option value="">Unmapped</option>
                {TOPICS.filter(
                  (t) => isDBMS(document) && t.subjectId === "dbms",
                ).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </GlassSelect>
            </label>
            {unitsFor(document.curriculumId || "tu-2018").length > 0 &&
              isDBMS(document) && (
                <label>
                  Syllabus unit
                  <GlassSelect
                    aria-label="Question syllabus unit"
                    value={editing.syllabusUnitId || ""}
                    onChange={(e) => edit("syllabusUnitId", e.target.value)}
                  >
                    <option value="">Unmapped</option>
                    {unitsFor(document.curriculumId || "tu-2018").map((u) => (
                      <option key={u.id} value={u.id}>
                        Unit {u.number} · {u.name}
                      </option>
                    ))}
                  </GlassSelect>
                </label>
              )}
            <label className="material-wide">
              {editing.kind === "mcq"
                ? "Answer explanation"
                : "Answer / marking guide"}
              <textarea
                aria-label="Source answer guide"
                maxLength={6000}
                value={editing.answerText}
                onChange={(e) => edit("answerText", e.target.value)}
              />
            </label>
          </div>
          <div className="material-actions">
            <button
              type="submit"
              className="flow-control"
              disabled={busy}
              data-hover-activate="false"
            >
              <Save /> Save question
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <div className="source-question-list">
        {items
          .filter((q) => admin || q.reviewStatus === "reviewed")
          .map((q) => (
            <article key={q.id}>
              <span>
                <small>
                  {QUESTION_LABELS[q.kind]} ·{" "}
                  {q.marks ? `${q.marks} marks · ` : ""}
                  {q.locator || q.unit}
                  {q.reviewStatus === "draft" ? " · Draft" : ""}
                  {written.some(
                    (r) =>
                      r.learnerId === reading.id &&
                      r.documentId === document.id &&
                      r.questionId === q.id &&
                      r.version === sourceVersion(q) &&
                      r.status === "self-reviewed",
                  )
                    ? " · Self-reviewed"
                    : ""}
                </small>
                <b>{q.question}</b>
              </span>
              {admin && (
                <div>
                  <button
                    type="button"
                    className="study-icon"
                    disabled={busy}
                    aria-label={`Edit question ${q.question}`}
                    data-hover-activate="false"
                    onClick={() =>
                      setEditing({ ...q, options: [...q.options] })
                    }
                  >
                    <Pencil />
                  </button>
                  <button
                    type="button"
                    className="study-icon"
                    disabled={busy}
                    aria-label={`Delete question ${q.question}`}
                    data-hover-activate="false"
                    onClick={() => {
                      if (
                        confirm(
                          "Remove this question? Previous practice results will stay.",
                        )
                      )
                        persist(items.filter((x) => x.id !== q.id));
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              )}
            </article>
          ))}
      </div>
    </details>
  );
}
