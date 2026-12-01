import { useState } from "react";
import { recordAssessmentResult } from "../lib/learning";
import { gradeAssessment } from "../lib/expert/grading.js";
import { Link } from "react-router-dom";
export default function StudyQuiz({ assessment, onExit }) {
  const [answers, setAnswers] = useState({}),
    [result, setResult] = useState(null),
    [error, setError] = useState(""),
    [submitting, setSubmitting] = useState(false);
  function submit(e) {
    e.preventDefault();
    if (result || submitting) return;
    setSubmitting(true);
    try {
      setResult(recordAssessmentResult(assessment, answers, gradeAssessment));
      setError("");
    } catch (e) {
      setError(
        e.message || "Could not save the result. Check browser storage.",
      );
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <div className="study-quiz">
      <div className="study-output-head">
        <h3>{assessment.title}</h3>
        <button type="button" className="text-button" onClick={onExit}>
          Close quiz
        </button>
      </div>
      {result ? (
        <div className="study-quiz-result">
          <b>{result.score}%</b>
          <h3>
            {result.correct} of {assessment.questions.length} correct
          </h3>
          <p>
            Your attempt is saved. Incorrect answers are in your mistake
            notebook. Only reviewed, current-version DBMS bank responses
            contribute to topic recommendations; other practice scores stay separate.
          </p>
          <div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setAnswers({});
                setResult(null);
                setError("");
              }}
            >
              Try again
            </button>
            <Link className="btn btn-outline" to="/mistakes">
              Review mistakes
            </Link>
            <Link className="btn btn-primary" to="/mastery">
              See learning recommendations
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={submit}>
          {assessment.questions.map((q, i) => (
            <fieldset className="study-question" key={q.id}>
              <legend>
                {i + 1}. {q.question}
              </legend>
              {q.options.map((option, n) => (
                <label key={n}>
                  <input
                    type="radio"
                    name={`study-q-${q.id}`}
                    value={n}
                    checked={answers[i] === n}
                    onChange={() => setAnswers({ ...answers, [i]: n })}
                    disabled={submitting}
                  />
                  {option}
                </label>
              ))}
            </fieldset>
          ))}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={
              submitting ||
              Object.keys(answers).length !== assessment.questions.length
            }
          >
            Submit quiz
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {result && (
        <div className="study-quiz-review">
          {assessment.questions.map((q, i) => (
            <article key={q.id}>
              <b>
                {answers[i] === q.answer ? "Correct" : "Review"} · {q.question}
              </b>
              <p>Answer: {q.options[q.answer]}</p>
              <p>{q.explanation}</p>
              {q.sourceId && (
                <Link
                  className="flow-link"
                  to={`/documents?source=${encodeURIComponent(q.sourceId)}`}
                >
                  Review source{q.sourceLocator ? ` · ${q.sourceLocator}` : ""}
                </Link>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
