import { TOPICS } from "../expert/knowledge.js";
import { sourceQuestions } from "../library/questions.js";
import { isDBMS, unitsFor } from "./syllabusMap.js";
const normalized = (x) =>
  String(x || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
export function analyzePapers(
  documents,
  curriculumId = "tu-2018",
  subjectId = "dbms",
) {
  const seen = new Set(),
    papers = [];
  let duplicates = 0;
  for (const d of documents) {
    if (
      d.materialKind !== "past-paper" ||
      (d.curriculumId || "tu-2018") !== curriculumId ||
      (subjectId === "dbms"
        ? !isDBMS(d)
        : !/object.?oriented.*java|oop.*java/i.test(d.course || ""))
    )
      continue;
    const ready = sourceQuestions(d).filter(
      (q) => q.reviewStatus === "reviewed",
    );
    const signature = JSON.stringify([
      curriculumId,
      normalized(d.course),
      normalized(d.examYear),
      normalized(d.text) ||
        ready
          .map((q) => normalized(q.question))
          .sort()
          .join("|") ||
        d.id,
    ]);
    if (seen.has(signature)) {
      duplicates++;
      continue;
    }
    seen.add(signature);
    papers.push({ ...d, ready });
  }
  const topicRows = TOPICS.filter((t) => t.subjectId === subjectId).map(
    (t) => ({
      ...t,
      papers: new Set(),
      stems: new Set(),
      appearances: 0,
      marks: 0,
      types: { mcq: 0, brief: 0, short: 0, long: 0 },
      sources: [],
    }),
  );
  const byId = new Map(topicRows.map((r) => [r.id, r]));
  let unmapped = 0,
    draftQuestions = 0;
  for (const d of papers) {
    draftQuestions += sourceQuestions(d).filter(
      (q) => q.reviewStatus === "draft",
    ).length;
    const seenQuestions = new Set();
    for (const q of d.ready) {
      const stem = normalized(q.question);
      if (seenQuestions.has(stem)) continue;
      seenQuestions.add(stem);
      const row = byId.get(q.topicId);
      if (!row) {
        unmapped++;
        continue;
      }
      row.papers.add(d.id);
      row.stems.add(stem);
      row.appearances++;
      row.marks += q.marks || 0;
      row.types[q.kind]++;
      row.sources.push({
        documentId: d.id,
        title: d.title,
        year: q.examYear || d.examYear || "Not specified",
        locator: q.locator,
        kind: q.kind,
        questionId: q.id,
      });
    }
  }
  return {
    curriculumId,
    subjectId,
    totalPapers: papers.length,
    papersWithReviewedTopicTags: papers.filter((d) =>
      d.ready.some((q) => byId.has(q.topicId)),
    ).length,
    duplicatesExcluded: duplicates,
    unmappedQuestions: unmapped,
    draftQuestions,
    rows: topicRows.map((r) => ({
      topicId: r.id,
      topicName: r.name,
      papersSeen: r.papers.size,
      distinctQuestions: r.stems.size,
      appearances: r.appearances,
      listedMarks: r.marks,
      types: r.types,
      frequency: papers.length
        ? Math.round((100 * r.papers.size) / papers.length)
        : 0,
      sources: r.sources,
    })),
    paperSources: papers.map((d) => ({
      id: d.id,
      title: d.title,
      year: d.examYear || "Not specified",
      reviewedQuestions: d.ready.length,
    })),
    disclaimer:
      "Observed frequency in your uploaded, tagged papers—not a prediction of the next exam. Unmapped/draft questions are excluded from topic counts. Listed marks are not official exam weights. Missing tags are not proof that a topic is absent.",
  };
}
