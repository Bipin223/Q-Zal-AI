import { useState } from "react";
import { Pencil, Plus, Archive, Check } from "lucide-react";
import GlassSelect from "./GlassSelect";
import { useAuth } from "../auth";
import { isLocalAdmin } from "../lib/localAdmin";
import { TOPICS } from "../lib/expert/knowledge.js";
import { SEED_BANK } from "../lib/expert/questionBank.js";
import { bankOverrides, saveBankQuestion } from "../lib/expert/bankStore.js";
const blank = () => ({
  id: `custom-${crypto.randomUUID()}`,
  topicId: TOPICS[0].id,
  question: "",
  options: ["", "", "", ""],
  answer: 0,
  explanation: "",
  difficulty: "Medium",
  reviewStatus: "draft",
  disabled: false,
});
export default function QuestionBankEditor({ onChange }) {
  const { user } = useAuth(),
    [editing, setEditing] = useState(null),
    [message, setMessage] = useState(""),
    [version, setVersion] = useState(0);
  if (!isLocalAdmin(user)) return null;
  const all = [
    ...new Map(
      [...SEED_BANK, ...bankOverrides()]
        .filter((q) => !q.sourceId)
        .map((q) => [q.id, q]),
    ).values(),
  ];
  function save(e) {
    e.preventDefault();
    try {
      saveBankQuestion(editing);
      setEditing(null);
      setVersion(version + 1);
      onChange();
      setMessage(
        "Saved locally. Edited question versions invalidate old diagnostic evidence for that question.",
      );
    } catch (e) {
      setMessage(e.message);
    }
  }
  return (
    <details className="bank-editor">
      <summary>
        <Pencil /> Question bank · local admin
      </summary>
      <p className="core-note">
        Prototype curation only—not secure admin authorization. Starter items
        need faculty review. Drafts are excluded from student practice.
      </p>
      <button
        type="button"
        className="flow-control"
        data-hover-activate="false"
        onClick={() => {
          setEditing(blank());
          setMessage("");
        }}
      >
        <Plus /> Add question
      </button>
      {message && <p role="status">{message}</p>}
      {editing && (
        <form className="bank-edit-form" onSubmit={save}>
          <label className="study-field">
            Topic
            <GlassSelect
              aria-label="Question topic"
              value={editing.topicId}
              onChange={(e) =>
                setEditing({ ...editing, topicId: e.target.value })
              }
            >
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </GlassSelect>
          </label>
          <label className="study-field">
            Question
            <textarea
              required
              maxLength={2000}
              value={editing.question}
              onChange={(e) =>
                setEditing({ ...editing, question: e.target.value })
              }
            />
          </label>
          {editing.options.map((o, i) => (
            <label className="study-field" key={i}>
              Option {i + 1}
              <input
                required
                maxLength={1000}
                value={o}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    options: editing.options.map((x, j) =>
                      j === i ? e.target.value : x,
                    ),
                  })
                }
              />
            </label>
          ))}
          <div className="builder-row">
            <label className="study-field">
              Correct answer
              <GlassSelect
                value={editing.answer}
                onChange={(e) =>
                  setEditing({ ...editing, answer: Number(e.target.value) })
                }
              >
                {[0, 1, 2, 3].map((n) => (
                  <option key={n} value={n}>
                    Option {n + 1}
                  </option>
                ))}
              </GlassSelect>
            </label>
            <label className="study-field">
              Difficulty
              <GlassSelect
                value={editing.difficulty}
                onChange={(e) =>
                  setEditing({ ...editing, difficulty: e.target.value })
                }
              >
                {["Easy", "Medium", "Hard"].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </GlassSelect>
            </label>
            <label className="study-field">
              Review status
              <GlassSelect
                value={editing.reviewStatus}
                onChange={(e) =>
                  setEditing({ ...editing, reviewStatus: e.target.value })
                }
              >
                {["draft", "sample", "reviewed"].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </GlassSelect>
            </label>
          </div>
          <label className="study-field">
            Explanation
            <textarea
              required
              maxLength={4000}
              value={editing.explanation}
              onChange={(e) =>
                setEditing({ ...editing, explanation: e.target.value })
              }
            />
          </label>
          <div className="expert-actions">
            <button type="submit" className="btn btn-primary">
              <Check /> Save question
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <div className="bank-editor-list">
        {all.map((q) => (
          <div key={q.id}>
            <span>
              <b>{q.question}</b>
              <small>
                {TOPICS.find((t) => t.id === q.topicId).name} · {q.reviewStatus}
                {q.disabled ? " · retired" : ""}
              </small>
            </span>
            <button
              type="button"
              aria-label={`Edit ${q.question}`}
              className="study-icon"
              data-hover-activate="false"
              onClick={() => setEditing({ ...q, options: [...q.options] })}
            >
              <Pencil />
            </button>
            <button
              type="button"
              aria-label={`${q.disabled ? "Restore" : "Retire"} ${q.question}`}
              className="study-icon"
              data-hover-activate="false"
              onClick={() => {
                saveBankQuestion({ ...q, disabled: !q.disabled });
                setVersion(version + 1);
                onChange();
              }}
            >
              <Archive />
            </button>
          </div>
        ))}
      </div>
    </details>
  );
}
