export const WRITTEN_KEY = "qzal-written-practice";
export function sourceVersion(q) {
  let h = 2166136261;
  for (const c of JSON.stringify([
    q.kind,
    q.question,
    q.options,
    q.answer,
    q.answerText,
  ]))
    h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16);
}
export function validWritten(x) {
  return (
    x &&
    typeof x.id === "string" &&
    typeof x.learnerId === "string" &&
    typeof x.documentId === "string" &&
    typeof x.questionId === "string" &&
    typeof x.version === "string" &&
    typeof x.response === "string" &&
    x.response.length <= 10000 &&
    ["draft", "self-reviewed"].includes(x.status) &&
    Number.isFinite(x.updatedAt)
  );
}
export function readWritten() {
  try {
    const x = JSON.parse(localStorage.getItem(WRITTEN_KEY) || "[]");
    return Array.isArray(x) ? x.filter(validWritten) : [];
  } catch {
    return [];
  }
}
export function saveWritten(learnerId, q, response, status = "draft") {
  const version = sourceVersion(q);
  const id =
    readWritten().find(
      (r) =>
        r.learnerId === learnerId &&
        r.documentId === q.documentId &&
        r.questionId === q.id &&
        r.version === version,
    )?.id || crypto.randomUUID();
  const x = {
    id,
    learnerId,
    documentId: q.documentId,
    questionId: q.id,
    version: sourceVersion(q),
    response,
    status,
    updatedAt: Date.now(),
  };
  if (!validWritten(x))
    throw new Error("Keep your written answer below 10,000 characters.");
  const rest = readWritten().filter((r) => r.id !== id);
  if (rest.length >= 5000)
    throw new Error("Written-practice storage is full. Export a backup first.");
  localStorage.setItem(WRITTEN_KEY, JSON.stringify([...rest, x]));
  window.dispatchEvent(new Event("qzal-reading-changed"));
  return x;
}
