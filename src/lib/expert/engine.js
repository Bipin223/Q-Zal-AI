import { EVIDENCE_POLICY as POLICY } from "./policy.js";
import {
  TOPICS,
  RULES,
  KB_VERSION,
  validateKnowledgeBase,
} from "./knowledge.js";
import {
  questionVersion,
  eligibleEvidence,
  validQuestion,
} from "./questionBank.js";
validateKnowledgeBase();
export function inferLearning(attempts, bank, now = Date.now()) {
  const known = new Map(bank.filter(validQuestion).map((q) => [q.id, q]));
  const seenAttempts = new Set();
  const ordered = attempts
    .filter(
      (a) =>
        a?.origin === "local-bank" &&
        Array.isArray(a.responseEvidence) &&
        Number.isFinite(a.createdAt) &&
        a.createdAt <= now,
    )
    .sort(
      (a, b) =>
        a.createdAt - b.createdAt || String(a.id).localeCompare(String(b.id)),
    );
  const facts = TOPICS.filter((t) => t.subjectId === "dbms").map((t) => ({
    ...t,
    uniqueAnswered: 0,
    correct: 0,
    accuracy: 0,
    confirmedSessions: 0,
    consistent: false,
    lastAttemptAt: null,
    reviewDue: false,
    wrongStreak: 0,
    weakPrerequisiteCount: 0,
  }));
  const byTopic = new Map(
    facts.map((f) => [f.id, { fact: f, latest: new Map(), sessions: [] }]),
  );
  let excluded = 0,
    sequence = 0;
  for (const a of ordered) {
    if (seenAttempts.has(a.id)) continue;
    seenAttempts.add(a.id);
    const perTopic = new Map();
    const seenQuestions = new Set();
    for (const e of a.responseEvidence) {
      const q = known.get(e.questionId);
      if (
        !q ||
        !eligibleEvidence(q) ||
        !byTopic.has(q.topicId) ||
        e.questionVersion !== questionVersion(q) ||
        q.topicId !== e.topicId ||
        !Number.isInteger(e.selected) ||
        e.selected < 0 ||
        e.selected > 3 ||
        seenQuestions.has(e.questionId)
      ) {
        excluded++;
        continue;
      }
      seenQuestions.add(e.questionId);
      const correct = e.selected === q.answer;
      const entry = {
        questionId: q.id,
        correct,
        time: a.createdAt,
        sequence: ++sequence,
      };
      byTopic.get(q.topicId).latest.set(q.id, entry);
      const rows = perTopic.get(q.topicId) || [];
      rows.push(entry);
      perTopic.set(q.topicId, rows);
    }
    perTopic.forEach((rows, id) =>
      byTopic.get(id).sessions.push({
        assessmentId: a.assessmentId,
        time: a.createdAt,
        accuracy: (100 * rows.filter((e) => e.correct).length) / rows.length,
      }),
    );
  }
  for (const { fact, latest, sessions } of byTopic.values()) {
    const entries = [...latest.values()];
    fact.uniqueAnswered = entries.length;
    fact.correct = entries.filter((e) => e.correct).length;
    fact.accuracy = entries.length
      ? Math.round((100 * fact.correct) / entries.length)
      : 0;
    fact.confirmedSessions = new Set(sessions.map((s) => s.assessmentId)).size;
    fact.lastAttemptAt = sessions.at(-1)?.time || null;
    const distinctSessions = [
      ...new Map(sessions.map((s) => [s.assessmentId, s])).values(),
    ].sort((a, b) => a.time - b.time);
    fact.consistent =
      distinctSessions.length >= POLICY.consistentAssessments &&
      distinctSessions
        .slice(-POLICY.consistentAssessments)
        .every((s) => s.accuracy >= POLICY.practiceTarget);
    fact.reviewDue =
      !!fact.lastAttemptAt &&
      now - fact.lastAttemptAt >= POLICY.reviewDays * 86400000;
    for (const e of entries.sort(
      (a, b) => b.time - a.time || b.sequence - a.sequence,
    )) {
      if (e.correct) break;
      fact.wrongStreak++;
    }
  }
  for (const f of facts) {
    f.weakPrerequisites = f.prerequisites
      .map((id) => byTopic.get(id).fact)
      .filter(
        (p) =>
          p.uniqueAnswered >= POLICY.minDistinctQuestions &&
          p.accuracy < POLICY.foundationThreshold,
      )
      .sort((a, b) => a.accuracy - b.accuracy);
    f.weakPrerequisiteCount = f.weakPrerequisites.length;
  }
  const compare = {
    lt: (a, b) => a < b,
    gte: (a, b) => a >= b,
    gt: (a, b) => a > b,
    eq: (a, b) => a === b,
  };
  const decisions = facts.map((f) => {
    const evaluated = RULES.map((r) => ({
      ...r,
      matched: r.when.every(([key, op, value]) => compare[op](f[key], value)),
    }));
    const fired = evaluated
      .filter((r) => r.matched)
      .sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id))[0];
    const target = fired.action === "prerequisite" ? f.weakPrerequisites[0] : f;
    const evidence = `${f.correct} of ${f.uniqueAnswered} distinct reviewed DBMS questions correct (${f.accuracy}%).`;
    const reasons = {
      baseline: `Only ${f.uniqueAnswered} distinct questions answered; at least ${POLICY.minDistinctQuestions} are needed before diagnosing a gap.`,
      prerequisite: `${evidence} The prerequisite ${target.name} has ${target.accuracy}% accuracy from ${target.uniqueAnswered} distinct questions.`,
      foundation: `${evidence} ${fired.id === "R02" ? `The latest distinct-question evidence includes at least ${POLICY.repeatedErrors} consecutive errors.` : `Accuracy is below the ${POLICY.foundationThreshold}% foundation-review threshold.`}`,
      revision: `${evidence} Accuracy is between ${POLICY.foundationThreshold}% and the ${POLICY.practiceTarget}% practice target.`,
      confirm: `${evidence} Another consistent, separate assessment is needed before recommending harder practice.`,
      review: `${evidence} Consistent practice evidence is at least ${POLICY.reviewDays} days old; a review is due.`,
      advance: `${evidence} Recent sessions are consistent and at least two distinct assessments contributed.`,
    };
    const labels = {
      baseline: "Establish a baseline",
      prerequisite: `Revise ${target.name} first`,
      foundation: "Revisit the foundations",
      revision: "Revise, then practice",
      confirm: "Confirm your understanding",
      review: "Try a spaced review",
      advance: "Try a harder practice set",
    };
    return {
      topicId: f.id,
      topicName: f.name,
      subjectId: f.subjectId,
      state: fired.state,
      priority: fired.priority,
      action: fired.action,
      targetTopicId: target.id,
      title: labels[fired.action],
      reason: reasons[fired.action],
      facts: {
        uniqueAnswered: f.uniqueAnswered,
        correct: f.correct,
        accuracy: f.accuracy,
        confirmedSessions: f.confirmedSessions,
        wrongStreak: f.wrongStreak,
        weakPrerequisiteCount: f.weakPrerequisiteCount,
        consistent: f.consistent,
        reviewDue: f.reviewDue,
        lastAttemptAt: f.lastAttemptAt,
      },
      trace: evaluated
        .filter((r) => r.matched)
        .map((r) => ({
          id: r.id,
          name: r.name,
          priority: r.priority,
          selected: r.id === fired.id,
          conditions: r.when.map(([fact, op, value]) => ({
            fact,
            observed: f[fact],
            op,
            threshold: value,
          })),
        })),
    };
  });
  const answered = facts.reduce((n, f) => n + f.uniqueAnswered, 0),
    correct = facts.reduce((n, f) => n + f.correct, 0);
  return {
    version: KB_VERSION,
    generatedAt: now,
    decisions,
    recommendations: [...decisions].sort(
      (a, b) =>
        b.priority - a.priority || a.topicName.localeCompare(b.topicName),
    ),
    answered,
    correct,
    evidenceScore: answered ? Math.round((100 * correct) / answered) : 0,
    assessedTopics: facts.filter((f) => f.uniqueAnswered > 0).length,
    excluded,
    disclaimer:
      "Only reviewed, current-version DBMS questions count here. Samples, drafts, AI-only questions and other subjects do not count. Rule thresholds still require faculty validation. This is practice evidence, not a validated mastery measurement. Browser records are not secure exam grades.",
  };
}
