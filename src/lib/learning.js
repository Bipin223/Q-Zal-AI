import { inferLearning } from "./expert/engine.js";
import { readQuestionBank } from "./expert/bankStore.js";
const ATTEMPTS = "qzal-attempts",
  MISTAKES = "qzal-mistakes",
  ASSESSMENTS = "qzal-assessments";
const read = (k) => {
    try {
      const value = JSON.parse(localStorage.getItem(k));
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  },
  write = (k, v) => {
    localStorage.setItem(k, JSON.stringify(v));
    window.dispatchEvent(new Event("qzal-learning-changed"));
  };
export const listAssessments = () => read(ASSESSMENTS);
export const saveAssessment = (a) => {
  const all = [a, ...read(ASSESSMENTS).filter((x) => x.id !== a.id)];
  write(ASSESSMENTS, all);
  return a;
};
export const deleteAssessment = (id) =>
  write(
    ASSESSMENTS,
    read(ASSESSMENTS).filter((x) => x.id !== id),
  );
export const listAttempts = () => read(ATTEMPTS);
export const saveAttempt = (a) => {
  write(ATTEMPTS, [a, ...read(ATTEMPTS)]);
  return a;
};
export const listMistakes = () => read(MISTAKES);
export const saveMistakes = (items) => {
  const all = read(MISTAKES);
  items.forEach((i) => {
    const old = all.find((x) => x.question === i.question);
    if (!old) all.unshift(i);
    else if (old.status === "mastered") {
      Object.assign(old, { ...i, id: old.id, status: "review" });
    }
  });
  write(MISTAKES, all);
  return all;
};
export const updateMistake = (m) => {
  const all = read(MISTAKES).map((x) => (x.id === m.id ? m : x));
  write(MISTAKES, all);
  return all;
};
export const deleteMistake = (id) => {
  const all = read(MISTAKES).filter((x) => x.id !== id);
  write(MISTAKES, all);
  return all;
};
export function masterySummary() {
  const attempts = read(ATTEMPTS),
    mistakes = read(MISTAKES);
  const avg = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length)
    : 0;
  const reviewed = mistakes.filter((m) => m.status === "mastered").length;
  const expert = inferLearning(attempts, readQuestionBank());
  return {
    expert,
    attempts,
    avg,
    mistakes,
    reviewed,
    mastery: expert.evidenceScore,
  };
}

export function recordAssessmentResult(assessment, answers, grader) {
  const result = grader(assessment, answers);
  const keys = [ATTEMPTS, MISTAKES],
    before = keys.map((k) => localStorage.getItem(k));
  try {
    saveMistakes(result.mistakes);
    saveAttempt(result.attempt);
  } catch (e) {
    keys.forEach((k, i) =>
      before[i] === null
        ? localStorage.removeItem(k)
        : localStorage.setItem(k, before[i]),
    );
    window.dispatchEvent(new Event("qzal-learning-changed"));
    throw e;
  }
  return result;
}
