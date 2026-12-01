import { EVIDENCE_POLICY as POLICY } from "./policy.js";
import { DBMS_TOPICS } from "./dbmsExpansion.js";
export const KB_VERSION = "1.2.0";
export const SUBJECTS = [
  { id: "dbms", name: "Database Management Systems", semester: 4 },
  { id: "java", name: "Object-Oriented Programming in Java", semester: 3 },
];
export const TOPICS = [
  ...DBMS_TOPICS,
  {
    id: "dbms.keys",
    subjectId: "dbms",
    name: "Relational tables and keys",
    prerequisites: [],
    terms:
      "database relational table row column primary foreign composite candidate key referential integrity",
    lesson:
      "A relation is a table of rows and columns. A primary key uniquely identifies each row and cannot contain NULL. A candidate key is a minimal set of attributes that uniquely identifies a row; one is chosen as the primary key. A composite key uses more than one attribute. A foreign key references a key in another (or the same) table. For example, Student(student_id, name) and Enrollment(student_id, course_id) use student_id to connect enrollments to students. Referential integrity prevents an enrollment from referencing a nonexistent student.",
  },
  {
    id: "dbms.normalization",
    subjectId: "dbms",
    name: "Normalization and dependencies",
    prerequisites: ["dbms.keys"],
    terms:
      "normalization functional dependency 1nf 2nf 3nf bcnf partial transitive redundancy anomaly",
    lesson:
      "Normalization reduces avoidable redundancy and update anomalies using functional dependencies. In the standard introductory model, 1NF excludes repeating groups and uses atomic attribute values. 2NF requires 1NF and no partial dependency of a non-prime attribute on a candidate key. 3NF removes problematic transitive dependencies; formally, for each nontrivial dependency X → A, X is a superkey or A is prime. BCNF requires every determinant of a nontrivial dependency to be a superkey. Decompose carefully: lossless joins preserve the original information. 4NF requires the determinant of every nontrivial multivalued dependency to be a superkey. Independent multivalued facts, such as a person’s skills and languages, can produce redundant combinations when stored together. More normalization is not automatically the fastest physical design.",
  },
  {
    id: "dbms.joins",
    subjectId: "dbms",
    name: "SQL joins",
    prerequisites: ["dbms.keys"],
    terms:
      "sql inner outer left right full cross join select null matching on where tables",
    lesson:
      "A join combines rows using a condition. INNER JOIN returns matching combinations. LEFT JOIN also keeps unmatched rows from its left table and fills right-side columns with NULL. CROSS JOIN produces the Cartesian product. For example, SELECT s.name, e.course_id FROM Student s LEFT JOIN Enrollment e ON s.student_id = e.student_id keeps students with no enrollments. A WHERE filter on a right-hand column can remove those NULL-extended rows, so the placement of conditions matters. Joins can produce several rows for one student when several enrollments match.",
  },
  {
    id: "dbms.transactions",
    subjectId: "dbms",
    name: "Transactions and ACID",
    prerequisites: [],
    terms:
      "transaction acid atomicity consistency isolation durability commit rollback concurrency dirty read database",
    lesson:
      "A transaction groups related operations into a logical unit. Atomicity means all operations succeed or none take effect. Consistency means declared integrity constraints remain satisfied. Isolation controls interactions between concurrent transactions; isolation levels permit different anomalies. Durability means committed changes survive failures under the database’s guarantees. In a bank transfer, both debit and credit belong in the same transaction. COMMIT completes it; ROLLBACK cancels uncommitted changes. A dirty read observes another transaction’s uncommitted data. ACID properties do not mean every application rule is automatically correct.",
  },
  {
    id: "java.oop",
    subjectId: "java",
    name: "Classes, objects and encapsulation",
    prerequisites: [],
    terms:
      "java class object constructor instance encapsulation private field method static oop",
    lesson:
      "A Java class defines fields and methods; an object is an instance of a class. A constructor initializes an instance and has the class name with no return type. Encapsulation keeps implementation details behind a controlled interface—for example, private fields accessed through validated methods. A static member belongs to the class rather than a particular instance. this refers to the current instance in an instance context. References can point to the same object, so changing an object through one reference may be visible through another. Encapsulation is more than simply adding getters and setters.",
  },
  {
    id: "java.inheritance",
    subjectId: "java",
    name: "Inheritance and polymorphism",
    prerequisites: ["java.oop"],
    terms:
      "java inheritance extends implements interface superclass subclass polymorphism overriding overloading dynamic dispatch abstract",
    lesson:
      "A subclass extends a superclass and can override accessible instance methods. Runtime polymorphism dispatches an overridden instance method according to the actual object type, not just the reference type. Overloading selects among methods with different parameter lists and is distinct from overriding. A Java class extends at most one class but can implement multiple interfaces. super can access superclass behavior or call a superclass constructor. A final method cannot be overridden. Inheritance should represent a meaningful is-a relationship; composition is often more appropriate for has-a relationships.",
  },
  {
    id: "java.exceptions",
    subjectId: "java",
    name: "Exception handling",
    prerequisites: ["java.oop"],
    terms:
      "java exception try catch finally throw throws checked unchecked runtimeexception resources",
    lesson:
      "Exceptions represent exceptional conditions. try encloses code that may fail; catch handles a compatible exception. Catch more specific types before broader ones. throw raises an exception object; throws declares possible exceptions in a method signature. Checked exceptions must be caught or declared, whereas RuntimeException subclasses are unchecked. finally normally executes when control leaves try/catch, but not in every termination scenario. Try-with-resources automatically closes AutoCloseable resources. Catching an exception without appropriate recovery or reporting can hide bugs.",
  },
  {
    id: "java.collections",
    subjectId: "java",
    name: "Collections and generics",
    prerequisites: ["java.inheritance"],
    terms:
      "java collections list set map arraylist hashset hashmap generics iterator collection duplicate key",
    lesson:
      "List maintains an ordered sequence and permits duplicates. Set represents unique elements. Map associates keys with values and is not a subtype of Collection. ArrayList is a resizable-array implementation; random access is efficient, but inserting near the beginning can shift elements. HashMap does not guarantee iteration order and uses key equality and hashing. Generics such as List<String> provide compile-time type checking. An iterator can traverse a collection; supported iterator removal is safer than structurally modifying a collection directly during iteration. Choose a collection according to required behavior, not merely its name.",
  },
];
export const RULES = [
  {
    id: "R01",
    name: "Prerequisite gap",
    priority: 100,
    when: [
      ["uniqueAnswered", "gte", POLICY.minDistinctQuestions],
      ["accuracy", "lt", POLICY.practiceTarget],
      ["weakPrerequisiteCount", "gt", 0],
    ],
    action: "prerequisite",
    state: "Revision recommended",
  },
  {
    id: "R02",
    name: "Repeated errors",
    priority: 90,
    when: [
      ["uniqueAnswered", "gte", POLICY.minDistinctQuestions],
      ["accuracy", "lt", POLICY.practiceTarget],
      ["wrongStreak", "gte", POLICY.repeatedErrors],
    ],
    action: "foundation",
    state: "Foundation revision",
  },
  {
    id: "R03",
    name: "Low observed accuracy",
    priority: 85,
    when: [
      ["uniqueAnswered", "gte", POLICY.minDistinctQuestions],
      ["accuracy", "lt", POLICY.foundationThreshold],
    ],
    action: "foundation",
    state: "Foundation revision",
  },
  {
    id: "R04",
    name: "Developing accuracy",
    priority: 70,
    when: [
      ["uniqueAnswered", "gte", POLICY.minDistinctQuestions],
      ["accuracy", "gte", POLICY.foundationThreshold],
      ["accuracy", "lt", POLICY.practiceTarget],
    ],
    action: "revision",
    state: "Revision recommended",
  },
  {
    id: "R05",
    name: "Spaced review due",
    priority: 65,
    when: [
      ["uniqueAnswered", "gte", POLICY.minDistinctQuestions],
      ["accuracy", "gte", POLICY.practiceTarget],
      ["confirmedSessions", "gte", POLICY.consistentAssessments],
      ["consistent", "eq", true],
      ["reviewDue", "eq", true],
    ],
    action: "review",
    state: "Review due",
  },
  {
    id: "R06",
    name: "Confirm across sessions",
    priority: 50,
    when: [
      ["uniqueAnswered", "gte", POLICY.minDistinctQuestions],
      ["accuracy", "gte", POLICY.practiceTarget],
      ["confirmedSessions", "lt", POLICY.consistentAssessments],
    ],
    action: "confirm",
    state: "Confirm with practice",
  },
  {
    id: "R07",
    name: "Mixed session evidence",
    priority: 50,
    when: [
      ["uniqueAnswered", "gte", POLICY.minDistinctQuestions],
      ["accuracy", "gte", POLICY.practiceTarget],
      ["confirmedSessions", "gte", POLICY.consistentAssessments],
      ["consistent", "eq", false],
    ],
    action: "confirm",
    state: "Confirm with practice",
  },
  {
    id: "R08",
    name: "Consistent practice evidence",
    priority: 30,
    when: [
      ["uniqueAnswered", "gte", POLICY.minDistinctQuestions],
      ["accuracy", "gte", POLICY.practiceTarget],
      ["confirmedSessions", "gte", POLICY.consistentAssessments],
      ["consistent", "eq", true],
      ["reviewDue", "eq", false],
    ],
    action: "advance",
    state: "Strong practice evidence",
  },
  {
    id: "R09",
    name: "Insufficient evidence safeguard",
    priority: 20,
    when: [["uniqueAnswered", "lt", POLICY.minDistinctQuestions]],
    action: "baseline",
    state: "Not enough evidence",
  },
];
export function topicById(id) {
  return TOPICS.find((t) => t.id === id);
}
export function validateKnowledgeBase(topics = TOPICS, rules = RULES) {
  const ids = new Set(topics.map((t) => t.id));
  if (ids.size !== topics.length) throw new Error("Duplicate topic ids");
  const visiting = new Set(),
    done = new Set();
  function walk(id) {
    if (visiting.has(id)) throw new Error("Prerequisite cycle");
    if (done.has(id)) return;
    const t = topics.find((t) => t.id === id);
    if (!t) throw new Error("Unknown prerequisite");
    visiting.add(id);
    t.prerequisites.forEach(walk);
    visiting.delete(id);
    done.add(id);
  }
  topics.forEach((t) => walk(t.id));
  if (new Set(rules.map((r) => r.id)).size !== rules.length)
    throw new Error("Duplicate rules");
  const numericFacts = [
    "uniqueAnswered",
    "accuracy",
    "confirmedSessions",
    "wrongStreak",
    "weakPrerequisiteCount",
  ];
  const booleanFacts = ["consistent", "reviewDue"];
  const actions = [
    "prerequisite",
    "foundation",
    "revision",
    "review",
    "confirm",
    "advance",
    "baseline",
  ];
  for (const rule of rules) {
    if (
      typeof rule.id !== "string" ||
      !rule.id.trim() ||
      !actions.includes(rule.action) ||
      !Number.isFinite(rule.priority) ||
      !Array.isArray(rule.when) ||
      rule.when.length === 0 ||
      rule.when.some(
        (c) =>
          !Array.isArray(c) ||
          c.length !== 3 ||
          !["lt", "gte", "gt", "eq"].includes(c[1]) ||
          !(numericFacts.includes(c[0])
            ? Number.isFinite(c[2])
            : booleanFacts.includes(c[0]) &&
              c[1] === "eq" &&
              typeof c[2] === "boolean"),
      )
    )
      throw new Error("Invalid rule condition");
  }
  return true;
}
