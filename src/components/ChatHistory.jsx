import { useEffect, useRef, useState } from "react";
import {
  Pencil,
  Check,
  History,
  Search,
  X,
  MessageSquare,
  Trash2,
  ArrowUpRight,
} from "lucide-react";
import {
  listChatHistory,
  deleteChatHistory,
  renameChatHistory,
} from "../lib/chatHistory";
export default function ChatHistory({ sourceId, onClose, onOpen }) {
  const dialog = useRef(null),
    search = useRef(null),
    alive = useRef(true);
  const [items, setItems] = useState([]),
    [query, setQuery] = useState(""),
    [scope, setScope] = useState("all"),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [confirmId, setConfirmId] = useState(null),
    [editing, setEditing] = useState(null),
    [name, setName] = useState("");
  async function refresh() {
    try {
      const rows = await listChatHistory();
      if (alive.current) {
        setItems(rows);
        setLoading(false);
      }
    } catch {
      if (alive.current) {
        setError("Could not load chat history. Check browser storage.");
        setLoading(false);
      }
    }
  }
  useEffect(() => {
    alive.current = true;
    dialog.current.showModal();
    refresh();
    window.addEventListener("qzal-chat-history-changed", refresh);
    return () => {
      alive.current = false;
      window.removeEventListener("qzal-chat-history-changed", refresh);
    };
  }, []);
  async function open(row) {
    setBusy(true);
    setError("");
    try {
      await onOpen(row);
      onClose();
    } catch (e) {
      if (alive.current) {
        setError(e.message);
        setBusy(false);
      }
    }
  }
  async function remove(row) {
    setBusy(true);
    setError("");
    try {
      await deleteChatHistory(row.id);
      await refresh();
      setConfirmId(null);
      search.current?.focus();
    } catch {
      setError("Could not delete this saved chat. Try again.");
    } finally {
      if (alive.current) setBusy(false);
    }
  }
  async function rename(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await renameChatHistory(editing, name);
      await refresh();
      setEditing(null);
    } catch (e) {
      setError(e.message);
    } finally {
      if (alive.current) setBusy(false);
    }
  }
  const shown = items.filter(
    (row) =>
      (scope === "all" || row.sourceId === sourceId) &&
      `${row.title} ${row.sourceTitle}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <dialog
      ref={dialog}
      className="chat-history-dialog"
      aria-labelledby="chat-history-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="chat-history-heading">
        <History aria-hidden="true" />
        <div>
          <h2 id="chat-history-title">Chat history</h2>
          <p>Saved locally. Clear chat saves a conversation here.</p>
        </div>
        <button
          type="button"
          className="study-icon"
          aria-label="Close chat history"
          disabled={busy}
          onClick={onClose}
        >
          <X />
        </button>
      </div>
      <div className="chat-history-search">
        <Search aria-hidden="true" />
        <input
          ref={search}
          type="search"
          aria-label="Search chat history"
          placeholder="Find a conversation…"
          value={query}
          maxLength={180}
          disabled={busy}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>
      <div className="chat-history-scopes">
        <button
          type="button"
          disabled={busy}
          aria-pressed={scope === "all"}
          onClick={() => setScope("all")}
        >
          All chats
        </button>
        <button
          type="button"
          disabled={busy}
          aria-pressed={scope === "source"}
          onClick={() => setScope("source")}
        >
          This source
        </button>
        <span>{shown.length} saved</span>
      </div>
      <div className="chat-history-list" aria-label="Saved conversations">
        {loading ? (
          <p className="study-muted">Loading history…</p>
        ) : !shown.length ? (
          <div className="chat-history-empty">
            <MessageSquare />
            <p>
              {query
                ? "No matching conversations."
                : "Your cleared chats will appear here. Reopen one to continue where you left off."}
            </p>
          </div>
        ) : (
          shown.map((row) => (
            <div className="chat-history-row" key={row.id}>
              <button
                type="button"
                className="chat-history-open"
                aria-label={`Open chat ${row.title}`}
                disabled={busy}
                data-hover-activate="false"
                onClick={() => open(row)}
              >
                <MessageSquare />
                <span>
                  <b>{row.title}</b>
                  <small>
                    {row.sourceTitle} ·{" "}
                    {new Date(row.archivedAt).toLocaleDateString()} ·{" "}
                    {row.messages.length} messages
                  </small>
                </span>
                <ArrowUpRight />
              </button>
              <button
                type="button"
                className="study-icon history-rename"
                aria-label={`Rename saved chat ${row.title}`}
                title="Rename chat"
                disabled={busy}
                data-hover-activate="false"
                onClick={() => {
                  setConfirmId(null);
                  setEditing(row.id);
                  setName(row.title);
                }}
              >
                <Pencil />
              </button>
              {editing === row.id && (
                <form className="history-rename-form" onSubmit={rename}>
                  <input
                    aria-label="Chat name"
                    value={name}
                    maxLength={120}
                    autoFocus
                    disabled={busy}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        e.preventDefault();
                        e.stopPropagation();
                        setEditing(null);
                      }
                    }}
                  />
                  <button
                    type="submit"
                    aria-label="Save chat name"
                    disabled={busy || !name.trim()}
                    data-hover-activate="false"
                  >
                    <Check />
                  </button>
                  <button
                    type="button"
                    aria-label="Cancel rename"
                    disabled={busy}
                    onClick={() => setEditing(null)}
                  >
                    <X />
                  </button>
                </form>
              )}
              <button
                type="button"
                className="study-icon history-delete"
                aria-label={`Delete saved chat ${row.title}`}
                title="Delete saved chat"
                disabled={busy}
                data-hover-activate="false"
                onClick={() => {
                  setEditing(null);
                  setConfirmId(row.id);
                }}
              >
                <Trash2 />
              </button>
              {confirmId === row.id && (
                <div className="history-delete-confirm">
                  <span>Delete this saved chat permanently?</span>
                  <button
                    type="button"
                    disabled={busy}
                    data-hover-activate="false"
                    onClick={() => remove(row)}
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmId(null)}
                  >
                    Keep
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
      {error && (
        <p className="study-feedback" role="alert">
          {error}
        </p>
      )}
    </dialog>
  );
}
