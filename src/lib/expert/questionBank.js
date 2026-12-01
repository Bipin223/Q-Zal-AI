import { DBMS_QUESTIONS } from "./dbmsExpansion.js";
import { TOPICS } from "./knowledge.js";
// Original starter practice content, not faculty-reviewed or a certified exam bank.
// Tuple: stem, four options, correct index, explanation. Every topic has six distinct items.
const DATA = {
  "dbms.keys": [
    [
      "What does a primary key identify?",
      [
        "Each row uniquely",
        "Each column type",
        "Every database server",
        "Only NULL rows",
      ],
      0,
      "A primary key uniquely identifies each row in its relation.",
    ],
    [
      "Which value is forbidden in a primary-key column?",
      ["An integer", "NULL", "A short string", "A date"],
      1,
      "A primary key cannot contain NULL.",
    ],
    [
      "What is a composite key?",
      [
        "A key using multiple attributes",
        "A key containing NULL",
        "Any foreign key",
        "A duplicate row",
      ],
      0,
      "A composite key consists of more than one attribute.",
    ],
    [
      "A foreign key primarily supports which constraint?",
      [
        "Alphabetical sorting",
        "Referential integrity",
        "Unlimited duplicates in a primary key",
        "Column encryption",
      ],
      1,
      "Referential integrity checks that references point to permitted key values.",
    ],
    [
      "Student(id, email) has unique non-NULL id and email. If both are minimal identifiers, what are they?",
      [
        "Both are candidate keys",
        "Only email is a row",
        "Both must be foreign keys",
        "Neither can identify a row",
      ],
      0,
      "Each minimal unique identifier is a candidate key; one may be selected as primary.",
    ],
    [
      "Which key constraint prevents two rows from sharing the selected primary identifier?",
      [
        "Uniqueness of the primary key",
        "A table alias",
        "A SELECT filter",
        "A LEFT JOIN",
      ],
      0,
      "The primary key is unique, so duplicate primary identifiers are rejected.",
    ],
  ],
  "dbms.normalization": [
    [
      "Which problem does normalization mainly address?",
      [
        "Avoidable redundancy and anomalies",
        "All network latency",
        "Every query’s execution time",
        "Password hashing",
      ],
      0,
      "Normalization uses dependencies to reduce redundancy and insertion/update/deletion anomalies.",
    ],
    [
      "In an introductory relational design, a repeating group violates which normal form?",
      ["1NF", "Only BCNF", "Only 3NF", "No normal form"],
      0,
      "1NF excludes repeating groups and uses atomic values under the chosen domains.",
    ],
    [
      "A non-prime attribute depends on only part of a composite candidate key. What is this?",
      [
        "Partial dependency",
        "Durability",
        "A cross join",
        "A foreign-key cascade",
      ],
      0,
      "Partial dependency on a candidate key violates 2NF.",
    ],
    [
      "Which condition is required by BCNF for a nontrivial functional dependency X → Y?",
      [
        "X must be a superkey",
        "Y must be a table",
        "X must always be a single column",
        "Y must contain NULL",
      ],
      0,
      "Every determinant of a nontrivial dependency must be a superkey in BCNF.",
    ],
    [
      "Why is a lossless decomposition important?",
      [
        "The original relation can be reconstructed without spurious tuples",
        "It always encrypts the relation",
        "It forbids all joins",
        "It guarantees the fastest query",
      ],
      0,
      "A lossless join preserves the original information without introducing spurious tuples.",
    ],
    [
      "Which statement about normalization and performance is correct?",
      [
        "It does not guarantee every query becomes faster",
        "It eliminates the need for indexes",
        "BCNF forbids all foreign keys",
        "3NF guarantees constant-time queries",
      ],
      0,
      "Normalization concerns dependencies and anomalies; performance also depends on workload and physical design.",
    ],
  ],
  "dbms.joins": [
    [
      "What does INNER JOIN return?",
      [
        "Matching row combinations",
        "Every unmatched row from both tables",
        "Only rows containing NULL",
        "Only column names",
      ],
      0,
      "INNER JOIN returns combinations satisfying its join condition.",
    ],
    [
      "Which join preserves unmatched rows from the left table?",
      ["LEFT JOIN", "INNER JOIN", "Only CROSS JOIN", "No join can do this"],
      0,
      "LEFT JOIN keeps left-hand rows and supplies NULL for unmatched right-hand columns.",
    ],
    [
      "A CROSS JOIN of tables containing 3 and 4 rows returns how many rows?",
      ["7", "12", "4", "1"],
      1,
      "The Cartesian product contains 3 × 4 = 12 combinations.",
    ],
    [
      "In a LEFT JOIN, what fills right-side columns for an unmatched left row?",
      [
        "NULL",
        "An automatic zero in every column",
        "The left primary key in every column",
        "The word missing",
      ],
      0,
      "Unmatched right-hand values are NULL-extended.",
    ],
    [
      "Why can WHERE right_table.status = 1 remove unmatched rows after a LEFT JOIN?",
      [
        "The comparison is not true for NULL-extended right values",
        "LEFT JOIN never creates NULL",
        "WHERE runs only on column names",
        "It automatically changes the left key",
      ],
      0,
      "Filtering on a right-side value can exclude the NULL-extended rows.",
    ],
    [
      "One student matches three enrollment rows. How many matching rows can an INNER JOIN produce for that student?",
      ["Three", "Exactly one", "Zero regardless of data", "Only two"],
      0,
      "A one-to-many match can produce one result row per matching enrollment.",
    ],
  ],
  "dbms.transactions": [
    [
      "Which ACID property means all operations happen or none take effect?",
      ["Atomicity", "Durability", "Isolation", "Indexing"],
      0,
      "Atomicity treats a transaction as an all-or-nothing unit.",
    ],
    [
      "Which operation cancels uncommitted transaction changes?",
      ["ROLLBACK", "COMMIT", "SELECT", "ORDER BY"],
      0,
      "ROLLBACK cancels uncommitted changes.",
    ],
    [
      "Which ACID property concerns committed changes surviving failures?",
      ["Durability", "Sorting", "Aliasing", "Partial dependency"],
      0,
      "Durability protects committed changes under the database’s guarantees.",
    ],
    [
      "What is a dirty read?",
      [
        "Reading another transaction’s uncommitted data",
        "Reading a sorted result",
        "Reading a primary key",
        "Reading after a backup",
      ],
      0,
      "A dirty read can observe data that another transaction later rolls back.",
    ],
    [
      "Why should a bank-transfer debit and credit be one transaction?",
      [
        "To avoid a partially completed transfer",
        "To disable integrity constraints",
        "To make both balances identical",
        "To remove the need for error handling",
      ],
      0,
      "Grouping both operations allows all-or-nothing completion.",
    ],
    [
      "Which property addresses interactions between concurrent transactions?",
      [
        "Isolation",
        "Durability alone",
        "Alphabetical ordering",
        "Column naming",
      ],
      0,
      "Isolation controls what concurrent transactions can observe and interfere with.",
    ],
  ],
  "java.oop": [
    [
      "What is an object in Java?",
      [
        "An instance of a class",
        "Only a source file",
        "Always a static method",
        "The compiler itself",
      ],
      0,
      "An object is an instance of a class.",
    ],
    [
      "Which declaration is characteristic of a constructor?",
      [
        "Class name with no return type",
        "Any method returning void",
        "A method always named main",
        "A field beginning with static",
      ],
      0,
      "A constructor has the class name and no return type.",
    ],
    [
      "What does encapsulation aim to do?",
      [
        "Control access to internal state through an interface",
        "Make every field public",
        "Remove all methods",
        "Replace the compiler",
      ],
      0,
      "Encapsulation protects implementation details behind controlled behavior.",
    ],
    [
      "A static field belongs to what?",
      [
        "The class",
        "Only the last-created object",
        "Only a constructor parameter",
        "Only one local variable",
      ],
      0,
      "A static field belongs to the class rather than each individual instance.",
    ],
    [
      "What does this refer to in an instance method?",
      [
        "The current instance",
        "The superclass constructor",
        "Every object in memory",
        "The next static method",
      ],
      0,
      "this refers to the current instance.",
    ],
    [
      "Two references point to the same mutable object. A field changes through one reference. What may the other observe?",
      [
        "The changed field value",
        "A guaranteed separate copy",
        "Only the old value forever",
        "A new class definition",
      ],
      0,
      "Both references access the same object, not automatically independent copies.",
    ],
  ],
  "java.inheritance": [
    [
      "Which keyword declares class inheritance?",
      ["extends", "imports", "joins", "select"],
      0,
      "A class uses extends to inherit from another class.",
    ],
    [
      "How many classes can one Java class directly extend?",
      ["At most one", "Any number", "Exactly three", "None in all cases"],
      0,
      "Java supports single class inheritance.",
    ],
    [
      "What determines dispatch of an overridden instance method at runtime?",
      [
        "The actual object type",
        "Only the variable name",
        "Only the file extension",
        "The number of imports",
      ],
      0,
      "Runtime dispatch uses the actual object’s type.",
    ],
    [
      "How does method overloading differ from overriding?",
      [
        "Overloading uses different parameter lists; overriding replaces inherited instance behavior",
        "They are always identical",
        "Overloading requires a database",
        "Overriding changes only variable names",
      ],
      0,
      "Overloading and overriding are distinct mechanisms.",
    ],
    [
      "What does final on a method prevent?",
      [
        "Overriding that method",
        "Calling it",
        "Returning a value",
        "Using parameters",
      ],
      0,
      "A final method cannot be overridden.",
    ],
    [
      "A class needs contracts from two interfaces. What is allowed?",
      [
        "Implement both interfaces",
        "Extend two unrelated classes instead",
        "Only rename both interfaces",
        "Java forbids every interface",
      ],
      0,
      "A Java class can implement multiple interfaces.",
    ],
  ],
  "java.exceptions": [
    [
      "Which block handles a compatible thrown exception?",
      ["catch", "class", "import", "package"],
      0,
      "A catch block handles matching exception types.",
    ],
    [
      "Which keyword raises an exception object?",
      ["throw", "throws", "extends", "implements"],
      0,
      "throw raises an exception; throws declares possible exceptions.",
    ],
    [
      "What must normally happen for a checked exception?",
      [
        "It must be caught or declared",
        "It must be ignored",
        "It must become an integer",
        "It disables compilation permanently",
      ],
      0,
      "Checked exceptions must be handled or declared by the method.",
    ],
    [
      "Which kind is unchecked?",
      [
        "A RuntimeException subclass",
        "Every IOException",
        "Every checked exception",
        "Only a String",
      ],
      0,
      "RuntimeException subclasses are unchecked.",
    ],
    [
      "Why place a more specific catch before a broader catch?",
      [
        "Otherwise the broader catch may make it unreachable",
        "It reverses inheritance",
        "It closes every file automatically",
        "It prevents all errors",
      ],
      0,
      "A broader earlier catch can already handle the subtype, making the later catch unreachable.",
    ],
    [
      "What does try-with-resources automatically close?",
      [
        "AutoCloseable resources",
        "All objects in the program",
        "Only primitive variables",
        "Every static field",
      ],
      0,
      "Try-with-resources closes declared AutoCloseable resources.",
    ],
  ],
  "java.collections": [
    [
      "Which collection concept permits duplicates and maintains a sequence?",
      ["List", "Set only", "Every Map key", "A class loader"],
      0,
      "List is ordered and permits duplicate elements.",
    ],
    [
      "Which concept represents unique elements?",
      ["Set", "List always", "A constructor", "An import statement"],
      0,
      "Set represents unique elements under its equality rules.",
    ],
    [
      "Which structure maps keys to values?",
      ["Map", "A catch block", "An array index declaration only", "A package"],
      0,
      "Map associates keys with values.",
    ],
    [
      "What does List<String> primarily provide?",
      [
        "Compile-time element type checking",
        "Automatic encryption",
        "Guaranteed sorting",
        "Multiple class inheritance",
      ],
      0,
      "Generics support compile-time checking of permitted element types.",
    ],
    [
      "Does HashMap guarantee iteration order?",
      [
        "No",
        "Yes, always insertion order",
        "Yes, always alphabetical order",
        "Only with integer keys it is guaranteed",
      ],
      0,
      "HashMap does not guarantee iteration order; choose another implementation when order is required.",
    ],
    [
      "Why can inserting at the beginning of an ArrayList be costly?",
      [
        "Existing elements may need to shift",
        "It must always open a network connection",
        "It cannot store more than one element",
        "It converts all elements to strings",
      ],
      0,
      "A resizable array may shift existing elements to make room.",
    ],
  ],
};
export const SEED_BANK = Object.entries({ ...DATA, ...DBMS_QUESTIONS }).flatMap(
  ([topicId, rows]) =>
    rows.map(([question, options, answer, explanation], i) => ({
      id: `bank-${topicId}-${i + 1}`,
      topicId,
      question,
      options,
      answer,
      explanation,
      difficulty: i < 2 ? "Easy" : i < 4 ? "Medium" : "Hard",
      reviewStatus: "sample",
      disabled: false,
    })),
);
export function questionVersion(q) {
  let n = 2166136261;
  for (const c of JSON.stringify([
    q.topicId,
    q.question,
    q.options,
    q.answer,
    q.explanation,
    q.reviewStatus,
  ])) {
    n ^= c.charCodeAt(0);
    n = Math.imul(n, 16777619);
  }
  return (n >>> 0).toString(16);
}
export const eligibleEvidence = (q) =>
  q?.reviewStatus === "reviewed" &&
  !q.disabled &&
  TOPICS.some((t) => t.id === q.topicId && t.subjectId === "dbms");

export const normalizeAssessmentText = (text) =>
  text.trim().toLowerCase().replace(/\s+/g, " ");

export function validQuestion(q) {
  return (
    !!q &&
    typeof q.id === "string" &&
    q.id.length > 0 &&
    q.id.length <= 160 &&
    TOPICS.some((t) => t.id === q.topicId) &&
    typeof q.question === "string" &&
    q.question.trim().length > 0 &&
    q.question.length <= 2000 &&
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.options.every(
      (o) => typeof o === "string" && o.trim() && o.length <= 1000,
    ) &&
    new Set(q.options.map(normalizeAssessmentText)).size === 4 &&
    Number.isInteger(q.answer) &&
    q.answer >= 0 &&
    q.answer < 4 &&
    typeof q.explanation === "string" &&
    q.explanation.trim().length > 0 &&
    q.explanation.length <= 4000 &&
    ["Easy", "Medium", "Hard"].includes(q.difficulty) &&
    ["sample", "reviewed", "draft"].includes(q.reviewStatus) &&
    typeof q.disabled === "boolean"
  );
}
export function mergeBank(overrides = []) {
  const map = new Map(SEED_BANK.map((q) => [q.id, q]));
  for (const q of overrides) if (validQuestion(q)) map.set(q.id, q);
  return [...map.values()]
    .filter((q) => !q.disabled && q.reviewStatus !== "draft")
    .map((q) => ({ ...q, version: questionVersion(q) }));
}
export function selectQuestions(
  bank,
  {
    subjectId = "",
    topicId = "",
    difficulty = "Mixed",
    count = 5,
    random = Math.random,
  } = {},
) {
  const pool = bank.filter(
    (q) =>
      (!subjectId ||
        TOPICS.find((t) => t.id === q.topicId)?.subjectId === subjectId) &&
      (!topicId || q.topicId === topicId) &&
      (difficulty === "Mixed" || q.difficulty === difficulty),
  );
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.max(1, Math.min(50, count))).map((q) => {
    const optionOrder = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [optionOrder[i], optionOrder[j]] = [optionOrder[j], optionOrder[i]];
    }
    return {
      id: q.id,
      reviewStatus: q.reviewStatus,
      bankId: q.id,
      bankVersion: q.version || questionVersion(q),
      topicId: q.topicId,
      topic: TOPICS.find((t) => t.id === q.topicId).name,
      question: q.question,
      options: optionOrder.map((i) => q.options[i]),
      optionOrder,
      answer: optionOrder.indexOf(q.answer),
      explanation: q.explanation,
      ...(q.sourceId
        ? {
            sourceId: q.sourceId,
            sourceTitle: q.sourceTitle,
            sourceLocator: q.sourceLocator,
            examYear: q.examYear,
          }
        : {}),
    };
  });
}
