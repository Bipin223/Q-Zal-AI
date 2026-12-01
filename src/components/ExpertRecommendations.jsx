import { isDBMS } from "../lib/planner/syllabusMap";
import { Link } from "react-router-dom";
import { BrainCircuit, FileText, ArrowRight, Info } from "lucide-react";
import { topicById } from "../lib/expert/knowledge.js";
import { rankMaterialPages } from "../lib/expert/retrieval.js";
const factLabels = {
  uniqueAnswered: "Distinct questions answered",
  accuracy: "Accuracy (%)",
  wrongStreak: "Consecutive distinct-question errors",
  weakPrerequisite: "Prerequisite needs revision",
  confirmedSessions: "Distinct assessments completed",
  consistent: "Consistent recent results",
  reviewDue: "Spaced review due",
};
const operators = { gte: "≥", gt: ">", lt: "<", lte: "≤", eq: "=" };
const displayValue = (value) =>
  typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);
export default function ExpertRecommendations({
  report,
  documents = [],
  limit = 3,
}) {
  return (
    <div className="expert-recommendations">
      {report.recommendations.slice(0, limit).map((r) => {
        const target = topicById(r.targetTopicId),
          related = rankMaterialPages(
            `${target.name} ${target.terms}`,
            documents.filter(isDBMS),
            1,
          );
        return (
          <article className="recommend expert-recommend" key={r.topicId}>
            <span className="expert-label">
              <BrainCircuit />
              {r.topicName}
            </span>
            <b>{r.title}</b>
            <p>{r.reason}</p>
            <details className="expert-trace">
              <summary>
                <Info />
                Why this recommendation?
              </summary>
              <p>
                Knowledge base v{report.version} · priority-based rule
                evaluation · {r.state}
              </p>
              {r.trace.map((rule) => (
                <div key={rule.id}>
                  <b>
                    {rule.id} · {rule.name}
                    {rule.selected ? " · selected" : ""}
                  </b>
                  <ul>
                    {rule.conditions.map((c, i) => (
                      <li key={i}>
                        {factLabels[c.fact] || c.fact}:{" "}
                        {displayValue(c.observed)} {operators[c.op] || c.op}{" "}
                        {displayValue(c.threshold)}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <small>
                Fired rules are sorted by priority. Retakes do not create extra
                distinct-question evidence. These thresholds are heuristics, not
                a certified diagnosis.
              </small>
            </details>
            <details className="expert-lesson">
              <summary>
                <FileText />
                Read a short revision lesson
              </summary>
              <p>{target.lesson}</p>
            </details>
            {related.length > 0 && (
              <Link
                className="expert-material"
                to={`/documents?source=${encodeURIComponent(related[0].document.id)}`}
              >
                <FileText />
                {related[0].document.title}{related[0].page ? ` · Page ${related[0].page}` : ""}
                <small>
                  Local text match · {Math.round(related[0].score * 100)}%
                  cosine similarity, not confidence
                </small>
              </Link>
            )}
            <Link
              className="btn btn-outline"
              to={`/assessments?topic=${encodeURIComponent(target.id)}`}
            >
              Practice this topic
              <ArrowRight />
            </Link>
          </article>
        );
      })}
    </div>
  );
}
