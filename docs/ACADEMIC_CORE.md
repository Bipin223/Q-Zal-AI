# Q-Zal academic core — implementation and BCA project notes

## Implemented scope (Phase 1)

The existing React/Vite interface and optional assistant are retained. The app now
has an independent learning core: local subject-specific assessments, scoring,
explainable topic recommendations and lexical material retrieval. None of these
core algorithms imports or calls an AI provider. The packaged starter scope is
DBMS and Java: 8 topics, 48 original sample questions, 8 short revision lessons,
and 9 declarative rules. Starter content and thresholds require faculty review;
this is NOT an official university syllabus, certified exam bank or validated
psychological measurement of mastery.

Title proposal: **Q-Zal: An Explainable Expert System for Adaptive Learning and
Revision**. Confirm the supervisor's exact rubric; symbolic AI and TF-IDF may not
meet a rubric that specifically demands a separately trained ML model.

## Architecture

```
React UI
 ├─ My documents → browser library / extraction
 ├─ Assessments → local question bank → shared grader → evidence snapshots
 ├─ Mastery / dashboard → expert engine → recommendations + rule traces
 │                                      └─ TF-IDF → matching library material
 └─ Optional Assistant → same-origin Node routes → Gemini/Groq/OpenRouter
```

Current storage is browser IndexedDB/localStorage. Node routes handle external
services. There is no deployed shared SQL database, secure account authorization,
trained ML model, semantic vector index, or full offline asset package. “API
independent” means external AI APIs are unnecessary for bank quizzes/inference/
retrieval; it does not mean initial website/OCR language assets require no network.

## Code map

- `src/lib/expert/knowledge.js`: subjects, topics, prerequisite DAG, lessons, rules.
- `questionBank.js`: 48 starter items, validation, question-content versioning,
  distinct question selection, randomized option display.
- `bankStore.js`: local edited/custom question overlays; drafts and retired items
  excluded from practice. Only local-admin UI exposes curation, NOT secure auth.
- `grading.js`: shared grading and snapshots, independent of AI generation.
- `engine.js`: fact extraction, current-item verification, rule matching, priority
  conflict resolution, explanation trace and observed evidence score.
- `retrieval.js`: Unicode tokenization, stop words, TF-IDF and cosine similarity.
- `learning.js`: persistence, score/mistake history and expert report integration.
- `StudyQuiz.jsx`: same grader for bank and existing Assistant quizzes.
- `Assessments.jsx`: bank-first practice plus preserved optional AI-source builder.
- `ExpertRecommendations.jsx`: explanation, revision lesson, material match, practice.

## Facts and integrity limitations

A bank attempt stores item id/version, topic id and selected ORIGINAL option index.
The visual options are shuffled, and grading translates the selected visual index
back to the bank index. Inference recomputes correctness from the current bank;
it does not trust a stored `correct` boolean. Only `origin=local-bank` snapshots
with a known item and matching version count for topic diagnosis. AI/legacy scores
remain visible in attempt history and overall quiz accuracy, but are not silently
mapped to this topic taxonomy.

For each question, use its latest valid answer. Duplicate attempt ids/duplicate
items within an attempt do not count twice. Retakes never increase the number of
distinct items. Confirmation requires at least two distinct assessment ids; two
retakes of the same set do not satisfy that requirement. Consistency uses the most
recent result for each distinct assessment. Editing/retiring a bank question can
exclude historical evidence; it remains in score history. This favors correctness
over pretending an outdated question is still trustworthy.

These are robustness measures, **not tamper-proof grading**: learners can modify
browser state/source. Server grading/authentication is Phase 2. Repeated familiar
questions can be memorized; sample-bank accuracy is not independent transfer skill.

## Rule engine

Inference is a single forward rule-matching pass over constructed facts, then
priority-based conflict resolution. It is not an iterative general-purpose
multi-cycle inference engine. Matching rules and observed threshold comparisons
are included in the trace; the highest-priority match is selected. Deterministic
id ordering breaks ties. The prerequisite graph is checked for cycles.

| Rule | Meaning | Priority |
|---|---|---:|
| R01 | Observed weak prerequisite: revise it first | 100 |
| R02 | At least 3 latest distinct errors and accuracy below 80% | 90 |
| R03 | At least 5 distinct answers, accuracy below 50% | 85 |
| R04 | At least 5 answers, accuracy from 50% to below 80% | 70 |
| R05 | Consistent evidence across assessments, review due after 3 days | 65 |
| R06 | Good observed accuracy but fewer than 2 separate assessments | 50 |
| R07 | Good current accuracy but mixed recent separate-session results | 50 |
| R08 | Consistent practice evidence: suggest harder practice | 30 |
| R09 | Fewer than 5 distinct answers: establish a baseline, no gap claim | 20 |

Example: keys=2/6 correct and normalization=3/6 correct. R01 fires for
normalization and recommends keys first. The UI shows the exact rule, counts,
comparison and rationale. Without sufficient evidence, the engine does not call
an untested topic weak. Manual “mastered” mistake labels do not inflate the score.
The displayed evidence score is current distinct-question accuracy, not a validated
cognitive mastery index or a percentage of the entire syllabus mastered.

## Retrieval algorithm

Tokenize lowercase Unicode letters/numbers; remove small English stop words.
Use title/course plus up to 100,000 extracted-text characters per document.

```
TF(t,d) = occurrences(t,d) / number of retained tokens(d)
IDF(t) = ln((N + 1)/(DF(t) + 1)) + 1
weight(t,d) = TF(t,d) * IDF(t)
cosine(q,d) = dot(q,d) / (norm(q) * norm(d))
```

Query uses recommended topic name/keywords. Documents with no text/zero similarity
are excluded. Sort descending; document id breaks ties. UI links the top match to
My documents. The displayed percentage is cosine similarity, NOT probability,
confidence or proof of correctness. This is lexical IR, not semantic embeddings;
English topic vocabulary may underperform on Nepali-only or differently-worded text.

## Functional requirements and acceptance tests

1. Student can build bank practice without an uploaded file or any AI key.
2. Selected items and option order are shuffled; shortages are disclosed, no repeated
   filler questions manufacture a requested count.
3. Shared grading saves scores, topic evidence and mistakes. Failed persistence
   attempts roll back changed learning keys; bulk browser storage remains prototype.
4. Expert engine provides prerequisite-aware, explainable next actions.
5. Local matching can retrieve a relevant uploaded lesson without external APIs.
6. Local admin can add/edit/review/retire bank items; drafts are not assigned.
7. Existing AI text/images/voice/notes/podcast/quiz/history/favorites/themes remain.
8. Dashboard preserves its four-stat/two-panel composition; learning evidence and
   recommendations now use the independent engine instead of manual-score bonuses.
9. Workspace ZIP carries edited bank and response snapshots; keyless legacy ZIPs
   remain valid. Provider keys never enter workspace backups.
10. No-score baseline is honest. No inference claim is made from unmapped legacy data.

## Test commands

```
npm run test:core
npm run test:providers
npm run build
```

Core tests cover prerequisite cycles, 9-rule paths/boundaries, insufficient facts,
current-version integrity, retake deduplication, distinct assessment consistency,
option remapping, malformed submissions, and TF-IDF ranking/empty input. Provider
tests use mocked upstream calls only. Browser QA also checks complete quiz flow,
trace opening, local curation, evidence/bank backup roundtrip, retained Assistant
controls, zero generation requests with no keys and four screen widths.

To demonstrate: sign in → Assessments → Question bank → choose DBMS/topic → build
and submit → Mastery → Why this recommendation? → read lesson/practice again.
Then add a relevant text document and inspect the local material match. No external
AI call is necessary. Optional “AI source” remains an explicit separate operation.

## Next phase — NOT implemented here

`PHASE_2_DATABASE.sql` is a proposed PostgreSQL schema, not an applied migration.
Before deployment: stable hosted database/private file storage, real server-side
account authentication, hashed passwords or established auth service, HTTP-only
sessions, role checks, per-user records, server-authoritative grading/rules, quotas,
and controlled content/rule revisions. Existing local admin must not be treated as
secure authorization. Decide hosting/database and review the college rubric before
that migration; do not copy browser authentication into production.

Suggested report deliverables: approved SRS, use-case diagram, ERD, DFD0/1,
architecture, rule-base specification, algorithm pseudocode, instructor-reviewed
content, reproducible evaluations and explicit limitations. Do not claim training,
full production security or validated learning efficacy that has not been tested.
