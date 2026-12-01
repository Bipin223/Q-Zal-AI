import GlassSelect from "../components/GlassSelect";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BrainCircuit, Sparkles, Trash2, ClipboardCheck } from "lucide-react";
import AppShell from "../components/AppShell";
import StudyQuiz from "../components/StudyQuiz";
import QuestionBankEditor from "../components/QuestionBankEditor";
import { listDocuments } from "../lib/documents";
import { askAI, useAI } from "../ai";
import {
  deleteAssessment,
  listAssessments,
  saveAssessment,
} from "../lib/learning";
import { parseQuestions } from "../lib/study";
import { SUBJECTS, TOPICS } from "../lib/expert/knowledge.js";
import { readQuestionBank } from "../lib/expert/bankStore.js";
import { selectQuestions } from "../lib/expert/questionBank.js";
export default function Assessments() {
  const { config, ready } = useAI(),
    [params] = useSearchParams();
  const initialTopic = TOPICS.find((t) => t.id === params.get("topic"));
  const [docs, setDocs] = useState([]),
    [items, setItems] = useState(listAssessments()),
    [active, setActive] = useState(
      () =>
        listAssessments().find((a) => a.id === params.get("assessment")) ||
        null,
    ),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [mode, setMode] = useState("bank"),
    [subject, setSubject] = useState(initialTopic?.subjectId || "dbms"),
    [topic, setTopic] = useState(initialTopic?.id || ""),
    [bank, setBank] = useState(readQuestionBank());
  useEffect(() => {
    let alive = true;
    listDocuments()
      .then((x) => alive && setDocs(x))
      .catch(() => {});
    function refresh() {
      setItems(listAssessments());
      setBank(readQuestionBank());
    }
    window.addEventListener("qzal-learning-changed", refresh);
    return () => {
      alive = false;
      window.removeEventListener("qzal-learning-changed", refresh);
    };
  }, []);
  async function generate(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    const f = new FormData(e.currentTarget),
      count = Number(f.get("count")),
      difficulty = f.get("difficulty");
    try {
      let questions, source, title, origin;
      if (mode === "bank") {
        questions = selectQuestions(bank, {
          subjectId: subject,
          topicId: topic,
          difficulty,
          count,
        });
        if (!questions.length)
          throw new Error(
            "No active questions match. Choose Mixed difficulty or another topic.",
          );
        origin = "local-bank";
        source =
          TOPICS.find((t) => t.id === topic)?.name ||
          SUBJECTS.find((s) => s.id === subject).name;
        title = `${source} · Practice`;
        if (questions.length < count)
          setMessage(
            `Only ${questions.length} distinct questions match. The set uses those without repeating questions.`,
          );
      } else {
        if (!ready)
          throw new Error(
            "Source-specific AI generation needs a configured provider. Local question-bank practice remains available.",
          );
        const doc = docs.find((d) => d.id === f.get("document"));
        if (!doc?.text?.trim())
          throw new Error("Choose material with extracted text.");
        const text = await askAI({
          provider: config.provider,
          model: config.model,
          messages: [
            {
              role: "user",
              content: `Create exactly ${count} ${difficulty} multiple-choice questions from the source below. Return ONLY a JSON array. Each object must have question, options (exactly 4 strings), answer (zero-based integer), explanation and topic. Source: ${doc.text.slice(0, 24000)}`,
            },
          ],
        });
        questions = parseQuestions(text, count);
        source = doc.title;
        title = `${source} Practice`;
        origin = "ai";
      }
      const a = {
        id: crypto.randomUUID(),
        title: f.get("title")?.trim() || title,
        origin,
        documentId: mode === "bank" ? `bank:${subject}` : f.get("document"),
        documentTitle: source,
        difficulty,
        count: questions.length,
        questions,
        createdAt: Date.now(),
      };
      saveAssessment(a);
      setItems(listAssessments());
      setActive(a);
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (active)
    return (
      <AppShell
        title={active.title}
        subtitle={`${active.difficulty} · ${active.questions.length} questions`}
      >
        <section className="quiz-shell">
          {message && (
            <p className="form-message" role="status">
              {message}
            </p>
          )}
          <StudyQuiz assessment={active} onExit={() => setActive(null)} />
        </section>
      </AppShell>
    );
  return (
    <AppShell title="Practice" subtitle="">
      <section className="assessment-grid">
        <form className="assessment-builder" onSubmit={generate}>
          <h2>
            <ClipboardCheck /> New practice
          </h2>
          <div
            className="core-mode"
            role="group"
            aria-label="Assessment source"
          >
            <button
              type="button"
              aria-pressed={mode === "bank"}
              data-hover-activate="false"
              onClick={() => {
                setMode("bank");
                setMessage("");
              }}
            >
              <BrainCircuit />
              Question bank
            </button>
            <button
              type="button"
              aria-pressed={mode === "ai"}
              data-hover-activate="false"
              onClick={() => {
                setMode("ai");
                setMessage("");
              }}
            >
              <Sparkles />
              AI source
            </button>
          </div>
          <details className="learner-details practice-scope">
            <summary>
              <BrainCircuit /> Evidence rules
            </summary>
            <p>
              Bank practice works without AI. Only reviewed DBMS answers drive
              topic recommendations; starter samples and AI quizzes are practice
              only.
            </p>
          </details>
          {mode === "bank" ? (
            <>
              <div className="field">
                <label>Subject</label>
                <GlassSelect
                  aria-label="Practice subject"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    setTopic("");
                  }}
                >
                  {SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </GlassSelect>
              </div>
              <div className="field">
                <label>Topic</label>
                <GlassSelect
                  aria-label="Practice topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                >
                  <option value="">All topics</option>
                  {TOPICS.filter((t) => t.subjectId === subject).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </GlassSelect>
              </div>
            </>
          ) : (
            <div className="field">
              <label>Study material</label>
              <GlassSelect
                name="document"
                aria-label="Assessment material"
                required
              >
                <option value="">Choose material</option>
                {docs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </GlassSelect>
            </div>
          )}
          <div className="builder-row">
            <div className="field">
              <label>Questions</label>
              <GlassSelect
                name="count"
                aria-label="Question count"
                defaultValue="5"
              >
                {[5, 10, 15].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </GlassSelect>
            </div>
            <div className="field">
              <label>Difficulty</label>
              <GlassSelect
                name="difficulty"
                aria-label="Practice difficulty"
                defaultValue="Mixed"
              >
                {(mode === "bank"
                  ? ["Mixed", "Easy", "Medium", "Hard"]
                  : ["Easy", "Medium", "Hard"]
                ).map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </GlassSelect>
            </div>
          </div>
          <details className="learner-details practice-title">
            <summary>Custom title (optional)</summary>
            <div className="field">
              <label htmlFor="assessment-title">Assessment title</label>
              <input
                id="assessment-title"
                name="title"
                placeholder="Name this practice set"
                maxLength={180}
              />
            </div>
          </details>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            <ClipboardCheck aria-hidden="true" />
            {busy
              ? "Preparing…"
              : mode === "bank"
                ? "Build quiz"
                : "Generate quiz"}
          </button>
          <small>
            {mode === "bank"
              ? "No API required · samples are not validated assessment evidence."
              : "Optional AI-generated questions; not used for expert topic diagnosis."}
          </small>
          {message && (
            <p className="form-message" role="status">
              {message}
            </p>
          )}
        </form>
        <div className="assessment-list">
          <div className="list-title">
            <h2>Saved quizzes</h2>
            <span>{items.length} saved</span>
          </div>
          {items.length === 0 ? (
            <div className="empty-library">
              <b>No assessments yet</b>
              <p>
                Start from the local question bank. No upload or API key is
                needed.
              </p>
            </div>
          ) : (
            items.map((a) => (
              <article key={a.id}>
                <div>
                  <span>
                    {a.origin === "local-bank"
                      ? "Question bank"
                      : a.origin === "ai"
                        ? "AI source"
                        : "Saved practice"}{" "}
                    · {a.difficulty} · {a.questions.length} questions
                  </span>
                  <h3>{a.title}</h3>
                  <p>
                    {a.documentTitle} ·{" "}
                    {new Date(a.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setActive(a)}
                  >
                    Start
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${a.title}`}
                    className="icon-delete"
                    data-hover-activate="false"
                    onClick={() => {
                      deleteAssessment(a.id);
                      setItems(listAssessments());
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
      <QuestionBankEditor onChange={() => setBank(readQuestionBank())} />
    </AppShell>
  );
}
