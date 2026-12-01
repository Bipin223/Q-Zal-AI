# Q-ZAL: production-flow integration, not another demo

This update extends the existing React/Vite Q-ZAL application. The personal portfolio was not touched. The pre-existing `/expert-demo` remains an isolated illustration; the work described here is in the normal Materials → linked questions → Practice → Progress flow.

## What changed

- PDF.js extraction now retains reading lines and physical page numbers. Saved materials contain separate original page extracts, methods, character counts and warnings. Editing source text does not rewrite the original extracts.
- A page with no meaningful text layer is checked for visible content before OCR; a blank page is preserved and flagged. OCR has a ten-page limit, with explicit warnings for unrecovered pages. Password-protected, malformed, blank-only and over-limit imports fail visibly instead of saving page-marker-only text.
- Embedded screenshots on otherwise text-based pages are **not** automatically OCR'd. Code, tables, columns and reading order still need comparison with the original.
- “Find questions” creates numbered question **drafts**, preserving source pages and wrapped stems. Where four options and a supplied answer key are clearly present, they are copied as unreviewed candidates. No answer key is invented for written-only material. No topic is inferred or assigned automatically.
- The expert engine accepts only reviewed, active, current-version **DBMS** questions. Starter samples remain usable practice, but neither they, drafts, optional AI-generated quizzes nor Java responses drive DBMS diagnosis. Java starter practice was retained; Java diagnostic recommendations were not enabled.
- Review status is part of the question fingerprint. Editing/revoking review invalidates corresponding diagnostic evidence. A later review cannot retroactively validate an old sample response. **Previous attempts and scores are retained, not deleted.** Older pre-update fingerprints require fresh responses before contributing to diagnosis.
- Changing a material's course refreshes mapped questions. A DBMS library browse filter no longer silently assigns DBMS to newly imported material. Confirm the course in Organization and explicitly review/map suitable assessment questions.
- TF-IDF/cosine retrieval can now return source-page matches. Recommendations filter to DBMS materials; edited text falls back to document-level matching rather than attributing edits to an original page.
- Original attachment previews reject non-Blob records instead of crashing. Existing layout, optional provider features, reading checkpoints, written practice and persistence were preserved.

Knowledge version: **1.2.0**. Policy version: **1.1.0**. Thresholds are proposed heuristics, not educational validation.

## Real workflow without AI keys

1. Start the app and use the local-admin testing profile for question curation.
2. Materials → Add material → Document → choose a PDF → Extract text.
3. Review the extraction report, page markers and original PDF; correct study text as needed, then Save source.
4. Open Organization, confirm the actual course and save. Uploading Java notes does **not** extend the DBMS assessment scope.
5. Linked questions → Find questions. Review drafts individually. For a DBMS MCQ, verify four distinct options, the correct answer, explanation, source location and DBMS topic. Only then set “Ready · reviewed” and save.
6. Practice this material → MCQ quiz → Start practice → answer → Submit quiz. Attempts and evidence are saved in this browser.
7. Progress → Detailed results and explanations → Why this recommendation? shows observed facts, thresholds and selected rules. The study planner also explains its next step.
8. Written questions use saved drafts/self-review, **not automatic correctness grading**. Reading checkpoints and self-review are not correctness evidence.

Use only source material and assessment content you are authorized to use. The local-admin shortcut and editable browser storage are prototype conveniences, **not secure multi-user authentication or certified exam grading**. Export backups before clearing browser data.

## Executed tests

### Actual supplied PDFs, through the running UI

| Document | Physical pages | Draft candidates | MCQ candidates | Outcome |
|---|---:|---:|---:|---|
| Unit2- InetAddress.pdf | **8** | 6 | 0 | Passed upload, extraction, page references, saved report, draft detection and reload |
| Advance Java 1st test.pdf | 30 | 36 | 20 | Passed the same workflow; copied keys remain unreviewed |
| NPAssign1 (1).pdf | 1 | 2 | 0 | Passed; no MCQ choices or answer keys fabricated |

The supplied chat text listed seven InetAddress pages. Both PDF.js and an independent PDF inspection found **eight physical pages**; page 8 renders blank. It is retained and flagged. Text anchors for networking topics and the traceroute limitation were checked on pages 1–7. Extraction of screenshot output text was not claimed.

### Actual assessment/persistence UI

Using a **clearly labeled synthetic DBMS PDF** and local QA review in an isolated browser context (not faculty-reviewed content):

- Six MCQ drafts were extracted; unreviewed practice was blocked.
- Four reviewed responses yielded insufficient evidence, not a weakness diagnosis.
- Five weak reviewed responses triggered foundation revision with observed facts and a selected rule.
- Saved attempts/evidence/recommendations survived reload.
- Editing a reviewed explanation removed stale evidence; changing the source course removed DBMS mappings.
- A written response to the actual NPAssign PDF was saved, marked self-reviewed and retained on reload without becoming DBMS correctness evidence.
- Responsive layouts were checked at 768, 390 and 320 CSS pixels (desktop used 1440). These are Chromium viewport checks, not tests on physical phones.
- Final workflow run: 17 checks, no application page errors, no AI inference/transcription requests.

### Failure paths and build

Unsupported, renamed fake-PDF, structurally corrupt PDF, oversized, blank-only and empty-file paths were exercised in the running app. A DBMS browse-filter regression also verified that uploading the actual Java NPAssign PDF keeps it unclassified (General study), not DBMS. Final failure/scope suite: 8 checks. Provider status confirmed all API providers unconfigured. A built-app smoke test also processed the actual InetAddress PDF, saved/reloaded it and checked the mobile import at 390px without an AI provider.

Automated suites: core 38, library 34, planner 48, isolated demo 20, integration boundaries 27 = **167 local checks**. Provider-routing suite: **34 mocked upstream checks**, not live API tests. Total: **201**, not 201 end-to-end tests. Production build passes, with the existing large-chunk warning still present.

Machine-readable sanitized evidence is in `docs/qa/integration/`. Supplied PDF files, test browser profiles, cookies, storage-state snapshots, test answers and secrets are **not** bundled into the source handoff. Tests used temporary isolated browser data, not the user's shared-browser records.

## Honest limits / pending validation

- **Blocked academic validation:** no faculty-reviewed DBMS assessment bank or faculty-approved rule thresholds were supplied. Synthetic QA review proves software behavior, not assessment validity or learning efficacy.
- **Not enabled:** Java networking/Swing diagnostic scope. Ask the user before adding its knowledge base, topic/prerequisite map, reviewed assessments and evaluation.
- **Not tested live:** external AI providers (no keys configured); their routing suite uses mocks.
- **Not comprehensively tested:** scanned-only OCR, OCR language-asset availability/offline initialization, encrypted PDFs, unusual multi-column layouts, Firefox/Safari or physical mobile devices. Blank/corrupt extraction failures were tested; they are not a substitute for scanned-document OCR validation.
- Persistence remains browser-local. No cross-device sync, secure backend student accounts or deployment hardening is claimed.

## Run / retest

Node 22+:

```sh
npm ci
npm run dev -- --host 0.0.0.0
npm run test:core
npm run test:library
npm run test:planner
npm run test:integration
npm run test:demo
npm run test:providers   # mocked upstreams only
npm run build
npm run preview
```

The core needs no API keys. Optional providers use server-only environment variables described in `.env.example`; never paste secrets into chat. Restart the server after changing its environment.
