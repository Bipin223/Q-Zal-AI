import { clearFavorites } from "./favorites";
import { clearChatHistory } from "./chatHistory";
function database() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open("qzal-study-sessions", 1);
    r.onupgradeneeded = () =>
      r.result.createObjectStore("sessions", { keyPath: "id" });
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function operate(mode, action) {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("sessions", mode);
      const req = action(tx.objectStore("sessions"));
      let value;
      req.onsuccess = () => {
        value = req.result;
      };
      tx.oncomplete = () => resolve(value);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
export const loadStudy = async (id) =>
  (await operate("readonly", (store) => store.get(id))) || {
    id,
    messages: [],
    notes: "",
    podcast: "",
    updatedAt: Date.now(),
  };
export const saveStudy = (session) =>
  operate("readwrite", (store) => store.put(session));
export const removeStudy = (id) =>
  operate("readwrite", (store) => store.delete(id));
export function parseQuestions(text, count) {
  let data;
  try {
    data = JSON.parse(
      text
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, ""),
    );
  } catch {
    throw new Error(
      "The AI returned an invalid quiz. Try generating it again.",
    );
  }
  if (
    !Array.isArray(data) ||
    data.length !== count ||
    data.some(
      (q) =>
        typeof q.question !== "string" ||
        !q.question.trim() ||
        !Array.isArray(q.options) ||
        q.options.length !== 4 ||
        q.options.some((o) => typeof o !== "string" || !o.trim()) ||
        !Number.isInteger(q.answer) ||
        q.answer < 0 ||
        q.answer > 3 ||
        typeof q.explanation !== "string",
    )
  )
    throw new Error(
      "The quiz did not contain the expected questions and answers. Try again.",
    );
  return data.map((q) => ({
    ...q,
    id: crypto.randomUUID(),
    topic: typeof q.topic === "string" ? q.topic : "",
  }));
}
export function downloadText(text, title, extension = "md") {
  const url = URL.createObjectURL(
    new Blob([text], {
      type:
        ({
          html: "text/html",
          json: "application/json",
          csv: "text/csv",
          md: "text/markdown",
        }[extension] || "text/plain") + ";charset=utf-8",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `${title.replace(/[^\p{L}\p{N}\s_-]/gu, "").slice(0, 80) || "Study notes"}.${extension}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const clearStudySessions = () =>
  Promise.all([
    operate("readwrite", (store) => store.clear()),
    clearChatHistory(),
    clearFavorites(),
  ]);
