import GlassSelect from "../components/GlassSelect";
import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import { listDocuments } from "../lib/documents";
import { askAI, useAI } from "../ai";
import {
  deleteAssessment,
  listAssessments,
  saveAssessment,
  saveAttempt,
  saveMistakes,
} from "../lib/learning";
function fallback(title, count) {
  const bank = [
    [
      "What is the best first step when studying this material?",
      [
        "Memorize every sentence",
        "Identify key concepts and relationships",
        "Skip difficult sections",
        "Only read the conclusion",
      ],
      1,
      "Understanding structure improves meaningful learning.",
    ],
    [
      "Which approach best checks genuine understanding?",
      [
        "Rereading only",
        "Explaining the idea in your own words",
        "Highlighting everything",
        "Counting pages",
      ],
      1,
      "Self-explanation reveals gaps in understanding.",
    ],
    [
      "What should you do after an incorrect answer?",
      [
        "Ignore it",
        "Record the misconception and revise it",
        "Delete the assessment",
        "Change the question",
      ],
      1,
      "Mistake analysis supports targeted revision.",
    ],
    [
      "Which evidence is strongest for mastery?",
      [
        "Recognition alone",
        "Applying the concept to a new example",
        "Time spent reading",
        "Number of highlighted lines",
      ],
      1,
      "Transfer to a new example demonstrates deeper understanding.",
    ],
    [
      "Why should answers be grounded in source material?",
      [
        "To make answers longer",
        "To make claims verifiable",
        "To avoid examples",
        "To remove reasoning",
      ],
      1,
      "Grounding makes explanations traceable and trustworthy.",
    ],
  ];
  return Array.from({ length: count }, (_, i) => {
    const q = bank[i % bank.length];
    return {
      id: crypto.randomUUID(),
      question: `${title}: ${q[0]}`,
      options: q[1],
      answer: q[2],
      explanation: q[3],
      topic: title,
    };
  });
}
export default function Assessments() {
  const { config, activeKey, activeModel } = useAI();
  const [docs, setDocs] = useState([]),
    [items, setItems] = useState(listAssessments()),
    [active, setActive] = useState(null),
    [answers, setAnswers] = useState({}),
    [result, setResult] = useState(null),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    listDocuments().then(setDocs);
  }, []);
  async function generate(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget),
      doc = docs.find((d) => d.id === f.get("document")),
      count = Number(f.get("count")),
      difficulty = f.get("difficulty");
    if (!doc) return setMessage("Add and select study material first.");
    if (activeKey && !activeModel)
      return setMessage(
        "Test your API key in Settings to fetch and select a model first.",
      );
    setBusy(true);
    setMessage("");
    let questions;
    try {
      if (activeKey && doc.text) {
        const prompt = `Create ${count} ${difficulty} multiple-choice questions from the source below. Return ONLY valid JSON array. Each object must have question, options (exactly 4 strings), answer (zero-based integer), explanation, and topic. Source: ${doc.text.slice(0, 24000)}`;
        const text = await askAI({
          provider: config.provider,
          model: activeModel,
          key: activeKey,
          messages: [{ role: "user", content: prompt }],
        });
        questions = JSON.parse(text.replace(/```json|```/g, "").trim()).map(
          (q) => ({ ...q, id: crypto.randomUUID() }),
        );
      } else questions = fallback(doc.title, count);
    } catch (err) {
      questions = fallback(doc.title, count);
      setMessage(
        `AI generation failed, so Q-Zal created a local practice set: ${err.message}`,
      );
    }
    const a = {
      id: crypto.randomUUID(),
      title: f.get("title") || `${doc.title} Practice`,
      documentId: doc.id,
      documentTitle: doc.title,
      difficulty,
      count: questions.length,
      questions,
      createdAt: Date.now(),
    };
    saveAssessment(a);
    setItems(listAssessments());
    setActive(a);
    setAnswers({});
    setResult(null);
    setBusy(false);
  }
  function submit() {
    const correct = active.questions.reduce(
        (n, q, i) => n + (Number(answers[i]) === Number(q.answer) ? 1 : 0),
        0,
      ),
      score = Math.round((correct / active.questions.length) * 100);
    const mistakes = active.questions
      .map((q, i) => ({ q, i }))
      .filter(({ q, i }) => Number(answers[i]) !== Number(q.answer))
      .map(({ q, i }) => ({
        id: crypto.randomUUID(),
        assessmentId: active.id,
        question: q.question,
        yourAnswer: q.options[answers[i]] || "No answer",
        correctAnswer: q.options[q.answer],
        explanation: q.explanation,
        topic: q.topic || active.documentTitle,
        status: "review",
        note: "",
        createdAt: Date.now(),
      }));
    saveMistakes(mistakes);
    saveAttempt({
      id: crypto.randomUUID(),
      assessmentId: active.id,
      title: active.title,
      score,
      correct,
      total: active.questions.length,
      createdAt: Date.now(),
    });
    setResult({ score, correct, mistakes });
  }
  if (active)
    return (
      <AppShell
        title={active.title}
        subtitle={`${active.difficulty} · ${active.questions.length} questions`}
        actions={
          <button
            className="btn btn-outline"
            onClick={() => {
              setActive(null);
              setResult(null);
            }}
          >
            Exit quiz
          </button>
        }
      >
        <section className="quiz-shell">
          {result ? (
            <div className="result-card">
              <div
                className="score-ring"
                style={{
                  background: `conic-gradient(var(--primary) 0 ${result.score}%,var(--border) ${result.score}%)`,
                }}
              >
                <span>{result.score}%</span>
              </div>
              <h2>
                {result.score >= 80
                  ? "Strong work"
                  : result.score >= 60
                    ? "Good progress"
                    : "Revision recommended"}
              </h2>
              <p>
                {result.correct} of {active.questions.length} correct.{" "}
                {result.mistakes.length} item(s) were added to your mistake
                notebook.
              </p>
              <div>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setAnswers({});
                    setResult(null);
                  }}
                >
                  Try again
                </button>
                <button
                  className="btn btn-outline"
                  onClick={() => setActive(null)}
                >
                  All assessments
                </button>
              </div>
            </div>
          ) : (
            <>
              {active.questions.map((q, i) => (
                <article className="quiz-question" key={q.id}>
                  <span>Question {i + 1}</span>
                  <h3>{q.question}</h3>
                  <div>
                    {q.options.map((o, j) => (
                      <label
                        className={answers[i] === j ? "chosen" : ""}
                        key={j}
                      >
                        <input
                          type="radio"
                          name={`q${i}`}
                          checked={answers[i] === j}
                          onChange={() => setAnswers((a) => ({ ...a, [i]: j }))}
                        />
                        <b>{String.fromCharCode(65 + j)}</b>
                        {o}
                      </label>
                    ))}
                  </div>
                </article>
              ))}
              <button
                className="btn btn-primary submit-quiz"
                disabled={
                  Object.keys(answers).length !== active.questions.length
                }
                onClick={submit}
              >
                Submit assessment
              </button>
            </>
          )}
        </section>
      </AppShell>
    );
  return (
    <AppShell
      title="Assessments"
      subtitle="Generate, complete, and review source-grounded practice"
    >
      <section className="assessment-grid">
        <form className="assessment-builder" onSubmit={generate}>
          <span className="eyebrow">
            <i className="dot" />
            Assessment builder
          </span>
          <h2>Create focused practice</h2>
          <div className="field">
            <label>Study material</label>
            <GlassSelect name="document" required>
              <option value="">Choose material</option>
              {docs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </GlassSelect>
          </div>
          <div className="field">
            <label>Assessment title</label>
            <input name="title" placeholder="Optional custom title" />
          </div>
          <div className="builder-row">
            <div className="field">
              <label>Questions</label>
              <GlassSelect name="count" defaultValue="5">
                <option>5</option>
                <option>10</option>
                <option>15</option>
              </GlassSelect>
            </div>
            <div className="field">
              <label>Difficulty</label>
              <GlassSelect name="difficulty" defaultValue="Medium">
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </GlassSelect>
            </div>
          </div>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Generating…" : "Generate assessment"}
          </button>
          <small>
            {activeKey
              ? "AI generation enabled"
              : "Local practice mode · Add an API key for source-specific AI questions"}
          </small>
          {message && <p className="form-message">{message}</p>}
        </form>
        <div className="assessment-list">
          <div className="list-title">
            <h2>Your assessments</h2>
            <span>{items.length} saved</span>
          </div>
          {items.length === 0 ? (
            <div className="empty-library">
              <b>No assessments yet</b>
              <p>Choose material and generate your first practice set.</p>
            </div>
          ) : (
            items.map((a) => (
              <article key={a.id}>
                <div>
                  <span>
                    {a.difficulty} · {a.count} questions
                  </span>
                  <h3>{a.title}</h3>
                  <p>
                    {a.documentTitle} ·{" "}
                    {new Date(a.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setActive(a);
                      setAnswers({});
                      setResult(null);
                    }}
                  >
                    Start
                  </button>
                  <button
                    className="icon-delete"
                    onClick={() => {
                      deleteAssessment(a.id);
                      setItems(listAssessments());
                    }}
                  >
                    ×
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </AppShell>
  );
}
