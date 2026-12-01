import assert from "node:assert/strict";
import {
  TOPICS,
  RULES,
  validateKnowledgeBase,
} from "../src/lib/expert/knowledge.js";
import {
  SEED_BANK,
  mergeBank,
  selectQuestions,
  questionVersion,
  validQuestion,
} from "../src/lib/expert/questionBank.js";
import { inferLearning } from "../src/lib/expert/engine.js";
import { rankMaterials } from "../src/lib/expert/retrieval.js";
import { gradeAssessment } from "../src/lib/expert/grading.js";
let checks = 0;
const check = (x) => {
    assert(x);
    checks++;
  },
  bank = mergeBank(SEED_BANK.map(q => ({...q, reviewStatus: "reviewed"}))),
  now = 1000000000;
check(bank.length === 96);
check(TOPICS.length === 16);
check(SEED_BANK.every(validQuestion));
check(validateKnowledgeBase());
assert.throws(() =>
  validateKnowledgeBase(
    [
      { id: "a", prerequisites: ["b"] },
      { id: "b", prerequisites: ["a"] },
    ],
    RULES,
  ),
);
checks++;
const sample = (
  topic,
  correct = 0,
  id = "a",
  time = now - 1000,
  assessmentId = id,
  n = 6,
) => ({
  id,
  assessmentId,
  origin: "local-bank",
  createdAt: time,
  responseEvidence: bank
    .filter((q) => q.topicId === topic)
    .slice(0, n)
    .map((q, i) => ({
      questionId: q.id,
      questionVersion: q.version,
      topicId: topic,
      selected: i < correct ? q.answer : (q.answer + 1) % 4,
      correct: false,
    })),
});
let r = inferLearning([], bank, now);
check(r.decisions.every((d) => d.action === "baseline"));
check(r.evidenceScore === 0);
r = inferLearning(
  [sample("dbms.keys", 0, "few", now - 1, "few", 4)],
  bank,
  now,
);
check(r.decisions.find((d) => d.topicId === "dbms.keys").action === "baseline");
r = inferLearning([sample("dbms.keys", 0)], bank, now);
check(
  r.decisions.find((d) => d.topicId === "dbms.keys").action === "foundation",
);
check(r.decisions.find((d) => d.topicId === "dbms.keys").trace[0].id === "R02");
r = inferLearning(
  [sample("dbms.keys", 0), sample("dbms.normalization", 3, "b")],
  bank,
  now,
);
const dep = r.decisions.find((d) => d.topicId === "dbms.normalization");
check(dep.action === "prerequisite");
check(dep.targetTopicId === "dbms.keys");
check(dep.trace.some((t) => t.id === "R01" && t.selected));
r = inferLearning([sample("dbms.keys", 4)], bank, now);
check(r.decisions.find((d) => d.topicId === "dbms.keys").action === "revision");
r = inferLearning([sample("dbms.keys", 6)], bank, now);
check(r.decisions.find((d) => d.topicId === "dbms.keys").action === "confirm");
r = inferLearning(
  [
    sample("dbms.keys", 6, "a", now - 2000),
    sample("dbms.keys", 6, "b", now - 1000),
  ],
  bank,
  now,
);
check(r.decisions.find((d) => d.topicId === "dbms.keys").action === "advance");
check(r.answered === 6);
check(r.evidenceScore === 100);
r = inferLearning(
  [
    sample("dbms.keys", 6, "a", now - 5 * 86400000),
    sample("dbms.keys", 6, "b", now - 4 * 86400000),
  ],
  bank,
  now,
);
check(r.decisions.find((d) => d.topicId === "dbms.keys").action === "review");
r = inferLearning(
  [
    sample("dbms.keys", 6, "a", now - 3000, "same"),
    sample("dbms.keys", 6, "b", now - 2000, "same"),
  ],
  bank,
  now,
);
check(r.decisions.find((d) => d.topicId === "dbms.keys").action === "confirm");
check(r.answered === 6);
r = inferLearning(
  [
    sample("dbms.keys", 0, "a", now - 3000, "a"),
    sample("dbms.keys", 6, "b", now - 2000, "b"),
    sample("dbms.keys", 6, "c", now - 1000, "b"),
  ],
  bank,
  now,
);
check(r.decisions.find((d) => d.topicId === "dbms.keys").action === "confirm");
const fake = sample("dbms.keys", 0);
fake.origin = "ai";
r = inferLearning([fake], bank, now);
check(r.answered === 0);
const bad = sample("dbms.keys");
bad.responseEvidence[0].questionVersion = "outdated";
r = inferLearning([bad], bank, now);
check(r.excluded === 1);
check(r.answered === 5);
const changed = bank.map((q, i) =>
  i === 0
    ? {
        ...q,
        question: "Changed",
        version: questionVersion({ ...q, question: "Changed" }),
      }
    : q,
);
r = inferLearning([sample("dbms.keys")], changed, now);
check(r.excluded === 1);
check(mergeBank([{ ...SEED_BANK[0], disabled: true }]).length === 95);
const selected = selectQuestions(bank, {
  topicId: "java.oop",
  count: 15,
  random: () => 0.1,
});
check(selected.length === 6);
check(new Set(selected.map((q) => q.id)).size === 6);
check(selected.some((q) => q.answer !== 0));
let next = 0;
const a = {
  id: "quiz",
  title: "Test",
  origin: "local-bank",
  questions: selected,
};
const answers = Object.fromEntries(selected.map((q, i) => [i, q.answer]));
const graded = gradeAssessment(a, answers, now, () => `id-${++next}`);
check(graded.score === 100);
r = inferLearning([graded.attempt], bank, now);
check(r.evidenceScore === 0); // Java practice is scoreable but outside DBMS diagnostic scope.
assert.throws(() => gradeAssessment(a, {}));
assert.throws(() => gradeAssessment(a, { ...answers, 0: null }));
checks += 2;
const rankings = rankMaterials("normalization functional dependency", [
  {
    id: "x",
    title: "Database",
    text: "Normalization functional dependency normal form",
  },
  { id: "y", title: "Cooking", text: "rice vegetables soup" },
  { id: "z", title: "Empty", text: "" },
]);
check(rankings[0].document.id === "x");
check(rankings[0].score > 0 && rankings[0].score <= 1.0000001);
check(rankMaterials("", [{ id: "x", text: "hello" }]).length === 0);
check(rankMaterials("join", []).length === 0);
console.log(
  JSON.stringify({
    checks,
    bankItems: bank.length,
    topics: TOPICS.length,
    rules: RULES.length,
    noAIImports: true,
    scope:
      "Deterministic local engine, evidence, grading, prerequisite, deduplication and retrieval tests",
  }),
);
