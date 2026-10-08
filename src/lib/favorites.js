import { useSyncExternalStore } from "react";
const NAME = "qzal-favorites",
  STORE = "items";
const listeners = new Set();
let snapshot = { items: [], loading: true, error: "" },
  started = false,
  queue = Promise.resolve();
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
        reject(tx.error || new Error("Could not save favorites."));
    });
  } finally {
    db.close();
  }
}
export const listFavorites = async () =>
  (await operate("readonly", (s) => s.getAll())).sort(
    (a, b) => b.createdAt - a.createdAt,
  );
async function refresh() {
  try {
    snapshot = { items: await listFavorites(), loading: false, error: "" };
  } catch {
    snapshot = {
      ...snapshot,
      loading: false,
      error: "Could not load favorites. Check browser storage.",
    };
  }
  listeners.forEach((fn) => fn());
}
function changed() {
  window.dispatchEvent(new Event("qzal-favorites-changed"));
}
export function favoriteSignature(item) {
  return JSON.stringify([item.kind, item.sourceId, item.text]);
}
export function useFavorites() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      if (!started) {
        started = true;
        window.addEventListener("qzal-favorites-changed", refresh);
        window.addEventListener("focus", refresh);
        refresh();
      }
      return () => listeners.delete(fn);
    },
    () => snapshot,
  );
}
export async function toggleFavorite(item) {
  const action = queue
    .catch(() => {})
    .then(async () => {
      if (
        !["answer", "chat", "notes", "podcast"].includes(item?.kind) ||
        typeof item.text !== "string" ||
        !item.text.trim()
      )
        throw new Error("Choose some text or a conversation to save.");
      const all = await listFavorites(),
        existing = all.find(
          (row) => favoriteSignature(row) === favoriteSignature(item),
        );
      if (existing) {
        await operate("readwrite", (s) => s.delete(existing.id));
        changed();
        return false;
      }
      if (all.length >= 500)
        throw new Error(
          "You have 500 favorites. Remove one before saving more.",
        );
      await operate("readwrite", (s) =>
        s.put({
          ...item,
          title: String(item.title || "Saved text")
            .replace(/\s+/g, " ")
            .slice(0, 160),
          id: crypto.randomUUID(),
          createdAt: Date.now(),
        }),
      );
      changed();
      return true;
    });
  queue = action;
  return action;
}
export async function removeFavorite(id) {
  await operate("readwrite", (s) => s.delete(id));
  changed();
}
export async function clearFavorites() {
  await operate("readwrite", (s) => s.clear());
  changed();
}
