import { isDBMS } from "../planner/syllabusMap.js";
import { TOPICS } from "../expert/knowledge.js";
import { BANK_KEY, bankOverrides } from "../expert/bankStore.js";
import { validQuestion } from "../expert/questionBank.js";
import { saveDocument } from "../documents.js";
import { validSourceQuestion } from "./questions.js";
export const sourceBankId = (docId, qId) => `material:${docId}:${qId}`;
export function mappedBankQuestion(doc, q) {
  if (
    !isDBMS(doc) ||
    q.kind !== "mcq" ||
    q.reviewStatus !== "reviewed" ||
    !TOPICS.some((t) => t.id === q.topicId && t.subjectId === "dbms")
  )
    return null;
  return {
    id: sourceBankId(doc.id, q.id),
    topicId: q.topicId,
    question: q.question,
    options: q.options,
    answer: q.answer,
    explanation: q.answerText,
    difficulty: "Medium",
    reviewStatus: "reviewed",
    disabled: false,
    sourceId: doc.id,
    sourceQuestionId: q.id,
    sourceTitle: doc.title,
    sourceLocator: q.locator,
    examYear: q.examYear,
  };
}
export async function persistSourceQuestions(doc, questions, previousDoc = doc) {
  if (
    !Array.isArray(questions) ||
    questions.length > 200 ||
    questions.some((q) => !validSourceQuestion(q))
  )
    throw new Error(
      "Check every question and keep each material below 200 questions.",
    );
  if (new Set(questions.map((q) => q.id)).size !== questions.length)
    throw new Error("Question IDs must be unique.");
  const oldBank = localStorage.getItem(BANK_KEY),
    rest = bankOverrides().filter((q) => q.sourceId !== doc.id);
  const mapped = questions
    .map((q) => mappedBankQuestion(doc, q))
    .filter(Boolean);
  if (
    mapped.some((q) => !validQuestion(q)) ||
    rest.length + mapped.length > 1000
  )
    throw new Error(
      "The expert bank is full or a mapped question is incomplete.",
    );
  const next = { ...doc, questions, updatedAt: Date.now() };
  await saveDocument(next);
  try {
    localStorage.setItem(BANK_KEY, JSON.stringify([...rest, ...mapped]));
    window.dispatchEvent(new Event("qzal-learning-changed"));
  } catch (e) {
    await saveDocument(previousDoc);
    if (oldBank === null) localStorage.removeItem(BANK_KEY);
    else localStorage.setItem(BANK_KEY, oldBank);
    throw e;
  }
  return next;
}
