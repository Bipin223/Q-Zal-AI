// Original introductory study content. Proposed curriculum coverage, not faculty-approved lessons/keys.
export const DBMS_TOPICS = [
  {
    id: "dbms.fundamentals",
    subjectId: "dbms",
    name: "Database fundamentals",
    prerequisites: [],
    terms:
      "database dbms redundancy integrity schema instance independence data information",
    lesson:
      "A database is an organized collection of related data. A DBMS manages its definition, queries, updates, access and recovery. A schema describes structure; an instance is the data at a particular time. Compared with separate application files, a DBMS can reduce inconsistent duplication and coordinate access, but it also adds administration, resource costs and complexity. Integrity constraints express rules such as unique identifiers or valid references. A DBMS does not guarantee that every fact entered is true; applications and users still need validation.",
  },
  {
    id: "dbms.design",
    subjectId: "dbms",
    name: "Database design and models",
    prerequisites: ["dbms.fundamentals"],
    terms:
      "er entity relationship cardinality weak entity architecture conceptual logical physical data independence hierarchical network relational",
    lesson:
      "Begin database design with requirements, entities, attributes and relationships. Hierarchical models organize records in trees; network models support linked records; relational models use relations, and object-based models represent objects. DDL defines structures and DML operates on data; query-by-example uses examples/patterns to express a query. Cardinality describes how many related entities are permitted; participation describes whether a relationship is required. A weak entity depends on an owner and typically combines the owner key with a partial key. Convert a one-to-many relationship by putting a foreign key on the many side; a many-to-many relationship usually needs a junction table. Conceptual, logical and physical design address different levels. Physical data independence allows storage changes without redesigning the logical schema; logical independence concerns changing the conceptual schema without unnecessarily changing external views.",
  },
  {
    id: "dbms.algebra",
    subjectId: "dbms",
    name: "Relational algebra",
    prerequisites: ["dbms.keys"],
    terms:
      "relational algebra select projection union difference cartesian product natural join relation tuples attributes set",
    lesson:
      "Relational algebra describes operations on relations. Selection keeps rows satisfying a predicate; projection keeps specified attributes. Under classical set semantics, projection removes duplicates. Union and difference require compatible relations. Cartesian product forms combinations of tuples from two relations; selection can then apply a join condition. Natural join compares equally named attributes, so accidental name matches can be dangerous. SQL often uses bag semantics and NULL, so SQL results are not identical to classical relational algebra in every detail.",
  },
  {
    id: "dbms.ddl",
    subjectId: "dbms",
    name: "SQL table definitions and constraints",
    prerequisites: ["dbms.keys"],
    terms:
      "sql ddl create alter drop table database primary foreign unique check not null default constraint datatype schema",
    lesson:
      "DDL defines and changes database structures. CREATE TABLE declares attributes, data types and constraints; ALTER changes a definition, and DROP removes an object. PRIMARY KEY identifies rows, FOREIGN KEY controls permitted references, UNIQUE restricts repeated values, NOT NULL disallows missing values and CHECK expresses a condition supported by the DBMS. DEFAULT supplies a value when no explicit value is provided; it is not a substitute for every constraint. For example, an Enrollment table can reference Student(student_id). Syntax, transactional DDL behavior and treatment of NULL in unique constraints depend on the database product.",
  },
  {
    id: "dbms.queries",
    subjectId: "dbms",
    name: "SQL manipulation and aggregation",
    prerequisites: ["dbms.ddl"],
    terms:
      "sql select insert update delete where group by having order aggregate count sum nested subquery view null",
    lesson:
      "INSERT adds rows, UPDATE changes selected rows and DELETE removes selected rows. Test WHERE conditions carefully before a destructive operation. SELECT retrieves expressions from tables; WHERE filters rows, GROUP BY forms groups and HAVING filters groups. COUNT(*) counts rows, while COUNT(column) ignores NULL in that expression. ORDER BY requests a result ordering; without it an order is not guaranteed. A subquery can supply a value or relation to an outer query. A view stores a query definition rather than necessarily storing its result. Join multiplicity can inflate aggregate totals, so verify the intended grain of the result.",
  },
  {
    id: "dbms.procedures",
    subjectId: "dbms",
    name: "Procedures, triggers and indexes",
    prerequisites: ["dbms.queries"],
    terms:
      "stored procedure trigger index b tree ordered index output parameter multi row database performance",
    lesson:
      "A stored procedure packages server-side statements with parameters; its supported language and invocation syntax vary by DBMS. A trigger responds to defined database events and can run within the transaction of the triggering operation. Never assume a trigger receives only one affected row: row-level and statement-level trigger behavior differ by product. An index is an auxiliary access structure that may speed suitable reads while consuming storage and adding write maintenance. Composite index order matters for supported searches. An index is not a guarantee that a particular query will use it; inspect the query plan and workload.",
  },
  {
    id: "dbms.security",
    subjectId: "dbms",
    name: "Query processing and database security",
    prerequisites: ["dbms.fundamentals"],
    terms:
      "query optimization cost optimizer scan sort join dba role privilege least privilege authorization audit encryption access control",
    lesson:
      "A DBMS parses a query, considers execution strategies and evaluates a chosen plan. Costs depend on factors such as I/O, cardinality, indexes and available memory; an estimated cheapest plan is not a promise of observed runtime. The DBA manages availability, accounts, backups and performance. Authentication identifies an actor; authorization controls permitted actions. Apply least privilege and use parameterized application queries to reduce injection risk. Access control, auditing and encryption address different threats; encryption alone does not replace permission checks or a recovery-tested backup.",
  },
  {
    id: "dbms.concurrency",
    subjectId: "dbms",
    name: "Concurrency and serializability",
    prerequisites: ["dbms.transactions"],
    terms:
      "serializability schedule lock two phase locking deadlock timestamp multiple granularity concurrent transactions isolation lost update",
    lesson:
      "Concurrent schedules interleave transaction operations. A serializable schedule is equivalent, under an appropriate equivalence definition, to some serial execution. Conflict serializability can be checked using a precedence graph: a cycle indicates the schedule is not conflict-serializable. Shared and exclusive locks coordinate access. Two-phase locking separates growing and shrinking lock phases and can ensure conflict serializability under its assumptions, but it does not guarantee freedom from deadlocks. A deadlock is a cycle of waiting; detection, victim rollback or prevention policies can resolve it. Timestamp protocols order conflicting operations using timestamps. Isolation-level behavior differs by implementation.",
  },
];
// Six distinct starter items per added topic, progressing from vocabulary to application.
export const DBMS_QUESTIONS = {
  "dbms.fundamentals": [
    [
      "What is a database schema?",
      [
        "The structural definition of the database",
        "Only its current rows",
        "A password list",
        "A backup filename",
      ],
      0,
      "A schema defines structure; an instance is its contents at a particular time.",
    ],
    [
      "What is a central responsibility of a DBMS?",
      [
        "Managing data access and updates",
        "Guaranteeing every entered fact is true",
        "Replacing all business decisions",
        "Eliminating all administration",
      ],
      0,
      "A DBMS manages data operations but cannot guarantee the truth of all user input.",
    ],
    [
      "Which is a possible benefit over disconnected data files?",
      [
        "Coordinated integrity constraints",
        "No need for permissions",
        "Zero storage cost",
        "No possibility of user error",
      ],
      0,
      "Centralized integrity and access coordination can reduce inconsistencies.",
    ],
    [
      "What does physical data independence concern?",
      [
        "Changing storage without unnecessary logical-schema changes",
        "Changing a student name",
        "Allowing any user access",
        "Removing every database layer",
      ],
      0,
      "It separates physical storage details from the logical data model.",
    ],
    [
      "Two applications store conflicting copies of a customer address. What risk does this illustrate?",
      [
        "Inconsistent redundant data",
        "Guaranteed serializability",
        "A candidate-key proof",
        "Automatic encryption",
      ],
      0,
      "Independent copies can become inconsistent when updates are not coordinated.",
    ],
    [
      "Which statement is a reasonable limitation of adopting a DBMS?",
      [
        "It adds administration and resource costs",
        "It always removes every validation problem",
        "It never requires backups",
        "It guarantees all applications are bug-free",
      ],
      0,
      "DBMS benefits come with operational complexity and cost.",
    ],
  ],
  "dbms.design": [
    [
      "In an ER model, what is an entity?",
      [
        "An identifiable object or concept of interest",
        "Only a SQL command",
        "A network packet",
        "Always a single character",
      ],
      0,
      "Entities represent the things the domain needs to describe.",
    ],
    [
      "What does relationship cardinality describe?",
      [
        "The permitted number of related entities",
        "Only a password length",
        "An index file size",
        "The SQL keyword order",
      ],
      0,
      "Cardinality describes one-to-one, one-to-many or many-to-many relationships.",
    ],
    [
      "How is a many-to-many relationship commonly mapped to relational tables?",
      [
        "Using a junction table",
        "Putting every related value in one text field",
        "Deleting both entity tables",
        "Using no keys",
      ],
      0,
      "A junction relation records associations and usually references the two entity keys.",
    ],
    [
      "Where is the foreign key typically placed for a one-to-many relationship?",
      [
        "On the many side",
        "Always on both sides without justification",
        "Nowhere",
        "Only in a filename",
      ],
      0,
      "The many-side foreign key references the related one-side row.",
    ],
    [
      "A weak entity lacks a complete key of its own. What typically identifies it?",
      [
        "Owner key combined with a partial key",
        "Its display color",
        "Any unrelated table count",
        "A random query result",
      ],
      0,
      "A weak entity is identified in the context of its owning entity.",
    ],
    [
      "Which design stage should establish domain requirements before choosing indexes?",
      [
        "Conceptual design",
        "A final backup deletion",
        "Password rotation only",
        "Printing the table",
      ],
      0,
      "Conceptual design captures the domain independently of physical access choices.",
    ],
  ],
  "dbms.algebra": [
    [
      "What does relational selection do?",
      [
        "Keeps rows satisfying a predicate",
        "Keeps only chosen attributes",
        "Always sorts records",
        "Renames every relation",
      ],
      0,
      "Selection filters tuples according to a condition.",
    ],
    [
      "What does relational projection do?",
      [
        "Keeps specified attributes",
        "Adds a password",
        "Performs a backup",
        "Always joins two relations",
      ],
      0,
      "Projection selects attributes; classical set semantics remove duplicates.",
    ],
    [
      "What is required for classical relational union?",
      [
        "Union-compatible relations",
        "Identical file names only",
        "No attributes",
        "A network connection",
      ],
      0,
      "Relations must have compatible arity and corresponding domains.",
    ],
    [
      "A relation has 3 rows and another has 4 rows. How many rows are in their Cartesian product before filtering?",
      ["12", "7", "1", "0"],
      0,
      "A Cartesian product forms each combination: 3 × 4 = 12.",
    ],
    [
      "Why can a natural join be risky when used without checking schemas?",
      [
        "Unintended equally named columns can become join conditions",
        "It never compares any attribute",
        "It always returns exactly one row",
        "It disables all constraints",
      ],
      0,
      "Natural join uses common attribute names, which may not represent intended relationships.",
    ],
    [
      "How does classical relational algebra differ from ordinary SQL SELECT results?",
      [
        "Classical relations are sets; SQL can retain duplicate rows",
        "Classical relations require ordered rows",
        "SQL has no filtering",
        "SQL has no attributes",
      ],
      0,
      "SQL commonly uses bag semantics, unlike classical relational sets.",
    ],
  ],
  "dbms.ddl": [
    [
      "Which operation defines a new table?",
      ["CREATE TABLE", "SELECT only", "COMMIT only", "COUNT only"],
      0,
      "CREATE TABLE is a DDL operation that declares a table structure.",
    ],
    [
      "Which constraint disallows missing values in an attribute?",
      ["NOT NULL", "ORDER BY", "GROUP BY", "CROSS JOIN"],
      0,
      "NOT NULL prevents NULL values for that attribute.",
    ],
    [
      "Which constraint controls references to a key in a related table?",
      ["FOREIGN KEY", "A display label", "ORDER BY", "A filename"],
      0,
      "A foreign key enforces permitted references under the declared relationship.",
    ],
    [
      "What is the role of a DEFAULT value?",
      [
        "Supply a value when an applicable explicit value is omitted",
        "Make all values unique",
        "Automatically encrypt the column",
        "Replace every integrity constraint",
      ],
      0,
      "DEFAULT supplies a value; other constraints have different responsibilities.",
    ],
    [
      "Which change is normally expressed with ALTER TABLE?",
      [
        "Adding an attribute or changing a constraint",
        "Retrieving grouped totals only",
        "Starting a browser",
        "Ordering a result set only",
      ],
      0,
      "ALTER TABLE changes an existing definition; details vary by product.",
    ],
    [
      "Before applying a destructive DDL operation, what is a sound practice?",
      [
        "Check dependencies, backup/recovery and product behavior",
        "Assume every DBMS rolls it back identically",
        "Ignore related objects",
        "Share the admin password",
      ],
      0,
      "DDL side effects and transactional behavior are product-specific, so verify recovery and dependencies.",
    ],
  ],
  "dbms.queries": [
    [
      "Which operation adds rows to a table?",
      ["INSERT", "DROP TABLE", "GRANT only", "GROUP BY"],
      0,
      "INSERT adds data rows.",
    ],
    [
      "Which clause filters individual rows before grouping in the logical query model?",
      ["WHERE", "HAVING", "ORDER BY", "A table alias alone"],
      0,
      "WHERE filters rows; HAVING filters groups.",
    ],
    [
      "What does COUNT(column) do with NULL values of that expression?",
      [
        "Ignores them",
        "Always counts each as two",
        "Deletes them",
        "Changes them to zero",
      ],
      0,
      "COUNT(expression) counts non-NULL expression values.",
    ],
    [
      "Which clause requests an ordering of returned rows?",
      ["ORDER BY", "FROM alone", "INSERT", "A primary-key declaration alone"],
      0,
      "Without ORDER BY, result order is not guaranteed.",
    ],
    [
      "A joined child table has several matches per parent. What should you check before summing a parent value?",
      [
        "Whether join multiplicity duplicates the value",
        "Only the button color",
        "Whether every query returns one row",
        "Whether SUM is a DDL operation",
      ],
      0,
      "Repeated matches can inflate aggregates unless the intended grain is preserved.",
    ],
    [
      "Why inspect a WHERE condition before an UPDATE?",
      [
        "An incorrect filter can modify unintended rows",
        "UPDATE cannot change values",
        "WHERE always protects every business rule",
        "It changes a table definition",
      ],
      0,
      "UPDATE affects rows satisfying its condition; an incorrect or missing filter can be destructive.",
    ],
  ],
  "dbms.procedures": [
    [
      "What is a stored procedure?",
      [
        "A server-side package of statements with a defined interface",
        "A browser bookmark only",
        "A database filename",
        "A guaranteed query optimizer",
      ],
      0,
      "Stored procedures encapsulate server-side work; language and invocation vary by DBMS.",
    ],
    [
      "What activates a database trigger?",
      [
        "A configured database event",
        "Any unrelated screen click",
        "Only a file rename",
        "Always a nightly email",
      ],
      0,
      "Triggers are associated with specified events such as data changes.",
    ],
    [
      "What is one cost of maintaining indexes?",
      [
        "Additional storage and update work",
        "They eliminate all write costs",
        "They replace all authorization",
        "They guarantee every query becomes faster",
      ],
      0,
      "Indexes require storage and maintenance when indexed data changes.",
    ],
    [
      "Why does the order of columns in a composite index matter?",
      [
        "It can affect which search predicates are efficiently supported",
        "It changes the alphabet",
        "It forces all rows to be identical",
        "It deletes foreign keys",
      ],
      0,
      "Supported access patterns depend on index structure and leading columns.",
    ],
    [
      "What assumption should you avoid when designing a trigger?",
      [
        "That an operation always affects exactly one row",
        "That constraints matter",
        "That transactions can fail",
        "That tests are useful",
      ],
      0,
      "An operation may affect multiple rows; trigger granularity is product-dependent.",
    ],
    [
      "How should you evaluate whether an index helps a workload?",
      [
        "Inspect query plans and measure representative queries",
        "Assume any index always speeds every query",
        "Judge by its name length",
        "Ignore write overhead",
      ],
      0,
      "Measure benefits and costs under representative reads and writes.",
    ],
  ],
  "dbms.security": [
    [
      "What does authorization determine?",
      [
        "Which actions an actor is permitted to perform",
        "Only the actor identity",
        "The number of screen pixels",
        "The spelling of a table name",
      ],
      0,
      "Authentication identifies actors; authorization controls allowed actions.",
    ],
    [
      "What is least privilege?",
      [
        "Granting only permissions needed for a task",
        "Making every account an administrator",
        "Removing all authentication",
        "Publishing every password",
      ],
      0,
      "Least privilege restricts unnecessary access.",
    ],
    [
      "What is a query execution plan?",
      [
        "A strategy for evaluating a query",
        "Only its natural-language title",
        "A password-recovery code",
        "A list of user avatars",
      ],
      0,
      "Plans describe evaluation choices such as scans and joins.",
    ],
    [
      "Which application practice helps reduce SQL injection risk?",
      [
        "Parameterized queries",
        "Concatenating untrusted input as SQL",
        "Displaying a lock icon only",
        "Making every database public",
      ],
      0,
      "Parameters separate supplied values from executable query structure.",
    ],
    [
      "Why can an optimizer cost estimate differ from observed runtime?",
      [
        "Estimates rely on statistics and workload assumptions",
        "SQL queries never consume resources",
        "Every server has identical conditions",
        "A cost is always a measured duration",
      ],
      0,
      "Statistics, memory, I/O and concurrent load can affect actual performance.",
    ],
    [
      "Which combination is more complete than encryption alone?",
      [
        "Access controls, auditability and recovery-tested backups",
        "Only a new logo",
        "No permission checks",
        "Deleting all backups",
      ],
      0,
      "Encryption addresses some threats but does not replace authorization, auditing or recovery.",
    ],
  ],
  "dbms.concurrency": [
    [
      "What is a concurrent schedule?",
      [
        "An interleaving of transaction operations",
        "Only an ordered list of filenames",
        "Always a single transaction",
        "A table definition",
      ],
      0,
      "Concurrent schedules interleave operations from transactions.",
    ],
    [
      "What is a deadlock?",
      [
        "Transactions waiting in a cycle for resources",
        "A successful COMMIT",
        "A completed backup",
        "Any primary key",
      ],
      0,
      "A cycle of waiting prevents the involved work from proceeding without intervention.",
    ],
    [
      "What does a cycle in a precedence graph indicate?",
      [
        "The schedule is not conflict-serializable",
        "The schedule has no conflicts",
        "A backup is valid",
        "Every row is unique",
      ],
      0,
      "Conflict serializability requires an acyclic precedence graph.",
    ],
    [
      "What are the two phases of two-phase locking?",
      [
        "Growing and shrinking lock phases",
        "Read and print only",
        "Encrypt and email",
        "Insert and sort",
      ],
      0,
      "Locks are acquired in the growing phase; releases occur in the shrinking phase.",
    ],
    [
      "Which statement about two-phase locking is correct under its usual assumptions?",
      [
        "It can ensure conflict serializability but can still deadlock",
        "It guarantees no deadlocks",
        "It removes all transaction boundaries",
        "It never uses locks",
      ],
      0,
      "Serializability and deadlock freedom are distinct properties.",
    ],
    [
      "What is a common way to resolve a detected deadlock?",
      [
        "Choose a victim transaction to roll back",
        "Ignore the wait cycle forever",
        "Remove every integrity constraint",
        "Publish the database password",
      ],
      0,
      "Rolling back a selected victim releases resources so other transactions can progress.",
    ],
  ],
};
