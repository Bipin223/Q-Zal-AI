## Latest refinement: compact resource UI

See `docs/COMPACT_UI_RELEASE.md`. Categories now start collapsed; shared Add/import controls are compact; flattened prose gains explicit heading/list treatment without changing raw sources. Existing expert system and optional Gemini/Groq features remain. Run `npm test` (305 checks) and `npm run build`. API live testing and Supabase connection remain pending.

> **Latest — formatted reader + selected-passage AI:** See [docs/READER_FORMAT_RELEASE.md](docs/READER_FORMAT_RELEASE.md). Existing `/learn` now has headings, lists, reflowed paragraphs, preserved Java code and a Raw text toggle. Select text → Ask AI transfers source/page to the existing Study composer and sends once only when ready with an empty draft. No evidence is created by chat. Final tests: 297 automated, 32 new reader browser, 34 library regression, 14 actual PDF/invalid-file, 10 public production checks. Live Gemini/Groq and Supabase remain pending. Older release notes below are historical.

> **Latest — compact resource-first Library:** A semester opens resources directly, grouped into icon-led Notes, MCQs, Quizzes, Past papers, Syllabus and other compact sections. Shared Add importer, optional subject/chapter filters and integrated reader preserve existing features. See [docs/RESOURCE_FIRST_RELEASE.md](docs/RESOURCE_FIRST_RELEASE.md) for final tests and remaining backend/API/academic work. Earlier subject-folder UI notes below are historical.

> **Latest — unified Library:** Home and Materials are merged into one semester-first workspace. A compact semester dropdown opens an eight-card menu, followed by subject/chapter folders and an integrated reader. Icon-led short labels, expandable reasoning, explicit chapter-study checkpoints and next-unit rules are integrated into the existing app. See [docs/WORKSPACE_RELEASE.md](docs/WORKSPACE_RELEASE.md) for verification and remaining backend/API/academic work. Older UI notes below are historical.

> **Latest release — sixth-semester resources:** See [docs/SEMESTER6_RELEASE.md](docs/SEMESTER6_RELEASE.md). The existing app now includes 114 deduplicated resources, page-referenced OCR, deferred originals, and an independent reviewed-evidence chapter guide for five sixth-semester subjects. Imported resources are not automatically approved assessments. Supabase remains unconnected; optional Gemini/Groq routes are retained. Older scope notes below predate this extension.

> **Product direction:** Q-ZAL is the user’s sixth-semester project, intended as a student study platform with an independent expert core and optional AI. Backend/accounts are planned, not implemented. See [docs/PROJECT_DIRECTION.md](docs/PROJECT_DIRECTION.md).

> **Latest technical hardening:** See [docs/QZAL_TECHNICAL_HARDENING.md](docs/QZAL_TECHNICAL_HARDENING.md). Lazy views/PDF/OCR loading, recoverable loading failures, mobile keyboard navigation, stricter assessment validation and a read-only bank audit are integrated into this existing app. Run `npm test` and `npm run audit`. Live provider and academic approval checks remain separate.

> **Latest UI refinement:** See [docs/QZAL_UI_REFINEMENT.md](docs/QZAL_UI_REFINEMENT.md) for the cleaner learning flow, material sorting, accessible motion, preserved Gemini/Groq controls and latest regression results. No saved materials were removed. Live AI checks still require privately configured server keys.

> **Current integration update:** See [docs/QZAL_INTEGRATION_HANDOFF.md](docs/QZAL_INTEGRATION_HANDOFF.md). The normal PDF → reviewed DBMS practice → saved evidence → explained recommendations flow is integrated and tested. Unreviewed samples and Java material do not drive DBMS diagnosis. Older notes below may predate these evidence gates.

## Latest navigation adjustment

The sidebar now has Library, Study, Practice, Progress, Revision and Settings.
Library merges the previous Home and Materials entry points.
No practice questions or feature logic were removed. Other calm-screen changes
remain intact, including Study Options and its separate tool menu.

## Current upgrade: calm learner interface

The default navigation is Library, Study, Practice, Progress, Revision and Settings. Advanced controls remain in Study Options and detailed-result disclosures.
All route URLs, storage formats, the independent expert core and server provider
routing are preserved. See `docs/BEGINNER_REDESIGN.md` for the feature map, server
API-key setup instructions, security limitations and verification scope.

The preview has no provider keys configured. Connection tests are now selectable
by model and cancellable; key presence is not advertised as verified connectivity.
Provider credentials must stay in `.env.local` or the host's server environment,
never browser storage, workspace backups or VITE-prefixed variables.

## Explainable study path (latest)

Mastery now includes **Next steps / Topic map / Past papers / Reports**. The earlier TU DBMS syllabus has a verified nine-unit map linked to 12 proposed teaching topics. Java retains four starter topics; 96 original sample MCQs are available across both subjects. The revised curriculum has no fabricated DBMS unit map.

The planner combines separate reading checkpoints and objective practice evidence, explains priority decisions, offers suggested 20/40/60-minute sessions, and preserves existing AI tools. Past-paper frequency summarizes reviewed tagged uploads, never predicts exams. Report exports include printable HTML (Print/Save as PDF), scoped evidence JSON, paper/topic-map CSVs, and local-admin supervisor-review CSVs. Written drafts require explicit opt-in. Rules and starter questions remain pending faculty review.

See `docs/EXPERT_STUDY_PATH.md` for the actual scope, architecture, policy and supervisor checklist. Run `npm run test:planner` (48 checks), plus core (38), library (34), provider mocks (34). Existing source items/history are preserved; browser-local authentication/grading is not production-secure.

## Semester study library (latest addition)

My documents now organizes materials by **TU curriculum version → semester → subject → material type → unit/chapter**. The earlier and revised 2025 course structures are sourced from the university-hosted originals; choose the version for your college/cohort. Existing files are not silently moved.

- Past papers, notes, chapter PDFs, projects, slides, syllabus and references; original file/text retained.
- Explicit student reading checkpoints and per-profile history; Continue reading and revision/practice suggestions. Opening a file never marks it read.
- Local-admin linked-question curation: brief/short/long/MCQ, year, marks, source location, human review. Conservative numbered-line detection creates drafts, not answer keys.
- Mixed multi-source written review and MCQ quizzes. Reviewed MCQs explicitly mapped to current DBMS topics can feed diagnostic evidence; Java practice and written self-review stay separate.
- Backup includes source questions, reading checkpoints and written drafts; old backups remain supported. Storage/auth remain the local prototype, not a secure shared multi-user service.
- Full research/design rationale: `docs/research/BCA_LIBRARY_RESEARCH.md`. The bank covers 16 starter topics (12 DBMS, four Java); diagnostic recommendations are DBMS-only. All-semester materials do not imply all-semester diagnostic knowledge.

Test: `npm run test:library` (34 checks), alongside existing core/provider tests. UI verification covers curriculum separation, manual checkpoints, source curation, mapped MCQ grading, written self-review, backup/original file round-trip, reading resets and 320–1440px widths. No provider calls for these features.

# Q-Zal AI

Existing React 19 + Vite study app, now with **server-managed Gemini, Groq,
OpenRouter**. The document library, chat, notes, podcast scripts,
quizzes, favorites, history and appearance system remain in the same app.

## Academic-core upgrade (current priority)

The existing assistant/design remain. Assessments now defaults to a local DBMS/Java
question bank: 96 original sample items/16 topics, question/option shuffling, no AI
keys required. Optional AI-source assessments remain available. The previous generic
fallback bank has been replaced; failed AI requests are reported honestly rather
than masquerading as document-grounded practice.

Mastery/dashboard use an independent9-rule expert engine with prerequisite facts,
insufficient-evidence safeguards, explanation traces, consistent-assessment checks
and spaced-review recommendations. Latest distinct current-item answers count;
retakes and manual mastered labels do not inflate observed evidence. AI/legacy
quiz results stay in history but do not create mapped expert diagnoses. The learner interface uses a compact evidence summary and next-step guidance, not a certified mastery grade.

Local-admin curation supports edited/custom/reviewed/draft/retired questions.
Topic lessons and TF-IDF/cosine material matches are local, not AI API results.
Normal backups include bank edits/evidence and accept keyless legacy archives.
Starter questions/thresholds require faculty review; these are not certified grades
or a validated mastery measure. Real database/auth/roles remain Phase2.

See `docs/ACADEMIC_CORE.md` for SRS/architecture/rules/algorithms/test instructions,
and `docs/PHASE_2_DATABASE.sql` for an UNAPPLIED PostgreSQL proposal.
Run `npm run test:core` alongside provider tests. Existing UI/voice/image/chat,
Notes/Podcast/Quiz/Favorites/History/onboarding/appearance remain available.

## Run locally

```bash
npm ci
cp .env.example .env
# Edit .env locally; paste your provider keys there, never into chat or frontend code.
npm run dev
```

This checkout pins development to `127.0.0.1:5173` with `strictPort`, so Vite stops instead of silently starting on another port and leaving `localhost:5173` pointed at a different project. `public/dev-sw.js` and the inline cleanup in `index.html` retire stale `/dev-sw.js` service-worker registrations left on this origin by older projects; Q-Zal AI itself does not use a service worker.

Restart Vite after changing environment variables. A provider key is needed only for optional AI tools; the core upload/review/practice/recommendation flow works without one. Gemini is required for image chat; Groq or Gemini is required for audio
transcription. Missing keys are skipped in Auto mode, not treated as app crashes.

```env
GEMINI_API_KEY=
GROQ_API_KEY=
OPENROUTER_API_KEY=
# Optional OpenRouter app attribution:
OPENROUTER_SITE_URL=http://localhost:5173
# Optional public YouTube audio fallback on a Node host with yt-dlp/FFmpeg:
YOUTUBE_AUDIO_FALLBACK=true
```

**Never prefix secrets with `VITE_`.** `.env` files are ignored except the blank
`.env.example`. Browser requests contain text, optional image data, Provider and
Model choices only. `/api/models` returns a public catalog and configured-status
booleans, not keys. Settings provides status, refresh and explicit connection tests;
keys are edited in the hosting dashboard/environment, not browser inputs.

```bash
npm run test:providers  # isolated dummy keys + mocked upstream calls; no charges
npm run build
npm run preview        # includes the local API middleware
```

## Central provider catalog

All live model IDs/capabilities/defaults are in `server/chatConfig.js`, checked
against official catalogs/pricing on 2026-10-09:

| Provider | Recommended | Alternate |
| --- | --- | --- |
| Gemini | `gemini-3.8-flash` (text + images + audio) | `gemini-2.5-pro` (text + images) |
| Groq | `openai/gpt-oss-20b` | `openai/gpt-oss-120b` |
| OpenRouter | `google/gemma-4-31b-it:free` | `openrouter/free` |

The previously working `gemini-2.5-flash-lite` is also retained as a manual Gemini
option (text/images), with current free-tier eligibility verified on the pricing
page. Auto still recommends current Flash.

Groq transcription uses `whisper-large-v3-turbo`; Gemini audio fallback uses the
central Gemini Flash default. No image requests are routed through the text-only
Groq/OpenRouter integrations, regardless of upstream capabilities.

These are **free-tier eligible / Free-mode** choices, not a promise of unlimited
usage or zero billing for paid-account keys. Usage and charges depend on account configuration. OpenRouter requests additionally set
zero-price prompt/completion routing constraints. Set account budgets/limits.

Official references:
- https://ai.google.dev/gemini-api/docs/pricing
- https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash
- https://console.groq.com/docs/models
- https://console.groq.com/docs/rate-limits
- https://openrouter.ai/api/v1/models
- https://openrouter.ai/openrouter/free

Update only the central config when catalogs change; an unavailable/forbidden
manual model produces a clear error instead of silently using another model.

## Resolution rules

`server/ai.js: resolveChat()` is the shared server resolver used by both Vite and
`api/ai.js`. It reuses the existing Gemini generateContent and Groq
OpenAI-compatible request paths. OpenRouter uses a compatible text adapter.

- Auto + Auto, short text: Groq fast.
- Auto + Auto, context over 8,000 characters or explicit reasoning: Gemini Flash.
- Images: Gemini only. A pinned compatible Gemini model is honored; no cross-provider
  image fallback, including on 429.
- Provider Auto + pinned model: start with that model's provider.
- A manually selected provider: use its recommended model or the selected model;
  never silently change providers.
- Auto text: missing keys skip; 429, network/timeouts and server outages recover
  through Gemini → Groq → OpenRouter, excluding the already-tried provider.
- Authentication, permission, unavailable model, safety and invalid request errors
  do not trigger fallback. No safety bypass.
- Maximum one attempt per provider, 15-second Auto attempt timeout, 60-second total
  chat budget; manual chat 45 seconds; explicit connection test 8 seconds per call.

Provider/Model choices persist locally. New chat replies store/show resolution
metadata, including Auto fallback and actual upstream model where returned.

## Image and transcription flow

The existing composer has an attach icon and removable previews. PNG/JPG/WebP:
2 MB each, 3 MB combined, up to two images. Browser size/type checks are repeated
on the server with base64/signature validation. Gemini receives `inlineData` parts
alongside the text prompt. Text-only chat remains unchanged.

Image bytes/object URLs are transient and discarded on successful send, removal,
source change or unmount. History stores only attachment count and generated text,
not the images. Your image is still transmitted to Gemini for processing; provider
retention policies apply. Follow-up turns do not resend a previous image.

Voice input and imported audio auto-select Groq Whisper, then Gemini on missing
Groq key or temporary Groq failure. OpenRouter is not used for transcription.
Audio limit is 25 MB; Gemini fallback limit is 10 MB. Hosting-platform upload
limits may be lower (particularly on serverless platforms). Review imported transcripts
before saving. Chat voice sends the finished transcript to the chosen chat model.
Recording, uploads and API checks require explicit clicks, never hover.

YouTube first tries public captions. Optional audio fallback is off by default and
may use quota. Node download tooling uses public/unlisted, non-live videos only,
up to 10 minutes and 25 MB, without cookies/login/protection bypass. It creates a
low-bitrate temporary MP3, transcribes using the server resolver, and cleans up.
Requires `yt-dlp` + FFmpeg on the host; not a guarantee for blocked videos and not
available on ordinary static/serverless hosts. Paste/import TXT/MD/SRT/VTT or upload
permitted audio if captions/download access is blocked.

## Verify the integration

1. Configure keys in `.env`, restart, open Settings → API and refresh status.
   An explicit Test connection consumes quota; status alone does not verify a key.
2. Choose Provider Auto / Model Auto. Send “Hello”: reply should show Groq when
   available. Send “Think carefully…” or choose long source text: Gemini.
3. Select Gemini/Groq/OpenRouter and a model. Send again; verify the label
   and persistence after reload. Model list filters to that provider.
4. Choose Auto/Gemini, attach a PNG/JPG/WebP, inspect/remove preview, send a question.
   Expect Gemini; text-only pins disable attachment with an explanation. Oversized
   files are rejected before send.
5. Run `npm run test:providers` for deterministic 429/outage/missing-key tests.
   For a real missing-key test, remove GROQ_API_KEY locally, restart and send a
   short Auto prompt; Gemini/next configured provider should resolve. Do not
   deliberately burn provider quota to produce 429. Manual provider failures stay
   on that provider; images never fall through to another provider.
6. Upload permitted audio/record briefly. Groq handles transcription first;
   Gemini handles it if Groq is missing/temporarily unavailable. The finished text
   can then be chatted about using any configured text provider.

QA mocks do not verify your actual account quotas, live access, microphone hardware,
or provider charges. The temporary preview has no provider credentials configured.

## Deployment and security boundaries

A static `dist/` upload cannot run `/api/*`. Use the included `api/` functions on
a compatible Node host, or Vite's local middleware for development/preview. Configure
server environment variables per host; keep API paths before SPA rewrites.

The included local admin/login is **prototype browser state, not secure server
identity**. Server-only secrets prevent browser key exposure, but do not by themselves
protect server-paid API quota. Basic same-origin checks and per-instance limits
(4 concurrent expensive requests, 30/minute per socket client, 120/minute total)
are included. These are not distributed rate limiting or authentication. Before a
public production deployment, add real server-side authentication/authorization,
distributed rate limits, usage budgets and upload security. Do not rely on demo
localStorage login as authorization. Never log keys or full prompts/images.

## Local workspace and migrations

Materials/original files, notes, scripts, conversations, renamed history, favorites,
quizzes/activity, appearance, profile, fonts and Provider/Model choices remain local
IndexedDB/localStorage. There is no cloud database or automatic cross-host sync.
My documents links selected source text to Chat/Notes/Podcast/Quiz. Source prompting
is bounded text, not a vector retrieval system. Download controls are unchanged.

Use Settings → Workspace → Export backup, then Choose backup / explicit Restore
on a new origin. ZIP includes original materials and local records, excludes keys,
unsent drafts and transient chat-image attachments. Plain ZIP is not encrypted;
keep it private. Old keyless version-1 ZIP archives remain compatible.

**Server-only migration supersedes the old session-key/encrypted-key workflow.**
Known legacy browser credential entries are deleted without reading or transmitting
values. Reconfigure keys manually in the server environment. API keys can no longer
be included in browser backups. Legacy encrypted key-bearing `.qzal` archives are
not accepted; use the previous trusted app to export a keyless ZIP first. Keep a
copy of old archives/source if needed; no automatic key extraction is performed.

## Existing interface behavior retained

Caffeine is the default palette, alongside Purple Sea, Sage, Eucalyptus, Monochrome,
AMOLED and Yellow Whiskey; light/dark circular theme reveal, signed manual color
adjustments, separate heading/content fonts and local custom-font uploads remain.
Poppins, warm tonal surfaces, soft separators, icon labels, modest glossy menus,
hover glows and eased 200–420ms transitions use the established UI. Reduced-motion
preferences are respected; hover never executes sensitive actions.

Chat uses bounded scrolling and an integrated composer (Enter sends, Shift+Enter
newline, conditional clear button). Markdown/math rendering is sanitized. Read-aloud
uses browser voices with live speed changes; Favorites keeps text snapshots, not
permanent audio files. No paid MP3 text-to-speech generation is added. Local favorites
are not guaranteed forever; back them up. Dashboard composition is unchanged.

## Beginner guide

New sign-ins and local-admin entries open `/getting-started` if this profile has
not completed or skipped the guide in this browser. Existing signed-in sessions
are not interrupted. Five illustrated steps cover Welcome, My documents, Chat,
Notes/Podcast/Quiz, and Favorites/History/private backups. Progress is remembered
per profile under `qzal-beginner-guide-v1`; completion or Skip for now stops the
automatic first-login redirect. It is not cloud-synced and no API calls/uploads
are made by the tutorial (only the safe configured-status catalog check).

Getting started is always available in the sidebar and profile menu. Links open
real app pages; illustrations are explanatory, not screenshots or fake generated
answers. No technical setup is demanded from learners: unavailable AI explains
that the workspace owner must configure the server. Local storage and provider
privacy/limits are explained honestly. Reduced motion and keyboard use supported.

Mistral was removed at the user's request from the catalog, settings cards, manual
pickers, automatic routing and blank env template. Only Gemini, Groq, OpenRouter
remain. Old Mistral selections reset to Auto; unused MISTRAL_API_KEY on a host is
not read or used and may be removed from that host's environment.
