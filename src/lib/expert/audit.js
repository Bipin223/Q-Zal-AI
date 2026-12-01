import { TOPICS, RULES, validateKnowledgeBase } from "./knowledge.js";
import { validQuestion, normalizeAssessmentText } from "./questionBank.js";
// Structural diagnostics only: never approves answers or changes stored content.
export function auditQuestionBank(bank, topics = TOPICS, rules = RULES) {
  const errors = [],
    warnings = [],
    ids = new Set(),
    stems = new Map();
  const counts = {
    total: bank.length,
    sample: 0,
    draft: 0,
    reviewed: 0,
    retired: 0,
  };
  const byTopic = {},
    answerCounts = [0, 0, 0, 0];
  try {
    validateKnowledgeBase(topics, rules);
  } catch (e) {
    errors.push(`Knowledge base: ${e.message}`);
  }
  for (const [index, q] of bank.entries()) {
    const label = q?.id || `record ${index + 1}`;
    if (!validQuestion(q))
      errors.push(`${label}: invalid question structure or repeated options`);
    if (ids.has(q?.id)) errors.push(`${label}: duplicate question ID`);
    ids.add(q?.id);
    if (Object.hasOwn(counts, q?.reviewStatus)) counts[q.reviewStatus]++;
    if (q?.disabled) counts.retired++;
    if (typeof q?.topicId === "string")
      byTopic[q.topicId] = (byTopic[q.topicId] || 0) + 1;
    if (typeof q?.question === "string") {
      const stem = normalizeAssessmentText(q.question);
      if (stems.has(stem))
        warnings.push(
          `${label}: repeated question text (also ${stems.get(stem)})`,
        );
      else stems.set(stem, label);
    }
    if (validQuestion(q) && !q.disabled) answerCounts[q.answer]++;
  }
  const active = answerCounts.reduce((a, b) => a + b, 0);
  if (active >= 8 && Math.max(...answerCounts) / active > 0.7)
    warnings.push(
      "Stored answer positions are concentrated; practice shuffles options, but content still needs academic review.",
    );
  return {
    counts,
    byTopic,
    answerCounts,
    errors,
    warnings,
    academicApproval: false,
  };
}
