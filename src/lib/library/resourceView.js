// Presentation groups never promote uploaded or generated content to reviewed evidence.
import { sourceQuestions } from "./questions.js";
export const RESOURCE_GROUPS = [
  ["notes", "Notes"],
  ["mcqs", "MCQs"],
  ["quizzes", "Quizzes"],
  ["past-paper", "Past papers"],
  ["syllabus", "Syllabus"],
  ["program", "Code"],
  ["slides", "Slides"],
  ["reference", "References"],
  ["project", "Projects"],
];
export function resourceGroup(r) {
  if (r.kind === "past-paper" || r.kind === "syllabus" || r.kind === "project")
    return r.kind;
  if (r.format === "java") return "program";
  if (["notes", "chapter"].includes(r.kind)) return "notes";
  return r.kind === "slides" ? "slides" : "reference";
}
export function reviewedMCQs(r) {
  return (r.docs || []).reduce(
    (n, d) =>
      n +
      sourceQuestions(d).filter(
        (q) => q.kind === "mcq" && q.reviewStatus === "reviewed",
      ).length,
    0,
  );
}
export function scopedQuizzes(
  assessments,
  documents,
  { curriculum, semester, subject = "", unit = null, learnerId, getUnit },
) {
  const byId = new Map(documents.map((d) => [d.id, d]));
  return assessments.filter((a) => {
    if (!a || typeof a !== "object") return false;
    if (a.learnerId && a.learnerId !== learnerId) return false;
    const ids = [
      ...new Set([
        ...(Array.isArray(a.documentIds)
          ? a.documentIds.filter((id) => typeof id === "string")
          : []),
        ...(typeof a.documentId === "string" &&
        a.documentId &&
        !a.documentId.startsWith("sources:")
          ? [a.documentId]
          : []),
        ...(Array.isArray(a.questions) ? a.questions : [])
          .map((q) => q?.sourceId)
          .filter((id) => typeof id === "string" && id),
      ]),
    ];
    if (!ids.length) return false; // No guessing semester from a title or DBMS bank ID.
    return ids.every((id) => {
      const d = byId.get(id);
      return (
        d &&
        (d.curriculumId || "tu-2018") === curriculum &&
        Number(d.semester) === semester &&
        (!subject || d.course === subject) &&
        (unit === null || getUnit(d) === unit)
      );
    });
  });
}

// The semester overview should not look as if only its first subject has notes.
// Keep original titles and source order, but give each subject a preview slot.
export function overviewPreview(items, count = 6) {
  const buckets = new Map();
  for (const item of items) {
    const key = item.course || "";
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(item);
  }
  const result = [];
  for (
    let offset = 0;
    result.length < Math.min(count, items.length);
    offset++
  ) {
    for (const bucket of buckets.values()) {
      if (bucket[offset] && result.length < count) result.push(bucket[offset]);
    }
  }
  return result;
}
