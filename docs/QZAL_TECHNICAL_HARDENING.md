# Q-ZAL — technical hardening and retest

## Outcome

Changes are integrated into the existing React/Vite application; no replacement demo was created. Existing resource, practice, evidence, study-path, report, appearance and optional provider features are retained. No saved user data was deleted or automatically academically approved. The user's latest sixth-semester product direction is recorded separately in `PROJECT_DIRECTION.md`.

## Implemented

### Loading and resilience
- Lazy-load routes, the PDF parsing library and OCR library instead of eagerly bundling them into every entry view.
- Accessible loading status, reduced-motion-aware loading animation and a recoverable view/chunk failure screen. Reload does not clear learner storage.
- Retain route entrance animation even when a lazy view mounts after the initial layout effect.
- Bound OCR page rendering to a maximum 4,096-pixel side and four million pixels. Downscaling is disclosed; canvas memory is released after each page. This is a memory safeguard, not a promise of OCR accuracy.
- Validate non-empty/maximum-size PDF input at the direct extraction boundary, and reliably clean up PDF/OCR workers.

### Accessibility
- Keyboard-first “Skip to content” link and named/focusable main content target.
- Closed mobile navigation is inert, rather than merely visually offscreen.
- Open mobile navigation has modal semantics, background isolation, focus entry/trapping, Escape and explicit close, and focus return.
- Resizing back to desktop clears mobile modal state; page titles identify the current workspace.
- Consistent visible keyboard focus; forced-colors support. Existing light/dark themes, icons and reduced-motion behavior remain.

### Assessment safety and audit
- Reject normalized duplicate answer options, including case/extra-whitespace variants, in bank questions and reviewed source MCQs.
- The inference engine validates current bank records and recomputes their content version instead of trusting a stale cached version.
- Knowledge-base validation rejects unknown facts/actions, empty rules and type-inappropriate comparisons. Existing academic thresholds and priorities were not changed.
- `npm run audit` is a read-only structural seed-bank audit: invalid records, duplicate IDs/text, topic/status counts and answer-position concentration. It does not approve academic correctness or modify the bank.
- `npm test` runs the full automated suite; a new hardening suite covers validation, bounds, stale evidence and option remapping.

## Verification performed

### Automated: 226 checks passed

| Suite | Checks | Scope |
|---|---:|---|
| Expert core | 38 | Evidence, grading, priorities, prerequisites, retrieval |
| Library | 34 | Resource/question/provenance and persistence boundaries |
| Study planner | 48 | Unit/topic mapping, traces and export boundaries |
| Isolated expert demo regression | 20 | Existing fixture-only regression, not the main app E2E |
| Integration boundaries | 27 | Scope, source review and evidence mapping |
| Provider routing | 34 | Mocked upstreams only; no live API verification |
| New hardening | 25 | OCR bounds, rule schema, bank audit, stale evidence, shuffling |

The hardening suite additionally traverses **2,880 fact combinations** for rule coverage/priority. Synthetic combinations are structural tests, not validation against real student learning outcomes. Rule thresholds and starter items still require supervisor review.

### Actual browser/app workflows passed
- Imported all three user PDFs through the real UI, saved extraction reports, found draft questions, and checked reload persistence.
  - InetAddress: **8 physical PDF pages**, including the final page; the chat's parsed text lists seven. Six written question drafts, no automatic MCQ keys.
  - Advance Java: **30 pages**, 36 question drafts, including 20 MCQ drafts. Copied answer keys remain unreviewed until explicitly reviewed.
  - NPAssign1: **1 page**, two written drafts.
- **17** reviewed-practice workflow checks: real synthetic six-question DBMS PDF → drafts → human review actions → answer submission → saved distinct-question evidence → insufficient-evidence/foundation recommendations → visible selected rule/facts → reload → edited-version invalidation → subject-change scope protection. Written answers persist without pretending to auto-grade them. The fixture is synthetic, not academically approved.
- **8** failure/scope checks: unsupported files, fake/corrupt/empty/oversized/blank PDFs, DBMS browsing filter not reclassifying a Java document, and core operation with all providers unconfigured.
- Production preview: real InetAddress PDF upload, extraction, save/reload and 390px layout.
- **44** responsive/interface checks across seven routes and widths 320/390/768/1440, including preserved Gemini/Groq model controls and reduced motion.
- **16** supplementary sorting, typography, dark-layout and provider-control checks. Two Gemini/Groq connection completions were deliberately mocked; this does not establish live provider availability.
- **23** new keyboard/loading checks: skip link, mobile inert/focus trap/close/resize/navigation, keyboard dropdown operation, initial chunk requests and simulated lazy-chunk failure/reload recovery.
- Ten Caffeine light/dark theme text-token pairs measured above 4.5:1 (lowest approximately 5.82:1). This is not a full-page WCAG certification, screen-reader audit or validation of every optional/custom theme.
- No unexpected application page errors in the passing browser workflows; the route-load failure was deliberately injected. Main responsive tests observed no server 5xx responses. Core workflows made no AI inference/transcription calls.

### Measured production JavaScript

Previous main application bundle: **1,388,291 bytes**, gzip equivalent **426,817 bytes**.

Fresh production Dashboard now requests **399,069 bytes total JavaScript**, gzip equivalent **135,793 bytes**, across its entry/shared/view chunks: approximately **71% less uncompressed initial JavaScript**. The new main entry alone is 280,712 bytes. PDF/OCR/Assistant chunks were not requested on the cold Dashboard.

These are local build byte counts and calculated gzip equivalents, not a real-world download-time benchmark or a claim that the entire application is 399 KB. CSS, fonts and later feature chunks are separate. Actual compression/caching depends on the future host.

## Honest findings and unresolved items

- The structural seed audit found **96 sample questions, zero reviewed items, zero invalid structures or repeated stems/IDs**. Stored answers are heavily concentrated at index zero (93/96); quizzes shuffle options and answer remapping is tested. This warning is retained for academic review, not hidden by auto-editing questions.
- Full scanned-image OCR recognition/language-download reliability was **not** end-to-end verified; real blank-page rendering and memory-bound calculations were tested. Embedded screenshots in otherwise text-based pages are not automatically transcribed; extraction warnings state this.
- Live Gemini/Groq/OpenRouter calls, quotas and model access are **not verified**. User will test APIs. No keys were requested in chat, configured by this pass or placed in the release archive.
- Keyboard/viewport simulation is not a physical-phone, real assistive-technology or cross-browser/device sign-off.
- Faculty/supervisor approval of syllabus mappings, questions/answer keys and recommendation thresholds is still required. Structural checks are not academic validation.
- Online accounts, backend data storage, multi-user authorization and deployment remain a separate agreed phase. The current app is browser-local; production backend decisions are deferred, not assumed.

## Run and reproduce

```bash
npm ci
npm test
npm run audit
npm run build
npm run dev
```

For optional AI, configure private server environment variables as documented in README/Settings, then restart/redeploy. Do not use `VITE_` names for secrets. The source archive excludes actual `.env` files, dependencies, build artifacts, user PDFs and browser storage.

Browser test outputs for this pass are included in `docs/qa/hardening/`; external absolute fixture paths in the original local harnesses are not a portable test runner. Unit/audit scripts are included and portable within the project.
