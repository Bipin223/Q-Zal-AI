import GlassSelect from "../components/GlassSelect";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import AppShell from "../components/AppShell";
import { deleteMistake, listMistakes, updateMistake } from "../lib/learning";
export default function Mistakes() {
  const [items, setItems] = useState(listMistakes()),
    [filter, setFilter] = useState("all");
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash.startsWith("#mistake-")) return;
    setFilter("all");
    const frame = requestAnimationFrame(() => {
      let id;
      try {
        id = decodeURIComponent(hash.slice(1));
      } catch {
        return;
      }
      const node = document.getElementById(id);
      node?.scrollIntoView({
        block: "center",
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "auto"
          : "smooth",
      });
      node?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  function update(m) {
    updateMistake(m);
    setItems(listMistakes());
  }
  const shown = items.filter((m) => filter === "all" || m.status === filter);
  return (
    <AppShell
      title="Mistake notebook"
      subtitle="Turn incorrect answers into deliberate revision"
    >
      <section className="mistake-toolbar">
        <div>
          {["all", "review", "revising", "mastered"].map((x) => (
            <button
              className={filter === x ? "active" : ""}
              key={x}
              onClick={() => setFilter(x)}
            >
              {x[0].toUpperCase() + x.slice(1)}{" "}
              <span>
                {x === "all"
                  ? items.length
                  : items.filter((m) => m.status === x).length}
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="mistake-list">
        {shown.length === 0 ? (
          <div className="empty-library">
            <b>No mistakes in this view</b>
            <p>Incorrect assessment answers appear here automatically.</p>
          </div>
        ) : (
          shown.map((m) => (
            <article
              className="mistake-card"
              key={m.id}
              id={`mistake-${m.id}`}
              tabIndex={-1}
            >
              <div className="mistake-head">
                <span>{m.topic}</span>
                <GlassSelect
                  value={m.status}
                  onChange={(e) => update({ ...m, status: e.target.value })}
                >
                  <option value="review">Review</option>
                  <option value="revising">Revising</option>
                  <option value="mastered">Mastered</option>
                </GlassSelect>
              </div>
              <h3>{m.question}</h3>
              <div className="answer-compare">
                <div>
                  <b>Your answer</b>
                  <p>{m.yourAnswer}</p>
                </div>
                <div>
                  <b>Correct answer</b>
                  <p>{m.correctAnswer}</p>
                </div>
              </div>
              <div className="explanation">
                <b>Why</b>
                <p>{m.explanation}</p>
              </div>
              <label>
                Revision note
                <textarea
                  value={m.note || ""}
                  onChange={(e) =>
                    setItems((xs) =>
                      xs.map((x) =>
                        x.id === m.id ? { ...x, note: e.target.value } : x,
                      ),
                    )
                  }
                  onBlur={(e) => update({ ...m, note: e.target.value })}
                  placeholder="Write the misconception in your own words…"
                />
              </label>
              <button
                className="text-delete"
                onClick={() => {
                  deleteMistake(m.id);
                  setItems(listMistakes());
                }}
              >
                Delete entry
              </button>
            </article>
          ))
        )}
      </section>
    </AppShell>
  );
}
