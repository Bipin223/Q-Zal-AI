# Q-ZAL: resource-first Library

## What changed
- The existing `/dashboard` Library opens semester resources immediately. No subject-folder gate, separate semester pages or new demo.
- One semester picker opens the existing eight-card menu.
- Compact categories: Notes, MCQs, Quizzes, Past papers, Syllabus, Code, Slides, References and Projects. Empty categories have honest zero counts.
- Notes combine chapter/notes files; source code has its own category. Overview previews include different subjects before repeating the first subject. View all reveals the selected category, with pagination.
- One search, optional subject/chapter filters, concise resource rows. Full names remain accessible; titles are not rewritten in storage.
- Resource click opens the existing reader; More retains Practice, Original and multipart text selection. Opening an existing source preserves edits.
- Shared Add menu in Library and source manager invokes the same existing document/text/video/audio/recording/Drive importer. The selected semester/subject/chapter is explicit placement context; arbitrary PDF contents are never treated as DBMS.
- Reviewed MCQ resources are separate from PDFs. Saved quizzes appear only when all linked source documents match the selected semester/curriculum and filters; unscoped DBMS sets are excluded from sixth-semester resources.
- Saved quiz links open the selected existing assessment, not a second quiz implementation.
- Chapter-study checkpoints and expert guidance remain available behind compact controls. Study checkpoints are not objective assessment evidence.
- Responsive rows, icon controls, accessible names, keyboard semester menu and reduced-motion support retained.

## Verification of this release
All commands/tests below completed successfully after the import-route fix.

| Verification | Passed | Scope |
|---|---:|---|
| `npm test` | 276 | Existing core/library/planner/demo/integration/provider/hardening/semester tests plus 14 resource-view tests. Provider upstream tests are mocked, not live API certification. Includes 2,880 hardening rule scenarios. |
| Running-app browser regression | 34 | Real resource loading, reader/source pages, persisted reading/chapter checkpoints, import placement, empty gates, filters, no page overflow at 320/390/768/1440px, eight-card menu. Marked fixture checks test reviewed MCQ listing, saved quiz scoping and actual answer submission using synthetic questions in a disposable browser profile. |
| Attached PDF and invalid files | 11 | Actual attached `Unit2- InetAddress.pdf` processed through the app UI, page markers, Java text/traceroute caveat, persistence, no auto-review; invalid-signature and zero-byte PDFs visibly rejected and unsaveable. No HTTP response mocks. |
| Public production smoke | 7 | Real Cloudflare HTTP: catalog, eight-card menu, shared Add route, resource text/reader, Settings, no uncaught browser exceptions or server 5xx during tested flow. |
| Production build | Pass | `npm run build` |

The supplied PDF binary reports eight physical pages in this extraction, despite the chat parser presenting seven. Tests retain physical page markers; they do not renumber or invent page references.

### Fixed and retested
Consolidating the Add UI left an obsolete import-type reference in the Documents query handler. Real browser testing caught the route error; the handler now uses the shared menu's exported import kinds. Both local real-file upload and public Add routes subsequently passed.

Initial harness failures also included missing render waits, an over-strict cover-page text length assertion and matching duplicate Practice shortcuts. These were test harness issues, not suppressed application failures.

### Evidence artifacts
`docs/qa/resource-first/` includes final logs, JSON results and screenshots. Test-profile fixtures are not shipped as library content or approved academic questions. Older failure screenshots were removed after successful reruns.
Portable browser scripts are in `tools/qa/`. Run from the project root with optional Playwright installed and a local app at port 5173. Set `CHROMIUM_PATH` if using system Chromium; set `TEST_PDF` to the supplied test document for `resource-pdf.mjs`. Set `QZAL_PUBLIC_URL` for the production smoke script (default local preview port 5174). `PLAYWRIGHT_MODULE` can point to an existing Playwright installation.

## Still pending
- Supabase database/storage/auth/RLS integration, migrations and multi-user isolation. This release is still local browser storage, not secure online accounts. Back up browser data; a new tunnel origin is a separate browser-storage origin.
- Academic review of OCR, mappings, answer keys, MCQs/past papers and prerequisite relationships. Existing resource counts do not imply reviewed assessment counts. Add missing resources/semesters later through the same flow.
- Live Gemini/Groq verification with privately configured server-side keys. Both provider routes and controls remain enabled; no keys are included, disabled by this change or requested in chat.
- Persistent production hosting and deployment/access review. The Cloudflare quick tunnel is temporary, not a durable backend or production account system.

No model training/fine-tuning, external AI dependence for core recommendations, or portfolio-project changes were introduced.
