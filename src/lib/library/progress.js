import { EVIDENCE_POLICY } from "../expert/policy.js";
import { sourceQuestions } from "./questions.js";
export const PROGRESS_KEY = "qzal-study-progress";
export const READING_STATES = ["not-started", "reading", "read", "revised"];
export const STATE_LABELS = {
  "not-started": "Not started",
  reading: "Reading",
  read: "Read",
  revised: "Revised",
};
export const REVIEW_DAYS = EVIDENCE_POLICY.reviewDays; // Configurable project heuristic, not a scientifically calibrated personal schedule.
export function readProgress() {
  try {
    const x = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "[]");
    return Array.isArray(x) ? x.filter(validProgress) : [];
  } catch {
    return [];
  }
}
export function validProgress(p) {
  return (
    p &&
    typeof p.id === "string" &&
    p.id.length > 0 &&
    p.id.length <= 160 &&
    typeof p.learnerId === "string" &&
    typeof p.documentId === "string" &&
    READING_STATES.includes(p.status) &&
    Number.isInteger(p.lastPage) &&
    p.lastPage >= 0 &&
    p.lastPage <= 10000 &&
    Number.isInteger(p.totalPages) &&
    p.totalPages >= 0 &&
    p.totalPages <= 10000 &&
    (!p.totalPages || p.lastPage <= p.totalPages) &&
    typeof p.bookmark === "string" &&
    p.bookmark.length <= 300 &&
    Number.isFinite(p.updatedAt) &&
    (!p.reviewedAt || Number.isFinite(p.reviewedAt)) &&
    Array.isArray(p.events) &&
    p.events.length <= 100 &&
    p.events.every(
      (e) =>
        READING_STATES.includes(e.status) &&
        Number.isFinite(e.at) &&
        Number.isInteger(e.page) &&
        e.page >= 0 &&
        e.page <= 10000,
    )
  );
}
export function progressFor(all, learnerId, documentId) {
  return (
    all.find(
      (p) => p.learnerId === learnerId && p.documentId === documentId,
    ) || {
      id: "",
      learnerId,
      documentId,
      status: "not-started",
      lastPage: 0,
      totalPages: 0,
      bookmark: "",
      updatedAt: 0,
      reviewedAt: 0,
      events: [],
    }
  );
}
export function saveProgress(learnerId, documentId, patch, now = Date.now()) {
  if (!learnerId || !documentId)
    throw new Error("Sign in and choose a material first.");
  const all = readProgress(),
    old = progressFor(all, learnerId, documentId);
  const next = {
    ...old,
    ...patch,
    id: old.id || crypto.randomUUID(),
    learnerId,
    documentId,
    updatedAt: now,
  };
  next.events = [
    ...old.events,
    { status: next.status, page: next.lastPage, at: now },
  ].slice(-100);
  if (next.status === "revised") next.reviewedAt = now;
  if (!validProgress(next))
    throw new Error(
      "Check the page numbers and bookmark. The last page cannot exceed the total.",
    );
  const rest = all.filter((p) => p.id !== next.id);
  if (rest.length >= 5000)
    throw new Error(
      "Too many progress records. Export a backup before resetting old progress.",
    );
  localStorage.setItem(PROGRESS_KEY, JSON.stringify([...rest, next]));
  notify();
  return next;
}
export function resetProgress(learnerId, documentId) {
  localStorage.setItem(
    PROGRESS_KEY,
    JSON.stringify(
      readProgress().filter(
        (p) =>
          !(
            p.learnerId === learnerId &&
            (!documentId || p.documentId === documentId)
          ),
      ),
    ),
  );
  notify();
}
function notify() {
  window.dispatchEvent(new Event("qzal-reading-changed"));
}
// Opening/scrolling is deliberately not a completion signal. These rules use explicit student records only.
export function readingPlan(documents, progress, learnerId, now = Date.now()) {
  return documents
    .flatMap((doc) => {
      const p = progressFor(progress, learnerId, doc.id);
      if (p.status === "reading")
        return [
          {
            rule: "L01",
            priority: 90,
            document: doc,
            action: "Continue reading",
            reason:
              p.bookmark ||
              (p.lastPage
                ? `Resume after page ${p.lastPage}.`
                : "Continue your saved reading session."),
            target: "reading",
          },
        ];
      if (
        ["read", "revised"].includes(p.status) &&
        now - (p.reviewedAt || p.updatedAt) >= REVIEW_DAYS * 86400000
      )
        return [
          {
            rule: "L02",
            priority: 80,
            document: doc,
            action: "Revisit this material",
            reason: `Your last reading/revision checkpoint was at least ${REVIEW_DAYS} days ago.`,
            target: "reading",
          },
        ];
      if (p.status === "read")
        return [
          {
            rule: "L03",
            priority: 60,
            document: doc,
            action: sourceQuestions(doc).some(
              (q) => q.reviewStatus === "reviewed",
            )
              ? "Try linked questions"
              : "Review what you read",
            reason:
              "You marked this material read. Recall its key ideas and check your understanding.",
            target: sourceQuestions(doc).some(
              (q) => q.reviewStatus === "reviewed",
            )
              ? "questions"
              : "reading",
          },
        ];
      return [];
    })
    .sort(
      (a, b) =>
        b.priority - a.priority ||
        a.document.title.localeCompare(b.document.title),
    );
}
