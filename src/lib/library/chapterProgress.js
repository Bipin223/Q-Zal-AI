import { SEMESTER_SUBJECTS } from "./semesterGuide.js";
export const CHAPTER_KEY = "qzal-chapter-checkpoints";
export function validChapter(p) {
  const subject = SEMESTER_SUBJECTS.find((s) => s.code === p?.subject);
  return !!(
    p &&
    typeof p.id === "string" &&
    p.id.length > 0 &&
    p.id.length <= 200 &&
    typeof p.learnerId === "string" &&
    p.learnerId.length > 0 &&
    p.learnerId.length <= 200 &&
    p.curriculumId === "tu-2018" &&
    p.semester === 6 &&
    Number.isInteger(p.unit) &&
    p.unit >= 1 &&
    p.unit <= (subject?.units.length || 0) &&
    Number.isFinite(p.updatedAt) &&
    p.updatedAt > 0
  );
}
export function readChapters() {
  try {
    const all = JSON.parse(localStorage.getItem(CHAPTER_KEY) || "[]");
    return Array.isArray(all) ? all.filter(validChapter) : [];
  } catch {
    return [];
  }
}
export function setChapter(
  learnerId,
  subject,
  unit,
  studied,
  now = Date.now(),
) {
  const record = {
    id: JSON.stringify([learnerId, subject, unit]),
    learnerId,
    subject,
    unit,
    curriculumId: "tu-2018",
    semester: 6,
    updatedAt: now,
  };
  if (!validChapter(record)) throw Error("Choose a valid chapter and learner.");
  const all = readChapters().filter((p) => p.id !== record.id);
  if (studied) all.push(record);
  localStorage.setItem(CHAPTER_KEY, JSON.stringify(all));
  window.dispatchEvent(new Event("qzal-chapters-changed"));
}
