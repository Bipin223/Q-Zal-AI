## Latest refinement: compact resource UI

See `docs/COMPACT_UI_RELEASE.md`. Categories now start collapsed; shared Add/import controls are compact; flattened prose gains explicit heading/list treatment without changing raw sources. Existing expert system and optional Gemini/Groq features remain. Run `npm test` (305 checks) and `npm run build`. API live testing and Supabase connection remain pending.

> **Latest — formatted reader + selected-passage AI:** See [docs/READER_FORMAT_RELEASE.md](docs/READER_FORMAT_RELEASE.md). Existing `/learn` now has headings, lists, reflowed paragraphs, preserved Java code and a Raw text toggle. Select text → Ask AI transfers source/page to the existing Study composer and sends once only when ready with an empty draft. No evidence is created by chat. Final tests: 297 automated, 32 new reader browser, 34 library regression, 14 actual PDF/invalid-file, 10 public production checks. Live Gemini/Groq and Supabase remain pending. Older release notes below are historical.

# Latest continuation: resource-first Library

Read docs/RESOURCE_FIRST_RELEASE.md first. Dashboard.jsx is now immediate category/resource-first, not subject-folder-first. Preserve shared AddResourceMenu, safe quiz scoping and existing evidence gates. Supabase remains unconnected; AI routes remain enabled, live keys untested. Current verification: 276 automated, 34 local UI, 11 actual PDF/invalid-file and 7 public production checks. Browser harnesses tools/qa; final artifacts docs/qa/resource-first. Do not confuse older notes below with latest UI.

# Latest update: unified Library

Read docs/WORKSPACE_RELEASE.md first. Dashboard now is the one semester-first Library. One card-menu semester selector; folders → chapters → integrated /learn reader. No separate Home/Materials navigation. /documents remains the manager/review deep-link route. Explicit chapter checkpoints in qzal-chapter-checkpoints are backed up; they are not mastery facts. S09/S10/S11 augment existing chapter rules. Source questions still require review. Gemini/Groq retained, unconfigured. Supabase remains unconnected. Latest ZIP includes the original prepared pack. Earlier history follows.

> **Latest UI refinement:** See [docs/QZAL_UI_REFINEMENT.md](docs/QZAL_UI_REFINEMENT.md) for the cleaner learning flow, material sorting, accessible motion, preserved Gemini/Groq controls and latest regression results. No saved materials were removed. Live AI checks still require privately configured server keys.

> **Current integration update:** See [docs/QZAL_INTEGRATION_HANDOFF.md](docs/QZAL_INTEGRATION_HANDOFF.md). The normal PDF → reviewed DBMS practice → saved evidence → explained recommendations flow is integrated and tested. Unreviewed samples and Java material do not drive DBMS diagnosis. Older notes below may predate these evidence gates.

## Latest navigation adjustment

Removed the sidebar's More tools disclosure. Home, Materials, Study, Practice,
Progress, Revision notebook and Settings are now direct navigation links.
No practice questions or feature logic were removed. Other calm-screen changes
remain intact, including Study Options and its separate tool menu.

## Current upgrade: calm learner interface

The default navigation is now Home, Materials, Study and Progress. Advanced tools
remain available in More tools, Study Options/More, and detailed-result disclosures.
All route URLs, storage formats, the independent expert core and server provider
routing are preserved. See `docs/BEGINNER_REDESIGN.md` for the feature map, server
API-key setup instructions, security limitations and verification scope.

The preview has no provider keys configured. Connection tests are now selectable
by model and cancellable; key presence is not advertised as verified connectivity.
Provider credentials must stay in `.env.local` or the host's server environment,
never browser storage, workspace backups or VITE-prefixed variables.

# Latest: explainable study path + supervisor-review exports

- User approved topic maps, integrated expert planner, paper analysis and exports. Asked unclear "gradient exponent"; assistant asked whether visual gradient or algorithm requirement; no answer yet. Existing gradient styling left alone. Do NOT claim supervisor approval or trained ML.
- KB1.1.0: DBMS expansion8topics48originalsampleMCQs; totals16topics/96items (12DBMS72items,4Java24items). Original48 item IDs/question hashes preserved. Lesson normalization adds4NF; no claim six questions exhaust a topic. Tests core countsupdated38.
- Central heuristic policy src/lib/expert/policy.js. Existing9practice rules same thresholds; validateKnowledgeBase now rejects undefined/invalid rule thresholds. Engine ignores unknown bank-topic ids safely.
- src/lib/planner/syllabusMap.js: verified earlier DBMS unit1–9/45hours PDF68–69; officialfile visuallychecked. Proposed topic/prereqmapping; 2025 units intentionallyempty (no verified DBMS unit map in suppliednewPDF). Documents organization adds syllabusUnitId; question expert topic now usable for brief/short/long too; source MCQs only enter grading. Backups retain/validate new unitmetadata.
- studyPlan.js10declarative action rules combine objective expert decisions + explicit profile reading progress. Priority/P01prereq/P02weak trump reading; traces preserve facts; chronologyunitseqtie. 20/40/60min approximate session tasks (10practice/20reading,≤3), not measured speed. No mastery points from reading or written self-review.
- paperAnalysis.js reviewed explicitlytagged Pastpaper records bycurric+subject; exactnormalized content/year/subjectduplicateupload suppression, withinpaper stemdedup, distinctquestions/marks/types/provenance. Unmapped/draft counts separate. Never predicts exams. Java denominator scoped to OOPcourse, not DBMSpapers.
- StudyPlanner component embedded Mastery (existingoverview/cards/history preserved) with Nextsteps, Topicmap, Pastpapers, Reports tabs; responsive borderedlessicon220ms hoverreducedmotion. Mastery countdynamic16. Dashboardlayout/AIfeatures preserved.
- reports.js scoped selectedsubject factcounts; originalfile/extractedsource/configuration excluded; written opt-in restricted torelatedmaterials. Escaped standaloneHTML print/savePDF, safe CSV formula-prefixguard; evidenceJSON; paperCSV/topicmapCSV; localadminquestion/rulereviewCSV blankreviewercolumns, no approval implied. downloadText MIMEtypesupdated forhtml/json/csv/md.
- docs/EXPERT_STUDY_PATH.md supervisor conversation/checklist; all proposedthresholds teachinglinks pendingfacultyreview. Current quizattempts stillprototypebrowser-shared; no securepersonal grades, no liveDB/auth/teachergrading added.
- Tests planner48,core38,library34,provider34=154unit/mockchecks. UIQA /data/qzal-planner-qa/check.mjs allviews/downloads/opt-in,9units/16topics,paperdedup,unsupported2025fallback,longqtopic/unitmapping,backup,4widths,noproviderrequests/errors. ExistingcoreUI script topiccountupdated16; libraryUI andAITools checked too. Latest preview https://retro-consistency-button-animation.trycloudflare.com/mastery (temporary; restart5173 ifdead).
- NewmajorupgradeZIPshouldbe regenerated/exported; no secret env files/user backups included. User wants ZIP after5small upgrades or major; this is major.

## Previous work

# Latest: researched semester library + integrated reading/practice

- User required extensive research BEFORE building. Official sources retrieved: FOHSS syllabus index https://fohss.tu.edu.np/downloads?category=352; older university PDF and revised 2025 PDF. 2025 scanned pages1–9 visually inspected; old tables extracted. Evidence/design references IES study guide, ADL xAPI completion-vs-success, W3C reduced-motion, MDN storage. Research artifact `docs/research/BCA_LIBRARY_RESEARCH.md` documents exact sources/limitations.
- Two central curricula `src/lib/library/curriculum.js`: no automatic old-material remapping; unversioned defaults earlier. Corrected course lists including projects; 2025 has OOP2/DBMS3/ProjectIII6/internship8. Electives remain slots plus custom names. No automatic cohort inference.
- My documents semester cards, curriculum/subject/type filters, year/unit/category metadata, source-linked practice. Imported docs inherit chosen filters; organization editable. Category separate from format. Preserve all original imports/AI links/downloads.
- Manual per-profile reading records key qzal-study-progress, UUID ids, pages/bookmark/state/events (100 cap). ReadingNext rules L01continue/L02reviewdue3days/L03practice after read; project heuristic, never increases mastery. Dashboard adds next-reading card within existing recommendation panel; fourstat/twopanel structure unchanged.
- SourceQuestions localadmin curation stores doc.questions[] (<=200) draft/reviewed, brief/short/long/mcq, marks/year/location/unit/optional known expert topic. Find questions is conservative numbered-line draft detection only. Reviewed mapped MCQs synchronized to qzal-question-bank via library/sourceBank.js; bank editor hides those (edit in source library). Removed/drafted questions/deleted docs remove mapped active entries; history retained. No secure admin auth claimed.
- LibraryPractice multi-source samecurriculum sets, no duplicate stems/fillers, MCQ quizzes via StudyQuiz; origin local-bank ONLY when all mapped versions currently registered; otherwise source-bank and excluded from core diagnosis. Options shuffled. Provenance links in results.
- Brief/short/long/mixed WrittenItem saves per-profile versioned response/self-review to qzal-written-practice; never grades or increases mastery. Read resets preserve written responses/quiz evidence/files/questions.
- Backup validates/imports new metadata/questions/progress/written records; old missing fields defaultempty. Source/learner ids metadata retained; UUID storage ids avoid long-email backup limits. Existing attempts/auth still earlier browser-shared prototype, not fully per-student secure data.
- Fixed same sibling React keys for reading/question panels (previousduplicate causes stale DOM). Fixed GlassSelect portal target: closest open dialog instead of body, so dropdowns inside native modal are not inert. Design otherwise unchanged.
- New test:library 34 checks. Existing core37/provider34 pass. Browser QA /data/qzal-library-qa/check.mjs: curriculum isolation, metadata nondirty legacy, page checkpoints, opening notread, question curation/drafts,3mapped graded MCQs, written self-review, backup questions/progress/written/originalfile, reset preserves evidence,4widths,noAIcalls/errors. Existing core UI and AI Notes/Podcast/Quiz QA preserved.
- Live preview: https://scene-years-boundaries-prince.trycloudflare.com/documents (temporary tunnel; check process5173). User gets source ZIP for this major upgrade, then next after5 small upgrades. No real API keys copied/exported. Remaining: full curriculum unit graphs/teacher-approved knowledge beyond8topics, shared DB/auth, teacher written grading, robust full-paper OCR/layout parser. No claim all-BCA intelligence or faculty approval.

## Previous work

# Latest: API-independent academic core, Phase1

Latest verified preview: https://scene-years-boundaries-prince.trycloudflare.com/assessments (temporary tunnel). Latest source release: Q-Zal-AI-latest-project.zip. Regenerate after edits; no real keys or user backups included.

User explicitly wants additions, not diminishing prior features. Existing UI/assistant preserved. Core modules src/lib/expert/{knowledge,questionBank,bankStore,grading,engine,retrieval}. 48 sample questions/8 DBMS-Java topics/9 rules; faculty review pending. Rules single forward-matching pass + priority conflict resolution, NOT trained ML/validated mastery.
- Assessments defaults local-bank; optional AI-source preserved, generic fallback removed. Shared StudyQuiz grader stores responseEvidence (original option index, stable bank item/version/topic) and origin. Options/question sets shuffled; no duplicates/filler count.
- Engine verifies current bank/version, recomputes correctness, dedups latest item and attempt ids. >=5 unique answers before gap diagnosis; >=2 distinct assessment ids for consistency; weak-prerequisite first; review3days. Manual mastered statuses do not inflate score; edited/retired items exclude old diagnostic evidence.
- Dashboard four-stat/two-panel layout unchanged; Learning evidence replaces old manually-boosted mastery label. Mastery displays counts/traces/lessons/report export. TF-IDF top local-text material link; cosine similarity not confidence.
- Local-admin QuestionBankEditor add/edit/review/retire; qzal-question-bank overlays; prototype NOT secure permissions. Workspace backup includes overlays/responseEvidence; legacy keyless ZIP remains valid.
- Existing AI tabs/image/voice/settings/theming/onboarding remain. provider catalog still3(Gemini/Groq/OpenRouter). No new paid/provider usage. No database/auth/real roles claimed.
- docs/ACADEMIC_CORE.md describes actual scope, SRS, architecture, rules, algorithms/tests/limitations; PHASE_2_DATABASE.sql is proposal, NOT applied. Hosted database/server auth/grading stillnextphase requires deployment decision.
- npm run test:core:37 deterministic checks. npm run test:providers:34 mock checks. Browser QA /data/qzal-core-qa/ui.mjs bank-no-API grading/traces/dedup/curation/backup, preserved layout/AI builder and tabs/images/voice,4 widths; no page errors. Live-preview processes may stop on wake; check5173 before reuse.

## Previous work (historical)

# Latest: illustrated beginner onboarding + Mistral removal

This supersedes the four-provider list below. Current catalog/order: Gemini → Groq → OpenRouter. Mistral config/env template/status cards/manual choices/fallback removed. Old selections reset to Auto. Legacy mistralKey storage name remains only for deletion; server never reads MISTRAL_API_KEY.

- New protected /getting-started route: src/pages/GettingStarted.jsx; themed accessible SVG illustrations in components/GuidePicture.jsx; beginner-guide.css matches warm, borderless app.
- Five paced steps: Welcome / My documents / AI chat / study tools / favorites-history-backup. Plain-language setup and privacy FAQ. No quota-consuming tutorial calls; only existing safe GET catalog status.
- AuthPage redirects new sign-ins/signup/localadmin via lib/beginnerGuide.js: afterLoginPath. Existing signed-in sessions not forcibly redirected. Auth signIn/enterLocalAdmin return user for scoped route decision.
- Progress qzal-beginner-guide-v1 keyed by id or normalized email, browser-local only. Next/back/step navigation resume; Skip/Finish stop automatic reappearance. Always reopen via sidebar bottom or ProfileMenu. Dashboard layout/metrics untouched.
- QA /data/qzal-beginner-qa/check.mjs: first signup/admin entry, route protection, skip/relogin, completion, resume, sidebar/profile reopens,4 widths320–1440, reduced motion, illustrations,zero AI/transcription requests,3-provider list. Production build +34 mocked routing checks pass. Screenshot guide-desktop/mobile.
- Live preview remains https://preparing-prospect-developmental-keen.trycloudflare.com/getting-started. No server credentials configured. No new ZIP for this ordinary update; last delivered ZIP precedes onboarding. User preference source ZIP after5 small updates or substantial upgrades.

## Earlier migration notes (provider list superseded)

# Latest priority: server-only multi-provider migration

This section supersedes all older session-key/discovery/encrypted-key notes below.
- Stack/layout preserved. Central IDs/defaults/capabilities: server/chatConfig.js.
- Prior working gemini-2.5-flash-lite retained as an additional manual-compatible Gemini model (official pricing verified).
- Server resolver: server/ai.js; Gemini/Groq adapters retained, OpenRouter/Mistral added.
- ENV: GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, MISTRAL_API_KEY. Optional OPENROUTER_SITE_URL, YOUTUBE_AUDIO_FALLBACK. Blank .env.example; never VITE_ secrets.
- Browser context src/ai.jsx stores only qzal-chat-provider / qzal-chat-model. GET /api/models exposes safe catalog/configured booleans. No browser key fields or key headers. Legacy storage entries purged without reading values.
- Auto short -> Groq; long/reason -> Gemini; pin wins; Auto temporary failures/missing keys follow configured order. Manual provider no fallback. Images only Gemini, compatible pins honored, no cross-provider image retry.
- Gemini image inlineData: up to2 PNG/JPG/WebP,2MB each/3MB total; transient previews, no image bytes saved in history/backup. Replies keep resolution metadata.
- server/media.js transcription Groq Whisper -> Gemini Flash on missing/429/outage. ChatVoice/StudyImport/mediaRequest send no keys/model credentials. YouTube captions/audio flow preserved; optional explicit audio fallback invokes server transcription.
- api/* + Vite middleware share services; server/requestGuard.js basic same-origin/per-instance limits, not secure user authentication. Production needs real auth/distributed quotas. Existing local admin is prototype-only.
- Settings uses components/ServerProviders.jsx status4cards. Normal workspace ZIP backups retain materials/history/favorites/fonts/preferences; encrypted key archives are refused. src/lib/portableAI.js and modelVerification.js removed. Old keyless ZIP compatibility preserved. Keys must be moved manually to server env.
- README fully updated; npm run test:providers runs isolated mock tests with no real API usage. Additional UI/backup/media QA outside source at /data/qzal-provider-qa. Never print/read actual credentials or send them to chat.
- Current model research official references in README; free eligibility is account limited, not billing guarantee. OpenRouter max_price prompt/completion0. Mistral Free mode required for included limits.

## Delivery verification for this migration
- Production build succeeds (existing bundle-size warning); 33 mocked server routing/error/image/transcription checks pass.
- Browser QA: Provider/Model persistence/filtering, Markdown reply/provenance, image preview/limits/no persisted bytes,4 widths,4 server-status cards/no browser key inputs; keyless backup original-file/favorites/preferences roundtrip and audio/YouTube server routing all pass.
- QA scripts/logs: /data/qzal-provider-qa. No live provider credentials or charges were tested. Preview catalog reports all four providers unconfigured; user must set server env manually.
- Preview restored after task-pause process loss: https://preparing-prospect-developmental-keen.trycloudflare.com. Local5173 /data/qzal-provider-vite.log; tunnel /data/qzal-provider-tunnel2.log,HTTP2. Check processes before reuse across wakes.
- Last source ZIP includes blank .env.example and tests/provider-routing.mjs; excludes dependencies/build/env secrets/user backups. README is authoritative; historical notes below are superseded.

## Historical notes (may describe superseded behavior)

# Q-Zal AI — Next AI Handoff

## Instruction to the next AI

Continue development of this existing React application. Do **not** rebuild it from scratch. Inspect the repository before editing, preserve working functionality, and make incremental improvements using the existing architecture and design system.

## Product

Q-Zal AI is an AI-powered university learning and revision workspace. Students can upload academic material, extract text, ask source-grounded questions, generate assessments, track mistakes, and measure mastery.

The current initial academic structure is BCA / Tribhuvan University, but the architecture should remain extensible to other programs.

## Stack

- React 19
- Vite 7
- React Router
- Lucide React icons
- PDF.js
- Tesseract.js
- IndexedDB, localStorage, and sessionStorage
- Gemini and Groq integrations through the included development API middleware

## Run the project

```bash
npm install
npm run dev
```

Production validation:

```bash
npm run build
npm run preview
```

## Existing routes

- `/` — marketing landing page
- `/login` and `/signin` — sign in
- `/signup` — account creation
- `/dashboard` — overview
- `/documents` — document library, OCR, and extracted text
- `/assistant` — AI study assistant
- `/assessments` — assessment generation and completion
- `/mastery` — learning progress
- `/mistakes` — mistake notebook
- `/settings` — account, profile photo, workspace, AI providers, Drive, and privacy
- `/logout` — clears the local preview session

## Preview access

The current prototype includes a client-side preview bypass using:

```text
0110
```

This is for design testing only. It must be removed or replaced by real server-backed authentication before production.

## Implemented capabilities

### Shared workspace

- One consistent `AppShell` across protected pages
- Expandable/collapsible sidebar
- Persistent sidebar preference
- Compact icon-only sidebar
- Responsive mobile drawer
- Shared top bar
- Profile avatar, notifications, and theme toggle
- Light and dark modes

### Documents

- PDF, image, and text-file upload
- PDF text extraction
- Image/scanned-document OCR
- Google Drive links
- Editable extracted text
- Local IndexedDB storage
- Program, semester, course, unit, and topic organization
- Search and filtering

### Learning tools

- Document-grounded AI assistant
- Gemini and Groq provider configuration
- Local assessment fallback
- AI-generated assessments
- Attempt scoring and persistence
- Automatic mistake capture
- Mistake revision states
- Topic mastery and knowledge-distance calculations

### Settings and profile photo

- Minimal, section-based settings layout
- Editable display name
- Profile-picture upload, replacement, and removal
- Interactive crop editor
- Circular crop preview
- Shaded discarded area
- Pointer/touch dragging
- Zoom control
- Horizontal and vertical fine positioning
- Client-side compression
- Saved avatar appears in the top bar
- API-key show, hide, clear, model selection, default-provider selection, and connection testing
- API keys are session-only
- Local learning-data clearing

## Visual direction

- Professional and minimalist
- Avoid excessive nested cards and oversized boxes
- Prefer whitespace, separators, alignment, and typography
- Buttons should be rectangular with only slightly rounded corners
- Preserve the purple-to-blue Q-Zal gradient
- Use consistent spacing, control heights, typography, and icon sizes
- Use Lucide icons instead of placeholder letters or inconsistent symbols
- Preserve responsive light and dark modes
- Keep the authenticated workspace calmer than the marketing site
- Landing-page dark sections should alternate purple and dark gray

## Engineering rules

1. Inspect all relevant files before editing.
2. Reuse `AppShell`, existing theme variables, data utilities, and components.
3. Do not duplicate sidebars or page headers.
4. Do not remove working behavior without explicit approval.
5. Never hardcode or expose API keys.
6. Keep user-provided keys in session storage until a secure backend exists.
7. Treat current authentication and browser storage as prototype-only.
8. Make the smallest maintainable change needed.
9. Maintain accessible labels, keyboard behavior, focus states, and semantic markup.
10. Test desktop and mobile layouts.
11. Run `npm run build` after meaningful changes.
12. Check browser errors, routes, responsive overflow, and visual regressions.
13. Clearly identify what is functional, local-only, mocked, or production-incomplete.

## Production roadmap

- Real authentication
- User database and profiles
- Secure cloud file storage
- Backend document-processing jobs
- Google OAuth and Drive API
- Server-side secret handling
- Persistent multi-device learning data
- User-level permissions and row-level security
- Validation, rate limiting, monitoring, and audit logging

## First response expected from the next AI

1. Inspect and summarize the architecture.
2. Identify the files relevant to the requested change.
3. Explain a minimal implementation plan.
4. Implement without rewriting unrelated features.
5. Run the production build and test the affected workflow.
6. Report completed work and remaining limitations.

## Latest integrated AI workspace
Implemented under `src/pages/Assistant.jsx`, `src/components/StudyImport.jsx`,
`SpeechReader.jsx`, `StudyQuiz.jsx`, and `src/study.css`. Shared extraction lives
in `src/lib/extract.js`; sessions and strict quiz parsing in `src/lib/study.js`.
Media routes use `server/media.js` and `api/transcribe.js` / `api/youtube.js`.
Preserve the prototype-only/local-storage limitations described in README.
Do not present captions as universally fetchable, script playback as MP3
production, or local sessions as account-private cloud storage.

Model selection is now dynamic: `server/models.js`, `api/models.js`, and
`fetchModels` in `src/ai.jsx`. Never restore hardcoded model options/defaults.
Catalogues are key-scoped/session-only; Settings first discovers then tests the
selected chat model. Groq transcription is discovered/selected separately and
posted in the audio form. Catalogue listing is not a guarantee of billing/quota
or per-task permissions; the UI and error paths distinguish those limitations.

### Latest: sidebar / popup morphs and dashboard wave cards
See `src/interactions.css` (imported last by main.jsx) and Dashboard.jsx. Cards now route to existing mastery, assessments and mistake notebook workflows, with theme-derived fills. Popup controls and accessible focus rings are preserved. Source archive excludes node_modules, dist and logs. Live preview tunnel must be running alongside Vite; quick tunnel URLs can change after restart.

### Latest: verified model picker + separate Hover mode
- ai.jsx cleanModels preserves verifiedAt/checkError; activeModel requires verifiedAt. Settings fetches discovery, preserves successful checks only for still-listed IDs, and only promotes a candidate after askAI succeeds. Explicit candidate checks never change active selection before success. API connection-test purpose caps output at1024; normal4096 unchanged. Auth/access/quota failures are differentiated, never infer billing tier. No private user key was tested.
- src/lib/hoverMode.js delegated mouse dwell700ms, safe allowlist, persisted qzal-hover-mode. AppShell renders role=switch above Logout. CSS added to interactions.css without replacing prior effects. Sensitive actions and native inputs stay click-only. Mobile closed drawers now visibility:hidden to avoid offscreen focus artifacts.
- QA /data/qzal-verified-qa: verified-only picker, single-request checks, failed candidates, quota errors, session persistence, active chat selection, key changes/races, mobile layout; backend test cap; hover off/on, routes/tabs/popups, protected API/logout actions, mobile switch. Build passes with existing bundle-size warning. Controlled provider fixtures only, no real-key quota consumed.


### Latest: compact helper disclosures / no sidebar shortcut popups
Removed SidebarOption and portal popup CSS entirely at user's request (both hover On/Off). NavLink aria-label preserved. New ReadMore component selectively compacts non-critical helper text with a faded tail and accessible aria-expanded/controls; can expand via hover when enabled. Costs/errors/privacy not hidden. Hover tooltip now two words. State icon/dot animates200ms; dwell300ms after explicit web research request. Sources and rationale in README. QA `/data/qzal-compact-qa`: actual dwell302ms, click/hover read-more, no sidebar popup both modes, collapsed route navigation, 1440/390 overflow, no page errors. Build passes existing chunk-size warning.


### Latest: 100ms hover / immediate moving sidebar surface
User explicitly overrode prior researched300ms dwell to100ms. SidebarNav new shared theme-tinted pill moves immediately on pointer entry/focus,160ms transition with zero delay; returns to active when leaving. No popup cards. AppShell transient switch-changed prevents hover icon/dot keyframe replay on routing (only intentional toggles animate). ThemeToggle adds shared styling class and aria-pressed; landing's rounded-square appearance replicated consistently on public/auth/workspace pages; reveal unchanged. QA `/data/qzal-sidebar-morph-qa`: actual dwell102ms, toggle-style parity at /,/login,/signup,/dashboard; state-animation-only-on-press/no route replay; immediate pilltarget/no delay; expanded/collapsed/mobile screenshots/overflow and reducedmotion; no page errors. Build passes.


### Latest: moving surface On-only / all-preset indication
SidebarNav now receives hoverEnabled. Off removes sidebar-morph-nav class, renders no moving surface, does not observe/track hover/focus; original .unified-nav styles restore static active selection. On keeps immediate visual feedback/100ms activation. CSS fixes high-specificity nondefault collapsed gradients covering moving surface. Hover switch Off dot hollow, On solid; readable accent-filled On badge, muted Off badge; dark badge ink uses --bg. Tested all6themes xlight/dark (12), lowest badge contrast5.35:1; noerrors. QA `/data/qzal-hover-themes-qa`; no actual user key/data used. Build passes.


### Latest: actually borderless shared day/night button
User clarified remaining boxy style was unwanted. Removed previous shared44px7pxradius square CSS, made canonical ThemeToggle circular50%,border0,transparent at rest,softsurface2fill on hover/focus. Specific overrides cover nondefault headers/appearance controls. Reveal logic unchanged. Build/test72stylecases passed. Prior Vite/tunnel terminated between turns; restarted Vite5173 and public quick tunnel: https://mention-thy-including-usd.trycloudflare.com . New origin cannot automatically inherit old browser-local state. QA /data/qzal-toggle-qa .

### Latest: center-out underlines on suitable text links
CSS-only scoped effect in interactions.css using ::after/currentColor/scaleX(0→1)/transform-origin:center;260ms. Applied landing nav, footer, auth links, workspace list/recent links and ReadMore. Excludes sidebar morph, button CTAs/cards. Keyboard focus and reduced motion supported. QA `/data/qzal-underline-qa` passed; after smooth anchor scrolling, let scroll settle before hovering footer in tests. Preview remains https://mention-thy-including-usd.trycloudflare.com .

### Latest: minimal settings grid + slide-toggle interfaces
Settings.jsx now uses useSearchParams to choose ai(default),profile,appearance,workspace,drive,privacy; overview closes all. Six transparent icon/label tab-buttons form3cols desktop/2mobile; natural-width center-out underline. User explicitly preferred study-tabs aesthetics over filled cards. statusSummary remains outside panels; Manage AI explicitly opensAI. Selectedtab tap togglesclosed; keyboard directional/Home/End explicitly opens, not toggles. aria-label/selected/expanded/controls + roving tabIndex.
SettingsPanel.jsx controls displayedsection separately from desired; keepscontentmounted during260ms slideclose and swaps/opens with two RAFs so heightanimation occurs fromclosed. Uses gridrows0fr→1fr plusopacity. inactive panels inert/ariahidden; reducedmotion no transition. Renderprop shown ensures onlyonecategorycontent exists. Data remains in parentconfig/profile/globalappearance stores. Croppingmodal unchanged/outsidepanel.
settings-hub.css imported last. All original settings controls remain; nofakeDrive/connectivity states; noDB/backupfeature added. QA /data/qzal-settings-hub-qa passed comprehensive controls/persistence/navigation/mobile and separately measured slides/reversal. Controlled fake provider keys only. Latest live URL still https://familiar-tomorrow-tumor-behind.trycloudflare.com .

### Latest: author-led Settings, compact single row, stable continuous slides
Supersedes earlier six-tab grid. Added AuthorIntro.jsx, AboutSettings.jsx, public/bipin-author.webp (user supplied original.jpg). Public research: GitHub Bipin223 says BCA student / Itahari-5,Sunsari; user spelling Bipin Rizal kept. Four accurate public repo links. Author hero always above compact8-tab single row; API first-session default, sessionStorage qzal-settings-section remembers panel/overview. Author/API/Profile/Appearance/Workspace/Drive/Privacy/About website, swipe row mobile. Transparent borderless tabs with temporary curved wave and center underline. Author portrait float5s, lift/zoom/shine, click native dialog (hover-activate=false), Escape/backdrop/close restore focus via dialog.close before unmount. CodeXml used instead of unavailable lucide brand Github icon.
SettingsPanel rewritten measured-height WAAPI420ms ease, text280/220ms; switches continuously from current height rather than collapsing first. Rapid reversal cancels prior effects; settled auto height. Scrollbar gutter stable / overflow-anchor:none avoids jerk from width changes. Reduced motion immediate. /data/qzal-author-qa comprehensive controlled-fixture regression and photo.mjs passed; initial panel250px, intermediate close116px/open105px confirm actual slide. Build passed existing chunk-size warning. Live preview unchanged https://familiar-tomorrow-tumor-behind.trycloudflare.com . No DB/auth/cloud backup changes.

### Latest: correct bounded photo cropping
Environment had reverted to earlier settings; restored latest user-delivered fb47283c-2d21-42c2-8b45-d599783d1aa2 zip before modifying. Settings.jsx now imports ProfileCropper, removes old zoom/x/y/drag refs and mismatched square-stage export. Shared lib/profileCrop.js derives min fill scale from actual frame/native image, per-axis bounds, normalized offsets, source rectangle. Preview has explicit image width/height (no CSS-cover crop); canvas uses same rectangle and PNG to preserve alpha instead of black JPEG flattening. ResizeObserver responsive frame; neutral theme editor background outside selection never saved. Native dialog Escape/close/cancel; save click-only. Saved old crops can't be repaired without original reupload. Existing black source pixels aren't auto-detected. Appearance suggestions only, not implemented.
QA /data/qzal-crop-qa passed 10k geometry samples, six image types xdesktop/mobile, extreme pan/zoom, decoded output400x400/noaddedblack/noblankopaquepixels/transparencypreserved/Escape/noerrors. Old preview expired; reopened Vite5173 and new Cloudflare quick tunnel (see /data/qzal-crop-tunnel.log). User browser storage cannot migrate automatically to a different preview origin. Source zip excludes node_modules/dist/logs.

### Latest: Caffeine default / Purple Sea / Monochrome / removals
Caffeine new fallback in index.html early startup and validPreset appearance.js. Registry reordered Caffeine first. Old default ID preserved as Purple Sea (no breaking saved choices/CSS); Monochrome newgraysoftsilver/charcoaltokens. User explicitly removed Tokyo Night and Breeze, now registry/startup whitelist/CSS removed; saved removed IDs fall back caffeine. Five presets total. Shared inlineLogo + publicSVGwordmark/mark espresso/cream/brown, useId prevents duplicate gradients/filters, favicon added; purple CSS shadow replacedcoffee. QA /data/qzal-caffeine-qa passed fresh/persisted/invalid/removedpreset defaults, brand stops/publicroutes, mono lightdark/mobile, build existing warning. No named new reference-image palettes implemented yet: user supplied sage/moss and orange/clay palettes but transcription ambiguous; asked if names Sage/Mellow, response only clarified removalTokyoNight/Breeze. Continue clarifying additions if requested. Current preview https://ave-colleges-cultural-catering.trycloudflare.com .

### Latest: Sage + Eucalyptus reference palettes
User confirmed Sage/Mellow, then corrected 'not mellow but eucalyptus remove mellow'. Renamed second palette Eucalyptus; Sage stays unchanged. Registry id sage/eucalyptus, old mellow aliases only for saved-state migration in appearance.js + earlyindex. CSS full lightdarkpalette tokens; exact5swatches from image1 green/mist/plaster/soot/moss Sage; image2 orange/clay/sand/sage/cedar now Eucalyptus. Text/button derived shades for contrast; layout/bordercontrast unchanged; Caffeine default preserved, TokyoNight/Breeze absent. Sevenpresets. QA confirmed.mjs passed allfourmodes1440/390, persistence/manual/publicroutes, testedcontrastminimum4.73, noerrors. docs updated. No need to implement Mellow as additionaltheme. Current livepreview unchanged https://ave-colleges-cultural-catering.trycloudflare.com .

### Latest: polished Appearance, role-based font library, and Ko-fi
AppearanceSettings replaces preset-grid with new PalettePicker.jsx compactpill+portal listbox. Seven presets retained/Caffeine default; custom mixer intact. Keyboard/focus/outside/Tab behavior; 170ms menu opacity/y entry/reducedmotion; viewportflip/resize/scroll position. Sage/Eucalyptus registry accent tokens make meaningful menu dots rather than second reference swatch.
FontSettings.jsx rebuilt screenshot-inspired two rows Interface/Heading nativepill selectors + Addfont + sharedmultiplefilelist/removal + liveheading/bodypreview. fonts.js now builtin4fonts, all-record IndexedDB v1 store, loadedFontFace Map, qzal-font-roles prefs; legacy custom record/qzal-font selection migrates both roles. Multiple validatedttf/otf/woff/woff2, max10MBeach/12fonts; adding doesn't autoselect. Removing activefont only affectedrole defaults. Global --app-font/--heading-font CSS plus actualh1-h6 selectors. Scopedappearancecaption rules must outrank workspace :is() highest-specificity list. No API/db/auth changes.
SupportLink.jsx reusable exactuser URL https://ko-fi.com/bipinrijal authorhero/authordetails/landingfooter; Coffee+externalicon, safeexternalexplicitclick, targetblank relnoopenernoreferrer, hoverfalse. User added this while appearance task inprogress, handledboth.
QA /data/qzal-appearance-polish-qa/check.mjs passes complete controls/uploads/persistence/error/deletion/manual/1440/768/390/320lightdark/reducedmotion/noerrors; migration.mjs legacyfont+KoFi; extras.mjs WOFF2/safehover/fontdeletionclickonly/caption12px/Tabcontinuation. WOFF2 test uses preinstalledKaTeXlocalfixture, not bundled; first attempt to generate WOFF2 lacked PythonBrotli and was replaced with existing validfixture (no extra installs). Sourcecomponents prettified. /data/qzal-crop-qa regression rerun. Current liveURL https://ave-colleges-cultural-catering.trycloudflare.com .

### Latest: safe explicit auto model/provider resolution
User screenshot Gemini discovered34models but first Flash rejected; then explicitly requested anyworkingmodel and autoGemini/Groq provider resolve. New src/lib/modelVerification.js ranks onlydiscoveredIDs (selectedthennewerordinaryFlashstable/preview/aliases), caps Gemini5/Groq3. Retry onlyMODEL_UNAVAILABLE/EMPTY_RESPONSE within provider; allothererrorsstopthatprovider. Settings Testconnection orchestrates chosenprovider thenother onlyifkeyconfigured; firstsuccessverifiesmodel and switchesdefault. Candidatecheck staysoneprovider/onecall. Entirechainbusyguard, Cancel and edits abortboth; resolutionVersion/providerVersions/currentkeyguards prevent stale writes. Noautochargeonkeypress/hover, noactualdocsentforchecks, no runtime silentcross-provider study rerouting. Mainpickerverifiedonly. Costnotice8maxchecks. AI cleanModels retains checkCode diagnostics.
server/models filters image/audio/TTS/embedding/nano-banana/robotics/computer-use dedicated entries (chatFlashmultimodalstillincluded). server/ai stricter unavailable classification so unsupportedgenerationparameter doesn't masquerade as404model; minimaltesttemperatureomitted/output1024; normal4096. Gemma systemcontentfold insteadsystemInstruction. Sanitizederrors/keyheader behavior preserved.
/data/qzal-auto-ai-qa/unit.mjs + frontend.mjs passed dynamicranking/caps/safeerrors/proof/targetedchecks/bothfallbackdirections/quotastop/permissionfailure/onlyconfiguredkeys/exhaustion/cancellation/session/mobile/noerrors with fixturesonly; realuserkeyNOTread/tested. Buildpassedexistingwarning. Live Vite5173/current tunnel reachable200 https://enabling-bio-boundaries-pod.trycloudflare.com . Sourcearchive reflects thislatest resolver + all priorappearance/KoFi/cropfeatures.


### Latest: shared verified Assistant configuration / general study / audio discovery
Assistant.jsx all text requests use useAI activeKey/activeModel/config.provider; readiness requires verifiedAt, not key presence alone. Empty-chat composer precedes suggestions. General Chat needs no source; general Notes/Podcast/Quiz require persisted topic or prior user conversation and use that context, honestly labelled general (assessment grounding general). Document generators retain source-only grounding/24k truncation; no fake quiz fallback. Source pane still requires a real source. API settings deep-links section=ai.
Captured request version+session ID+AbortController guard replies; source/config changes and cancel invalidate requests. Serialized IndexedDB saves prevent edit order reversal and source-switch write leakage. Native confirmations protect overwrite of notes/scripts. Existing edit/export/browser speech/import functions preserved.
StudyImport explicitly discovers Groq audio catalogue if no selected transcription model and transcribes using session Groq key. Only audio settings updated, chat default unchanged. No Gemini transcription added, clear Groq-key/paste-transcript message. No real private key read/tested, no silent runtime cross-provider document transfer.
QA /data/qzal-assistant-shared-ai-qa/check.mjs passed Groq all text tools, general conversation, source-grounding, persistence, late-source response isolation, visible composer/mobile overflow. extras.mjs covers Gemini all text tools, topic-only generation, unverified-key guard, explicit audio discovery and preservation of Gemini chat default. Simulated provider fixtures only. Current live URL https://enabling-bio-boundaries-pod.trycloudflare.com remains reachable200. No hostedDB/auth/deployment changes.


### Latest: Enter send / bounded scrollable chat / voice auto-send / chat model picker
Assistant.jsx: Enter requestSubmit, Shift+Enter newline, IME guard; fixed84px scrollable textarea/max24k input and 420–600px desktop/540px mobile chat viewport (messages flex min-height0/overflowYauto, composer outside scroll). Empty state composer order restored bottom, desktop height50dvh keeps composer reachable. New rolelog Chat messages/focusable viewport, follow latest messages. Chat selector exposes only configured-key verifiedAt models across Gemini/Groq; sessionStorage qzal-chat-model stores override ID (no secret), fallback Settings default if missing. Changing Chat choice does not change Notes/Podcast/Quiz Settings provider. Status reflects current tool’s effective model/provider.
ChatVoice.jsx click-only permission/record/Stop&send/Cancel, animated theme-token mic/wave/spinner and reducedmotion. Groq transcription (discovered on explicit stop if no cached model), then auto-send to selected verified chat provider, includes existing typed draft. No browser speech recognition/no Gemini audio added. Native encoding webm/mp4,25MB guard,60s automatic stop+send disclosed in hint. Error/quota/denial never autosend; transcript-empty guard. Versioned permission/transcription guards + unmount cleanup prevent cancelled/old mic permission resolution restarting capture. Tracks stopped/cancel signal on leaving Chat/source/model/key. Controls lock other requests during capture; paid/destructive actions not hover-triggered.
QA /data/qzal-chat-upgrade-qa/check.mjs tests keyboard/IME/persistence/verified-only picker/no Settings mutation/bounded text+chat/long reply scroll, mocked transcription auto-send/draft inclusion/cancel/denial/stale permission/mobile320+390/reducedmotion; native-voice.mjs uses Chromium fake capture with actual native MediaRecorder WebM bytes and mocked endpoints, tests hover ON explicit recording/transcription failures/cancel and tab-unmount/missing Groq. Existing /data/qzal-assistant-shared-ai-qa/check.mjs passes all text tools/source isolation/persistence. Real user key/mic not used. Current live URL remains https://enabling-bio-boundaries-pod.trycloudflare.com, reachable200.


### Latest: larger chat / floating hover scrollbars
Environment source had reverted to shared-assistant version and Vite/tunnel died. Restored delivered latest 978a10e6-5006-4ca1-9cf7-c14b6344eb66 chat-upgrade.zip before editing, so Enter/voice/model selection retained.
User screenshot request interpreted as scrollbar chrome (normal chunky scrolling bar), not changing navigation sidebar. Added reusable FloatingScrollArea.jsx: native scroll viewport hidden nativechrome, ResizeObserver content+viewport geometry; custom4px floating thumb/18px hitarea, hover/focus/scroll fade180ms+hoverwidth160ms,950ms inactivity timeout, dragpointercapture/clicktrack/nativewheel/nativeviewportkeyboard/customscrollbarHomeEndarrowsPageUpDown. aria scrollbar values/control link/log area maintained, no bar if nooverflow; reducedmotion/forcedcolors support. Navigation remains exactly unchanged, no earlier-sidebar-popup resurrection.
Assistant messages wrapped in FloatingScrollArea with existing messagesPane ref retained. AppShell only study-workspace outer scroll gets same component; other routes maintain prior native wrapper. Styles no reserved gutter, wider Assistant contentmax1680px, desktopstudycolumn200px/gap28, taller chat620–1080px(82dvh), mobile580–820px(78dvh). Composer70px bounded; quiet native4pxtextarea thumb onhover/focus. History growth never changes outerchatheight. This supersedes old500pxchat and initial composer-without-shell-scroll check; user explicitly requested much bigger.
QA /data/qzal-floating-chat-qa/check.mjs tests larger viewport(>500px messages at1440x1000), fixedheightlongdraft/history, hoverhidden/fade, dragwheelkeyboard, noreservedgutter, fiveviewportwidths320to1920, widerchat>1300px, sevenlightdarkthemes/reducedmotion/noerrors. study-regression.mjs copies prior text-tools regression with only obsolete initial-composery<900 assertion replaced by boundedcomposerheight; extras checks Gemini/topic/audio discovery. Fixturekeys only. Build passes existingbundlewarning. Old publicURL returns530 and cannot be reused; QUIC tunnel sep-spectacular-position-developments failed egress UDP and was stopped. Reopened HTTP2 tunnel https://included-flight-romance-brighton.trycloudflare.com, verifiedHTTP200; Vite5173 cmd_640fa9303372405db8a4c1a7b9f6/cloudflared cmd_841fd01a3ed94bfd865f51d20986, log /data/qzal-floating-http-tunnel.log. Warned user browser-localdata doesn't carry across origins. No hostedDB/deployment added.


### Latest: restored familiar chat + explicit expanded mode + sidebar AI picker + fast tests + Markdown
User rejected enormous inline chat hiding composer, requested prior style expanded/larger and picker above Response style. Assistant JSX moves model chooser into study-sidebar above Response (aria Chat model retained); normal chat470–740pxdesktop/480–680mobile, emptycomposer above suggestions. Explicit Expand chat gives fixed screen-sized overlay with bounded composer visible; Restore/Escape close. useChatExpansion hook inerts ancestor siblings, locks underlying page scroll, trapsTab/returnsfocus. No voice/editor/session remount on expansion. Other tool providers still Settings-default; Chat override session-only. Floating chrome kept.
Gemini slowness identified45sperprovider + newerfullFlashfirst. modelVerification stableFlashLiteprioritized amongdiscoveredIDs, selectedonlyifverified/explicitcandidatehonored, caps Gemini3/Groq2. server/ai providerRequest optionaltimeout default45s, generationconnection-test8s/output128Gemini/1024Groq(reasoningcompatibility) (normal4096); discoveryserver total8s/perprovider8s via server/models, src/ai discovery12s/check12s/normal55s unchanged. Distinct PROVIDER_TIMEOUT preserves priorproof/key and stops retrywithinprovider; otherconfiguredprovider stillallowed. Settings cachesfreshcatalogue2min butstillgeneratesactualverification, global30sdeadlineabortchain/status/busyclear. Reset/cancel/currentkeyguards retained.
ChatMarkdown React-only renderer for bold/italic/strike/headings/list/code/quote/safelinks; rawHTMLliteral/nojavascriptlinks, code literal with horizontal scroll, originalcontentstored/copied/speechpreserved. No dependencies or unsafeinnerHTML.
User paused midQA, nowresumed. Prior deadlinefixture expectedglobal30whiletwo12snetworktimeouts finishwithin24; corrected controlledbrowserfetch11sunavailable responses spansoverall30 toproveactualdeadline. /data/qzal-chat-fix-qa/ui.mjs passed pickerposition/originalcomposer/screenexpanded1440to320/focuscleanup/MarkdownXSSsafe; speed.mjs ranking/8slimits/outputcap/normalrequestsunchanged/distincttimeout; settings.mjs freshcache/liveproof/fallback/timeoutproofpreserved/global30sstatus+busyreset. Fixtureonly; privatekeynotread/tested. Previouspreviewexpiredwhilepaused; newHTTP2tunnellog /data/qzal-chat-fixed-tunnel.log.

Final resumed validation: shared Assistant8calls + extras Gemini/topic/audio tests passed; native voice.mjs encoded real fake-deviceWebM in expandedview, Groqtranscribe→GeminiFlashLiteauto-send + boldrender/noerrors. Build passes existingbundlewarning. New HTTP2preview https://navigate-media-keith-walk.trycloudflare.com, Vite session cmd_0acc5fab1bf54958adeba88367b6, tunnel cmd_f74b1e661c0d44019a2fd130b37a, log /data/qzal-chat-fixed-tunnel.log. Verify lateststatus before reuse; origins stilltemporary/localdata cannot migrate automatically.


### Latest: linked source library / compact full-width Assistant / inline readers
Supersedes earlier Assistant import bar/sidebar/Source tab and Chat-only model override.
Documents.jsx now owns StudyImport (saveLabel="Save source") plus explicit Drive reference modal; ordered Document/Paste text/YouTube/Voice note/Record/Drive link toolbar, search + semester filter, source selection, separate delete, original preview/link + text export, organization, bounded source-text editor. Dirty drafts block Study with AI until explicit save; selection/back navigation confirm discarding. Links /documents?source=id&return=assistant&from=id and /assistant?source=id preserve context. No private Drive extraction or silent AI transfer. documents.js transaction-complete writes dispatch qzal-documents-changed and close DB; same IndexedDB/version retained.
Assistant compact icon Source/Model/Style strip + Library/Review/Add/API, no import/recent sidebar or Source tab; four tools Chat/Notes/Podcast/Quiz. Verified session Model override now applies to all four text tools, never mutates global Settings; sessionStorage qzal-chat-model retained. General/source drafts persist in qzal-chat-draft:<id or general> sessionStorage. Full-width normal chat fits remaining viewport via measured --chat-fit-height, ResizeObserver and deps including docs; internally scrollable messages/bounded composer, optional Expand retained. Busy Chat Thinking/Cancel inside history.
InlineReader.jsx grid-row + opacity slide opens directly under relevant answer/tools, retained220ms closing reader; notes/podcast anchors too. SpeechReader per-instance owner + generation/lease guards avoid stale utterance callbacks and old unmount cancelling newer audio. No auto-play on hover; explicit play/pause/resume/stop. Source/tool change stops audio. Reducedmotion respected.
hoverMode.js now pointermove genuine motion (not pointerover) with100ms dwell to fix route-DOM swaps causing Library/Back bounce or interrupted requests. Eligibility rechecked; inert/selected/expanded/pressed/open-summary/checked-radio skipped, pointerdown/keydown/blur clear timer. Prior immediate sidebar morph onlyHoverOn untouched. Sensitive operations remain explicit.
Styles study.css + source-flow.css (last main.jsx import), theme-token compact controls/hover sheen/icon lift, source-grid responsive and separate filters, mobile row headers, no overflow320/390/768/1440. Existing theme/font/author/crop/Markdown/voice/verification speed functionality preserved.
QA /data/qzal-source-flow-qa/check.mjs passes linked review/save/grounding/organization/drafts/alltexttools/inlinehover; imports.mjs passes .md extraction/YouTube fixture captions/Groq audio+preview/Recorder/Drive no-text guard/persistence/mobile; reader-hover.mjs passes fixedhistoryheight/correctanswer/old-new ownership/stale callbacks/HoverOnOff/noautoplay/sevenlightdarkthemes/mobile/reducedmotion. All fixtures, no actual private key or user mic.
Final native voice regression /data/qzal-chat-fix-qa/voice.mjs passed after layout changes: native fake-device MediaRecorder bytes → mocked Groq transcription → selected Gemini chat, auto-send + Markdown, expanded Restore/Escape. Build passes existing >500KB chunk warning. Fresh HTTP2 public preview https://hall-telecommunications-try-closing.trycloudflare.com/assistant verified200; Vite cmd_3b4ed514db594740a104f5070df6, tunnel cmd_5d081366ecb244d0aa230e98d290, log /data/qzal-source-flow-tunnel.log. Temporary origin cannot inherit old local browser documents/config. Source zip Q-Zal-AI-linked-library-inline-reader.zip is canonical for this task.


### Latest: vertical Assistant rail / no Expand / functional dashboard unchanged visually
User explicitly requested vertical Source/Model/Style at side, top Chat/Notes/Podcast/Quiz row, welcome inside chat above composer, removal of Expand permanently. Additional request dashboard functionality only without design changes.
Assistant.jsx removes useChatExpansion import/state/hook/dialog/trigger; useChatExpansion.js remains unused legacy helper. Top tool row precedes compact-source. Sidebar184px desktop/154px tablet, small labelled native selects and theme icon hover/focus; mobile44px vertical Source/Model/Style rail opens one label/select popover, outsidepointer/Escape dismissal + Escape focus return. Sidebar Add/Review and API links preserved. assistant-rail.css imported last main.jsx to override legacy layout and empty composer order; no expansion path. Welcome/suggestions inside FloatingScrollArea log before composer, centered in remaining viewport; actual-messages scroll/bounded input remain. Height measured remaining viewport minimum480desktop/520mobile. All four tools still use selected verified model, drafts/localsource/inline reader/explicit voice and sensitive-click rules unchanged.
Dashboard.jsx DOM sections/classes/design unchanged; source rows link source-specific Assistant or Documents editor when no text; recommendation links /mistakes#mistake-id and only unresolved entries; Mistakes.jsx uses id/tabIndex+hash effect scroll/focus without visual redesign. Dashboard reads real per-source assessment accuracy (zero if no evidence) instead85/30sample widths; existing gradient chart clipPath based cumulative average actual scores (flat/no fabricated curve without attempts), roleimg accurate description. Activity2points/attempt no30cap; reviewed distinct attempted topic names + mastered mistake topics. Learning write dispatches qzal-learning-changed; dashboard refresh on learning/documents/storage/focus with async unmount guard. Existing Mastery/Assessments/Notebook routes retained. No hostedDB/provider changes or silent charges introduced.
QA /data/qzal-rail-qa workflow.mjs adapted only old fullwidth assertion (>750 instead>1000 due requestedsidebar) passes documents/imports/grounding/draftreturn/all4tools/inlinehover/mobile; layout.mjs verticalcontrols/toprow/noExpand/welcome-beforecomposer/desktopcomposer/suggestionfill/6viewportwidths320to1920/mobilepopovers/reducedmotion passed; voice.mjs nativefake-device inlinevoice→mockGroq→selectedGemini passes. Original reader-hover.mjs afterlayout still passes owner/stalecallbacks/HoverOnOff/noautoplay/7themeslightdark/reducedmotion. Dashboard test uses real saved fixtures and actual completed UI quiz; selector waits account for async routing/load, no realprivatekey/mic. Build warning existing bundle>500KB remains.
Final dashboard.mjs passed all existing card links, source-specific continuation, no-text review, exact mistake focus, mastered exclusion, actual source progress, UI quiz submission→dashboard75%/2attempts, event refresh, imports and mobile nooverflow. Dashboard CSS untouched. Final npm build passes. Live preview remains same origin https://hall-telecommunications-try-closing.trycloudflare.com/assistant (no local data migration needed for this update). Canonical source archive Q-Zal-AI-vertical-controls-dashboard.zip.

### Latest: composer captions removed / real welcome fade on first send
Assistant.jsx removes visible General chat/Source attached and chat-input-hint entirely; placeholder Ask anything…; hidden useId keyboard help aria-describedby. ChatVoice.jsx useId hidden disclosure/aria-describedby + native tooltip "Voice: Groq → auto-send (60s max)", original click-only voice flow unchanged.
welcomePresent stage after session load: empty welcome remains while typing, then rendered is-leaving/inert/aria-hidden during220ms exit after first committed message. Messages temporarily held from DOM during fade, NOT from provider request/persistence; timer cleans on source/loading/unmount, source saved history has no welcome flash. Empty styling and toolbar stay staged until fade finishes, follow-latest effect also depends welcomePresent. Busy indicator appears after stage ends. Clear chat restores welcome; reducedmotion stage immediately false/no animations. assistant-rail.css last adds welcome-out/message-in+composer-actions rightalign; chat height still fixed.
QA /data/qzal-compact-composer-qa/check.mjs passes removed visible captions,159pxdesktop composer, accessible keyboard/voice disclosures, draft-keepswelcome, actual intermediate opacity220ms exit, savedchatnoWelcome/clearrestores, fixedheight/Enter/Markdown/reducedmotion/mobile1440/390/320/noerrors. Build passes existing chunk warning. Live preview unchanged https://hall-telecommunications-try-closing.trycloudflare.com/assistant . Canonical source Q-Zal-AI-compact-composer-welcome-fade.zip.
Additional user request enlarged sidebar text/boxes: assistant-rail.css last overrides desktop rail208px/tablet172px, label13px/icons18px, select14px/minheight52px, Add/Review13px, provider12/11px. Mobile native selector popovers also14px/52px; rail shortlabels10px/icons20px. Same functionality/layout, no top toolbar/Expand resurrection. Native fake-device voice regression passed after composer removal. Final build passes. Canonical archive now Q-Zal-AI-clean-chat-readable-controls.zip.

### Latest: shared title/tool row and borderless integrated composer
User confirmed remove all composer/textarea borders and merge mic/Send into Ask anything area; move all four tooltabs beside title/subtitle divided by thin vertical rule, no extra tab row.
AppShell optional headerContent slot rendered in both workspace/nonworkspace header branches; only Assistant supplies it. Other page headers/dashboard design unchanged. Assistant moves existing accessible tablist to headerContent; Library remains header action (aria-label Library, label span hides on phones). Heading title width208desktop/172tablet, divider aligns control rail; mobile90px title block + scrollable tabstrip + Library icon, same row. Header subtitle11pxdesktop/10tablet one line, hiddenphone. Tab keyboard/hover/aria-controls unchanged.
Composer form now grid minmax(0,1fr)/auto, border0/backgroundsurface2/softfocusfill; textarea44px bounded no border/outline/background. Adjacent actioncluster has40pxcircle mic and40pxicon-only submit Send (aria-label/title), no separate row/caption/hint. Desktop total64px/mobile60px. During voice active Send hides; phones recording form permits second internal line for accessible Stop&send/Cancel, not idle empty space. Existing explicit-record/nativeaudio/Groq→selectedmodel/versionguards/welcomefade untouched.
QA /data/qzal-inline-input-qa/check.mjs: border0 focusedtextarea/form, correctside-by-sidecenters,64/60px bounds, title/tab sameheadingrow, noExpand,7widths320–1920/nooverflow, EnterShiftEnter/Markdown/welcomefade/alltabs/keyboard/library/dashboardunchanged. voice.mjs nativefake-device390phone validatesrecordcontrolswithinviewport/Groqtranscribe→GeminiAutoSend+Markdown/noerrors. Existing bundlewarning remains. Same preview origin https://hall-telecommunications-try-closing.trycloudflare.com/assistant . Canonical archive Q-Zal-AI-unified-header-inline-composer.zip.

### Latest: widened natural heading / soft surfaces / welcome near top
User screenshot showed cramped separator and welcome too low. Additional screenshot confirmed current one-line caption but almost touching divider. Assistant subtitle now Chat · revise · learn · practice. assistant-rail.css last: title flexbasisauto/min248desktop/min224tablet plus24/18padding aftertext ensures maxcontentcaption nowrap fits; mobile90px unchanged. Header separator border removed, pseudo1pxprimary24%→transparent vertical fade; headerbottom faintgradient pseudo. Sidebar right/provider top hardborders removed. Selectors resting/hover border0, primary4%surface2 fill→11%hover and subtle4%text shadow; focusoutline preserved. Mobile selector popoverborder0 shadow retained. Empty floatingcontent justify-start/paddingtop8–24; welcome padding12/6/24 desktop,10/0/20phone, instead center. No model/storage/provider/mic/runtime behavior changes.
QA /data/qzal-soft-surface-qa/check.mjs passes one-linecaption/nooverflow/intrinsicpadding, welcomeoffset<=64 fromchattop, select/sidebar/provider0borders, all previous integratedcomposer/header/7screens/EnterShiftEnter/fade/tabs/keyboard/library/dashboard checks. Build passes existing >500KB bundlewarning. LiveURL unchanged https://hall-telecommunications-try-closing.trycloudflare.com/assistant . Canonicalarchive Q-Zal-AI-soft-controls-raised-welcome.zip.
Final themes.mjs passed all7presets×light/dark14cases using real appearance module (setPreset/toggleMode), collapsedsidebar1818×977, borderlesshoverfill, keyboardoutlinepreserved/nooverflow/noerrors; screenshot /data/qzal-soft-surface-qa/caffeine-dark-collapsed.png. Final previewHTTP200.

### Latest: reusable glossy listboxes / borderless app / clear draft / matched waves
User initial request glossy dropdowns and no white borders appwide, fading control/chat divider alignedheader, ClearX leftmic onlywithtext/nonoverlap; subsequent correction keep Source/Model/Style closed buttonlook asbefore (not glossyfaces); additional request matchSettings hoverwave and relaxunderlinetiming. All combined.
GlassSelect.jsx reusable controlled/uncontrolled, flatten Reactoptions inclfragment/groupdisable; hidden native<select> retainsname/FormData/required+onInvalid opens/focuses combobox; shared onChange target/currentTarget native, no generation. Visiblebuttonrolecombobox ariaexpanded/controls/activedescendant/required/invalid, labels inheritedfromclosest/sibling/external label; enclosing label htmlFor targets generatedtriggerID. Portalbody listboxroleoptions, selectedCheck, keyboardarrows/HomeEnd/EnterSpace/typeahead750ms/EscapeTab/outsidepointer/focus; scrollnearestactive, measurebounds below/above min220/maxviewportwidth,312maxheight, resize/capturescroll reposition; disabled closes. All seven previousnative-select files converted: Settings/Mistakes/Assessments/Assistant/Documents/SpeechReader/FontSettings. PalettePicker was already custom; popup gets sharedglassCSS. Native hiddencontrols have ariahidden/tabindex-1; legacy Playwright selectOption on visiblecombobox is obsolete, use rolecombobox→roleoption.
glass-controls.css lastmainimport. App decorative bordercolors transparent!important preservinggeometry; sharp focusoutline removed and soft paletteglow focus-visible, accessible linkunderline; nativecheckbox/radio appearance filledcontrols17px preservingrealchecked/form state. Cropframe border excluded (functionalguide); forcedcolorsfocus intentionally retains Highlightoutline accessibility. BodySidebaractivehardinsetstripe removed but themedactivefill remains. No borders/OS-select popup fromvisiblecontrols.
AssistantclosedSidefaces explicitly restored afterusercorrection: flatprimary4%surface2,10radius/no sheen,52h/14font/190max desktop widths; popupgloss22pxblur/saturate125+palettetints/checkmarks. New controlcolumnvar --assistant-control-width measured fromheadinggroup ResizeObserver also observesfirsttitlechild; CSS grid useswidth, sidebarpseudo fadinggradient alignsheaderseparatoraxis; messagecontent12px inset/4mobile, welcome ownleftpadding0. Mobile rail ignores desktopwidth, pointerdismiss exempts glass-select-menu portal sooption selection doesn't prematurelyclose sidepopover.
Clear messageX conditioninput.length>0, explicitdata-hoverfalse/disabledlocked, updateInput('') sessiondraft+focuscomposer; separate32px slot28phone insideexistinggrid beforemic avoidslongtextoverlap; voiceactive wrapsboundedcontrols, no audio/paidchanges.
Header tabs wraplabelspan; matchsettings-category::before exact190%/180%curveprimary8%+settings-wave760ms, icontranslateY-1/rotate-5/scale1.07 300ms; underline350ms cubic(.22,1,.36,1),100mshoverdelay withactive/keyboard0delay; Hovermodeactivation100ms unchanged; reducedmotion disablesdecorations.
QA /data/qzal-glass-qa/check.mjs passes glossyblur/listboxoldfaces/keyboardtypeaheadEscape/noautogeneration/softfocus/clearconditional+explicit+persistence/12kpromptnonoverlap1440/768/600/390/320/mobileportal/aligneddivider/Documentsfilters+org/nativeFormDatarequired+count/fontselector/noerrors. Initialtest corrections only label Source semester option'3' (not'Semester3') and SettingsAppearance role'tab' (notbutton). voice.mjs nativefake-device390→320 with existingdraft/Clear rendered, mockedGroq→Gemini autoSend+Markdown/noerrors. style.mjs matchesexactwave/350ms+100ms, reducedmotion/all7palettes×lightdark14cases/softfocus/Remembermecheckbox/loginborders/nooverflow. No privatekey or user's real mic used. Server/AI/defaultproof/costworkflow untouched, no DB/deployment added. Current liveURL same https://hall-telecommunications-try-closing.trycloudflare.com/assistant . Canonicalsource Q-Zal-AI-glossy-menus-clear-draft.zip.

### Latest: compact floating scrollbar (NOT navigation sidebar)
User screenshot was tall cream scrollbar. Clarified interpretation in commentary; navigation unchanged. FloatingScrollArea.jsx shared thumbSize(height,visible,total) min24/max56/cappedheight, usedmeasure+pointerdown sodraggeometrymatches; percent clamp0..1; down guardmax0; pointermoveclamp0..max;800ms activity vs950; geometry-overflowuseLayoutEffect recalculates actualshorttrack beforepaint; thumbtranslate3d GPU. No scroll interpolation/animationdelay whiledragging, nativewheel/touch intact.
compact-scrollbar.css lastmainimport: invisible18pxhittrack centeredvertical top50/translateY-50; heightclamp72/24%/160,maxviewport-16; nofullrailbackground/shadow. Thumb3pxright6/themegradient/softshadow grows5hover/focus/drag,24–56height controlledJS. Ordinaryarea:hover/focuswithin doesn'treveal; scroll-active/drag/trackhoverfocus or directlyfocusedviewport does.200msfade after800msidle; reducedmotionnone; forcedcolorsalwaysvisible CanvasText/Highlight. Removes globalfocusshadow fromtrack only, visiblefocus via brighter/widerthumb. Old navigation/layout/contentgutter unchanged; bothouterAssistant+messageviewport usewidget.
QA /data/qzal-compact-scrollbar-qa/check.mjs passed short160max/24–56thumb/hiddenrest+typing/hoverreveal/noRail/pressnoJump/dragfullEndpoint/Wheel/HomeEndPageDown/outer&chat/noWidthShift/1440,768,390,320/reducedmotion/noerrors. Firsttest waited fixed1250ms while nativefollow-latest smoothscroll stilltailing; corrected waitforinactivityopacity0 instead ofassumingduration. Testspacer1000px isQA-only toforceouteroverflow, notproduction. No APIkey/mic/provider changes. Canonicalsource Q-Zal-AI-compact-floating-scrollbar.zip; samepublicpreview https://hall-telecommunications-try-closing.trycloudflare.com/assistant . Existingbundlewarning remains.


### Latest: portable local admin and encrypted key-inclusive backups
- Local admin identity is `bipin-rizal` (testing only; shared per-origin local library, not authorization).
- Login quick entry, Workspace export/restore controls; optional `VITE_LOCAL_ADMIN=false` hides these controls but does not secure prototype login.
- ZIP default: files/profile/history/learning/preferences/fonts, no API config.
- Same export/choose controls can opt into `.qzal`: entire ZIP encrypted locally via versioned AES-256-GCM/PBKDF2 600k envelope, passphrase+confirmation; unlock then explicit restore.
- AI configuration allowlist only; restored keys go to sessionStorage, never localStorage. Plaintext AI manifests rejected. No automatic provider requests; saved model proof is not fresh verification.
- Wrong-pass/tamper tests + cross-origin files-and-keys + mock chat functionality passed. Never inspect user real keys or include them in tools/chat.
- Word DOCX and PPTX local extraction added (fflate XML) with original bytes retained, numeric slide ordering and separate speaker notes. Legacy DOC/PPT conversion required; full document retrieval not implemented (AI first24k chars).
- Manual color sliders centered zero, signed[-100,100], negative matching-hue reduction; old positive algorithm retained, 49 contrast cases passed.
- Live server/tunnel should be kept running. Latest preview: https://seasons-covers-migration-bool.trycloudflare.com/login . Do not restart without evidence of failure; different origins lose access to old local storage, portable backups are manual migration.

### Current feature batch / user delivery preferences
- User wants a verified live test-preview URL after EVERY update; reuse the existing tunnel if healthy. ZIP only after ten small improvements or a major feature batch, not every edit.
- Current live preview (keep process alive): https://dogs-potatoes-sink-brake.trycloudflare.com/assistant ; API settings `/settings?section=ai`.
- Quick preview/0110 has been removed from AuthPage; Local admin remains.
- New `compact-providers.css`: no AI label gutter; two responsive, borderless provider surfaces; icon-led key actions; Model options folds discovery + Groq audio. Provider callback logic unchanged. Tests passed seven widths.
- New `chat-polish.css`: transparent composer textarea, rounded outer glow, header History button, compact native history dialog, explicit Stop reader label, responsive live voice controls.
- New `chatHistory.js`: local separate IndexedDB `qzal-chat-history/conversations`, max500, identical source/messages dedup, archive before clear/reopen; in-chat fade via WAAPI + Undo, no browser confirm on Clear chat. All metadata/message text remains untrusted. History deletion inline confirmed; Privacy clear includes history.
- `workspaceBackup.js`: fourth datastore, optional manifest.histories for v1 backward compatibility, histories merged/validated and encrypted with rest of QZAL payload. Preserve API-only-encrypted behavior and no automatic provider calls.
- `SpeechReader.jsx`: module owner + lease/generation guards, cursor tracks word boundary, chunk up to210chars; live rate/voice requeues at cursor, paused changes remain silent. Stop resets position. Exported stopReadAloud used by Assistant to prevent delayed canceled chunks. Browser may repeat current passage when no boundaries.
- `ChatMath.jsx`: KaTeX with trust:false, maxExpand300/maxSize20; ChatMarkdown supports inline/display formulas and demonstrated escaped currency. Safe code/HTML behavior retained.
- QA dirs `/data/qzal-compact-provider-qa`, `/data/qzal-chat-history-qa`, `/data/qzal-math-qa`. Never run actual user provider keys in QA or print/read them from user browser.

## Latest handoff — Favorites and horizontal Workspace backup panel

These notes supersede earlier statements about the reader, backup format, and ZIP frequency:
- User wants a source ZIP after **5 updates**, not 10, and after a substantial upgrade. Give a verified live preview after each update. A ZIP was delivered at this handoff; reset small-update count.
- Favorites is after Quiz. Independent text/conversation snapshots in `qzal-favorites/items` IndexedDB; max 500. Search, remove, reopen whole chats with original-source handling, and browser read-aloud. Notes/scripts can also be starred. No paid MP3 generation, audio encoding, or downloadable audio feature was added. Saved text can be spoken later; voices vary by device and data is not guaranteed forever. Backup before changing origin.
- Both plain ZIP and encrypted QZAL manifests include optional `favorites`, alongside `histories`. Older v1 files without either optional field work. Restore merges IDs and preserves unrelated rows. Bulk clear-study privacy action clears favorites and archived histories too. Regular Clear chat does not.
- Chat history has inline renaming, blank-name rejection, Enter/Save commit and Escape/Cancel. Pencil and trash are adjacent in an explicit three-column grid; editor/confirmation occupies the full next row. Names persist/search/export/import; message text and ordering unchanged.
- SpeechReader retains the tested owner/generation/lease/chunk engine. New compact icon controls, text-progress seek, live rate selector, expandable browser-voice selector, optional favorite star. Seek while paused is silent. No-boundary voices may repeat the short passage on speed change. Removed the old non-downloadable-audio explanation from UI. Stop is an icon with an accessible label/tooltip, not a checkbox.
- Client and server inject `src/lib/appIdentity.js` context crediting Bipin Rizal as Q-Zal AI creator/author/developer. Distinguishes Google Gemini models and Groq inference hosting. This is instructions, not foundation-model retraining. Connection tests unchanged. Normal chat still uses selected verified model; cross-provider fallback is in connection verification, not an automatic retry for every chat error.
- `LocalAdminWorkspace` now spans both columns of Workspace settings (`grid-column:1/-1`). Wide screens: description left, backup controls right, actions side-by-side. Smaller screens stack cleanly; narrow <=350px action buttons stack. Encryption/restore behavior unchanged.
- Main new files: favorites.js, FavoriteButton.jsx, FavoritesPanel.jsx, appIdentity.js, reader-favorites.css. Existing SpeechReader.jsx, ChatHistory.jsx/chatHistory.js, Assistant.jsx, study.js, workspaceBackup.js, LocalAdminWorkspace.jsx/local-admin.css, server/ai.js and main.jsx updated.
- Removed speculative unused lamejs dependency; no MP3 endpoint.
- QA: production build passes (existing bundle-size warning). Favorites roundtrip, renaming persistence, playback/paused seek, no audio API requests, both provider identity payloads, history/voice/source/encrypted backup regressions pass with isolated dummy keys and mocked voices. Workspace width checks at 320/390/510/768/1100/1440; no overflow and export/encrypted restore pass. No real keys, physical audio output or paid provider calls used.
- Current temporary preview at packaging time: https://dogs-potatoes-sink-brake.trycloudflare.com (session-dependent tunnel; not permanent deployment). Source ZIP does not include browser data, credentials, dependencies or build output. Install using npm ci; run npm run dev -- --host 0.0.0.0. Workspace data requires the separate in-app export/import workflow.

### Update 1 after the last delivered source ZIP: YouTube captions + renewed preview
- Old Vite/cloudflared processes had stopped. Fresh Vite log `/data/qzal-youtube-fix-vite.log`; fresh tunnel log `/data/qzal-youtube-fix-tunnel.log`. Temporary preview: https://letting-scores-spare-pizza.trycloudflare.com. Different origin needs manual workspace backup restore; don't claim automatic data transfer.
- New `server/youtube.js`, reexported by media.js, balances JSON player/track extraction, supports JSON3/XML/SRV3 with original-format retry, blocks arbitrary URL/redirect fetches, size-bounds responses, caps total workflow at20s and each fetch at8–10s. Actual public video LgT4MBGNXEY returned a bot/sign-in challenge during diagnosis; can't promise blocked captions become accessible.
- New shared pure `src/lib/captionText.js` decodes entities and parses SRT/VTT cue text without executing HTML. StudyImport adds Import transcript (.txt/.md/.srt/.vtt,2MB,200kchars) and safe Open video action, clear fallback guidance. No paidAPIcall or video download added.
- Shared browser opened fresh preview using test-only local-admin entry. No real credentials/keys/data inspected. Local isolated QA/parser mocks are in `/data/qzal-youtube-qa`.

### Update 2 after latest ZIP: consistent motion + optional audio fallback
- New `RouteMotion.jsx` and `motion-polish.css` provide pathname-only 300ms content entrances, cancellable/reduced-motion aware. Source-type body keyed fade280ms (parent form state retained), themed hoverwave/iconlift and260ms fills. Recorder decorative5bar recording animation and actual timer; no automatic upload on recordstop.
- New `server/youtubeAudio.js` implements captions-first `youtubeImport(body,key,signal)`; optional `audioFallback:true` is explicit UI checkbox defaultOFF withGroqkey+quota warning. If captions fail, yt-dlp metadata/download of accessiblepublic/unlistednonlive<=10min, ffmpeg mono16kHz48kbpsMP3, discoveredGroqmodel, transcription, editabletextprovenance. No MP4 video step, no generated-audio/TTSdownloadfeature. CLIargsignoreconfig/no cookies, bounded outputs/times,<=25MBfiles,onejob/process,tempcleanup. Vercel fallbackdisabled/missingbinaryerror. Not guaranteed forYouTubebotblocking; existing localVoice note MP4/audio upload remains alternative.
- API/Vite youtube route nowcalls youtubeImport; transcribe accepts optionalsignal, providerRequest mergescallerabortwithtimeout. Responseclose aborts download subprocesses/prevents laterSTT. Already sentproviderusage cannotbe undone. Caption-onlyclient sendsnoGroqkey;fallback150stimeout. Mainpreviewunchanged https://letting-scores-spare-pizza.trycloudflare.com.
- `yt-dlp` and `ffmpeg` are external runtime dependencies; document installing them. They are not in sourceZIP and do not work on arbitrary static/serverlesshosts. Publicpreview localadmin is not secureauth; enforceproperauth/rates inproduction before exposing downloadworker.
- Preview processes had stopped across task wakes; restarted current Vite `/data/qzal-audio-motion-vite.log` and cloudflared `/data/qzal-audio-motion-tunnel.log`. Current URL supersedes older references: https://fixes-comparison-subscriber-mailing.trycloudflare.com. Avoid changing it while healthy. Origin changes still require manual backup restore.
- Actual supplied video's audio metadata fetch also failed with YOUTUBE_AUDIO_UNAVAILABLE; no real Groq transcription was invoked. Tested mocked extraction/conversion arguments/tempcleanup/duration/live/host limits, opt-in captions-first orchestration/cancellation/concurrency, UI source/route/recorder motion at4widths, reducedmotion, hover noAPIactions, and existing chat/reader regressions. Production build passes with existing bundle warning.
