# Q-ZAL — semester-first, icon-led workspace

## Integrated into the real app

The former upload-first Dashboard is now **Library**. Home and Materials no longer occupy separate navigation entries. Existing uploads, source-question review, written practice, DBMS assessment, TF-IDF/cosine retrieval, AI tools and server provider configuration are retained.

**Library → semester selector → subject → chapter → Read / Practice / Original**

- One semester dropdown opens a compact eight-card menu. It is keyboard accessible (Enter, arrows, Home/End, Escape), responsive and reduced-motion aware. Other semester selectors using the shared control also receive card menus.
- The curriculum selection stays explicit. Earlier and revised TU resources are never silently mixed. All semesters share this one workspace; no separate semester apps/tasks were created.
- Sixth-semester earlier-curriculum resources retain the prepared 114-file pack. Other semesters can be populated later. No original binaries are fetched merely by browsing the library.
- Subject folders use distinct icons. Chapter folders precede files rather than repeating the entire subject file list below them.
- Read opens `/learn?source=...`, the integrated page-referenced text reader. Original sources, page selection, reading bookmarks, reviewed practice, AI source context and organization/review remain accessible.
- Prepared-resource imports reuse stable IDs and preserve saved edits. A previously saved prepared file is not repeated as a second personal card.
- Explicit Add from a folder carries validated semester/course/unit placement into upload saving. This is user-selected organization, not automatic content classification. A generic browse filter still cannot classify an unrelated PDF as DBMS. Unfiled personal resources are accessible under General study.
- Shared page headings and main controls are icon-led, with shorter labels across Library, Manage, Study, Practice, Progress, Revision and Settings. Full questions, source content, accessibility names, safety notices and required provider/privacy settings are not reduced to ambiguous icons.
- Expert reasoning, extraction caveats and instructions are available through disclosures instead of occupying the main screen. Existing dark theme and animations remain; reduced motion is respected.

## Evidence and chapter progression

Opening a resource does not mark it read, complete a chapter or raise an assessment score.

**Mark studied** is an explicit learner chapter checkpoint, separate from per-file reading and scored question evidence. It is learner-scoped, earlier-curriculum sixth-semester unit-scoped, undoable and included in workspace backup validation/restore.

Additional prioritized rules:

- **S09**: Earlier chapters explicitly marked studied → suggest the next syllabus unit. This is sequence planning, not an inferred prerequisite or mastery certification.
- **S10**: Studied chapter has unattempted current reviewed MCQs → request practice before advancing.
- **S11**: Studied checkpoint without sufficient assessment evidence → disclose assessment pending; do not diagnose weakness.
- Existing **S01** weak reviewed performance overrides advancement (at least five distinct current reviewed MCQs and accuracy below 50%). Existing medium-performance revision and stale-checkpoint revisit priorities remain.
- Wrong learners/curricula, future/malformed checkpoint facts, drafts, AI-origin scores and edited question versions do not justify chapter diagnosis. Without enough reviewed questions, a learner is not indefinitely locked out of the next chapter; pending evidence is disclosed.

Whole-subject books are still not treated as completed chapters. No invented Project II rubric, automatically approved PDF questions, prerequisite graph, model training or fine-tuning was added.

## Verification in this release

- `npm test`: **262 checks passed**, including ten new chapter-progression tests; provider-routing checks use mocked upstream requests, not live Gemini/Groq connectivity.
- `npm run build`: passed.
- **28 browser checks**: real catalog browsing, card dropdown, curriculum separation, actual supplied resource import, physical page reader navigation, unreviewed-practice rejection, reading persistence, no duplicate prepared card, explicit study/undo, next-chapter guidance, reload and 320/390/768/1440px layouts. No AI inference calls or uncaught page errors.
- **22 additional browser checks**: actual supplied NP PDF upload into the explicitly selected folder, no auto-approved questions, actual backup serialization/restore, mobile card bounds, Escape/keyboard selection, actual dark-mode toggle, reduced motion and five main-screen mobile/icon checks. One deliberate catalog-network abort verified a visible Retry state; this was failure injection, not a real server outage.
- Existing **33 browser scoring/regression checks** rerun: reviewed QA fixtures entered through the real review UI, shuffled source scoring, saved evidence, weak-chapter reasoning, reload and stale-question invalidation. Synthetic QA questions verify mechanics, not academic validity.
- Existing **8 invalid-file/provider checks** rerun: unsupported/fake/corrupt/oversize/blank/empty PDFs, browse-filter classification isolation and providers unconfigured. Actual OCR/PDF parsing is used, not mocked extraction.

Detailed logs and result summaries: `docs/qa/workspace/`. Earlier resource quality caveats and resource provenance remain in `SEMESTER6_RELEASE.md`.

## Still pending

1. User testing with privately configured server-side Gemini/Groq credentials. Their code paths and controls remain enabled; no keys are configured in this environment and no live provider success is claimed.
2. Supabase Free authentication/database/storage/RLS integration. No Supabase project has been connected. Current profiles and data are browser-local; local admin is not secure online authorization.
3. Academic review of assessment questions, thresholds, chapter mappings, OCR quality and any proposed prerequisites. Uploaded materials are learning resources, not automatically validated tests.
4. Permanent deployment. The Cloudflare URL is a temporary public preview and can expire when its process/environment stops. Keep original resources and export workspace backups before changing origins.

## Run

`npm ci` → `npm run dev -- --host 0.0.0.0`

For the temporary production preview used here: `npm run build`, then `npm run preview -- --port 5174`. Configure optional credentials only in server environment variables or private `.env.local`; never in VITE-prefixed variables or chat. See `.env.example` and the existing server-provider setup docs.
