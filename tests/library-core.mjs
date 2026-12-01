import assert from "node:assert/strict";
import {
  COURSE_STRUCTURES,
  curriculumOf,
  MATERIAL_KINDS,
} from "../src/lib/library/curriculum.js";
import {
  readProgress,
  saveProgress,
  progressFor,
  resetProgress,
  readingPlan,
  PROGRESS_KEY,
  validProgress,
} from "../src/lib/library/progress.js";
import {
  extractQuestionDrafts,
  validSourceQuestion,
  mixSourceQuestions,
} from "../src/lib/library/questions.js";
import { mappedBankQuestion } from "../src/lib/library/sourceBank.js";
import {
  readWritten,
  saveWritten,
  sourceVersion,
  validWritten,
} from "../src/lib/library/writtenPractice.js";
import {
  mergeBank,
  questionVersion,
  validQuestion,
} from "../src/lib/expert/questionBank.js";
import { inferLearning } from "../src/lib/expert/engine.js";
let checks = 0;
const test = (name, fn) => {
  fn();
  checks++;
};
const storage = new Map();
globalThis.localStorage = {
  getItem: (k) => storage.get(k) ?? null,
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: (k) => storage.delete(k),
};
globalThis.window = { dispatchEvent: () => {} };
const now = 1700000000000,
  doc = {
    id: "doc",
    title: "Keys past paper",
    course: "Database Management Systems",
    semester: 4,
    curriculumId: "tu-2018",
    questions: [],
  };
const q = {
  id: "q1",
  kind: "mcq",
  question: "Which key uniquely identifies a record?",
  options: ["Primary key", "Foreign key", "Name", "Address"],
  answer: 0,
  answerText: "A primary key identifies each row uniquely.",
  reviewStatus: "reviewed",
  topicId: "dbms.keys",
  unit: "Unit 1",
  locator: "Page 2 Q1",
  marks: 1,
  examYear: "2081 BS",
};
test("old structures corrected", () => {
  assert(
    COURSE_STRUCTURES["tu-2018"][1].includes(
      "Computer Fundamentals and Applications",
    ),
  );
  assert(COURSE_STRUCTURES["tu-2018"][2].includes("C Programming"));
  assert(COURSE_STRUCTURES["tu-2018"][6].includes("Project II"));
  assert(!COURSE_STRUCTURES["tu-2018"][8].includes("Elective V"));
});
test("revised structures differ", () => {
  assert(COURSE_STRUCTURES["tu-2025"][2].includes("OOP in Java"));
  assert(
    COURSE_STRUCTURES["tu-2025"][3].includes("Database Management System"),
  );
  assert(COURSE_STRUCTURES["tu-2025"][6].includes("Project III"));
  assert(COURSE_STRUCTURES["tu-2025"][8].includes("Internship"));
});
test("legacy keeps earlier version", () =>
  assert.equal(curriculumOf({}), "tu-2018"));
test("categories include required materials", () =>
  ["notes", "chapter", "past-paper", "project"].forEach((k) =>
    assert(MATERIAL_KINDS.some(([v]) => v === k)),
  ));
test("opening a material creates no tracking", () =>
  assert.equal(readProgress().length, 0));
test("manual checkpoint saves", () => {
  saveProgress(
    "student-a",
    "doc",
    {
      status: "reading",
      lastPage: 5,
      totalPages: 20,
      bookmark: "Normalization example",
    },
    now,
  );
  assert.equal(readProgress()[0].lastPage, 5);
});
test("continue rule", () =>
  assert.equal(
    readingPlan([doc], readProgress(), "student-a", now)[0].rule,
    "L01",
  ));
test("separate student", () =>
  assert.equal(
    progressFor(readProgress(), "student-b", "doc").status,
    "not-started",
  ));
test("invalid page rejected", () =>
  assert.throws(() => saveProgress("student-a", "doc", { lastPage: 21 }, now)));
test("invalid state rejected", () =>
  assert.throws(() =>
    saveProgress("student-a", "doc", { status: "mastered" }, now),
  ));
test("reading is not expert evidence", () =>
  assert.equal(inferLearning([], mergeBank(), now).answered, 0));
test("read suggests next step", () => {
  saveProgress("student-a", "doc", { status: "read", lastPage: 20 }, now);
  assert.equal(
    readingPlan([doc], readProgress(), "student-a", now)[0].rule,
    "L03",
  );
});
test("spaced revision heuristic", () =>
  assert.equal(
    readingPlan([doc], readProgress(), "student-a", now + 4 * 86400000)[0].rule,
    "L02",
  ));
test("revision restarts schedule", () => {
  saveProgress("student-a", "doc", { status: "revised" }, now + 4 * 86400000);
  assert.equal(
    readingPlan([doc], readProgress(), "student-a", now + 4 * 86400000).length,
    0,
  );
});
test("checkpoint events kept", () =>
  assert.equal(readProgress()[0].events.length, 3));
test("valid reviewed MCQ", () => assert(validSourceQuestion(q)));
test("duplicate MCQ options rejected", () =>
  assert(!validSourceQuestion({ ...q, options: ["A", "a", "B", "C"] })));
test("missing answer guide rejected for reviewed MCQ", () =>
  assert(!validSourceQuestion({ ...q, answerText: "" })));
test("draft MCQ can await review", () =>
  assert(
    validSourceQuestion({
      ...q,
      reviewStatus: "draft",
      options: ["", "", "", ""],
      answerText: "",
    }),
  ));
test("written question not auto MCQ", () =>
  assert(
    validSourceQuestion({
      ...q,
      kind: "long",
      options: ["", "", "", ""],
      answerText: "",
    }),
  ));
test("candidate detection conservative", () => {
  const found = extractQuestionDrafts(
    "Unit 1\n1. Define a primary key.\n2. Explain normalization.\n3. Bibliography and reading list",
    [],
    () => crypto.randomUUID(),
  );
  assert.equal(found.length, 2);
  assert(
    found.every(
      (x) =>
        x.kind === "short" && x.reviewStatus === "draft" && x.answerText === "",
    ),
  );
});
test("candidate dedup", () =>
  assert.equal(
    extractQuestionDrafts("1. Define a primary key.", [
      { question: "Define a primary key." },
    ]).length,
    0,
  ));
test("reviewed only pool with source provenance", () => {
  const x = mixSourceQuestions(
    [{ ...doc, questions: [q, { ...q, id: "draft", reviewStatus: "draft" }] }],
    {},
  );
  assert.equal(x.length, 1);
  assert.equal(x[0].documentId, "doc");
  assert.equal(x[0].locator, "Page 2 Q1");
});
test("mix distinct stems", () =>
  assert.equal(
    mixSourceQuestions(
      [
        { ...doc, questions: [q] },
        { ...doc, id: "doc2", questions: [{ ...q, id: "q2" }] },
      ],
      { count: 10 },
    ).length,
    1,
  ));
test("type filter", () =>
  assert.equal(
    mixSourceQuestions([{ ...doc, questions: [q] }], { kind: "long" }).length,
    0,
  ));
test("mapped reviewed MCQ valid for engine", () =>
  assert(validQuestion(mappedBankQuestion(doc, q))));
test("unmapped never forced into known topic", () =>
  assert.equal(mappedBankQuestion(doc, { ...q, topicId: "" }), null));
test("draft not mapped", () =>
  assert.equal(mappedBankQuestion(doc, { ...q, reviewStatus: "draft" }), null));
test("answer edit changes evidence version", () =>
  assert.notEqual(
    questionVersion(mappedBankQuestion(doc, q)),
    questionVersion(mappedBankQuestion(doc, { ...q, answer: 1 })),
  ));
const writtenQ = { ...q, kind: "long", documentId: "doc" };
test("written answer persists separately", () => {
  saveWritten("student-a", writtenQ, "My explanation", "self-reviewed");
  assert.equal(readWritten().length, 1);
  assert(validWritten(readWritten()[0]));
});
test("written edit version changes", () =>
  assert.notEqual(
    sourceVersion(writtenQ),
    sourceVersion({ ...writtenQ, question: "New wording" }),
  ));
test("reset reading keeps practice and other students", () => {
  saveProgress("student-b", "doc", { status: "reading" }, now);
  resetProgress("student-a");
  assert.equal(readProgress().length, 1);
  assert.equal(readWritten().length, 1);
});
test("malformed storage safely ignored", () => {
  localStorage.setItem(PROGRESS_KEY, "{}");
  assert.deepEqual(readProgress(), []);
});
test("bad checkpoint fails backup validator", () =>
  assert(!validProgress({ id: "bad" })));
console.log(
  JSON.stringify({
    checks,
    scope:
      "Curriculum versions, manual per-profile progress, recommendations, resets, reviewed questions, deduplication, provenance and written practice; no provider calls",
  }),
);
