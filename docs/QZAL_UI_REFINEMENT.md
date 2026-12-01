# Q-ZAL — integrated interface refinement

This release refines the **existing Q-ZAL app**, following the production-flow integration in [QZAL_INTEGRATION_HANDOFF.md](QZAL_INTEGRATION_HANDOFF.md). It does not replace the app or add another demo. No learner materials, answers or saved history were deleted.

## What changed

- **Home:** one primary next step; an empty library starts with uploading material. Four numbered, icon-led links explain Material → Study → Practice → Progress. Recent materials open their normal reader, without requiring AI. The existing quiz trend chart remains under **Quiz activity**, rather than competing with the main action.
- **Materials:** compact cards with readable titles and 44px delete targets. The reading queue/checkpoint controls remain available under a disclosure. Filters include **Recently updated**, **Title A–Z**, and **Semester & subject** sorting. Filters do not classify imported documents; subject assignment remains explicit in Organization.
- **Practice:** one concise heading, icon-led bank/AI choices, optional custom title collapsed, assessment-eligibility explanation expandable. Bank practice and optional AI question creation both remain available.
- **Progress:** repeated statistics and the oversized evidence ring/long headline were removed. A compact evidence summary distinguishes reviewed DBMS evidence from overall quiz accuracy. The planner, rule explanations, source matching, topic map, past papers, reports, recent attempts and reasoning export remain.
- **Settings:** one AI connection heading instead of duplicated summaries. Gemini, Groq and OpenRouter retain model selectors, connection checks and explicit Study selection. Added provider-capability hints, official key-console links and a one-click return to Auto routing.
- **Mobile/accessibility:** fixed inherited no-wrap subtitles, crowded statistics, and previously unstyled screen-reader-only text. Icons retain labels; meaningful controls remain keyboard accessible.

## Visual and motion direction

The existing warm Caffeine palette, theme presets, dark mode, Poppins typography and Lucide icons are preserved. Refinement styles are isolated in `src/refined-workspace.css`, imported after the existing styles. Cards use soft warm surfaces, 12–16px corners and restrained hierarchy rather than decorative oversized text.

Workflow cards enter in a 420ms reveal with 50ms stagger, using the existing `cubic-bezier(.22,1,.36,1)` easing. Hover-capable devices get a subtle 3px lift and small icon tilt; disclosure content reveals in 260ms. Existing route, dialog, menu and theme transitions remain. Added effects respect `prefers-reduced-motion`; hover does not start generation, recording, tests or destructive actions.

## Gemini and Groq — available, not silently disabled

1. Copy `.env.example` to `.env.local` in the app folder on your computer.
2. Set `GEMINI_API_KEY` and/or `GROQ_API_KEY` privately in that file. OpenRouter is optional.
3. Restart `npm run dev`. On a server-capable deployment, configure environment variables on the host and redeploy instead.
4. Settings → AI connections → Refresh status → choose a model → Test connection.
5. Select **Use in Study**, or **Use automatic routing**. Study → Options retains explicit model/provider choices.

Keys stay server-side: no `VITE_` prefix, browser storage, chat submission or source-control commit. The preview has no keys configured. A detected key is not proof that its quota, model access or billing is valid; use a live connection check on your own configured server. Test requests consume provider quota. Protect deployed routes with real authentication/quotas; the local-admin shortcut is not server authentication.

## Executed regression tests

| Test | Result | Boundary |
|---|---|---|
| Core, library, planner, isolated demo and integration suites | **167/167 passed** | Deterministic local tests; synthetic fixtures where appropriate |
| Provider routing suite | **34/34 passed** | Mocked upstream APIs, no live providers |
| Refined screen/navigation suite | **44/44 passed** | Actual Chromium UI at 1440, 768, 390 and 320 CSS pixels; reduced motion checked |
| Sorting, mobile typography, dark layout and provider-control suite | **16/16 passed** | Real local UI/data; Gemini/Groq completion and configured catalog mocked explicitly |
| Supplied PDF imports | **3/3 passed** | Actual files uploaded/extracted/saved through the running app; page reports and reload checked |
| Reviewed assessment workflow | **17/17 passed** | Actual UI, synthetic DBMS fixture with QA review only; not faculty validation |
| Invalid files, blank/corrupt extraction and scope regression | **8/8 passed** | Actual running import UI, save blocked on failures |
| Built-app mobile PDF smoke | **Passed** | Actual InetAddress upload, extraction report, save and reload at 390px |
| Production build | **Passed** | Existing >500kB chunk-size warning remains |

The supplied InetAddress PDF contains **8 physical pages**, the last blank, despite the seven-page chat transcription. The Advanced Java PDF has 30 pages; NPAssign has one. Their extracted questions remain drafts until explicitly reviewed. Java uploads do not drive DBMS diagnosis. Core browser flows made no AI inference/transcription calls. Final checked flows reported no uncaught browser errors.

### Blocked / not claimed

- **Live Gemini/Groq/OpenRouter calls:** blocked by absent server keys. Successful mocked connection-control tests do not establish live model availability.
- Physical-phone, Safari/Firefox, production multi-user security and exhaustive assistive-technology testing were not performed. Viewport and reduced-motion checks are not a full accessibility audit.
- OCR of embedded screenshots on text-bearing pages, academic validation of uploaded answers and Java diagnostic rules were not added.

Sanitized test summaries are in `docs/qa/refinement/`. No credentials, browser storage snapshots, learner answers, original PDFs or generated build/dependency folders are included in the source archive.
