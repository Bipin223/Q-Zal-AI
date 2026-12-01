import { normalizeAssessmentText } from "../expert/questionBank.js";
import { DBMS_UNITS } from "../planner/syllabusMap.js";
export const QUESTION_TYPES = ["mcq", "brief", "short", "long"];
export const QUESTION_LABELS = {
  mcq: "MCQ",
  brief: "Brief",
  short: "Short",
  long: "Long",
};
export function validSourceQuestion(q) {
  return (
    q &&
    typeof q.id === "string" &&
    q.id.length > 0 &&
    q.id.length <= 180 &&
    QUESTION_TYPES.includes(q.kind) &&
    typeof q.question === "string" &&
    q.question.trim().length > 0 &&
    q.question.length <= 2000 &&
    typeof q.answerText === "string" &&
    q.answerText.length <= 6000 &&
    ["draft", "reviewed"].includes(q.reviewStatus) &&
    typeof q.topicId === "string" &&
    typeof q.unit === "string" &&
    q.unit.length <= 300 &&
    (q.syllabusUnitId === undefined ||
      (typeof q.syllabusUnitId === "string" &&
        (!q.syllabusUnitId ||
          DBMS_UNITS.some((u) => u.id === q.syllabusUnitId)))) &&
    typeof q.locator === "string" &&
    q.locator.length <= 120 &&
    Number.isFinite(q.marks) &&
    q.marks >= 0 &&
    q.marks <= 100 &&
    typeof q.examYear === "string" &&
    q.examYear.length <= 20 &&
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.options.every((o) => typeof o === "string" && o.length <= 1000) &&
    Number.isInteger(q.answer) &&
    q.answer >= 0 &&
    q.answer < 4 &&
    (q.kind !== "mcq" ||
      q.reviewStatus !== "reviewed" ||
      (q.options.every((o) => o.trim()) &&
        new Set(q.options.map(normalizeAssessmentText)).size === 4 &&
        q.answerText.trim()))
  );
}
export function sourceQuestions(doc) {
  return Array.isArray(doc?.questions)
    ? doc.questions.filter(validSourceQuestion)
    : [];
}
export function blankQuestion(unit = "", examYear = "") {
  return {
    id: `source-q-${crypto.randomUUID()}`,
    kind: "short",
    question: "",
    options: ["", "", "", ""],
    answer: 0,
    answerText: "",
    reviewStatus: "draft",
    topicId: "",
    unit,
    locator: "",
    marks: 0,
    examYear,
  };
}
// Conservative numbered-question candidates; never claims to parse an entire exam or invent answer keys.
export function extractQuestionDrafts(
  text,
  existing = [],
  makeId = () => `source-q-${crypto.randomUUID()}`,
) {
  const normalize = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");
  const known = new Set(existing.map((q) => normalize(q.question))),
    result = [];
  const lines = String(text || "")
    .slice(0, 200000)
    .split(/\r?\n/);
  const start = (line) =>
    line
      .trim()
      .match(/^(?:Q(?:uestion)?\s*)?\d{1,3}\s*[.)\-:]\s*(.{8,2000})$/i);
  const questionLike = (s) =>
    /^(?:explain|describe|define|discuss|compare|differentiate|write|what|why|how|calculate|prove|design|list|which|a user|your GUI)\b/i.test(
      s,
    ) || /\?$/.test(s);
  const option = (line) =>
    line.trim().match(/^[•●\-*]?\s*([A-D])[.)]\s*(.+)$/i);
  let page = "",
    current = null;
  const flush = () => {
    if (!current) return;
    const question = current.stem.join(" ").replace(/\s+/g, " ").trim();
    if (
      !known.has(normalize(question)) &&
      question.length <= 2000 &&
      result.length < 50
    ) {
      const q = {
        ...blankQuestion(),
        id: makeId(),
        question,
        locator: current.page,
      };
      // Copied keys remain candidates, never reviewed or automatically mapped.
      if (current.options.size === 4 && Number.isInteger(current.answer)) {
        q.kind = "mcq";
        q.options = ["A", "B", "C", "D"].map((k) => current.options.get(k));
        q.answer = current.answer;
        q.answerText =
          current.guide.join(" ").slice(0, 4000) ||
          "Imported answer key — verify against source before review.";
      }
      result.push(q);
      known.add(normalize(question));
    }
    current = null;
  };
  for (const [index, raw] of lines.entries()) {
    const line = raw.trim();
    const marker = line.match(/^--- (?:OCR )?Page (\d+) ---$/);
    if (marker) {
      page = `Page ${marker[1]}`;
      continue;
    }
    const m = start(line);
    const following = [];
    if (m && !questionLike(m[1])) {
      for (const next of lines.slice(index + 1, index + 9)) {
        if (
          start(next) ||
          option(next) ||
          /^(?:--- |import |public |Answer:)/i.test(next.trim())
        )
          break;
        following.push(next.trim());
        if (/\?/.test(next)) break;
      }
    }
    if (m && (questionLike(m[1]) || /\?/.test(following.join(" ")))) {
      flush();
      current = {
        stem: [m[1]],
        page,
        options: new Map(),
        answer: null,
        guide: [],
        phase: "stem",
      };
      continue;
    }
    if (!current || !line) continue;
    const o = option(line);
    if (o) {
      current.options.set(o[1].toUpperCase(), o[2]);
      current.phase = "options";
      continue;
    }
    const key = line.match(/^Answer:\s*([A-D])[.)]\s*(.*)$/i);
    if (key) {
      current.answer = key[1].toUpperCase().charCodeAt(0) - 65;
      current.phase = "guide";
      continue;
    }
    if (
      /^(?:import |public |class |Complete program|Code fragment|Short question|Long question|Multiple Choice|Short Questions|Long Questions|Advance Java|Output:|Difference between|Definition and purpose)/i.test(
        line,
      )
    ) {
      current.phase = "done";
      continue;
    }
    if (current.phase === "stem") {
      if (/[?.]$/.test(current.stem.at(-1)) || current.stem.length >= 8)
        current.phase = "done";
      else current.stem.push(line);
    } else if (current.phase === "options") {
      const last = [...current.options.keys()].at(-1);
      if (last && !/^Answer:/i.test(line))
        current.options.set(last, current.options.get(last) + " " + line);
    } else if (current.phase === "guide" && current.guide.length < 3)
      current.guide.push(line);
  }
  flush();
  return result;
}

export function mixSourceQuestions(
  docs,
  { kind = "mixed", count = 5, random = Math.random } = {},
) {
  const seen = new Set();
  const pool = [];
  for (const doc of docs)
    for (const q of sourceQuestions(doc)) {
      if (
        q.reviewStatus !== "reviewed" ||
        (kind !== "mixed" && q.kind !== kind)
      )
        continue;
      const key = q.question.trim().toLowerCase().replace(/\s+/g, " ");
      if (seen.has(key)) continue;
      seen.add(key);
      pool.push({
        ...q,
        documentId: doc.id,
        documentTitle: doc.title,
        semester: doc.semester,
        course: doc.course,
        curriculumId: doc.curriculumId || "tu-2018",
      });
    }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.max(1, Math.min(30, count)));
}
