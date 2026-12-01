import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Info,
  Plus,
  FileText,
} from "lucide-react";
import { useReading } from "./ReadingProgress";
import { buildStudyPlan } from "../lib/planner/studyPlan";
import { SUBJECTS } from "../lib/expert/knowledge";
import { CURRICULA } from "../lib/library/curriculum";

export default function NextStudyStep({ documents, expert }) {
  const reading = useReading();
  const step = useMemo(() => {
    let prefs = {};
    try {
      prefs = JSON.parse(
        localStorage.getItem("qzal-study-path-preferences") || "{}",
      );
    } catch {}
    return buildStudyPlan({
      documents,
      progress: reading.records,
      learnerId: reading.id,
      curriculumId: CURRICULA.some((c) => c.id === prefs.curriculum)
        ? prefs.curriculum
        : "tu-2018",
      subjectId: SUBJECTS.some((s) => s.id === prefs.subject)
        ? prefs.subject
        : "dbms",
      expert,
    }).items[0];
  }, [documents, expert, reading.id, reading.records]);
  if (!documents.length)
    return (
      <section
        className="home-next-step"
        aria-label="Your recommended next step"
      >
        <span className="home-kicker">
          <FileText /> Start here
        </span>
        <h2>Add your first material</h2>
        <p>Upload a PDF or paste notes. Check the text, then save.</p>
        <div className="home-step-actions">
          <Link className="btn btn-primary" to="/documents?add=file">
            <Plus /> Add material <ArrowRight />
          </Link>
          <Link className="flow-link" to="/assessments">
            <ClipboardCheck /> Explore practice
          </Link>
        </div>
      </section>
    );
  if (
    documents.some(
      (d) => d.semester === 6 && (d.curriculumId || "tu-2018") === "tu-2018",
    )
  )
    return (
      <section
        className="home-next-step"
        aria-label="Your recommended next step"
      >
        <span className="home-kicker">
          <BookOpen /> Sixth-semester study
        </span>
        <h2>Continue chapter by chapter</h2>
        <p>
          Read a saved resource, review its questions, then follow your
          evidence-based study path.
        </p>
        <div className="home-step-actions">
          <Link className="btn btn-primary" to="/mastery">
            Open study path <ArrowRight />
          </Link>
          <Link className="flow-link" to="/documents">
            Read materials <ArrowRight />
          </Link>
        </div>
      </section>
    );
  if (!step) return null;
  const readingAction =
    ["read", "continue"].includes(step.action) && step.material;
  return (
    <section className="home-next-step" aria-label="Your recommended next step">
      <span className="home-kicker">Your next step</span>
      <h2>
        {step.action === "baseline" ? "Try a quick practice" : step.title}
      </h2>
      <p>{step.topicName}</p>
      <div className="home-step-actions">
        <Link
          className="btn btn-primary"
          to={
            readingAction
              ? `/documents?source=${encodeURIComponent(step.material.id)}&study=reading`
              : `/assessments?topic=${encodeURIComponent(step.targetTopicId)}`
          }
        >
          {readingAction ? <BookOpen /> : <ClipboardCheck />}
          {readingAction
            ? step.action === "continue"
              ? "Continue reading"
              : "Read material"
            : "Start practice"}
          <ArrowRight />
        </Link>
        <Link className="flow-link" to="/mastery">
          View study path <ArrowRight />
        </Link>
      </div>
      <details className="home-step-why">
        <summary>
          <Info /> Why this step?
        </summary>
        <p>{step.reason}</p>
        <Link className="flow-link" to="/mastery">
          See evidence and explanation <ArrowRight />
        </Link>
      </details>
    </section>
  );
}
