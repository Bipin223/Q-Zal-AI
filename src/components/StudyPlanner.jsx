import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Route,
  BookOpen,
  ClipboardCheck,
  Download,
  Info,
  FileText,
  Layers,
  BarChart3,
  ArrowRight,
} from "lucide-react";
import GlassSelect from "./GlassSelect";
import { useAuth } from "../auth";
import { useReading } from "./ReadingProgress";
import { CURRICULA } from "../lib/library/curriculum";
import { SUBJECTS, TOPICS } from "../lib/expert/knowledge";
import { readQuestionBank } from "../lib/expert/bankStore";
import { isLocalAdmin } from "../lib/localAdmin";
import { buildStudyPlan } from "../lib/planner/studyPlan";
import { analyzePapers } from "../lib/planner/paperAnalysis";
import {
  buildStudyReport,
  printableReport,
  paperCsv,
  mapCsv,
  rulesCsv,
  questionsCsv,
} from "../lib/planner/reports";
import { DBMS_SOURCE } from "../lib/planner/syllabusMap";
import { readWritten } from "../lib/library/writtenPractice";
import { downloadText } from "../lib/study";
const preferenceKey = "qzal-study-path-preferences";
function preferences() {
  try {
    const p = JSON.parse(localStorage.getItem(preferenceKey) || "{}");
    return {
      curriculum: CURRICULA.some((c) => c.id === p.curriculum)
        ? p.curriculum
        : "tu-2018",
      subject: SUBJECTS.some((s) => s.id === p.subject) ? p.subject : "dbms",
      minutes: ["20", "40", "60"].includes(p.minutes) ? p.minutes : "20",
    };
  } catch {
    return { curriculum: "tu-2018", subject: "dbms", minutes: "20" };
  }
}
const labels = {
  uniqueAnswered: "Distinct answers",
  accuracy: "Accuracy (%)",
  materialCount: "Mapped resources",
  readingCount: "Reading checkpoints",
  readCount: "Read/revised resources",
  prerequisiteGap: "Evidenced prerequisite gap",
  weakEvidence: "Weak practice evidence",
  confirmNeeded: "Another assessment needed",
  strongEvidence: "Consistent practice",
  reviewDue: "Revision due",
};
const show = (x) => (typeof x === "boolean" ? (x ? "Yes" : "No") : String(x)),
  operators = { eq: "=", gt: ">", lt: "<" };
export default function StudyPlanner({ documents, expert }) {
  const { user } = useAuth(),
    reading = useReading(),
    [curriculum, setCurriculum] = useState(() => preferences().curriculum),
    [subject, setSubject] = useState(() => preferences().subject),
    [tab, setTab] = useState("plan"),
    [minutes, setMinutes] = useState(() => preferences().minutes),
    [includeWritten, setIncludeWritten] = useState(false),
    [showMoreSteps, setShowMoreSteps] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(
        preferenceKey,
        JSON.stringify({ curriculum, subject, minutes }),
      );
    } catch {}
  }, [curriculum, subject, minutes]);
  const plan = useMemo(
    () =>
      buildStudyPlan({
        documents,
        expert,
        progress: reading.records,
        learnerId: reading.id,
        curriculumId: curriculum,
        subjectId: subject,
      }),
    [documents, expert, reading.records, reading.id, curriculum, subject],
  );
  const papers = useMemo(
    () => analyzePapers(documents, curriculum, subject),
    [documents, curriculum, subject],
  );
  const selected = [];
  let used = 0;
  for (const item of plan.items) {
    const time = ["read", "revise", "prerequisite", "continue"].includes(
      item.action,
    )
      ? 20
      : 10;
    if (used + time > Number(minutes)) continue;
    selected.push({ ...item, minutes: time });
    used += time;
    if (selected.length >= 3) break;
  }
  const packet = () =>
    buildStudyReport({
      plan,
      papers,
      expert,
      documents,
      learnerName: user?.name || "Learner",
      written: readWritten().filter((w) => w.learnerId === reading.id),
      includeWritten,
    });
  return (
    <section
      className="study-planner panel"
      aria-label="Explainable study planner"
    >
      <div className="list-title">
        <h2>
          <Route /> Your study path
        </h2>
        <small>Read · recall · review</small>
      </div>
      <div className="planner-controls">
        <GlassSelect
          aria-label="Planner curriculum"
          value={curriculum}
          onChange={(e) => setCurriculum(e.target.value)}
        >
          {CURRICULA.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </GlassSelect>
        <GlassSelect
          aria-label="Planner subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        >
          {SUBJECTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </GlassSelect>
      </div>
      <nav className="planner-tabs" aria-label="Study planner views">
        {[
          ["plan", "Next steps", Route],
          ["map", "Topic map", Layers],
          ["papers", "Past papers", BarChart3],
          ["export", "Reports", Download],
        ].map(([v, l, Icon]) => (
          <button
            key={v}
            type="button"
            aria-pressed={tab === v}
            data-hover-activate="false"
            onClick={() => setTab(v)}
          >
            <Icon />
            {l}
          </button>
        ))}
      </nav>
      {tab === "plan" && (
        <>
          <div className="session-budget">
            <label title="Suggested planning time, not measured reading speed">
              Suggested session
              <GlassSelect
                aria-label="Study session minutes"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
              >
                {[20, 40, 60].map((n) => (
                  <option key={n} value={n}>
                    {n} minutes
                  </option>
                ))}
              </GlassSelect>
            </label>
            <small className="sr-only">
              Time estimates are planning suggestions, not measured reading
              speed.
            </small>
          </div>
          <div className="planner-next-cards">
            {selected
              .slice(0, showMoreSteps ? selected.length : 1)
              .map((item) => (
                <article className="planner-step" key={item.topicId}>
                  <small>
                    {item.unit ? `Unit ${item.unit.number} · ` : ""}
                    {item.minutes} min suggestion
                  </small>
                  <h3>
                    {item.action === "baseline"
                      ? "Try a quick practice"
                      : item.title}
                  </h3>
                  <b>{item.topicName}</b>
                  <p>
                    {item.action === "baseline"
                      ? "Use reviewed DBMS questions to build evidence. Starter samples are practice only."
                      : item.reason}
                  </p>
                  <div className="material-actions">
                    {item.material && (
                      <Link
                        className="flow-link"
                        to={`/documents?source=${encodeURIComponent(item.material.id)}&study=reading`}
                      >
                        <BookOpen />
                        {item.action === "continue"
                          ? "Resume"
                          : "Read material"}
                      </Link>
                    )}
                    <Link
                      className="flow-link"
                      to={`/assessments?topic=${encodeURIComponent(item.targetTopicId)}`}
                    >
                      <ClipboardCheck />
                      Practice
                    </Link>
                  </div>
                  <details>
                    <summary>
                      <Info />
                      Why this step?
                    </summary>
                    <p>
                      {item.ruleId} · {item.facts.uniqueAnswered} distinct
                      answers ·{" "}
                      {item.facts.uniqueAnswered
                        ? `${item.facts.accuracy}% accuracy`
                        : "No scored evidence"}{" "}
                      · {item.facts.readCount} linked resources marked
                      read/revised.
                    </p>
                    {item.trace.map((r) => (
                      <div key={r.id}>
                        <strong>
                          {r.id} · {r.name}
                          {r.selected ? " · selected" : ""}
                        </strong>
                        <ul>
                          {r.conditions.map((c, i) => (
                            <li key={i}>
                              {labels[c.fact] || c.fact}: {show(c.observed)}{" "}
                              {operators[c.op]} {show(c.threshold)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    {item.expertTrace.length > 0 && (
                      <small>
                        Practice rules:{" "}
                        {item.expertTrace.map((r) => r.id).join(", ")}. Full
                        trace is included in the JSON report.
                      </small>
                    )}
                  </details>
                </article>
              ))}
          </div>
          {selected.length > 1 && (
            <button
              className="flow-control planner-more"
              type="button"
              aria-expanded={showMoreSteps}
              onClick={() => setShowMoreSteps((v) => !v)}
            >
              {showMoreSteps
                ? "Show one step"
                : `Show ${selected.length - 1} more steps`}
            </button>
          )}
        </>
      )}
      {tab === "map" && (
        <>
          <p className="study-muted">
            {plan.units.length
              ? "Nine official syllabus units, linked to proposed teaching topics and prerequisites."
              : "Topic path available. An official unit-by-unit map for this selection still needs review."}
          </p>
          {plan.units.length > 0 && (
            <a
              className="flow-link"
              href={DBMS_SOURCE}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FileText />
              Official syllabus · DBMS pages 68–69
            </a>
          )}
          <div className="syllabus-path">
            {(plan.units.length
              ? plan.units
              : [
                  {
                    id: "topic-path",
                    number: null,
                    name: "Topic path",
                    outline:
                      "Starter scope; not a complete official unit mapping.",
                    topics: TOPICS.filter((t) => t.subjectId === subject).map(
                      (t) => t.id,
                    ),
                  },
                ]
            ).map((unit) => (
              <details key={unit.id}>
                <summary>
                  <span>{unit.number || "•"}</span>
                  <b>{unit.name}</b>
                  <small>{unit.topics.length} topics</small>
                </summary>
                <p>{unit.outline}</p>
                {unit.topics.map((id) => {
                  const t = TOPICS.find((t) => t.id === id),
                    p = plan.items.find((i) => i.topicId === id);
                  return (
                    <article key={id}>
                      <h3>{t.name}</h3>
                      <small>
                        Prerequisites:{" "}
                        {t.prerequisites.length
                          ? t.prerequisites
                              .map((id) => TOPICS.find((t) => t.id === id).name)
                              .join(" · ")
                          : "None proposed"}
                      </small>
                      <p>{t.lesson}</p>
                      <small>
                        {p.facts.materialCount} mapped resources ·{" "}
                        {p.facts.uniqueAnswered} distinct answers
                      </small>
                      <Link
                        className="flow-link"
                        to={`/assessments?topic=${encodeURIComponent(id)}`}
                      >
                        <ArrowRight />
                        Practice topic
                      </Link>
                    </article>
                  );
                })}
              </details>
            ))}
          </div>
        </>
      )}
      {tab === "papers" && (
        <>
          <div className="paper-summary">
            <b>{papers.totalPapers} papers</b>
            <span>
              {papers.papersWithReviewedTopicTags}/{papers.totalPapers} have
              reviewed topic tags
            </span>
            <span>
              {papers.unmappedQuestions} reviewed questions need a topic tag
            </span>
            <span>{papers.draftQuestions} draft questions</span>
          </div>
          <p className="study-muted">{papers.disclaimer}</p>
          {papers.duplicatesExcluded > 0 && (
            <small>
              {papers.duplicatesExcluded} duplicate uploads excluded by matching
              content/year/subject.
            </small>
          )}
          <div
            className="paper-analysis-table"
            role="region"
            aria-label="Observed past-paper topics"
            tabIndex="0"
          >
            <table>
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>Papers seen</th>
                  <th>Distinct questions</th>
                  <th>Listed marks</th>
                </tr>
              </thead>
              <tbody>
                {papers.rows.map((r) => (
                  <tr key={r.topicId}>
                    <td>
                      {r.topicName}
                      <Link
                        className="paper-practice-link"
                        to={`/assessments?topic=${encodeURIComponent(r.topicId)}`}
                      >
                        Practice topic
                      </Link>
                      {r.sources.length > 0 && (
                        <details>
                          <summary>Source papers</summary>
                          {r.sources.slice(0, 10).map((s, i) => (
                            <Link
                              key={i}
                              to={`/documents?source=${encodeURIComponent(s.documentId)}`}
                            >
                              {s.title} · {s.year}
                              {s.locator ? ` · ${s.locator}` : ""}
                            </Link>
                          ))}
                        </details>
                      )}
                    </td>
                    <td>
                      {papers.totalPapers
                        ? `${r.papersSeen}/${papers.totalPapers}`
                        : "—"}
                      {papers.totalPapers > 0 ? ` · ${r.frequency}%` : ""}
                    </td>
                    <td>{r.distinctQuestions}</td>
                    <td>{r.listedMarks || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Link className="flow-link" to="/documents">
            <BookOpen />
            Organize and tag papers
          </Link>
        </>
      )}
      {tab === "export" && (
        <>
          <p className="study-muted">
            Export a readable study report, complete rule traces, or a
            supervisor review packet. No API keys or original file bytes are
            included.
          </p>
          <label className="report-opt-in">
            <input
              type="checkbox"
              checked={includeWritten}
              onChange={(e) => setIncludeWritten(e.target.checked)}
            />
            Include my written-answer drafts in the study report
          </label>
          <div className="report-actions">
            <button
              type="button"
              className="flow-control"
              data-hover-activate="false"
              onClick={() =>
                downloadText(
                  printableReport(packet()),
                  "Q-Zal study report",
                  "html",
                )
              }
            >
              <FileText />
              Printable report
            </button>
            <button
              type="button"
              className="flow-control"
              data-hover-activate="false"
              onClick={() =>
                downloadText(
                  JSON.stringify(packet(), null, 2),
                  "Q-Zal study evidence",
                  "json",
                )
              }
            >
              <Download />
              Evidence JSON
            </button>
            <button
              type="button"
              className="flow-control"
              data-hover-activate="false"
              onClick={() =>
                downloadText(paperCsv(papers), "Q-Zal paper topics", "csv")
              }
            >
              <BarChart3 />
              Paper analysis CSV
            </button>
            <button
              type="button"
              className="flow-control"
              data-hover-activate="false"
              onClick={() =>
                downloadText(mapCsv(plan), "Q-Zal syllabus topic map", "csv")
              }
            >
              <Layers />
              Topic map CSV
            </button>
            {isLocalAdmin(user) && (
              <>
                <button
                  type="button"
                  className="flow-control"
                  data-hover-activate="false"
                  onClick={() =>
                    downloadText(
                      questionsCsv(readQuestionBank(), subject),
                      "Q-Zal question review",
                      "csv",
                    )
                  }
                >
                  <ClipboardCheck />
                  Question review CSV
                </button>
                <button
                  type="button"
                  className="flow-control"
                  data-hover-activate="false"
                  onClick={() =>
                    downloadText(rulesCsv(), "Q-Zal rule review", "csv")
                  }
                >
                  <Info />
                  Rule review CSV
                </button>
              </>
            )}
          </div>
          <p className="study-muted">
            Open the printable HTML report and choose Print / Save as PDF.
            Review packets have blank reviewer/correction columns; they do not
            imply approval.
          </p>
        </>
      )}
      <details className="planner-review-note">
        <summary>
          <Info />
          Evidence and review status
        </summary>
        <p>{plan.disclaimer}</p>
        <p>
          Reading checkpoints help choose your next action; they do not add
          practice-score points. Session times are planning suggestions, not
          measured reading speed.
        </p>
        <p>
          New DBMS lessons and answer keys are original starter content, not
          faculty-approved exam material. Earlier and 2025 curriculum unit maps
          are not interchangeable.
        </p>
      </details>
    </section>
  );
}
