# Q-Zal AI — Continuation Prompt

Paste the block below into your AI coding agent to continue development.

---

You are continuing development of an existing project called **Q-Zal AI**. Do not rebuild it from scratch. Inspect the repository first, preserve all working behavior, and make small, incremental, well-tested changes.

## What the app is
Q-Zal AI is a student study workspace for BCA / Tribhuvan University (extensible to other programs). Students browse semester → subject → chapter resources, read formatted material, review source questions, practice with an independent expert-core engine, track evidence-based progress, and optionally use AI (Gemini / Groq / OpenRouter) for chat, notes, podcast scripts, quizzes, and audio transcription.

## Current baseline
- Repo: https://github.com/Bipin223/Q-Zal-AI (branch `main`)
- Latest commit: `829b870` — "Replace prototype with compact library release"
- Stack: React 19, Vite 7, React Router 7, PDF.js, Tesseract.js, IndexedDB/localStorage, Lucide icons. Optional server middleware in `server/` + `api/`.
- Status: `npm test` = 305 checks; `npm run build` passes.
- Read in this order: `README.md`, `NEXT_AI_HANDOFF.md`, `docs/COMPACT_UI_RELEASE.md`, `docs/READER_FORMAT_RELEASE.md`, `docs/RESOURCE_FIRST_RELEASE.md`, `docs/ACADEMIC_CORE.md`, `docs/PROJECT_DIRECTION.md`.

## Architecture you must respect
- Routes (`src/App.jsx`): `/` landing, `/login`, `/signup`, `/dashboard` (Library), `/learn` (reader), `/documents` (manager), `/assistant` (Study), `/assessments` (Practice), `/mastery` (Progress), `/mistakes` (Revision), `/settings`, `/getting-started`, `/expert-demo`.
- UI shell: `AppShell`, `SidebarNav`, `PageHeader`, theme system (7 palettes, Caffeine default), `FontSettings`, `SettingsPanel` tabs.
- Study flow: `StudyImport` (document/text/YouTube/audio/record/Drive), `Assistant` (Chat/Notes/Podcast/Quiz with verified model), `ChatVoice`, `SpeechReader`, `StudyQuiz`, `ChatMarkdown`.
- Library/reader: `src/lib/library/*` (`curriculum`, `resourceView`, `readerFormat`, `chapterProgress`, `questions`, `sourceBank`, `writtenPractice`, `semesterGuide`, `semesterPack`), components (`InlineReader`, `FormattedSource`, `ChapterCheckpoint`, `SourceQuestions`, `LibraryPractice`, `AddResourceMenu`).
- Expert core: `src/lib/expert/*` (`knowledge`, `questionBank`, `bankStore`, `grading`, `engine`, `policy`, `retrieval`, `audit`) — independent, no AI required. Evidence gates matter: unreviewed/draft/Java items must not drive DBMS diagnosis.
- Planner: `src/lib/planner/*` (`syllabusMap`, `studyPlan`, `paperAnalysis`, `reports`).
- AI: `src/ai.jsx` (browser), `server/chatConfig.js` (central catalog), `server/ai.js` (`resolveChat`), `server/models.js`, `server/media.js`, `server/youtubeAudio.js`, `server/requestGuard.js`; `api/*` mirror for hosts.
- Storage: `src/lib/documents.js`, `workspaceBackup.js`, `archive.js`, favorites, `chatHistory`, `learning`, etc. Browser-local only.

## Hard rules
1. Never rebuild; extend the existing architecture and design system.
2. Preserve every working feature. Do not remove behavior without explicit approval.
3. Keep the core study flow (library + reading + practice + progress) working with **zero API keys**.
4. Secrets stay server-side only: server environment / `.env.local`. Never use `VITE_` prefixes; never put keys in browser storage, logs, backups, or chat.
5. Auth and browser storage are prototype/local-only. Do not present them as secure multi-user auth. Supabase is not connected.
6. Respect accessibility (labels, keyboard, focus, reduced motion) and responsive layouts 320px–1440px+.
7. Make the smallest maintainable change. No new dependencies unless justified.
8. After changes run the relevant tests and `npm run build`; fix regressions.

## Commands
```bash
npm ci
cp .env.example .env    # optional keys; never commit
npm run dev             # http://127.0.0.1:5173
npm test                # core, library, planner, demo, integration, providers, hardening, semester, resources, reader
npm run build
npm run preview
```

## Remaining work (pick one small task at a time)
- Live-test Gemini/Groq/OpenRouter with real server keys; verify Auto routing, image (Gemini-only), transcription, and error/fallback paths. QA mocks do not prove live access.
- Make the app reliable for **nightly study use with no AI keys**: a smooth Library → reader → practice → Progress loop.
- Supabase: auth, database, storage, RLS (proposal in `docs/PHASE_2_DATABASE.sql`, currently unapplied).
- Content: faculty review of questions/thresholds; more curriculum/unit coverage; conservative full-paper OCR/layout parsing.
- Deployment hardening: real server auth, distributed rate limits, upload security before any public production use.

## Workflow for each task
1. Inspect the relevant files and summarize what you found.
2. Propose a minimal plan and list the files you will touch.
3. Implement without rewriting unrelated features.
4. Run tests + build; test the affected workflow.
5. Report what changed, what was verified, and what is still incomplete/mocked/local-only.

Be explicit about what is functional, local-only, mocked, or production-incomplete. Do not claim faculty approval, validated mastery, or secure accounts.
