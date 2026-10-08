import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import AppShell from "../components/AppShell";
import { useAuth } from "../auth";
import { listDocuments } from "../lib/documents";
import { listAssessments, listMistakes, masterySummary } from "../lib/learning";
export default function Dashboard() {
  const { user } = useAuth();
  const [docs, setDocs] = useState([]),
    [summary, setSummary] = useState(masterySummary()),
    [mistakes, setMistakes] = useState(listMistakes()),
    [assessments, setAssessments] = useState(listAssessments());
  useEffect(() => {
    let mounted = true;
    const refresh = () => {
      listDocuments()
        .then((data) => {
          if (mounted) setDocs(data);
        })
        .catch(() => {});
      setSummary(masterySummary());
      setMistakes(listMistakes());
      setAssessments(listAssessments());
    };
    refresh();
    window.addEventListener("qzal-documents-changed", refresh);
    window.addEventListener("qzal-learning-changed", refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      mounted = false;
      window.removeEventListener("qzal-documents-changed", refresh);
      window.removeEventListener("qzal-learning-changed", refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const activityPoints = summary.attempts.length * 2;
  const attemptedIds = new Set(summary.attempts.map((a) => a.assessmentId));
  const reviewedTopics = new Set(
    assessments
      .filter((a) => attemptedIds.has(a.id))
      .flatMap((a) =>
        a.questions.map((q) => q.topic || a.documentTitle || a.title),
      )
      .filter(Boolean),
  );
  mistakes
    .filter((m) => m.status === "mastered")
    .forEach((m) => {
      if (m.topic) reviewedTopics.add(m.topic);
    });
  const recommendations = mistakes.filter((m) => m.status !== "mastered");
  const history = [...summary.attempts].sort(
    (a, b) => a.createdAt - b.createdAt,
  );
  let scoreTotal = 0;
  const evidence = history
    .map((a, i) => {
      scoreTotal += a.score;
      return Math.round(scoreTotal / (i + 1));
    })
    .slice(-12);
  const graph = evidence.length
    ? evidence.length === 1
      ? [
          [0, evidence[0]],
          [100, evidence[0]],
        ]
      : evidence.map((score, i) => [(i * 100) / (evidence.length - 1), score])
    : [
        [0, 0],
        [100, 0],
      ];
  const graphClip = `polygon(${graph.map(([x, score]) => `${x}% ${100 - score}%`).join(",")},100% 100%,0 100%)`;
  function sourceAccuracy(id) {
    const ids = new Set(
      assessments.filter((a) => a.documentId === id).map((a) => a.id),
    );
    const attempts = summary.attempts.filter((a) => ids.has(a.assessmentId));
    return attempts.length
      ? Math.round(attempts.reduce((n, a) => n + a.score, 0) / attempts.length)
      : 0;
  }
  return (
    <AppShell
      title={`Good morning, ${user?.name} 👋`}
      subtitle="Here is the clearest next step in your learning path."
      actions={
        <Link className="btn btn-primary" to="/documents">
          ＋ Add material
        </Link>
      }
    >
      <div className="dashboard-content">
        <section className="dash-stats">
          {[
            [
              "Overall mastery",
              `${summary.mastery}%`,
              `${100 - summary.mastery} point knowledge distance`,
              "/mastery",
              "Explore mastery",
            ],
            [
              "Study activity",
              `${activityPoints} points`,
              `${summary.attempts.length} assessment attempts`,
              "/assessments",
              "View study activity",
            ],
            [
              "Quiz accuracy",
              `${summary.avg}%`,
              summary.attempts.length
                ? "Based on completed quizzes"
                : "Take your first assessment",
              "/assessments",
              "Practice a quiz",
            ],
            [
              "Concepts reviewed",
              String(reviewedTopics.size),
              `${summary.reviewed} recovered mistakes`,
              "/mistakes",
              "Review your notebook",
            ],
          ].map(([l, n, d, to, hint]) => (
            <Link
              className="dash-card"
              key={l}
              to={to}
              aria-label={`${l}: ${n}. ${d}. ${hint}`}
            >
              <span className="label">{l}</span>
              <ArrowUpRight className="dash-card-arrow" aria-hidden="true" />
              <div className="number">{n}</div>
              <span className="delta">{d}</span>
              <span className="dash-card-destination">{hint}</span>
            </Link>
          ))}
        </section>
        <section className="dash-grid">
          <div className="panel">
            <div className="list-title">
              <h3>Continue learning</h3>
              <Link to="/documents">View all</Link>
            </div>
            {docs.length === 0 ? (
              <div className="empty-library">
                <b>No material yet</b>
                <p>Add a document to start learning.</p>
              </div>
            ) : (
              docs.slice(0, 4).map((d) => (
                <Link
                  className="doc-row"
                  to={
                    d.text?.trim()
                      ? `/assistant?source=${encodeURIComponent(d.id)}`
                      : `/documents?source=${encodeURIComponent(d.id)}`
                  }
                  key={d.id}
                >
                  <span className="doc-icon">
                    {d.source === "drive"
                      ? "DR"
                      : d.mime?.includes("pdf")
                        ? "PDF"
                        : d.mime?.startsWith("image")
                          ? "IMG"
                          : "TXT"}
                  </span>
                  <div className="doc-info">
                    <b>{d.title}</b>
                    <span>
                      Semester {d.semester} · {d.course}
                    </span>
                  </div>
                  <div
                    className="doc-progress"
                    role="progressbar"
                    aria-label={`${d.title} quiz accuracy`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={sourceAccuracy(d.id)}
                    title={`Quiz accuracy: ${sourceAccuracy(d.id)}%`}
                  >
                    <i style={{ width: `${sourceAccuracy(d.id)}%` }} />
                  </div>
                </Link>
              ))
            )}
            <div
              className="mastery"
              style={{ boxShadow: "none", marginTop: 18 }}
            >
              <div className="mastery-top">
                <h3>Learning progress</h3>
                <span className="chip">{summary.attempts.length} attempts</span>
              </div>
              <div
                className="chart-card"
                role="img"
                aria-label={
                  history.length
                    ? `Learning progress: average quiz accuracy ${evidence.at(-1)}% across ${history.length} attempts`
                    : "Learning progress: no completed assessments yet"
                }
              >
                <div className="chart-line" style={{ clipPath: graphClip }} />
              </div>
            </div>
          </div>
          <aside className="panel">
            <div className="list-title">
              <h3>Recommended next</h3>
              <Link to="/mistakes">Notebook</Link>
            </div>
            {recommendations.length === 0 ? (
              <div className="recommend">
                <b>
                  {summary.attempts.length
                    ? "Keep your practice going"
                    : "Generate your first assessment"}
                </b>
                <p>
                  Practice creates mastery evidence and personalized
                  recommendations.
                </p>
                <Link className="btn btn-outline" to="/assessments">
                  Open assessments
                </Link>
              </div>
            ) : (
              recommendations.slice(0, 3).map((m) => (
                <div className="recommend" key={m.id}>
                  <b>{m.topic}</b>
                  <p>{m.question}</p>
                  <Link
                    className="btn btn-outline"
                    to={`/mistakes#mistake-${encodeURIComponent(m.id)}`}
                  >
                    Review mistake
                  </Link>
                </div>
              ))
            )}
          </aside>
        </section>
      </div>
    </AppShell>
  );
}
