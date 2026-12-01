# Compact library and import refinement

## Integrated changes
- Restored the last delivered `Q-ZAL-Formatted-Reader.zip` as the baseline before editing. The older working snapshot was preserved outside this project folder; this is not a new app.
- Library resource categories are native, keyboard-accessible disclosures, collapsed by default. Their summaries show an icon, short name, file count and chevron. Expand to browse; Show more exposes further resources in batches of 16. Category/semester changes reset the disclosure; searches and subject filters remain available.
- One shared Add menu uses six icon cards: Document, Text, YouTube, Audio, Record and Drive. Fixed the nested menu buttons that previously inherited native grey styling.
- The shared import dialog is at most 520px wide with viewport-safe height, a compact source picker, smaller file picker and text editor, and a sticky Save action. File imports reveal the editor after extraction; Text mode still supports pasting directly. The raw text editor intentionally remains plain text for correction, rather than pretending to be a formatted source view.
- Local-storage notice remains visible. Page reports, transcription/privacy details and Drive limitations remain available without dominating the form. Validation errors remain visible. Imports do not approve questions.
- Shared formatted reading now recognizes explicit inline chapter/title labels, short colon-labelled subheadings, flattened bullets and sequential numbered points in prose. Major headings are larger/centered, subheadings smaller/bold, paragraphs reflow, point labels are bold. Code bypasses prose formatting. All raw extraction and page locators remain stored unchanged.
- Existing reading checkpoints, question review, practice, expert rules, source text correction and optional Gemini/Groq paths remain in place. No API or expert-core feature was disabled.

## Verification in this release
- `npm test`: **305 assertions/checks passed**, including eight new formatting cases. Hardening also exercises 2,880 evidence scenarios. Production build passed.
- `tools/qa/compact-ui.mjs`: **24 running-app browser checks passed**: default collapse, expand/collapse with keyboard, pagination, six import routes, compact desktop/mobile dialogs, text import/save/reload, formatted/raw reading, invalid-file rejection and layouts at 320/390/768px. Disposable test text is not shipped in the resource catalog.
- `tools/qa/resource-first.mjs`: **34 browser checks passed**, adapted to explicitly expand collapsed groups. Includes actual reading/checkpoints, import/persistence, semester filtering, no-AI practice gate and responsive layouts. The tests labelled Fixture use injected reviewed questions/saved quiz in an isolated profile; they are not academically validated content.
- `tools/qa/resource-pdf.mjs`: **14 checks passed with the actual attached InetAddress PDF**, no network mocks. Extraction, page markers, traceroute caveat, persistence, Java formatting and invalid-signature/empty-file rejection passed. The attachment's binary extraction page count may differ from the chat parser's seven-page rendition; the app retains the source file's own page markers.
- `tools/qa/reader-format.mjs`: **32 browser checks passed**, including real OCR formatting, raw source, selection/copy, source/page handoff and responsive reader layouts. Auto-send response/failure tests explicitly mock the AI endpoint; they are not live-provider tests.
- `tools/qa/resource-production.mjs`: results in `docs/qa/resource-first/production-results.json` record the public production smoke test separately.
- Final completed browser runs reported no uncaught runtime errors. Formatting/list-boundary defects found during development were corrected and tests rerun. Early test-harness failures caused by old assumptions (always-open groups, navigation remaining on Library, visible desktop-only count on mobile) were corrected to match the intended workflow.

## Boundaries / remaining work
- Formatting is conservative presentation heuristics, not reliable reconstruction of arbitrary PDF typography, tables or OCR corruption. Check the original/raw text when uncertain. It does not validate answers, fix source facts or create approved assessment content.
- Live Gemini/Groq responses, actual YouTube caption availability, paid audio processing and microphone recording were not retested against real external providers here. User will test API access. Keys stay server-side; do not paste secrets into chat or commit them.
- Supabase authentication/database/storage/RLS are still not connected. This remains a browser-local academic demonstration, not secure online student accounts. Do not treat the temporary public tunnel as permanent deployment.
- Content approval and teacher review of assessment questions remain necessary. The 114 original semester-six files remain available; file reading alone is not mastery or assessment evidence.

## Repeat browser tests
Set `PLAYWRIGHT_MODULE` and `CHROMIUM_PATH` for your installation, then run the scripts above with Vite running on port 5173. Pass `TEST_PDF` to the real PDF test; the user's attachment is not bundled as a new catalog item. Build and preview on 5174 for the production test, optionally set `QZAL_PUBLIC_URL`.
