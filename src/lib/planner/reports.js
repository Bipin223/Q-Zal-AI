import { materialTopicIds } from "./syllabusMap.js";
import { KB_VERSION, RULES } from "../expert/knowledge.js";
import { EVIDENCE_POLICY } from "../expert/policy.js";
import { PLAN_RULES } from "./studyPlan.js";
export function csv(rows) {
  return (
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map((value) => {
            let s = String(value ?? "");
            if (/^[\s\t\r]*[=+\-@]/.test(s)) s = "'" + s;
            return '"' + s.replaceAll('"', '""') + '"';
          })
          .join(","),
      )
      .join("\r\n")
  );
}
export function buildStudyReport({
  plan,
  papers,
  expert,
  documents,
  learnerName = "Learner",
  written = [],
  includeWritten = false,
}) {
  const ids = new Set([
    ...documents
      .filter((d) =>
        materialTopicIds(d, plan.curriculumId).some((id) =>
          id.startsWith(`${plan.subjectId}.`),
        ),
      )
      .map((d) => d.id),
    ...papers.paperSources.map((p) => p.id),
  ]);
  const selectedDecisions = expert.decisions.filter(
    (d) => d.subjectId === plan.subjectId,
  );
  const answered = selectedDecisions.reduce(
      (n, d) => n + d.facts.uniqueAnswered,
      0,
    ),
    correct = selectedDecisions.reduce((n, d) => n + d.facts.correct, 0);
  return {
    format: "qzal-study-report",
    version: 1,
    learnerName,
    generatedAt: plan.generatedAt,
    knowledgeVersion: KB_VERSION,
    policy: EVIDENCE_POLICY,
    curriculumId: plan.curriculumId,
    subjectId: plan.subjectId,
    plan,
    papers,
    evidence: {
      answered,
      correct,
      score: answered ? Math.round((100 * correct) / answered) : null,
      excludedBrowserRecords: expert.excluded,
      decisions: expert.decisions.filter((d) => d.subjectId === plan.subjectId),
    },
    materials: documents
      .filter((d) => ids.has(d.id))
      .map((d) => ({
        id: d.id,
        title: d.title,
        semester: d.semester,
        course: d.course,
        unit: d.unit,
        syllabusUnitId: d.syllabusUnitId || "",
        materialKind: d.materialKind || "reference",
      })),
    ...(includeWritten
      ? {
          writtenPractice: written
            .filter((w) => ids.has(w.documentId))
            .map((w) => ({
              documentId: w.documentId,
              questionId: w.questionId,
              version: w.version,
              response: w.response,
              status: w.status,
              updatedAt: w.updatedAt,
            })),
        }
      : {}),
    reviewStatus:
      "Proposed rules and starter questions; supervisor review pending. Not validated mastery or secure grades.",
    privacy:
      "No API keys or original file bytes are included. Browser practice records may be shared by prototype logins.",
  };
}
const escape = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export function printableReport(r) {
  const rows = r.plan.items
    .map(
      (i) =>
        `<tr><td>${escape(i.unit ? `Unit ${i.unit.number}` : "Topic")}</td><td>${escape(i.topicName)}</td><td>${escape(i.title)}<p>${escape(i.reason)}</p></td><td>${i.facts.uniqueAnswered} distinct answers<br>${i.facts.uniqueAnswered ? `${i.facts.accuracy}% accuracy` : "No scored evidence"}<br>${i.facts.readCount} read/revised resources</td><td>${escape(i.ruleId)}</td></tr>`,
    )
    .join("");
  const paperRows = r.papers.rows
    .filter((p) => p.papersSeen)
    .map(
      (p) =>
        `<tr><td>${escape(p.topicName)}</td><td>${p.papersSeen}/${r.papers.totalPapers}</td><td>${p.distinctQuestions}</td><td>${p.listedMarks}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Q-Zal AI · Study report</title><style>body{font:14px/1.6 Arial,sans-serif;color:#2d2926;max-width:1100px;margin:40px auto;padding:0 24px}h1{font-size:30px}h2{margin-top:30px}small,p{color:#645c55}table{width:100%;border-collapse:collapse;font-size:12px}th,td{text-align:left;padding:12px;vertical-align:top;border-bottom:1px solid #e8e2dc}th{background:#f3ede6}button{border:0;border-radius:12px;padding:12px 18px;background:#6d4e3f;color:white;cursor:pointer}pre{white-space:pre-wrap;overflow-wrap:anywhere}article{break-inside:avoid} @media print{button{display:none}body{margin:0;padding:0}th{background:#eee}tr{break-inside:avoid}@page{size:A4 landscape;margin:16mm}</style></head><body><button onclick="window.print()">Print / Save as PDF</button><h1>Q-Zal AI · Study report</h1><p>${escape(r.learnerName)} · ${escape(r.curriculumId)} · ${escape(r.subjectId)} · ${escape(new Date(r.generatedAt).toISOString())}</p><p>${escape(r.reviewStatus)}</p><h2>Explainable next steps</h2><table><thead><tr><th>Unit</th><th>Topic</th><th>Recommended action and reason</th><th>Supporting facts</th><th>Rule</th></tr></thead><tbody>${rows}</tbody></table><h2>Observed past-paper topics</h2><p>${escape(r.papers.disclaimer)}</p><table><thead><tr><th>Topic</th><th>Papers seen</th><th>Distinct questions</th><th>Listed marks</th></tr></thead><tbody>${paperRows || '<tr><td colspan="4">No reviewed, topic-tagged paper questions yet.</td></tr>'}</tbody></table><h2>Rule trace</h2>${r.plan.items
    .slice(0, 3)
    .map(
      (i) =>
        `<article><h3>${escape(i.topicName)}</h3><pre>${escape(JSON.stringify(i.trace, null, 2))}</pre></article>`,
    )
    .join(
      "",
    )}${r.writtenPractice ? "<h2>Included written practice</h2>" + r.writtenPractice.map((w) => `<article><small>${escape(w.status)} · ${escape(w.questionId)}</small><pre>${escape(w.response)}</pre></article>`).join("") : ""}<h2>Supervisor review</h2><p>Knowledge version: ${escape(r.knowledgeVersion)}. Policy version: ${escape(r.policy.version)}.</p><p>Reviewer: ____________________ Date: ____________________</p><p>Review topic mapping, prerequisites, answer keys, thresholds, rule traces and exclusion of insufficient evidence.</p><p>Corrections / approval scope: __________________________________________________________</p><small>${escape(r.privacy)}</small></body></html>`;
}
export function paperCsv(p) {
  return csv([
    [
      "Topic",
      "Papers seen",
      "Total uploaded papers",
      "Observed frequency (%)",
      "Distinct reviewed questions",
      "Listed marks",
      "MCQ",
      "Brief",
      "Short",
      "Long",
      "Caution",
    ],
    ...p.rows.map((r) => [
      r.topicName,
      r.papersSeen,
      p.totalPapers,
      r.frequency,
      r.distinctQuestions,
      r.listedMarks,
      r.types.mcq,
      r.types.brief,
      r.types.short,
      r.types.long,
      "Observed uploads only; not an exam prediction",
    ]),
  ]);
}
export function mapCsv(plan) {
  return csv([
    [
      "Curriculum",
      "Unit",
      "Syllabus heading",
      "Topic",
      "Proposed prerequisites",
      "Review status",
    ],
    ...plan.items.map((i) => [
      plan.curriculumId,
      i.unit?.number || "Unmapped",
      i.unit?.name || "No verified unit map",
      i.topicName,
      i.prerequisites.join(" | "),
      "Topic links/prerequisites proposed; review pending",
    ]),
  ]);
}
export function rulesCsv() {
  return csv([
    [
      "Rule id",
      "Purpose",
      "Priority",
      "Conditions",
      "Action",
      "Status",
      "Reviewer",
      "Corrections",
    ],
    ...[...RULES, ...PLAN_RULES].map((r) => [
      r.id,
      r.name,
      r.priority,
      JSON.stringify(r.when),
      r.action,
      "Proposed; review pending",
      "",
      "",
    ]),
  ]);
}
export function questionsCsv(bank, subjectId = "dbms") {
  return csv([
    [
      "Question id",
      "Topic",
      "Question",
      "Option A",
      "Option B",
      "Option C",
      "Option D",
      "Correct original option",
      "Explanation",
      "Content status",
      "Source",
      "Source location",
      "Reviewer",
      "Corrections",
    ],
    ...bank
      .filter((q) => q.topicId.startsWith(`${subjectId}.`))
      .map((q) => [
        q.id,
        q.topicId,
        q.question,
        ...q.options,
        String.fromCharCode(65 + q.answer),
        q.explanation,
        q.reviewStatus,
        q.sourceTitle || "Original starter content",
        q.sourceLocator || "",
        "",
        "",
      ]),
  ]);
}
