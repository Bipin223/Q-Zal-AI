const ATTEMPTS = "qzal-attempts",
  MISTAKES = "qzal-mistakes",
  ASSESSMENTS = "qzal-assessments";
const read = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k)) || [];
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
    if (!all.some((x) => x.question === i.question)) all.unshift(i);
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
  return {
    attempts,
    avg,
    mistakes,
    reviewed,
    mastery: attempts.length
      ? Math.min(100, Math.round(avg * 0.75 + reviewed * 4))
      : 0,
  };
}
