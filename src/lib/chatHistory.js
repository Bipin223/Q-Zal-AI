// Local archived conversations. Separate DB leaves existing study-session records intact.
const NAME = "qzal-chat-history",
  STORE = "conversations";
async function operate(mode, action) {
  const db = await new Promise((resolve, reject) => {
    const r = indexedDB.open(NAME, 1);
    r.onupgradeneeded = () =>
      r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode),
        req = action(tx.objectStore(STORE));
      let result;
      req.onsuccess = () => (result = req.result);
      tx.oncomplete = () => resolve(result);
      tx.onerror = tx.onabort = () =>
        reject(tx.error || new Error("Could not save chat history."));
    });
  } finally {
    db.close();
  }
}
function changed() {
  window.dispatchEvent(new Event("qzal-chat-history-changed"));
}
export async function listChatHistory() {
  return (await operate("readonly", (s) => s.getAll())).sort(
    (a, b) => b.archivedAt - a.archivedAt,
  );
}
export async function archiveChat(session, sourceTitle = "General chat") {
  if (!session?.messages?.length) return null;
  const records = await listChatHistory(),
    signature = JSON.stringify(session.messages);
  const existing = records.find(
    (r) =>
      r.sourceId === session.id && JSON.stringify(r.messages) === signature,
  );
  if (existing) return existing;
  if (records.length >= 500)
    throw new Error(
      "Chat history has 500 conversations. Remove an old conversation from History before starting another.",
    );
  const first =
    session.messages.find((m) => m.role === "user")?.content || "Conversation";
  const record = {
    id: crypto.randomUUID(),
    sourceId: session.id,
    sourceTitle,
    title: first.replace(/\s+/g, " ").slice(0, 120),
    messages: structuredClone(session.messages),
    archivedAt: Date.now(),
  };
  await operate("readwrite", (s) => s.put(record));
  changed();
  return record;
}
export async function deleteChatHistory(id) {
  await operate("readwrite", (s) => s.delete(id));
  changed();
}
export async function clearChatHistory() {
  await operate("readwrite", (s) => s.clear());
  changed();
}

export async function renameChatHistory(id, title) {
  const clean = String(title).replace(/\s+/g, " ").trim().slice(0, 120);
  if (!clean) throw new Error("Enter a name for this conversation.");
  const record = await operate("readonly", (s) => s.get(id));
  if (!record) throw new Error("This saved chat is no longer available.");
  await operate("readwrite", (s) => s.put({ ...record, title: clean }));
  changed();
}
