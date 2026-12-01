import { EVIDENCE_POLICY } from "../expert/policy.js";
import { sourceQuestions } from "./questions.js";
import { sourceVersion } from "./writtenPractice.js";
import { progressFor, REVIEW_DAYS } from "./progress.js";
export const SEMESTER_SUBJECTS = [
  {
    code: "CACS351",
    name: "Mobile Programming",
    units: [
      "Introduction to Mobile and Mobile Programming",
      "Introduction to Android Programming",
      "Designing the User Interface",
      "Android Activity",
      "UI Fragments, Menus and Dialogs",
      "Listview, Gridview and Recyclerview",
      "Advanced Android Concepts",
      "Introduction to iOS Programming",
    ],
  },
  {
    code: "CACS352",
    name: "Distributed System",
    units: [
      "Introduction",
      "Architecture",
      "Processes",
      "Communication",
      "Naming",
      "Coordination",
      "Consistency and Replication",
      "Fault Tolerance",
      "Security",
    ],
  },
  {
    code: "CAEC353",
    name: "Applied Economics",
    units: [
      "Introduction",
      "Elasticity of Demand and Supply",
      "Theory of Consumer Behavior",
      "Cost and Revenue Curves",
      "Market Structure",
      "National Income Accounting",
      "Money, Banking and International Trade",
    ],
  },
  {
    code: "CACS354",
    name: "Advanced Java Programming",
    units: [
      "GUI Programming",
      "Database Programming (JDBC)",
      "JavaBeans",
      "Servlets and JSP",
      "RMI",
    ],
  },
  {
    code: "CACS355",
    name: "Network Programming",
    units: [
      "Introduction",
      "Internet Addresses",
      "URLs and URIs",
      "HTTP",
      "URLConnections",
      "Socket for Clients",
      "Socket for Servers",
      "Secure Socket",
      "Nonblocking I/O",
      "UDP",
      "IP Multicast",
      "Remote Method Invocation (RMI)",
    ],
  },
  { code: "CAPJ356", name: "Project II", units: [] },
];
export function semesterSubject(doc) {
  return doc?.semester === 6 && (doc.curriculumId || "tu-2018") === "tu-2018"
    ? SEMESTER_SUBJECTS.find((s) => s.name === doc.course)
    : undefined;
}
export function unitNumber(value, subject) {
  const m = String(value || "").match(/^\s*Unit\s*[- ]*(\d+)\b/i);
  const n = m ? Number(m[1]) : 0;
  return n >= 1 && n <= subject?.units.length ? n : 0;
}
export function semesterQuestionVersion(doc, q) {
  return JSON.stringify([
    sourceVersion(q),
    doc.semester,
    doc.curriculumId || "tu-2018",
    doc.course,
    q.unit || doc.unit,
  ]);
}
const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
// Collapse duplicate stems across resource copies. Conflicting answer guides are excluded.
const fingerprint = (q) =>
  JSON.stringify([norm(q.question), q.options.map(norm).sort()]);
export function semesterEvidence(
  documents,
  attempts,
  learnerId,
  now = Date.now(),
) {
  const index = new Map(),
    conflicts = new Set(),
    answers = new Map();
  for (const d of documents) {
    const s = semesterSubject(d);
    if (!s) continue;
    for (const q of sourceQuestions(d)) {
      const unit = unitNumber(q.unit || d.unit, s);
      if (q.reviewStatus !== "reviewed" || q.kind !== "mcq" || !unit) continue;
      const key = JSON.stringify([s.code, unit, fingerprint(q)]),
        correct = norm(q.options[q.answer]);
      if (answers.has(key) && answers.get(key) !== correct) conflicts.add(key);
      answers.set(key, correct);
      index.set(JSON.stringify([d.id, q.id]), {
        doc: d,
        q,
        unit,
        subject: s.code,
        key,
      });
    }
  }
  const latest = new Map();
  let excluded = 0;
  for (const a of attempts) {
    if (
      !a ||
      a.origin !== "source-bank" ||
      a.learnerId !== learnerId ||
      !Number.isFinite(a.createdAt) ||
      a.createdAt > now
    )
      continue;
    for (const e of Array.isArray(a.sourceResponseEvidence)
      ? a.sourceResponseEvidence
      : []) {
      if (!e || typeof e !== "object") {
        excluded++;
        continue;
      }
      const x = index.get(JSON.stringify([e.documentId, e.questionId]));
      if (
        !x ||
        (x.q && semesterQuestionVersion(x.doc, x.q) !== e.questionVersion) ||
        !Number.isInteger(e.selected) ||
        e.selected < 0 ||
        e.selected > 3 ||
        conflicts.has(x?.key)
      ) {
        excluded++;
        continue;
      }
      const old = latest.get(x.key);
      if (!old || old.at < a.createdAt)
        latest.set(x.key, {
          subject: x.subject,
          documentId: x.doc.id,
          unit: x.unit,
          correct: e.selected === x.q.answer,
          at: a.createdAt,
        });
    }
  }
  return { facts: [...latest.values()], excluded, conflicts: conflicts.size };
}
export function semesterPlan({
  subject,
  documents = [],
  attempts = [],
  records = [],
  learnerId,
  chapters = [],
  now = Date.now(),
}) {
  const s = SEMESTER_SUBJECTS.find((x) => x.code === subject);
  if (!s) return [];
  const evidence = semesterEvidence(documents, attempts, learnerId, now);
  const studied = new Map(
    chapters
      .filter(
        (p) =>
          p.learnerId === learnerId &&
          p.subject === subject &&
          p.curriculumId === "tu-2018" &&
          p.semester === 6 &&
          Number.isInteger(p.unit) &&
          p.unit >= 1 &&
          p.unit <= s.units.length &&
          Number.isFinite(p.updatedAt) &&
          p.updatedAt > 0 &&
          p.updatedAt <= now,
      )
      .map((p) => [p.unit, p]),
  );
  return s.units
    .map((title, i) => {
      const unit = i + 1,
        docs = documents.filter(
          (d) =>
            semesterSubject(d)?.code === s.code &&
            unitNumber(d.unit, s) === unit,
        ),
        facts = evidence.facts.filter(
          (f) => f.subject === s.code && f.unit === unit,
        ),
        answered = facts.length,
        correct = facts.filter((f) => f.correct).length,
        accuracy = answered ? Math.round((correct / answered) * 100) : null;
      const checkpoints = docs.map((d) => ({
          d,
          p: progressFor(records, learnerId, d.id),
        })),
        reading = checkpoints.find((x) => x.p.status === "reading"),
        done = checkpoints.find((x) =>
          ["read", "revised"].includes(x.p.status),
        ),
        stale = checkpoints.find(
          (x) =>
            ["read", "revised"].includes(x.p.status) &&
            now - (x.p.reviewedAt || x.p.updatedAt) >= REVIEW_DAYS * 86400000,
        );
      let rule = "S06",
        action = "Find chapter material",
        explanation =
          "No saved material is explicitly mapped to this unit. Add a matching resource or set its unit in Organization.",
        priority = 10,
        doc = docs[0] || documents.find((d) => d.id === facts[0]?.documentId),
        practice = false;
      const broad = documents.find(
        (d) =>
          semesterSubject(d)?.code === s.code &&
          !unitNumber(d.unit, s) &&
          ["notes", "chapter", "reference"].includes(d.materialKind) &&
          !d.originalName?.endsWith(".java"),
      );
      if (!docs.length && broad) {
        rule = "S08";
        action = "Locate this chapter in your notes";
        priority = 20;
        doc = doc || broad;
        explanation =
          "A whole-subject reference is available, but its chapter/page mapping has not been confirmed. Locate this unit in the original; a whole-resource reading checkpoint does not prove every chapter was studied.";
      }
      if (docs.length) {
        rule = "S05";
        action = "Start this chapter";
        explanation =
          "Material is saved, but no reading checkpoint or sufficient reviewed-answer evidence is available.";
        priority = 40;
      }
      if (done) {
        rule = "S04";
        action = "Try reviewed practice";
        explanation = `A reading checkpoint is saved. ${answered} distinct current reviewed MCQ answers; at least ${EVIDENCE_POLICY.minDistinctQuestions} are needed before weakness is inferred.`;
        priority = 65;
        doc = done.d;
        practice = true;
      }
      if (stale) {
        rule = "S03";
        action = "Revisit this chapter";
        explanation = `Your reading checkpoint is at least ${REVIEW_DAYS} days old. This is a planning heuristic, not a measured forgetting rate.`;
        priority = 75;
        doc = stale.d;
        practice = false;
      }
      if (reading) {
        rule = "S02";
        action = "Continue reading";
        explanation = `Your saved checkpoint is page ${reading.p.lastPage}. Opening a file alone does not count as reading.`;
        priority = 85;
        doc = reading.d;
        practice = false;
      }
      if (answered >= EVIDENCE_POLICY.minDistinctQuestions) {
        if (accuracy < EVIDENCE_POLICY.foundationThreshold) {
          rule = "S01";
          action = "Revise foundations";
          explanation = `${correct}/${answered} distinct, current reviewed MCQs correct (${accuracy}%). The ≥${EVIDENCE_POLICY.minDistinctQuestions} answers and <${EVIDENCE_POLICY.foundationThreshold}% rule triggered foundation revision.`;
          priority = 100;
          practice = false;
        } else {
          rule = "S07";
          action =
            accuracy >= EVIDENCE_POLICY.practiceTarget
              ? "Continue with further practice"
              : "Review missed questions";
          explanation = `${correct}/${answered} current reviewed MCQs correct (${accuracy}%). This describes practice evidence, not mastery certification.`;
          priority = accuracy >= EVIDENCE_POLICY.practiceTarget ? 45 : 80;
          practice = true;
        }
      }
      if (
        studied.has(unit) &&
        priority < 100 &&
        !(
          answered >= EVIDENCE_POLICY.minDistinctQuestions &&
          accuracy < EVIDENCE_POLICY.practiceTarget
        )
      ) {
        const available = documents
          .filter((d) => semesterSubject(d)?.code === s.code)
          .flatMap((d) =>
            sourceQuestions(d)
              .filter(
                (q) =>
                  q.reviewStatus === "reviewed" &&
                  q.kind === "mcq" &&
                  unitNumber(q.unit || d.unit, s) === unit,
              )
              .map((q) => ({ d, q })),
          );
        const distinct = new Set(available.map(({ q }) => fingerprint(q))).size;
        rule = "S11";
        action = "Chapter studied · assessment pending";
        priority = 15;
        practice = false;
        explanation = `You explicitly marked this chapter studied. ${answered} distinct reviewed answers are available as performance evidence. This checkpoint is not proof of mastery.`;
        if (distinct > answered) {
          rule = "S10";
          action = "Check your understanding";
          priority = 90;
          practice = true;
          doc = available[0]?.d || doc;
          explanation +=
            " Reviewed MCQs are available: practice before moving on.";
        } else if (answered >= EVIDENCE_POLICY.minDistinctQuestions) {
          action = "Chapter studied · practice target met";
          explanation +=
            " Your current practice evidence meets the project target; further practice remains available.";
        }
        if (now - studied.get(unit).updatedAt >= REVIEW_DAYS * 86400000) {
          rule = "S03";
          action = "Revisit this chapter";
          priority = 75;
          practice = false;
          explanation = `Your explicit chapter checkpoint is at least ${REVIEW_DAYS} days old. Revisit is a planning heuristic, not a measured forgetting rate.`;
        }
      }
      if (
        unit > 1 &&
        !studied.has(unit) &&
        Array.from({ length: unit - 1 }, (_, n) => n + 1).every((n) =>
          studied.has(n),
        ) &&
        priority < 55
      ) {
        rule = "S09";
        action = `Continue to Unit ${unit}`;
        priority = 55;
        explanation =
          "You marked the earlier chapters studied. This is the next syllabus chapter, not an inferred prerequisite or mastery claim. Any revision or available reviewed-practice rule with higher priority comes first.";
      }
      return {
        unit,
        title,
        rule,
        action,
        explanation,
        priority,
        documentId: doc?.id,
        practice,
        answered,
        accuracy,
        excluded: evidence.excluded,
        conflicts: evidence.conflicts,
      };
    })
    .sort((a, b) => b.priority - a.priority || a.unit - b.unit);
}
