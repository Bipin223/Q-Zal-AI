# BCA study library: evidence, decisions and implementation boundaries

## 1. Research method and scope

Primary curriculum sources were retrieved from TU Faculty of Humanities and Social Sciences, not copied from a search-engine summary. The older PDF has an imperfect text layer; its course tables were read in the extracted layout. The 2025 PDF is scanned; the cover, policy pages and semester tables (PDF pages 1–9) were inspected as images. A community syllabus site was used only as a cross-check: it disagrees on some course codes/credits, so the TU tables take precedence. Neither publication date nor an online community's “effective year” establishes which curriculum applies to a particular student's admission batch. The student must select the applicable version with their college.

The app already had an eight-semester list, but C Programming and Data Structures were misplaced and project slots were incomplete. Existing stored material is NOT automatically moved: the earlier syllabus is the fallback for unversioned records; users explicitly correct semester/subject metadata. The UI has both course structures and direct official syllabus links. Electives remain selectable/custom named; students should not be assigned every elective in a list.

### Verified curriculum references

- Official syllabus index: https://fohss.tu.edu.np/downloads?category=352
- Earlier syllabus, university-hosted: https://portal.tu.edu.np/downloads/BCA_Syllabus-compressed_compre_2024_01_30_18_33_22.pdf — course tables, 126-credit structure; semester 4 Project I, semester 6 Project II, semester 8 Project III, semester 7 Internship.
- Curriculum of Bachelor of Computer Applications (BCA) 2025, university-hosted: https://portal.tu.edu.np/downloads/2025_11_27_15_22_42.pdf — 130 credits; tables PDF pages 6–9; projects in semesters 4, 5, 6 and 7, internship in semester 8.
- Official program introduction: https://fohss.tu.edu.np/pages/bca-programm-1597 — four years/eight semesters and software-development objectives.
- Secondary cross-check only: https://bcatu.com/syllabus — not authoritative for codes, credits or cohort adoption.

### Important differences

| Area | Earlier syllabus | Revised 2025 |
|---|---|---|
| C programming | Semester 2 | Semester 1 |
| OOP in Java | Semester 3 | Semester 2 |
| DBMS | Semester 4 | Semester 3 |
| Advanced Java | Semester 6 | Semester 5 |
| Semester 6 project | Project II | Project III |
| Projects | I / II / III | I / II / III / IV |
| Internship | Semester 7 | Semester 8 |
| New emphasis | Traditional course structure | Python, AI, UX/UI, cryptography/security, technical writing |

The revised curriculum's page 4 specifies brief, short and long answers, with different distributions for subjects with and without practicals. It does NOT label these brief questions as MCQs. The app therefore supports **brief / short / long / MCQ** separately. MCQs and mixed reviews are study tools, not a claim to reproduce the official exam blueprint. Marks and paper year are entered from each original paper; a BS year is not silently interpreted as an AD date.

## 2. Learning-design research

### Study progress is not mastery

The ADL xAPI data specification represents `completion`, `success`, `score`, `response` and `duration` separately. It explicitly advises against using the Score object for progress/completion. Source: https://github.com/adlnet/xAPI-Spec/blob/master/xAPI-Data.md (Result and Score sections). The app borrows this separation; it does NOT claim xAPI/SCORM conformance or ship an LRS.

Decision: opening, scrolling, spending time or ticking “read” cannot increase the expert evidence score. Reading checkpoints are student-reported. Objective MCQs use a reviewed answer key. Written answers are drafts/self-reviewed unless a real teacher grading workflow is added. A “self-reviewed” label is not automatic correctness.

### Retrieve, review and explain

The U.S. Institute of Education Sciences practice guide recommends spacing learning, alternating worked examples and problem solving, quizzing, allocating time based on what still needs learning, and deep explanatory questions. Source: https://ies.ed.gov/ncee/wwc/PracticeGuide/1 (Organizing Instruction and Study to Improve Student Learning).

Retrieval-practice guidance emphasizes recalling information rather than simply rereading it. Source: https://www.retrievalpractice.org/why-it-works . This supports attempting a response before revealing an answer guide. It does not establish a validated fixed three-day review interval for every BCA student.

Decisions:
1. “Reading” creates a Continue reading action with a saved page/bookmark.
2. “Read” offers linked practice rather than awarding mastery points.
3. Read/revised material can become a revision suggestion after a configurable three-day project heuristic.
4. Previously wrong MCQs feed the existing mistake/expert workflow; written self-review stays separate.
5. Every generated practice item retains a link to its source; no fake replacement questions when a bank is empty.

### Accessible, restrained interaction

WCAG guidance explains that non-essential interaction animations should be disableable and can respect user reduced-motion preferences: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html . The library uses existing icon/hover patterns, approximately 220ms transitions, keyboard-operable controls, text labels, and reduced-motion overrides. Read state is not color-only.

### Storage and persistence

MDN documents `navigator.storage.persist()` as a browser request that may be granted or denied, not a universal durability guarantee: https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist . IndexedDB/localStorage are origin-bound. New tunnel addresses do not automatically share data. Backup/export is required now; authenticated shared storage is Phase 2. The app does not claim permanent cloud access or secure admin protection.

## 3. Proposed academic architecture

```
Curriculum version → semester → subject → chapter/unit
                                          ↓
         notes | chapter PDF | past paper | slides | project | syllabus | reference
                                          ↓
      original file + reviewed extracted text + year/location metadata
                      ↙                          ↘
       learner reading checkpoints          reviewed source questions
       page/bookmark/state/history          brief / short / long / MCQ
                      ↓                          ↓
       explainable next-reading rules       mixed retrieval practice
                                               ↙             ↘
                                  reviewed mapped MCQs     written practice
                                  objective grading       self-review only
                                         ↓
                              existing expert evidence/trace
                                         ↓
                      optional AI explanations, notes, further generation
```

This is a versioned study-material system plus an explainable rule-based decision system, not merely an API wrapper. The independent engine continues to work with no provider key. Faculty acceptance, the required degree-project documentation and evaluation plan must still be agreed with the supervisor; there is no promise that adding a feature automatically satisfies a marking rubric.

## 4. Data/provenance rules

### Materials
- Curriculum version, semester, subject, unit/chapter.
- Category distinct from file format (a past paper may be PDF, image or Word).
- Paper year stored as a label; title/original file/extracted text retained.
- References/projects are resources; copying a project is not encouraged or treated as proof of learning.
- Only add material you have permission to store/use. Nothing is published or scraped into a shared library automatically. Removing a download button would not secure a file already delivered to a browser.

### Source questions
- Stable ID, type, question text, chapter/unit, original location, exam-year label, marks.
- Draft → reviewed workflow. Numbered-line detection creates draft candidates only; OCR/line-wrapping errors require human review.
- MCQs require four distinct options, correct index and an explained answer before “ready.”
- No automatic fabrication of MCQ distractors or answer keys from a past long-answer paper.
- Ready MCQs may be explicitly mapped to one of the current eight expert topics. That mapping creates versioned expert-bank entries; answer changes invalidate old diagnostic evidence.
- Unmapped reviewed MCQs still work as practice but do not pretend the engine understands every BCA subject.
- Removing/unreviewing a source question removes its mapped entry from the active bank. Deleting a material removes its mapped entries, but historic attempts remain.
- Written guides can be absent; the student must consult the original/teacher. AI explanations are optional, not authoritative marking.

### Tracking and reset
- Reading records are keyed by the current preview profile ID/email and material ID.
- Page, total-page count, free-text bookmark, explicit state, latest update/revision, capped checkpoint history.
- Save checkpoints deliberately. No inferred reading/completion from opening files.
- Reset one material or the current learner's reading history. It does NOT delete documents, curated questions, quiz results or written answers.
- Written practice has separate versioned per-learner answer drafts/self-reviewed records; editing question wording invalidates their use as a current answer.
- Existing quiz attempts are still browser-local/shared under the earlier prototype design, NOT newly secured/partitioned accounts. A hosted database/auth migration is needed for real multi-student use.

## 5. What this increment implements

- Two officially sourced semester course structures; explicit curriculum selection.
- Semester cards; subject/category/search filters; category/year/unit metadata editor.
- Existing file/Word/PPT/PDF/image/text/voice/YouTube/Drive imports preserved.
- Student checkpoints, progress badges, Continue reading/revision/practice actions; current dashboard recommendation panel integration without changing its layout.
- Source-linked question editor and conservative candidate detection for local admin.
- Multi-material, one-curriculum-per-set MCQ quizzes and brief/short/long/mixed written review. No duplicate stems/filler to reach a requested count.
- Reviewed mapped MCQs feed existing deterministic engine; written self-review does not inflate the expert score.
- Reading, written practice, source questions and mapped-bank entries included in portable backup; malformed new fields rejected; old backups remain valid.
- Research reference and regression tests are shipped with source, not a claim of completed research validation with students.

## 6. Deferred before production / full eight-semester intelligence

- Confirm university/cohort with students and supervisor; approve exact chapter/course mappings, electives and question rubrics.
- Curate full topic graph/lessons/rules for all subjects. Current deep diagnostic scope remains DBMS/Java eight topics.
- Private cloud object storage + authenticated users/roles + per-user row ownership + teacher grading.
- Server-side assessment answer keys/grading; current browser prototype cannot prevent answer inspection.
- A teacher-reviewed exam-blueprint editor; multi-part questions, diagrams, numerical/rubric grading.
- Robust full-paper segmentation/OCR with page/region references. Current detector is a review aid, not general exam parsing.
- Optional focused-time analytics, with consent and inactivity handling; never evidence of comprehension.
- Empirical rule evaluation, usability testing with beginners, accessibility audit, and faculty validation.
- Optional retrieval-grounded AI generation with source citations and review queue. Existing AI generation remains optional and unreviewed unless curated by a person.

## 7. Demo / acceptance scenarios

1. Select correct curriculum → semester 6 → subject → Past paper; upload your paper.
2. Organization: verify year, unit and subject; save source text corrections.
3. Find question drafts → check text/location/marks → add a reviewed short answer and an MCQ key.
4. Reading: record last page/bookmark; reopen from Continue reading.
5. Start practice from one or several source materials. Answer MCQs or write a long answer before opening its guide.
6. Map reviewed DBMS/Java MCQs to an expert topic; submit and inspect Mastery reasoning. No API request required.
7. Reset reading history; documents/questions/quiz evidence remain.
8. Export backup → restore at a new preview origin → verify original files, organization and learning records.
