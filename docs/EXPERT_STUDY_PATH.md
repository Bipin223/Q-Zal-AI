# Explainable expert study path: implemented increment

## Scope and verification

The earlier TU BCA DBMS syllabus (CACS255, semester IV), PDF pages 68–69, was checked both through text extraction and images. Its nine units total 45 theory hours. Reference: https://portal.tu.edu.np/downloads/BCA_Syllabus-compressed_compre_2024_01_30_18_33_22.pdf . Unit names/hours are syllabus facts; instructional topic grouping and prerequisite links are **proposed**, not university-certified rules. The revised 2025 PDF inspected in the previous increment contains a different course structure and detailed early-semester content; no verified DBMS unit map is assumed for it. The UI deliberately falls back to a topic path for unsupported unit mappings.

DBMS now has 12 proposed teaching topics covering the nine headings; Java retains its earlier four-topic starter scope. There are 96 original starter MCQs (72 DBMS, 24 Java), six per topic. They are NOT copied past papers or faculty-approved exam items. Lessons are short study aids, not complete textbooks; six questions cannot exhaust every subtopic. Existing 48 item identifiers/answer content remain intact so their saved evidence versions are not invalidated merely by the expansion. KB version is 1.1.0.

## Academic components (no API required)

1. **Knowledge base:** concepts, proposed prerequisite DAG, original revision lessons, versioned MCQs, syllabus/unit mappings.
2. **Working memory:** latest distinct-question evidence, separate assessment sessions, error streaks, prerequisite evidence, explicit student reading checkpoints, linked material counts, reviewed paper-question tags.
3. **Inference engine:** nine practice rules plus ten study-action rules, condition matching and deterministic priority conflict resolution.
4. **Explanation facility:** selected rule, observed facts, compared thresholds and subordinate practice traces; trace export retained.
5. **Human review:** printable supervisor packet and CSVs with blank reviewer/correction columns. Exporting a packet is not approval. There is no authenticated teacher sign-off system yet.
6. **Optional assistant:** existing AI chat/images/notes/podcast/generation preserved; the expert path works independently of provider configuration. No trained ML or gradient-descent model is claimed.

## Central policy

`src/lib/expert/policy.js` centralizes the current project heuristics:
- at least 5 distinct current-bank answers before diagnosing a gap;
- below 50% foundation-review threshold;
- 80% practice target;
- two distinct assessment IDs for consistency;
- three consecutive distinct-question errors;
- three-day delayed review.

These values are reproducible defaults for demonstration, not validated thresholds for BCA learners. Supervisor review and empirical evaluation may require changing them. Practice facts and human reading reports remain separate. Reading states, time estimates and written self-review never add mastery points.

## Study-action rules

| Rule | Meaning | Priority |
|---|---|---:|
| P01 | Repair an evidenced prerequisite gap | 100 |
| P02 | Revise an evidenced weak topic | 95 |
| P03 | Resume an explicit reading checkpoint | 85 |
| P04 | Diagnose understanding after linked material was read | 80 |
| P05 | Start with linked learning material | 70 |
| P06 | Confirm promising results in another assessment | 65 |
| P07 | Perform delayed revision | 60 |
| P08 | Try harder practice after consistent results | 50 |
| P09 | Establish a baseline without mapped material | 20 |
| P10 | Keep current retrieval practice (fallback) | 10 |

The planner combines these facts, chooses the highest matching priority, and orders equal-priority topics by verified unit sequence where available. A 20/40/60-minute session uses approximate 10-minute practice or 20-minute reading/revision actions (maximum three). Those are planning suggestions, not measured learning speeds or a guarantee of learning. Students act through existing reading/practice interfaces rather than a new checkbox that falsely awards completion.

## Mapping workflows

- My documents → Organization → DBMS subject → Syllabus unit explicitly maps a resource.
- Source question editor permits topic tags for **all** question types; only reviewed MCQs with valid keys feed automatic objective grading.
- A whole paper/book need not be assigned to one unit: leave the material unmapped and tag individual questions. No arbitrary unit-name parsing is treated as authoritative mapping.
- Written short/long answers can contribute to observed paper-topic frequency but remain self-reviewed practice, not correctness evidence.
- Unsupported curricula/subjects keep a topic path and editable resource metadata; no fictitious official units are produced.

## Past-paper analysis

Analysis uses uploaded materials categorized Past paper, matching the selected curriculum/subject. Only reviewed, explicitly topic-tagged questions count toward topic appearance rows. Draft/unmapped counts are shown separately.

- Papers seen = distinct source papers containing that topic.
- Frequency = papers seen / papers available in this local dataset.
- Distinct questions = normalized unique question stems.
- Listed marks = sum of provided marks, NOT an official exam weighting.
- Type counts distinguish MCQ/brief/short/long.
- Within-paper duplicate stems count once; duplicate uploads with matching content/year/subject are conservatively excluded. This is exact normalization, not semantic plagiarism detection; different scans/text extraction may evade duplicate recognition. Different exam-year labels remain distinct.
- Links retain original title, year and question location.

No “likely next exam” predictions or fabricated past-paper data are generated. A small or selectively uploaded dataset can be biased. Frequency should help organize practice, not replace the syllabus or override evidenced prerequisite gaps.

## Exports and privacy

Reports tab in Mastery/Your study path:
- self-contained HTML report, opened locally and printed/saved as PDF by the user;
- evidence JSON with full selected-subject traces;
- paper analysis CSV;
- topic map CSV;
- local-admin question review CSV (includes keys deliberately for review);
- local-admin rule review CSV.

Written-answer drafts are omitted by default; explicit inclusion filters to the report's related materials and current prototype profile. Reports omit original file bytes, extracted source text and API configuration. Question-review exports contain the selected subject's keys by design. HTML escapes untrusted text; CSV formula-leading cells are prefixed to reduce spreadsheet injection risk. Exported printable HTML has no external resource dependencies.

Existing storage/auth remain a local testing prototype. Reading/written records have profile identifiers, but existing practice attempts are still browser-shared under prior design—not newly protected multi-student records. Report scope follows selected subject, but it must not be presented as secure personal grades. Hosted authentication/roles and server-side grading/storage remain Phase 2.

## Teacher conversation / review checklist

Bring the printable report, topic-map CSV, rule CSV and question-review CSV to your supervisor. Ask them to review:
1. Whether an explainable rule-based expert system meets the specific marking rubric, and whether separate ML is required.
2. Cohort syllabus and nine-unit DBMS mapping.
3. Prerequisite edges and short lesson accuracy/completeness.
4. Answer keys, question difficulty and breadth.
5. Heuristic thresholds and priority order.
6. Cases with insufficient evidence, repeated retakes, mixed results and outdated item versions.
7. Separation of reading completion, objective practice and written self-review.
8. Dataset bias in paper-frequency claims.
9. Multi-user security and database requirements before deployment.

No faculty endorsement or educational efficacy is assumed. Keep a signed/annotated review as a project/reference material if desired; do not mark proposed rules “approved” merely because they were exported.

## Tests

`npm run test:planner` — 48 checks for mapping, bank coverage, priority/explanation, reading/evidence separation, source-paper deduplication, curriculum/subject separation, missing evidence, safe scoped exports and supervisor packets.
`npm run test:core` — 38 checks; `test:library` — 34; `test:providers` — 34 mocked checks. Browser QA covers all four planner views, downloads/opt-in, topic and unit metadata, original backup compatibility, 320–1440px layout, and no AI/transcription calls in the expert workflow. These tests establish deterministic software behavior, not student-learning efficacy or secure production grading.
