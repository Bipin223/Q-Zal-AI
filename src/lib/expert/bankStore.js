import { mergeBank, validQuestion } from "./questionBank.js";
export const BANK_KEY = "qzal-question-bank";
export function bankOverrides() {
  try {
    const x = JSON.parse(localStorage.getItem(BANK_KEY) || "[]");
    return Array.isArray(x) ? x.filter(validQuestion) : [];
  } catch {
    return [];
  }
}
export const readQuestionBank = () => mergeBank(bankOverrides());
export function saveBankQuestion(q) {
  if (!validQuestion(q))
    throw new Error(
      "Complete the question, four options, correct answer, explanation and topic.",
    );
  const all = bankOverrides().filter((x) => x.id !== q.id);
  if (all.length >= 1000)
    throw new Error("Question bank limit is 1,000 edited/custom records.");
  localStorage.setItem(BANK_KEY, JSON.stringify([...all, q]));
  window.dispatchEvent(new Event("qzal-learning-changed"));
}
