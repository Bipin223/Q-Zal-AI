import { useEffect, useState } from "react";
import { Star, Search, Volume2, Trash2, ArrowUpRight } from "lucide-react";
import { useFavorites, removeFavorite } from "../lib/favorites";
import ChatMarkdown from "./ChatMarkdown";
import InlineReader from "./InlineReader";
import { stopReadAloud } from "./SpeechReader";
export default function FavoritesPanel({ onOpenChat, locked }) {
  const { items, loading, error } = useFavorites(),
    [query, setQuery] = useState(""),
    [selected, setSelected] = useState(null),
    [reader, setReader] = useState(null),
    [feedback, setFeedback] = useState(""),
    [busy, setBusy] = useState(false);
  const shown = items.filter((row) =>
    `${row.title} ${row.sourceTitle} ${row.text}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const current = shown.find((row) => row.id === selected) || shown[0];
  useEffect(() => {
    stopReadAloud();
    setReader(null);
  }, [current?.id]);
  useEffect(() => () => stopReadAloud(), []);
  async function remove(row) {
    setBusy(true);
    try {
      await removeFavorite(row.id);
    } catch (e) {
      setFeedback(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function open() {
    setBusy(true);
    try {
      await onOpenChat(current);
    } catch (e) {
      setFeedback(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="favorites-panel" aria-label="Favorites">
      <div className="favorites-heading">
        <Star />
        <div>
          <h2>Favorites</h2>
          <p>Saved text and chats · available in your workspace backup.</p>
        </div>
      </div>
      <label className="favorites-search">
        <Search />
        <input
          type="search"
          aria-label="Search favorites"
          placeholder="Find a favorite…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {(error || feedback) && <p role="alert">{error || feedback}</p>}
      {loading ? (
        <p>Loading favorites…</p>
      ) : !shown.length ? (
        <div className="favorites-empty">
          <Star />
          <h3>
            {query
              ? "No matching favorites"
              : "Keep something worth revisiting."}
          </h3>
          <p>
            Star an answer, conversation, note, or recap. Listen again with your
            browser voice — no audio-generation API call.
          </p>
        </div>
      ) : (
        <div className="favorites-layout">
          <div className="favorites-list" aria-label="Saved favorites">
            {shown.map((row) => (
              <button
                key={row.id}
                type="button"
                className={row.id === current?.id ? "is-selected" : ""}
                aria-pressed={row.id === current?.id}
                data-hover-activate="false"
                onClick={() => setSelected(row.id)}
              >
                <Star />
                <span>
                  <b>{row.title}</b>
                  <small>
                    {row.kind === "answer"
                      ? "Answer"
                      : row.kind === "chat"
                        ? "Conversation"
                        : row.kind === "notes"
                          ? "Notes"
                          : "Recap"}{" "}
                    · {row.sourceTitle}
                  </small>
                </span>
              </button>
            ))}
          </div>
          <article className="favorite-detail">
            <header>
              <h3>{current.title}</h3>
              <small>
                {new Date(current.createdAt).toLocaleDateString()} ·{" "}
                {current.sourceTitle}
              </small>
            </header>
            <div className="favorite-tools">
              {current.kind === "chat" && (
                <button
                  type="button"
                  disabled={busy || locked}
                  onClick={open}
                  data-hover-activate="false"
                >
                  <ArrowUpRight />
                  Open chat
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setReader({
                    text: current.text,
                    title: current.title,
                    favorite: current,
                  })
                }
                data-hover-activate="false"
              >
                <Volume2 />
                Read aloud
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => remove(current)}
                data-hover-activate="false"
                aria-label="Remove selected favorite"
              >
                <Trash2 />
                Remove
              </button>
            </div>
            <div className="favorite-text">
              {current.kind === "chat" && current.messages ? (
                current.messages.map((m, i) => (
                  <div key={i}>
                    <b>{m.role === "assistant" ? "Q-Zal AI" : "You"}</b>
                    {m.role === "assistant" ? (
                      <ChatMarkdown text={m.content} />
                    ) : (
                      <p style={{ whiteSpace: "pre-wrap" }}>{m.content}</p>
                    )}
                  </div>
                ))
              ) : (
                <ChatMarkdown text={current.text} />
              )}
            </div>
            <InlineReader
              reader={reader}
              onClose={() => {
                stopReadAloud();
                setReader(null);
              }}
            />
          </article>
        </div>
      )}
      <p className="favorites-storage-note">
        Saved in this browser, not a cloud account. Export a backup to keep or
        transfer your favorites.
      </p>
    </section>
  );
}
