import { EVIDENCE_POLICY as POLICY } from "../expert/policy.js";
import { TOPICS } from "../expert/knowledge.js";
import { progressFor, REVIEW_DAYS } from "../library/progress.js";
import { sourceQuestions } from "../library/questions.js";
import { materialTopicIds, unitForTopic, unitsFor } from "./syllabusMap.js";
export const PLANNER_VERSION = "1.0.0";
export const PLAN_RULES = [
  {
    id: "P10",
    name: "Keep current retrieval practice",
    priority: 10,
    when: [],
    action: "practice",
  },
  {
    id: "P01",
    name: "Repair evidenced prerequisite gap",
    priority: 100,
    when: [["prerequisiteGap", "eq", true]],
    action: "prerequisite",
  },
  {
    id: "P02",
    name: "Revise evidenced weak topic",
    priority: 95,
    when: [["weakEvidence", "eq", true]],
    action: "revise",
  },
  {
    id: "P03",
    name: "Resume explicit reading checkpoint",
    priority: 85,
    when: [["readingCount", "gt", 0]],
    action: "continue",
  },
  {
    id: "P04",
    name: "Check understanding after reading",
    priority: 80,
    when: [
      ["readCount", "gt", 0],
      ["uniqueAnswered", "lt", POLICY.minDistinctQuestions],
    ],
    action: "diagnostic",
  },
  {
    id: "P05",
    name: "Start with linked learning material",
    priority: 70,
    when: [
      ["materialCount", "gt", 0],
      ["uniqueAnswered", "lt", POLICY.minDistinctQuestions],
    ],
    action: "read",
  },
  {
    id: "P06",
    name: "Confirm promising results",
    priority: 65,
    when: [["confirmNeeded", "eq", true]],
    action: "confirm",
  },
  {
    id: "P07",
    name: "Schedule delayed revision",
    priority: 60,
    when: [["reviewDue", "eq", true]],
    action: "review",
  },
  {
    id: "P08",
    name: "Advance after consistent practice",
    priority: 50,
    when: [["strongEvidence", "eq", true]],
    action: "advance",
  },
  {
    id: "P09",
    name: "Establish baseline without mapped material",
    priority: 20,
    when: [["uniqueAnswered", "lt", POLICY.minDistinctQuestions]],
    action: "baseline",
  },
];
const compare = {
  eq: (a, b) => a === b,
  gt: (a, b) => a > b,
  lt: (a, b) => a < b,
};
export function buildStudyPlan({
  documents = [],
  progress = [],
  learnerId,
  curriculumId = "tu-2018",
  subjectId = "dbms",
  expert,
  now = Date.now(),
}) {
  const decisions = new Map(expert.decisions.map((d) => [d.topicId, d]));
  const items = TOPICS.filter((t) => t.subjectId === subjectId).map((topic) => {
    const evidence = decisions.get(topic.id),
      materials = documents.filter((d) =>
        materialTopicIds(d, curriculumId).includes(topic.id),
      );
    const checkpoints = materials.map((d) => ({
      document: d,
      progress: progressFor(progress, learnerId, d.id),
    }));
    const reading = checkpoints.filter((x) => x.progress.status === "reading"),
      read = checkpoints.filter((x) =>
        ["read", "revised"].includes(x.progress.status),
      );
    const linkedReady = materials.reduce(
      (n, d) =>
        n +
        sourceQuestions(d).filter(
          (q) => q.reviewStatus === "reviewed" && q.topicId === topic.id,
        ).length,
      0,
    );
    const facts = {
      uniqueAnswered: evidence?.facts.uniqueAnswered || 0,
      accuracy: evidence?.facts.accuracy || 0,
      materialCount: materials.length,
      readingCount: reading.length,
      readCount: read.length,
      linkedReviewedQuestions: linkedReady,
      prerequisiteGap: evidence?.action === "prerequisite",
      weakEvidence: ["foundation", "revision"].includes(evidence?.action),
      confirmNeeded: evidence?.action === "confirm",
      strongEvidence: evidence?.action === "advance",
      reviewDue:
        evidence?.action === "review" ||
        read.some(
          (x) =>
            now - (x.progress.reviewedAt || x.progress.updatedAt) >=
            REVIEW_DAYS * 86400000,
        ),
    };
    const matched = PLAN_RULES.filter((r) =>
      r.when.every(([f, op, v]) => compare[op](facts[f], v)),
    ).sort((a, b) => b.priority - a.priority);
    const selected = matched[0] || {
      id: "P10",
      name: "Keep current practice",
      priority: 10,
      action: "practice",
      when: [],
    };
    const target =
      evidence?.action === "prerequisite"
        ? TOPICS.find((t) => t.id === evidence.targetTopicId)
        : topic;
    const targetMaterials =
      target.id === topic.id
        ? materials
        : documents.filter((d) =>
            materialTopicIds(d, curriculumId).includes(target.id),
          );
    const resume = reading[0],
      document =
        selected.action === "continue" ? resume?.document : targetMaterials[0];
    const titles = {
      prerequisite: `Revise ${target.name} first`,
      revise: "Revise the weak concept",
      continue: "Continue reading",
      diagnostic: "Check what you understood",
      read: "Read, then try a diagnostic",
      confirm: "Confirm in another assessment",
      review: "Try a spaced review",
      advance: "Try harder practice",
      baseline: "Establish a baseline",
      practice: "Keep practising",
    };
    const reasons = {
      prerequisite: evidence?.reason,
      revise: evidence?.reason,
      continue:
        resume?.progress.bookmark ||
        `Resume after page ${resume?.progress.lastPage || 0} in your saved material.`,
      diagnostic: `You marked ${read.length} linked material(s) read/revised, but only ${facts.uniqueAnswered} distinct current questions have been answered.`,
      read: `${materials.length} mapped material(s) are available; there is not enough practice evidence yet.`,
      confirm: evidence?.reason,
      review:
        "Practice evidence or an explicit reading/revision checkpoint is due for delayed review.",
      advance: evidence?.reason,
      baseline:
        "Start with five distinct questions. No mapped material is required to use the starter bank.",
      practice: "Continue retrieval practice and inspect your explanations.",
    };
    return {
      topicId: topic.id,
      topicName: topic.name,
      targetTopicId: target.id,
      title: titles[selected.action],
      reason: reasons[selected.action],
      action: selected.action,
      priority: selected.priority,
      ruleId: selected.id,
      unit:
        unitsFor(curriculumId, subjectId).find((u) =>
          u.topics.includes(topic.id),
        ) || null,
      facts,
      readingCheckpoint: resume
        ? { page: resume.progress.lastPage, bookmark: resume.progress.bookmark }
        : null,
      material: document ? { id: document.id, title: document.title } : null,
      prerequisites: topic.prerequisites,
      expertTrace: evidence?.trace || [],
      trace: matched.map((r) => ({
        id: r.id,
        name: r.name,
        selected: r.id === selected.id,
        priority: r.priority,
        conditions: r.when.map(([fact, op, threshold]) => ({
          fact,
          op,
          threshold,
          observed: facts[fact],
        })),
      })),
    };
  });
  items.sort(
    (a, b) =>
      b.priority - a.priority ||
      (a.unit?.number || 100) - (b.unit?.number || 100) ||
      a.topicName.localeCompare(b.topicName),
  );
  return {
    version: PLANNER_VERSION,
    curriculumId,
    subjectId,
    generatedAt: now,
    items,
    units: unitsFor(curriculumId, subjectId),
    disclaimer:
      "Proposed study rules; teacher review pending. Reading is self-reported and never adds mastery points. Practice evidence uses the existing browser-local records; this is not secure grading.",
  };
}
