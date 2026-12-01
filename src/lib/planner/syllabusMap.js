import { TOPICS } from "../expert/knowledge.js";
export const MAP_VERSION = "1.0.0";
export const DBMS_SOURCE =
  "https://portal.tu.edu.np/downloads/BCA_Syllabus-compressed_compre_2024_01_30_18_33_22.pdf";
// Original syllabus headings checked against PDF pages 68–69. Topic links/prerequisites
// are proposed instructional mappings; they are not university-prescribed diagnoses.
export const DBMS_UNITS = [
  {
    id: "tu-2018:dbms:1",
    number: 1,
    name: "Introduction to DBMS",
    hours: 3,
    topics: ["dbms.fundamentals"],
    outline:
      "Purpose, benefits, limitations and applications of database management systems.",
  },
  {
    id: "tu-2018:dbms:2",
    number: 2,
    name: "Database design, architecture and models",
    hours: 6,
    topics: ["dbms.design"],
    outline:
      "Design process, views, architecture, data independence, database languages, data models, ER concepts and conversion to tables.",
  },
  {
    id: "tu-2018:dbms:3",
    number: 3,
    name: "Relational database model",
    hours: 4,
    topics: ["dbms.keys", "dbms.algebra"],
    outline:
      "Relations, schemas, keys and relational algebra operations including selection, projection, product, union, difference and joins.",
  },
  {
    id: "tu-2018:dbms:4",
    number: 4,
    name: "Database normalization",
    hours: 4,
    topics: ["dbms.normalization"],
    outline:
      "Functional dependencies, normalization definitions/importance, 1NF, 2NF, 3NF, BCNF and 4NF.",
  },
  {
    id: "tu-2018:dbms:5",
    number: 5,
    name: "Creating and altering database tables",
    hours: 6,
    topics: ["dbms.ddl"],
    outline:
      "SQL, table definitions, data types, key/check/default constraints, ALTER and DROP.",
  },
  {
    id: "tu-2018:dbms:6",
    number: 6,
    name: "Manipulating and querying data",
    hours: 8,
    topics: ["dbms.queries", "dbms.joins"],
    outline:
      "INSERT, SELECT, WHERE, ordering, grouping, aggregates, joins, nested queries, UPDATE, DELETE and views.",
  },
  {
    id: "tu-2018:dbms:7",
    number: 7,
    name: "Stored procedures, triggers and indexing",
    hours: 5,
    topics: ["dbms.procedures"],
    outline:
      "Stored procedures and parameters, triggers, multi-row behavior and index concepts.",
  },
  {
    id: "tu-2018:dbms:8",
    number: 8,
    name: "Query processing and security",
    hours: 5,
    topics: ["dbms.security"],
    outline:
      "Query costs/optimization, DBA responsibilities, accounts, auditing, access controls and encryption.",
  },
  {
    id: "tu-2018:dbms:9",
    number: 9,
    name: "Transaction and concurrency control",
    hours: 4,
    topics: ["dbms.transactions", "dbms.concurrency"],
    outline:
      "Transactions, atomicity/durability, isolation, serializability, locking, deadlocks, granularity and timestamp protocols.",
  },
];
export const isDBMS = (doc) =>
  /database management systems?|\bdbms\b/i.test(doc.course || "");
export const unitsFor = (curriculumId, subjectId = "dbms") =>
  curriculumId === "tu-2018" && subjectId === "dbms" ? DBMS_UNITS : [];
export const unitForTopic = (id) =>
  DBMS_UNITS.find((u) => u.topics.includes(id));
export function materialTopicIds(doc, curriculumId) {
  if ((doc.curriculumId || "tu-2018") !== curriculumId) return [];
  const unit = unitsFor(curriculumId).find((u) => u.id === doc.syllabusUnitId);
  const ids = [
    ...(Array.isArray(doc.topicIds) ? doc.topicIds : []),
    ...(unit?.topics || []),
    ...(Array.isArray(doc.questions)
      ? doc.questions
          .filter((q) => q.reviewStatus === "reviewed")
          .map((q) => q.topicId)
      : []),
  ];
  return [...new Set(ids.filter((id) => TOPICS.some((t) => t.id === id)))];
}
