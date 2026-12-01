# Q-ZAL — formatted reading and passage-linked AI

## Integrated into the existing app
- `/learn` defaults to a formatted view: centered major headings, smaller subheadings, reflowed paragraphs, bullet/numbered lists, and separate monospace Java/code blocks.
- Actual Mobile Programming Unit 1 OCR is covered, including the five OCR-corrupted bullet symbols and Roman-numbered subheadings. Heading/list detection is heuristic, not a claim of exact PDF typography or corrected academic content.
- Raw text toggle and original-file link remain available. Stored text, question review status and physical source-page markers are unchanged. The format parser never rewrites the knowledge base.
- Select text inside the current source page to expose Copy and Ask AI. The toolbar is also available for keyboard text selections. Limit: 6,000 characters; larger selections are visibly blocked rather than silently truncated.
- Ask AI opens the existing Study chat, carrying the exact selected passage, source title and page. It uses the existing provider/model, transcript persistence and request cancellation; no second chat implementation.
- If a provider is configured and the composer is empty, this explicit action sends once. Otherwise it leaves a draft with guidance. Existing unfinished drafts are preserved and not silently sent. If a combined draft would exceed the composer limit, the original draft remains unchanged with an explanation.
- Provider failures restore the prompt to the composer; refresh does not replay a request. The short-lived handoff is tab-local session storage, not selected text in a URL. A bare/expired URL token cannot initiate a request. Source/session IDs are checked before transfer.
- Selected text is treated as quoted study data, not instructions. Full-source context remains subject to the existing context limit; the selected passage is included separately.
- This is supplementary assistance. Reading, selecting text, copying and AI conversation do not create reviewed assessment facts. Expert rules, TF-IDF/cosine retrieval, evidence gates and existing Gemini/Groq routes remain intact. No training or fine-tuning.

## Verification
All final listed runs passed:

| Run | Passed | Scope |
| --- | ---: | --- |
| `npm test` | 297 | Prior 276 checks plus 21 formatting/handoff checks; existing 2,880 hardening scenarios retained. Provider routing checks use mocked upstreams, not live Gemini/Groq. |
| New reader browser checks | 32 | Real supplied Mobile chapter, browser storage, headings/lists/raw view, actual browser clipboard, selection/page changes, source/page transfer, drafts/reload, no evidence mutation, safe HTML text, 320/390/768/1440px layouts; explicitly labelled mocked-provider autosend and failure recovery. |
| Library/practice browser regression | 34 | Existing resource-first flow, saved checkpoints, import routes, review gates, synthetic reviewed-question practice submission in a disposable profile, responsive layouts. No real provider requests. |
| Attached PDF/invalid-file browser checks | 14 | Real `Unit2- InetAddress.pdf` upload/extraction/save/reload; source markers and traceroute caveat; formatted Java including continued pages; raw view; invalid-signature and empty PDFs rejected. No extraction mocks. |
| Public production HTTP smoke | 10 | Actual Cloudflare build: catalog, semester picker, Add route, reader formatting/raw view, selected passage into Study, Settings, no observed browser exception/server 5xx. A pre-existing QA draft intentionally prevented external AI calls. |
| Production build | Pass | `npm run build`. |

The actual PDF binary produces eight physical pages, though the chat parse presented seven. Original physical page labels remain intact.

### Caught, fixed, retested
The actual PDF upload test caught spaces inserted around Java package punctuation (`java . net . InetAddress`). The code-block detector now accepts these extraction spaces without modifying their content. The actual-PDF test and complete suite were rerun successfully. An early shared-browser search ran before Library rendering and was retried after inspection; this was not a server exception.

### Evidence and reproducibility
- New logs, results and screenshots: `docs/qa/reader-format/`.
- Refreshed regression/PDF/public JSON results: `docs/qa/resource-first/`.
- Parser/handoff tests: `tests/reader-format.mjs` (`npm run test:reader`).
- Running-app script: `tools/qa/reader-format.mjs`; it needs a dev app at localhost:5173 and optional Playwright/Chromium. `PLAYWRIGHT_MODULE` and `CHROMIUM_PATH` can point to existing installations.
- Real upload: `tools/qa/resource-pdf.mjs`, with `TEST_PDF` pointing to the supplied PDF.
- Public smoke: `tools/qa/resource-production.mjs`, with `QZAL_PUBLIC_URL` (otherwise localhost:5174).
- All parsed pack text was also smoke-processed without exceptions. That does not certify every inferred heading, diagram or table.

## Still needs attention
1. **Live APIs:** privately configure server-side Gemini/Groq keys and test real responses/quotas. UI and routes are enabled; this release includes no keys. Mocked success/failure tests do not prove live-provider connectivity.
2. **Source review:** check OCR, tables, diagrams, uncertain headings and assessment answer keys. Use Raw text/Original for ambiguities. Formatting is presentation, not validation. Native iOS/Android selection menus and screen-reader behavior have not been physically device-tested; the in-app selection toolbar was browser-tested at mobile sizes.
3. **Backend/accounts:** Supabase remains planned, not connected. Current sessions, materials and performance are local browser storage, not secure online student accounts. Keep backups. A different preview origin has separate local storage.
4. **Hosting:** Cloudflare quick preview is temporary; durable deployment and access/security review remain.

The ZIP retains the prepared sixth-semester pack (114 originals) and current source/tests/docs. No portfolio files or provider secrets were added.
