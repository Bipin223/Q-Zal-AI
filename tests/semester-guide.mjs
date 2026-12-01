import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import {
  semesterPlan,
  semesterEvidence,
  semesterQuestionVersion,
  unitNumber,
  SEMESTER_SUBJECTS,
} from "../src/lib/library/semesterGuide.js";
import {
  packFileUrl,
  packTextUrl,
  packDocument,
} from "../src/lib/library/semesterPack.js";
import { gradeAssessment } from "../src/lib/expert/grading.js";
const passed = [];
const check = (n, fn) => {
  fn();
  passed.push(n);
};
const q = (i) => ({
  id: "q" + i,
  kind: "mcq",
  question: `Which function is item ${i}?`,
  options: ["A" + i, "B" + i, "C" + i, "D" + i],
  answer: 0,
  answerText: "Reference explanation",
  reviewStatus: "reviewed",
  topicId: "",
  unit: "Unit 1",
  locator: "Page 1",
  marks: 0,
  examYear: "",
});
const doc = {
  id: "d1",
  semester: 6,
  curriculumId: "tu-2018",
  course: "Advanced Java Programming",
  unit: "Unit 1",
  questions: Array.from({ length: 6 }, (_, i) => q(i)),
};
const attempt = (
  questions = doc.questions.slice(0, 5),
  at = 100,
  selected = 1,
) => ({
  origin: "source-bank",
  learnerId: "u",
  createdAt: at,
  sourceResponseEvidence: questions.map((q) => ({
    documentId: doc.id,
    questionId: q.id,
    questionVersion: semesterQuestionVersion(doc, q),
    selected,
  })),
});
const plan = (documents = [doc], attempts = [], records = []) =>
  semesterPlan({
    subject: "CACS354",
    documents,
    attempts,
    records,
    learnerId: "u",
    now: 1000000000,
  });
check(
  "Five sixth-semester subjects have 41 named units; project has no invented rubric",
  () =>
    assert.equal(
      SEMESTER_SUBJECTS.reduce((n, s) => n + s.units.length, 0),
      41,
    ),
);
check("Unit mappings reject malformed and out-of-scope values", () => {
  assert.equal(unitNumber("Unit 2 · JDBC", SEMESTER_SUBJECTS[3]), 2);
  assert.equal(unitNumber("Unit 999", SEMESTER_SUBJECTS[3]), 0);
  assert.equal(unitNumber("2", SEMESTER_SUBJECTS[3]), 0);
});
check("No answers produces reading guidance, not weakness", () =>
  assert.equal(plan()[0].rule, "S05"),
);
check("Four answers cannot diagnose weakness", () =>
  assert.notEqual(
    plan([doc], [attempt(doc.questions.slice(0, 4))])[0].rule,
    "S01",
  ),
);
check(
  "Five distinct reviewed wrong answers trigger explicit foundation rule",
  () => {
    const r = plan([doc], [attempt()])[0];
    assert.equal(r.rule, "S01");
    assert.equal(r.answered, 5);
    assert.equal(r.accuracy, 0);
    assert.match(r.explanation, /5/);
  },
);
check("Correct canonical answers lead to further practice", () =>
  assert.equal(plan([doc], [attempt(undefined, 100, 0)])[0].rule, "S07"),
);
check("Latest retake replaces answers without double counting", () => {
  const r = plan([doc], [attempt(undefined, 200, 0), attempt()])[0];
  assert.equal(r.answered, 5);
  assert.equal(r.accuracy, 100);
});
check("Edited content invalidates prior answers", () => {
  const changed = structuredClone(doc);
  changed.questions[0].answerText += " edited";
  assert.equal(semesterEvidence([changed], [attempt()], "u").facts.length, 4);
});
check("Reassigned chapter invalidates prior evidence", () => {
  const changed = structuredClone(doc);
  changed.questions.forEach((q) => (q.unit = "Unit 2"));
  assert.equal(semesterEvidence([changed], [attempt()], "u").facts.length, 0);
});
check("Reassigned course invalidates prior evidence", () =>
  assert.equal(
    semesterEvidence(
      [{ ...doc, course: "Network Programming" }],
      [attempt()],
      "u",
    ).facts.length,
    0,
  ),
);
check("Draft questions never drive diagnosis", () => {
  const changed = structuredClone(doc);
  changed.questions.forEach((q) => (q.reviewStatus = "draft"));
  assert.equal(semesterEvidence([changed], [attempt()], "u").facts.length, 0);
});
check("AI-origin and different learner answers do not count", () => {
  assert.equal(
    semesterEvidence([doc], [{ ...attempt(), origin: "ai" }], "u").facts.length,
    0,
  );
  assert.equal(semesterEvidence([doc], [attempt()], "other").facts.length, 0);
});
check("Wrong curriculum/semester does not count", () => {
  assert.equal(
    semesterEvidence([{ ...doc, curriculumId: "tu-2025" }], [attempt()], "u")
      .facts.length,
    0,
  );
  assert.equal(
    semesterEvidence([{ ...doc, semester: 4 }], [attempt()], "u").facts.length,
    0,
  );
});
check("Duplicate copies and repeated answers do not inflate evidence", () => {
  const copy = { ...doc, id: "d2" };
  assert.equal(
    semesterEvidence(
      [doc, copy],
      [
        attempt(),
        {
          ...attempt(),
          sourceResponseEvidence: attempt().sourceResponseEvidence.map((e) => ({
            ...e,
            documentId: "d2",
          })),
        },
      ],
      "u",
    ).facts.length,
    5,
  );
});
check("Conflicting reviewed answer keys are excluded", () => {
  const copy = structuredClone(doc);
  copy.id = "d2";
  copy.questions[0].answer = 1;
  const e = semesterEvidence([doc, copy], [attempt()], "u");
  assert.equal(e.facts.length, 4);
  assert.equal(e.conflicts, 1);
});
check("Reading checkpoint takes priority over untouched chapter", () => {
  const r = plan(
    [doc],
    [],
    [
      {
        learnerId: "u",
        documentId: "d1",
        status: "reading",
        lastPage: 3,
        updatedAt: 900000000,
      },
    ],
  )[0];
  assert.equal(r.rule, "S02");
  assert.match(r.explanation, /page 3/);
});
check("Read checkpoint requests more practice with insufficient evidence", () =>
  assert.equal(
    plan(
      [doc],
      [],
      [
        {
          learnerId: "u",
          documentId: "d1",
          status: "read",
          updatedAt: 1000000000,
        },
      ],
    )[0].rule,
    "S04",
  ),
);
check("Old reading checkpoint triggers explained revisit heuristic", () =>
  assert.equal(
    plan(
      [doc],
      [],
      [{ learnerId: "u", documentId: "d1", status: "read", updatedAt: 1 }],
    )[0].rule,
    "S03",
  ),
);
check(
  "Source grading preserves canonical shuffled answers and learner ID",
  () => {
    const a = {
      id: "a",
      origin: "source-bank",
      learnerId: "u",
      questions: [
        {
          question: "test",
          options: ["b", "a", "d", "c"],
          answer: 1,
          sourceId: "d1",
          sourceQuestionId: "q1",
          sourceQuestionVersion: "v",
          optionOrder: [1, 0, 3, 2],
        },
      ],
    };
    const r = gradeAssessment(a, [1], 100, () => "id");
    assert.equal(r.attempt.sourceResponseEvidence[0].selected, 0);
    assert.equal(r.attempt.learnerId, "u");
    assert.equal(r.attempt.responseEvidence.length, 0);
  },
);
check("Arbitrary URLs and traversal cannot become pack file references", () => {
  for (const s of [
    "https://evil.example/x.pdf",
    "/semester6/files/../../x",
    "javascript:alert(1)",
    "/semester6/files/x.pdf",
  ])
    assert.equal(packFileUrl(s), "");
  assert.equal(packTextUrl("/semester6/text/../../x.json"), "");
});
check("Malformed evidence and future timestamps are excluded safely", () => {
  assert.equal(
    semesterEvidence(
      [doc],
      [
        null,
        { ...attempt(), createdAt: Date.now() + 999999 },
        { ...attempt(), sourceResponseEvidence: [null, 3] },
      ],
      "u",
    ).facts.length,
    0,
  );
});
check(
  "Whole-subject notes are usable without fabricated chapter completion",
  () => {
    const broad = { ...doc, unit: "", materialKind: "notes" };
    const r = plan(
      [broad],
      [],
      [
        {
          learnerId: "u",
          documentId: "d1",
          status: "read",
          updatedAt: 1000000000,
        },
      ],
    )[0];
    assert.equal(r.rule, "S08");
    assert.equal(r.documentId, "d1");
    assert.equal(r.answered, 0);
  },
);
check(
  "Mapped reviewed questions in whole-subject notes retain their source action",
  () => {
    const broad = { ...doc, unit: "", materialKind: "notes" };
    const a = attempt();
    a.sourceResponseEvidence = a.sourceResponseEvidence.map((e) => ({
      ...e,
      questionVersion: semesterQuestionVersion(
        broad,
        broad.questions.find((q) => q.id === e.questionId),
      ),
    }));
    const r = plan([broad], [a])[0];
    assert.equal(r.rule, "S01");
    assert.equal(r.documentId, "d1");
  },
);
const c = JSON.parse(fs.readFileSync("public/semester6/catalog.json"));
check("Catalog contains 114 unique files and six subjects", () => {
  assert.equal(c.items.length, 114);
  assert.equal(new Set(c.items.map((i) => i.sha256)).size, 114);
  assert.equal(c.subjects.length, 6);
  assert.equal(c.report.duplicateFiles, 10);
  assert.equal(c.report.excludedFiles, 62);
});
check("Every catalog original is present and has valid deferred URL", () => {
  for (const i of c.items) {
    assert(packFileUrl(i.fileUrl));
    assert.equal(fs.statSync("public" + i.fileUrl).size, i.size);
    assert.equal(
      createHash("sha256")
        .update(fs.readFileSync("public" + i.fileUrl))
        .digest("hex"),
      i.sha256,
    );
  }
});
check(
  "All source parts preserve physical page coverage and bounded editable text",
  () => {
    for (const i of c.items) {
      let previous = 0;
      for (const part of i.parts) {
        assert(packTextUrl(part.url));
        const payload = JSON.parse(fs.readFileSync("public" + part.url));
        assert.equal(part.startPage, previous + 1);
        assert(payload.text.length <= 200000);
        const d = packDocument(i, part, payload);
        assert.equal(d.questions.length, 0);
        assert.equal(d.semester, 6);
        assert.equal(d.file, null);
        assert.equal(d.catalogFileUrl, i.fileUrl);
        assert.equal(payload.extraction.selectedPageRange[0], part.startPage);
        previous = part.endPage;
      }
      assert.equal(previous, i.pageCount);
    }
  },
);

const checkpoint = {id:'chapter1',learnerId:'u',subject:'CACS354',curriculumId:'tu-2018',semester:6,unit:1,updatedAt:999999999};
const chapterPlan = (documents=[], attempts=[], chapters=[checkpoint]) => semesterPlan({subject:'CACS354',documents,attempts,chapters,learnerId:'u',now:1000000000});
check('Explicit chapter study advances to next unit without mastery claim',()=>{const r=chapterPlan()[0];assert.equal(r.rule,'S09');assert.equal(r.unit,2);assert.match(r.explanation,/not an inferred prerequisite or mastery claim/)});
check('Available reviewed questions outrank advancing',()=>{const r=chapterPlan([doc])[0];assert.equal(r.rule,'S10');assert.equal(r.unit,1);assert(r.practice)});
check('Weak reviewed evidence overrides explicit studied marker',()=>assert.equal(chapterPlan([doc],[attempt()])[0].rule,'S01'));
check('Partial successful evidence does not certify mastery',()=>{const d={...doc,questions:doc.questions.slice(0,4)},r=chapterPlan([d],[attempt(d.questions,100,0)]);assert.equal(r[0].rule,'S09');assert.match(r.find(x=>x.unit===1).explanation,/not proof of mastery/)});
check('Study checkpoint from another learner cannot advance',()=>assert.notEqual(chapterPlan([],[],[{...checkpoint,learnerId:'other'}])[0].rule,'S09'));
check('Study checkpoint from another curriculum cannot advance',()=>assert.notEqual(chapterPlan([],[],[{...checkpoint,curriculumId:'tu-2025'}])[0].rule,'S09'));
check('Future or malformed checkpoint cannot advance',()=>{assert.notEqual(chapterPlan([],[],[{...checkpoint,updatedAt:2000000000}])[0].rule,'S09');assert.notEqual(chapterPlan([],[],[{...checkpoint,unit:1.5}])[0].rule,'S09')});
check('Old explicit chapter checkpoint requests heuristic revisit',()=>assert.equal(chapterPlan([],[],[{...checkpoint,updatedAt:1}])[0].rule,'S03'));
check('Nonconsecutive study does not skip missing earlier chapter',()=>assert.notEqual(chapterPlan([],[],[{...checkpoint,unit:2}]).find(r=>r.unit===3).rule,'S09'));
check('Undo checkpoint removes sequence trigger',()=>assert.notEqual(chapterPlan([],[],[])[0].rule,'S09'));
console.log(
  JSON.stringify({ checks: passed.length, passed, liveProviders: false }),
);
