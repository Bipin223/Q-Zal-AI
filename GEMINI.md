# GEMINI.md — Q-Zal AI

Gemini CLI: read this file, then read `docs/CONTINUE_DEV_PROMPT.md` and follow it.

## What this repo is
Q-Zal AI — a student study workspace (BCA / Tribhuvan University). React 19 + Vite 7 + React Router + PDF.js + Tesseract.js. Optional server-side AI (Gemini / Groq / OpenRouter). Browser-local storage; Supabase not connected.

## Read first
1. `docs/CONTINUE_DEV_PROMPT.md` (full handoff prompt)
2. `README.md`
3. `NEXT_AI_HANDOFF.md`
4. `docs/COMPACT_UI_RELEASE.md`

## Branch discipline (two agents, one repo)
- **You (Gemini CLI) work in a dedicated worktree** on branch `agent/gemini`.
- **OpenCode works** in `D:\Q-Zal AI` on branch `agent/opencode`.
- Never edit `main` directly. Commit small, clear messages.
- Before starting: `git pull --rebase origin main` (to pick up shared changes).
- When done: `git push -u origin agent/gemini` and tell the user to open a PR / merge.

## Hard rules
1. Never rebuild; extend the existing architecture and design system.
2. Preserve every working feature. Do not remove behavior without explicit approval.
3. Keep the core study flow (library + reading + practice + progress) working with **zero API keys**.
4. Secrets stay server-side only (`server` env / `.env.local`). Never use `VITE_` prefixes; never put keys in browser storage, logs, backups, or chat.
5. Auth and browser storage are prototype/local-only. Do not claim secure multi-user auth. Supabase is not connected.
6. Accessibility + responsive 320px–1440px+; respect reduced motion.
7. Smallest maintainable change; no new dependencies unless justified.
8. Run relevant tests + `npm run build` before reporting; fix regressions.

## Commands
```bash
npm ci
npm run dev            # http://127.0.0.1:5173 (use a different port if OpenCode already has 5173)
npm test
npm run build
```

## Workflow
Inspect → summarize → minimal plan → implement → test/build → report what is functional, local-only, mocked, or production-incomplete.

Do not claim faculty approval, validated mastery, or secure accounts.
