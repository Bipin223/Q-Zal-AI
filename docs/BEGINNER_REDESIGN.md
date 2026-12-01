# Calm learner interface

## Scope

This is a presentation/accessibility upgrade, not a replacement of the learning
engine or provider service. All existing route URLs and stored-data formats stay
unchanged. No material, quiz, attempt, favorite, conversation or checkpoint is
deleted or migrated by this upgrade.

## Where features now live

| Main navigation | Existing route | Default experience |
| --- | --- | --- |
| Home | `/dashboard` | Three starting actions and one explainable next step |
| Materials | `/documents` | One Add material menu, search, semester filter |
| Study | `/assistant` | Full-width conversation, Chat / Notes / Quiz |
| Progress | `/mastery` | Practice summary and one study-path recommendation |

- Practice, Revision notebook and Settings are direct sidebar links. The extra More tools disclosure was removed at the user's request.
- Home's **Activity and more recommendations** preserves the four original
  statistics, learning graph, material list and older recommendation panels.
- Materials' **Browse semesters** preserves curriculum selection, eight semester
  counts, syllabus link and mixed practice. Subject/type filters are in **Filters**.
- Material organization, reading checkpoints and linked questions are disclosures.
  `?study=reading` / `?study=questions` still open the appropriate panel and scroll
  to it. Opening a document is not treated as having read it.
- Study's **Options** preserves source, provider, model and response-style controls.
  The current material remains visible above the conversation.
- Study's **More** contains Podcast, Favorites, Chat history and Materials.
  Primary tab keyboard navigation remains available; secondary tools are labelled
  regions rather than incorrectly referencing nonexistent tabs.
- Progress's **Detailed results and explanations** preserves the original
  statistics, independent rule traces, topic evidence and recent attempts.
- The study path shows one recommendation by default, with an explicit control
  to show the other steps. Topic map, past papers and reports remain available.
- Settings defaults to Profile for users without a remembered selection.
  Author information is shown in its Author section rather than above every task.

## Decision-making is unchanged

The independent expert system, priority rules, distinct-answer evidence,
prerequisite checks, local grading and report generation are not replaced.
Home calls the same `buildStudyPlan` used by Progress and uses its remembered
curriculum/subject selection. Reading and self-reported revision still do not
increase objective practice scores.

## AI setup: what works and what remains necessary

Existing same-origin API routes remain:

- `GET /api/models` — credential-presence metadata, never credential values.
- `POST /api/ai` — existing Auto/manual text and Gemini-only image routing.
- `POST /api/transcribe` — existing Groq/Gemini transcription resolution.
- `POST /api/youtube` — existing permitted import/fallback flow.

No new browser credential form or publicly writable credential endpoint is added.
Provider credentials remain **server-side environment variables**:

```dotenv
GEMINI_API_KEY=
GROQ_API_KEY=
OPENROUTER_API_KEY=
```

For local development on the owner's computer:

1. Copy `.env.example` to `.env.local`.
2. Add the chosen provider's valid key privately in that file.
3. Restart `npm run dev -- --host 0.0.0.0`.
4. Open Settings → AI connections → Refresh status.
5. Choose a connection model and click Test connection.
6. Leave Provider and Model on Auto in Study for normal use.

For hosting, set these variables in the hosting provider's server environment,
redeploy, and ensure the included API handlers run. Uploading only `dist/` to a
static host cannot run the AI endpoints. Never use `VITE_` credential variables.
Real deployments need authenticated access and appropriate quota controls;
the prototype local-admin entry and per-instance request guard are not sufficient
production authentication. Do not connect funded credentials to an unrestricted
public preview.

**Key detected is not a connection success.** Tests are explicit, cancellable,
use the selected model, and show sanitized errors or the resolved model after
success. They consume provider quota. Missing keys return a safe explanatory
`NO_PROVIDERS` response, not a crash.

The preview workspace had no provider credentials at implementation time.
Provider behavior was verified through mocked upstream tests, not paid live calls.

## Verification

- 154 existing deterministic core/library/planner/provider checks pass.
- Browser flows exercise the navigation destinations, optional panels,
  import options, semester browsing, filtering, reading saves/deep links, question
  editing, keyless local quiz/grading, backup roundtrip, manual AI choices,
  connection-test cancellation and mocked Notes/Podcast/Quiz generation.
- Topic maps, paper deduplication, evidence/HTML/CSV exports and opt-in written
  drafts continue to pass browser regression checks.
- Screens checked at 1440, 768, 390 and 320px, including visible mobile Options
  controls and reduced-motion behavior.
- No live AI provider charges were incurred for these checks.

## Rollback / future work

Use the prior project ZIP to restore the previous presentation if desired.
Do not reset browser storage when switching versions: the data formats are the
same. Production authentication, synchronized database storage and teacher
validation remain separate future work.