import assert from "node:assert/strict";
import {
  boundedOCRScale,
  OCR_MAX_SIDE,
  OCR_MAX_PIXELS,
} from "../src/lib/pdfLimits.js";
import {
  TOPICS,
  RULES,
  validateKnowledgeBase,
} from "../src/lib/expert/knowledge.js";
import {
  SEED_BANK,
  validQuestion,
  mergeBank,
  selectQuestions,
  questionVersion,
} from "../src/lib/expert/questionBank.js";
import { inferLearning } from "../src/lib/expert/engine.js";
import { auditQuestionBank } from "../src/lib/expert/audit.js";
let checks = 0;
const check = (name, fn) => {
  fn();
  checks++;
  console.log(`PASS ${name}`);
};
check("Normal PDF preserves OCR scale", () =>
  assert.equal(boundedOCRScale(595, 842), 1.6),
);
for (const [w, h] of [
  [100000, 100000],
  [10, 1000000],
  [1000000, 10],
  [2500, 3600],
])
  check(`Canvas bounded ${w}x${h}`, () => {
    const s = boundedOCRScale(w, h);
    assert(w * s <= OCR_MAX_SIDE + 1e-8);
    assert(h * s <= OCR_MAX_SIDE + 1e-8);
    assert(Math.floor(w * s) * Math.floor(h * s) <= OCR_MAX_PIXELS);
  });
for (const n of [0, -1, NaN, Infinity, 10000001])
  check(`Invalid OCR dimension ${n}`, () =>
    assert.throws(() => boundedOCRScale(n, 800)),
  );
check(
  "Seed bank structural audit is clean, never academically approved",
  () => {
    const a = auditQuestionBank(SEED_BANK);
    assert.equal(a.errors.length, 0);
    assert.equal(a.counts.sample, 96);
    assert.equal(a.academicApproval, false);
    assert.equal(a.counts.reviewed, 0);
  },
);
check("Normalized duplicate options rejected", () => {
  const q = {
    ...SEED_BANK[0],
    options: ["First  option", " first option ", "C", "D"],
  };
  assert.equal(validQuestion(q), false);
});
check("Duplicate IDs and stems reported, not deleted", () => {
  const qs = [SEED_BANK[0], { ...SEED_BANK[0] }];
  const a = auditQuestionBank(qs);
  assert(a.errors.some((e) => e.includes("duplicate question ID")));
  assert(a.warnings.some((e) => e.includes("repeated question text")));
  assert.equal(qs.length, 2);
});
check("Invalid bank content reported", () =>
  assert(auditQuestionBank([{ id: "bad" }]).errors.length),
);
for (const change of [
  { action: "invented" },
  { when: [] },
  { when: [["notAFact", "gte", 5]] },
  { when: [["consistent", "gt", true]] },
  { when: [["accuracy", "lt", true]] },
])
  check("Malformed rules rejected " + JSON.stringify(change), () =>
    assert.throws(() =>
      validateKnowledgeBase(TOPICS, [{ ...RULES[0], ...change }]),
    ),
  );
const cmp = {
  lt: (a, b) => a < b,
  gte: (a, b) => a >= b,
  gt: (a, b) => a > b,
  eq: (a, b) => a === b,
};
let scenarios = 0;
check("Rule coverage, priority and baseline across fact grid", () => {
  for (const uniqueAnswered of [0, 4, 5, 6, 20])
    for (const accuracy of [0, 49, 50, 79, 80, 100])
      for (const confirmedSessions of [0, 1, 2, 3])
        for (const consistent of [false, true])
          for (const reviewDue of [false, true])
            for (const wrongStreak of [0, 2, 3])
              for (const weakPrerequisiteCount of [0, 1]) {
                const f = {
                  uniqueAnswered,
                  accuracy,
                  confirmedSessions,
                  consistent,
                  reviewDue,
                  wrongStreak,
                  weakPrerequisiteCount,
                };
                const matched = RULES.filter((r) =>
                  r.when.every(([key, op, v]) => cmp[op](f[key], v)),
                ).sort(
                  (a, b) => b.priority - a.priority || a.id.localeCompare(b.id),
                );
                assert(matched.length > 0);
                if (uniqueAnswered < 5)
                  assert.equal(matched[0].action, "baseline");
                if (
                  uniqueAnswered >= 5 &&
                  accuracy < 80 &&
                  weakPrerequisiteCount
                )
                  assert.equal(matched[0].id, "R01");
                if (
                  uniqueAnswered >= 5 &&
                  accuracy >= 80 &&
                  confirmedSessions >= 2 &&
                  consistent
                )
                  assert.equal(
                    matched[0].action,
                    reviewDue ? "review" : "advance",
                  );
                scenarios++;
              }
});
const bank = mergeBank(
    SEED_BANK.map((q) => ({ ...q, reviewStatus: "reviewed" })),
  ),
  now = 1000000000,
  q = bank[0];
const attempt = {
  id: "test",
  assessmentId: "test",
  origin: "local-bank",
  createdAt: now - 1,
  responseEvidence: [
    {
      questionId: q.id,
      topicId: q.topicId,
      questionVersion: q.version,
      selected: q.answer,
    },
  ],
};
check("Current reviewed evidence counts", () =>
  assert.equal(
    inferLearning([attempt], bank, now).decisions.find(
      (d) => d.topicId === q.topicId,
    ).facts.uniqueAnswered,
    1,
  ),
);
check("Cached version cannot legitimize edited content", () => {
  const changed = bank.map((x) =>
    x.id === q.id ? { ...x, explanation: x.explanation + " Edited." } : x,
  );
  assert.notEqual(questionVersion(changed[0]), q.version);
  assert.equal(
    inferLearning([attempt], changed, now).decisions.find(
      (d) => d.topicId === q.topicId,
    ).facts.uniqueAnswered,
    0,
  );
});
check("Malformed bank question excluded from inference", () => {
  const bad = bank.map((x) =>
    x.id === q.id ? { ...x, options: ["Same", "Same", "C", "D"] } : x,
  );
  assert.equal(
    inferLearning([attempt], bad, now).decisions.find(
      (d) => d.topicId === q.topicId,
    ).facts.uniqueAnswered,
    0,
  );
});
check("Retired and sample questions never diagnose", () => {
  for (const delta of [{ disabled: true }, { reviewStatus: "sample" }]) {
    const b = bank.map((x) => (x.id === q.id ? { ...x, ...delta } : x));
    assert.equal(
      inferLearning([attempt], b, now).decisions.find(
        (d) => d.topicId === q.topicId,
      ).facts.uniqueAnswered,
      0,
    );
  }
});
check("Shuffled options preserve canonical answer mapping", () => {
  for (let seed = 1; seed <= 50; seed++) {
    let n = seed;
    const random = () => {
      n = (n * 1664525 + 1013904223) >>> 0;
      return n / 2 ** 32;
    };
    const items = selectQuestions(bank, {
      subjectId: "dbms",
      count: 20,
      random,
    });
    assert(items.length);
    for (const item of items) {
      const original = bank.find((b) => b.id === item.bankId);
      assert.equal(
        item.options[item.answer],
        original.options[original.answer],
      );
      assert.equal(item.optionOrder[item.answer], original.answer);
    }
  }
});
console.log(
  JSON.stringify({ checks, ruleScenarios: scenarios, liveProviders: false }),
);
