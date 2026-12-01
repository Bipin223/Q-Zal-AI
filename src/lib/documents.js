import { BANK_KEY, bankOverrides } from "./expert/bankStore.js";
const DB_NAME = "qzal-learning-library",
  STORE = "documents",
  VERSION = 1;
function db() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE))
        request.result.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function operate(mode, action) {
  const database = await db();
  try {
    return await new Promise((resolve, reject) => {
      const tx = database.transaction(STORE, mode),
        request = action(tx.objectStore(STORE));
      let value;
      request.onsuccess = () => (value = request.result);
      tx.oncomplete = () => resolve(value);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () =>
        reject(tx.error || new Error("Storage transaction cancelled"));
    });
  } finally {
    database.close();
  }
}
function changed() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event("qzal-documents-changed"));
}
export async function listDocuments() {
  return (await operate("readonly", (store) => store.getAll())).sort(
    (a, b) => b.createdAt - a.createdAt,
  );
}
export async function saveDocument(doc) {
  await operate("readwrite", (store) => store.put(doc));
  changed();
  return doc;
}
export async function removeDocument(id) {
  const before = localStorage.getItem(BANK_KEY);
  const linked = bankOverrides();
  const rest = linked.filter((q) => q.sourceId !== id);
  if (rest.length !== linked.length)
    localStorage.setItem(BANK_KEY, JSON.stringify(rest));
  try {
    await operate("readwrite", (store) => store.delete(id));
  } catch (e) {
    if (before === null) localStorage.removeItem(BANK_KEY);
    else localStorage.setItem(BANK_KEY, before);
    throw e;
  }
  changed();
  window.dispatchEvent(new Event("qzal-learning-changed"));
}
