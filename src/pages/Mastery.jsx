import SemesterStudyPath from "../components/SemesterStudyPath";
import StudyPlanner from "../components/StudyPlanner";
import { TOPICS } from "../lib/expert/knowledge";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Download, BrainCircuit, BarChart3, ArrowRight } from "lucide-react";
import AppShell from "../components/AppShell";
import ExpertRecommendations from "../components/ExpertRecommendations";
import { masterySummary } from "../lib/learning";
import { listDocuments } from "../lib/documents";
import { downloadText } from "../lib/study";
export default function Mastery() {
  const [data, setData] = useState(masterySummary()),
    [docs, setDocs] = useState([]);
  useEffect(() => {
    let alive = true;
    const refresh = () => {
      setData(masterySummary());
      listDocuments()
        .then((x) => alive && setDocs(x))
        .catch(() => {});
    };
    refresh();
    window.addEventListener("qzal-learning-changed", refresh);
    window.addEventListener("qzal-documents-changed", refresh);
    return () => {
      alive = false;
      window.removeEventListener("qzal-learning-changed", refresh);
      window.removeEventListener("qzal-documents-changed", refresh);
    };
  }, []);
  const report = data.expert;
  return (
    <AppShell className="learner-progress" title="Progress" subtitle="">
      <div className="material-actions">
        <Link className="btn btn-outline" to="/expert-demo">
          <BrainCircuit /> How it works
        </Link>
      </div>
      <div className="progress-at-a-glance" aria-label="Practice at a glance">
        <div>
          <b>{report.answered}</b>
          <span>Reviewed answers</span>
        </div>
        <div>
          <b>
            {report.assessedTopics} / {report.decisions.length}
          </b>
          <span>DBMS topics assessed</span>
        </div>
        <div>
          <b>{data.mistakes.length - data.reviewed}</b>
          <span>To revise</span>
        </div>
        <Link className="flow-link" to="/assessments">
          Practice <ArrowRight />
        </Link>
      </div>
      <SemesterStudyPath documents={docs} attempts={data.attempts} />
      <details className="learner-details">
        <summary>DBMS topic study path · earlier semester</summary>
        <StudyPlanner documents={docs} expert={report} />
      </details>
      <details className="learner-details progress-details">
        <summary>
          <BarChart3 /> Details
        </summary>
        <div className="material-actions">
          {
            <button
              type="button"
              className="btn btn-outline"
              data-hover-activate="false"
              onClick={() =>
                downloadText(
                  JSON.stringify(report, null, 2),
                  "Q-Zal expert report",
                  "json",
                )
              }
            >
              <Download />
              Export reasoning
            </button>
          }
        </div>
        <section
          className="evidence-summary panel"
          aria-label="Assessment evidence summary"
        >
          <span className="evidence-mark">
            <BrainCircuit />
          </span>
          <div>
            <h2>{report.evidenceScore}% practice evidence</h2>
            <p>Latest answers to distinct, reviewed DBMS questions only.</p>
            <details className="evidence-policy">
              <summary>Evidence rules</summary>
              <p>
                Only current-version, reviewed DBMS answers drive topic
                recommendations. Sample, AI-generated, legacy and other-subject
                scores stay in history. Marking a mistake mastered does not
                change this score.
              </p>
            </details>
          </div>
          <div className="evidence-quiz">
            <b>{data.avg}%</b>
            <small>Quiz accuracy · {data.attempts.length} saved attempts</small>
          </div>
        </section>
        <section className="panel expert-panel">
          <div className="list-title">
            <h2>Recommendations</h2>
            <Link to="/assessments">Practice</Link>
          </div>
          <ExpertRecommendations report={report} documents={docs} />
          <p className="core-note">{report.disclaimer}</p>
          {report.excluded > 0 && (
            <p className="core-note">
              {report.excluded} unreviewed, out-of-scope, outdated, duplicate or
              unmapped response records were excluded from current diagnosis.
            </p>
          )}
        </section>
        <section className="topic-mastery panel">
          <div className="list-title">
            <h2>Topic evidence</h2>
            <span>At least 5 distinct answers before a gap is diagnosed</span>
          </div>
          {report.decisions.map((r) => (
            <div className="topic-row" key={r.topicId}>
              <div>
                <b>{r.topicName}</b>
                <span>
                  {r.state} · {r.facts.uniqueAnswered} distinct answers
                </span>
              </div>
              <div className="topic-bar">
                <i style={{ width: `${r.facts.accuracy}%` }} />
              </div>
              <strong>
                {r.facts.uniqueAnswered ? `${r.facts.accuracy}%` : "—"}
              </strong>
            </div>
          ))}
        </section>
        <section className="attempt-history panel">
          <div className="list-title">
            <h2>Recent practice</h2>
            <span>{data.attempts.length} total</span>
          </div>
          {data.attempts.slice(0, 8).map((a) => (
            <div key={a.id}>
              <span>{new Date(a.createdAt).toLocaleDateString()}</span>
              <b>{a.title}</b>
              <strong>{a.score}%</strong>
            </div>
          ))}
        </section>
      </details>
    </AppShell>
  );
}
