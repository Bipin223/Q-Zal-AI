import { useChapters } from "./ChapterCheckpoint";
import { downloadText } from "../lib/study";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Download,
  Route,
  BookOpen,
  BrainCircuit,
  ArrowRight,
} from "lucide-react";
import GlassSelect from "./GlassSelect";
import { useReading } from "./ReadingProgress";
import { SEMESTER_SUBJECTS, semesterPlan } from "../lib/library/semesterGuide";
export default function SemesterStudyPath({ documents, attempts }) {
  const [subject, setSubject] = useState("CACS354"),
    [expanded, setExpanded] = useState(false);
  const { id, records } = useReading();
  const chapters = useChapters();
  const rows = semesterPlan({
    chapters,
    subject,
    documents,
    attempts,
    records,
    learnerId: id,
  });
  return (
    <section
      className="chapter-guide panel"
      aria-label="Sixth semester chapter guide"
    >
      <h2>
        <Route /> Study path
      </h2>

      <GlassSelect
        aria-label="Study path subject"
        value={subject}
        onChange={(e) => {
          setSubject(e.target.value);
          setExpanded(false);
        }}
      >
        {SEMESTER_SUBJECTS.map((s) => (
          <option key={s.code} value={s.code}>
            {s.name}
          </option>
        ))}
      </GlassSelect>
      <details className="evidence-policy">
        <summary>
          <BrainCircuit /> Rule guide
        </summary>
        <p>
          Independent prioritized rules use saved reading checkpoints and
          current, reviewed MCQ answers. Drafts, AI quizzes, written self-review
          and old question versions do not diagnose weakness. At least 5
          distinct answers are required. Thresholds are configurable project
          heuristics, not faculty-validated cutoffs. Prerequisite diagnosis is
          not enabled without an approved prerequisite map.
        </p>
        <p>
          Unit titles follow the supplied earlier TU syllabus. Distributed
          System coordination is sequenced as Unit 6 from its subtopic
          numbering; verify the repeated printed unit label with faculty.
        </p>
      </details>
      <div className="material-actions">
        <button
          type="button"
          className="flow-control"
          data-hover-activate="false"
          onClick={() =>
            downloadText(
              JSON.stringify(
                {
                  subject,
                  policy: "Project heuristics; academic review pending",
                  decisions: rows,
                },
                null,
                2,
              ),
              "Q-ZAL chapter reasoning",
              "json",
            )
          }
        >
          <Download /> Export rules
        </button>
      </div>
      <div className="chapter-list">
        {(expanded ? rows : rows.slice(0, 3)).map((r) => (
          <article key={r.unit} className="chapter-row">
            <small>
              Unit {r.unit} · Rule {r.rule} · {r.answered} reviewed answers
              {r.accuracy !== null ? ` · ${r.accuracy}% correct` : ""}
            </small>
            <h3>{r.title}</h3>
            <b>{r.action}</b>
            <details className="chapter-reason">
              <summary>Why this?</summary>
              <p>{r.explanation}</p>
            </details>
            {(r.excluded > 0 || r.conflicts > 0) && (
              <small>
                {r.excluded} stale/invalid answers excluded; {r.conflicts}{" "}
                conflicting question groups excluded.
              </small>
            )}
            <div className="material-actions">
              <Link
                className="btn btn-outline"
                to={
                  r.documentId
                    ? `/documents?source=${encodeURIComponent(r.documentId)}${r.practice ? "&study=questions" : ""}`
                    : `/documents?pack=semester6&packSubject=${encodeURIComponent(subject)}`
                }
              >
                <BookOpen />
                {r.documentId ? "Open chapter" : "Find materials"}
                <ArrowRight />
              </Link>
            </div>
          </article>
        ))}
      </div>
      {rows.length > 3 && (
        <button
          type="button"
          className="flow-control"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Next steps" : "All chapters"}
        </button>
      )}
      {!rows.length && (
        <p>
          Project resources support reading and written self-review. No
          chapter-based diagnosis or invented project rubric is applied.{" "}
          <Link
            to={`/documents?pack=semester6&packSubject=${encodeURIComponent(subject)}`}
          >
            Browse project resources
          </Link>
          .
        </p>
      )}
    </section>
  );
}
