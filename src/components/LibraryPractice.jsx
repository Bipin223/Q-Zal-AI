import { semesterQuestionVersion } from "../lib/library/semesterGuide";
import { readQuestionBank } from "../lib/expert/bankStore";
import { useEffect, useRef, useState } from "react";
import { BookOpen, X, Play, Save, Check, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import GlassSelect from "./GlassSelect";
import StudyQuiz from "./StudyQuiz";
import { mixSourceQuestions, QUESTION_LABELS } from "../lib/library/questions";
import { mappedBankQuestion } from "../lib/library/sourceBank";
import { questionVersion, selectQuestions } from "../lib/expert/questionBank";
import { saveAssessment } from "../lib/learning";
import { useReading } from "./ReadingProgress";
import {
  readWritten,
  saveWritten,
  sourceVersion,
} from "../lib/library/writtenPractice";
function WrittenItem({ q, onClose }) {
  const { id } = useReading(),
    saved = readWritten().find(
      (r) =>
        r.learnerId === id &&
        r.documentId === q.documentId &&
        r.questionId === q.id &&
        r.version === sourceVersion(q),
    );
  const [text, setText] = useState(saved?.response || ""),
    [status, setStatus] = useState(saved?.status || "draft"),
    [revealed, setRevealed] = useState(false),
    [message, setMessage] = useState("");
  function save(next) {
    try {
      saveWritten(id, q, text, next);
      setStatus(next);
      setMessage(
        next === "self-reviewed"
          ? "Saved as self-reviewed, not automatically graded."
          : "Answer draft saved.",
      );
    } catch (e) {
      setMessage(e.message);
    }
  }
  return (
    <article className="written-question">
      <small>
        {QUESTION_LABELS[q.kind]}
        {q.marks ? ` · ${q.marks} marks` : ""} · {q.documentTitle}
        {q.locator ? ` · ${q.locator}` : ""}
        {q.examYear ? ` · ${q.examYear}` : ""}
      </small>
      <h3>{q.question}</h3>
      {q.kind === "mcq" && (
        <ol type="A">
          {q.options.map((o, i) => (
            <li key={i}>{o}</li>
          ))}
        </ol>
      )}
      <textarea
        aria-label={`Your answer: ${q.question}`}
        placeholder="Try from memory before checking the guide…"
        maxLength={10000}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setStatus("draft");
          setMessage("");
        }}
      />
      <div className="material-actions">
        <button
          type="button"
          className="flow-control"
          data-hover-activate="false"
          onClick={() => save("draft")}
        >
          <Save /> Save draft
        </button>
        <button
          type="button"
          className="flow-control"
          data-hover-activate="false"
          onClick={() => setRevealed(!revealed)}
        >
          <BookOpen /> {revealed ? "Hide guide" : "Check guide"}
        </button>
        <button
          type="button"
          className="flow-control"
          data-hover-activate="false"
          disabled={!text.trim()}
          onClick={() => save("self-reviewed")}
        >
          <Check />{" "}
          {status === "self-reviewed" ? "Self-reviewed" : "Mark self-reviewed"}
        </button>
        <Link
          className="flow-link"
          to={`/documents?source=${encodeURIComponent(q.documentId)}`}
          onClick={onClose}
        >
          <FileText /> Source
        </Link>
      </div>
      {revealed && (
        <p className="answer-guide">
          {q.kind === "mcq"
            ? `Correct option: ${String.fromCharCode(65 + q.answer)}. `
            : ""}
          {q.answerText ||
            "No reviewed answer guide yet. Check the original material or ask your teacher."}
        </p>
      )}
      {message && <p role="status">{message}</p>}
    </article>
  );
}
export default function LibraryPractice({ documents, initialId, onClose }) {
  const { id: learnerId } = useReading();
  const ref = useRef(null),
    [ids, setIds] = useState(initialId ? [initialId] : []),
    [kind, setKind] = useState("mcq"),
    [count, setCount] = useState("5"),
    [set, setSet] = useState(null),
    [assessment, setAssessment] = useState(null),
    [message, setMessage] = useState("");
  useEffect(() => {
    ref.current.showModal();
  }, []);
  function build() {
    setMessage("");
    const selected = documents.filter((d) => ids.includes(d.id));
    if (!selected.length) {
      setMessage("Choose at least one material.");
      return;
    }
    if (new Set(selected.map((d) => d.curriculumId || "tu-2018")).size > 1) {
      setMessage(
        "Choose materials from one curriculum version per practice set.",
      );
      return;
    }
    const qs = mixSourceQuestions(selected, { kind, count: Number(count) });
    if (!qs.length) {
      setMessage(
        "No reviewed questions match yet. Add or review questions in the material first.",
      );
      return;
    }
    if (qs.length < Number(count))
      setMessage(
        `${qs.length} distinct questions are available; no repeats were added.`,
      );
    if (kind === "mcq") {
      const mapped = qs.map((q) =>
        mappedBankQuestion(
          selected.find((d) => d.id === q.documentId),
          q,
        ),
      );
      const activeBank = readQuestionBank();
      const verified = mapped.every(
        (q) =>
          q &&
          activeBank.some(
            (b) => b.id === q.id && b.version === questionVersion(q),
          ),
      );
      let questions;
      if (verified)
        questions = selectQuestions(
          mapped.map((q) => ({ ...q, version: questionVersion(q) })),
          { count: qs.length },
        );
      else
        questions = qs.map((q) => {
          const order = [0, 1, 2, 3];
          for (let i = 3; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [order[i], order[j]] = [order[j], order[i]];
          }
          return {
            id: q.id,
            question: q.question,
            options: order.map((i) => q.options[i]),
            answer: order.indexOf(q.answer),
            explanation: q.answerText,
            topic: q.unit || q.course,
            sourceId: q.documentId,
            sourceQuestionId: q.id,
            sourceQuestionVersion: semesterQuestionVersion(
              selected.find((d) => d.id === q.documentId),
              q,
            ),
            optionOrder: order,
            sourceLocator: q.locator,
          };
        });
      const a = {
        id: crypto.randomUUID(),
        title:
          selected.length === 1
            ? `${selected[0].title} · Practice`
            : "Mixed material practice",
        documentId:
          selected.length === 1
            ? selected[0].id
            : `sources:${selected[0].course || "mixed"}`,
        documentIds: selected.map((d) => d.id),
        documentTitle: selected
          .map((d) => d.title)
          .join(" · ")
          .slice(0, 180),
        origin: verified ? "local-bank" : "source-bank",
        learnerId,
        difficulty: "Mixed",
        count: questions.length,
        questions,
        createdAt: Date.now(),
      };
      try {
        saveAssessment(a);
        setAssessment(a);
      } catch (e) {
        setMessage(e.message || "Could not save this practice set.");
      }
    } else setSet(qs);
  }
  return (
    <dialog
      ref={ref}
      className="study-import-dialog library-practice-dialog"
      aria-label="Material practice"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="study-import-head">
        <div>
          <h2>Material practice</h2>
          <p>Choose sources. Recall first, then check your answers.</p>
        </div>
        <button
          type="button"
          className="study-icon"
          aria-label="Close material practice"
          onClick={onClose}
        >
          <X />
        </button>
      </div>
      {!assessment && !set && (
        <>
          <div className="material-fields">
            <label>
              Question type
              <GlassSelect
                aria-label="Material practice type"
                value={kind}
                onChange={(e) => setKind(e.target.value)}
              >
                <option value="mcq">MCQ quiz</option>
                <option value="mixed">Mixed review</option>
                {["brief", "short", "long"].map((v) => (
                  <option key={v} value={v}>
                    {QUESTION_LABELS[v]} answers
                  </option>
                ))}
              </GlassSelect>
            </label>
            <label>
              Questions
              <GlassSelect
                aria-label="Material practice count"
                value={count}
                onChange={(e) => setCount(e.target.value)}
              >
                {[5, 10, 15, 20].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </GlassSelect>
            </label>
          </div>
          <div className="practice-source-picker">
            {documents.map((d) => (
              <label key={d.id}>
                <input
                  type="checkbox"
                  aria-label={`Practice source ${d.title}`}
                  checked={ids.includes(d.id)}
                  onChange={(e) =>
                    setIds(
                      e.target.checked
                        ? [...ids, d.id]
                        : ids.filter((x) => x !== d.id),
                    )
                  }
                />
                <span>
                  <b>{d.title}</b>
                  <small>
                    {d.course || "General study"} · Semester {d.semester || 1}
                  </small>
                </span>
              </label>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-primary"
            data-hover-activate="false"
            onClick={build}
          >
            <Play /> Start practice
          </button>
        </>
      )}
      {message && <p role="status">{message}</p>}
      {assessment && (
        <StudyQuiz assessment={assessment} onExit={() => setAssessment(null)} />
      )}
      {set && (
        <>
          <p className="study-muted">
            Written answers are self-reviewed. They do not increase the
            expert-system score.
          </p>
          {set.map((q) => (
            <WrittenItem
              key={`${q.documentId}:${q.id}`}
              q={q}
              onClose={onClose}
            />
          ))}
          <button
            type="button"
            className="flow-control"
            onClick={() => setSet(null)}
          >
            Choose another set
          </button>
        </>
      )}
    </dialog>
  );
}
