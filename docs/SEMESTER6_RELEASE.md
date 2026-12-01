> Navigation has since been merged into **Library**. Use the semester card dropdown → subject → chapter → Read/Practice. See [WORKSPACE_RELEASE.md](WORKSPACE_RELEASE.md) for the current UI and checkpoint rules. Resource preparation and quality notes below still apply.

# Q-ZAL: sixth-semester resource integration

## What is actually integrated

This release modifies the existing Q-ZAL application. Existing local documents, DBMS inference, source-question review, written practice, reading checkpoints, TF-IDF/cosine retrieval and optional Gemini/Groq/server-provider routing are retained. No model training or fine-tuning was introduced.

Home → **Browse sixth-semester resources**, or Materials → **Sixth-semester resource pack**. Choose a subject, search, and **Add to materials**. Read/check the text, compare the original, save a reading checkpoint, and review linked questions before practice. Progress → **Sixth-semester study path** explains each next step and exports chapter reasoning.

### Prepared resources

| Subject | Unique files |
|---|---:|
| Mobile Programming — CACS351 | 10 |
| Distributed System — CACS352 | 10 |
| Applied Economics — CAEC353 | 6 |
| Advanced Java Programming — CACS354 | 44 |
| Network Programming — CACS355 | 40 |
| Project II — CAPJ356 | 4 |
| **Total** | **114** |

- 64 PDFs, 45 Java source files, 3 Word files, 1 slide deck and 1 Markdown file.
- **10 byte-identical duplicates consolidated** using SHA-256; original archive paths and aliases retained in `public/semester6/catalog.json`. Similar but nonidentical notes remain separate.
- 56 compiled Java files, 5 editor-settings JSON files and one personal photograph excluded from the study catalog. The uploaded archive was not modified. Supplied Java code was not executed.
- **1,805 PDF pages** plus 61 slide/text/source units, **1,866 total source units**. Native text retained; **1,385 low-text PDF pages processed using native Tesseract OCR**. No OCR process failures.
- **5 pages have no usable recovered text**. Originals are retained. **88 OCR pages have average recognized-word confidence below 65**; this is a review flag, not a measured transcription-accuracy score. OCR can still misread code, punctuation, equations and answer keys, even at high confidence.
- PDF references use physical source-page indices. Word/source-text units are explicitly NOT represented as physical Word pages. Slides retain slide numbers.
- 118 bounded text parts cover all source units without silent truncation. Four larger resources split into page-range parts to stay within the source editor's limit. Originals remain whole.
- Originals total 448,006,933 bytes. They are **not downloaded at startup or copied into browser storage**; opening an original fetches it on demand. Adding a resource stores the chosen text part locally, with a safe relative original-file reference.
- The normal user-upload size limit is unchanged. The prepared pack can serve larger existing files without pretending the generic upload accepts them.

### Pages requiring original-file review

- Mobile Programming / Last minutes preparations: physical page 44.
- Advanced Java / Raju Poudel / unit 2 JDBC components: physical page 13.
- Advanced Java / Raju Poudel / unit 3 java beans: physical page 7.
- Advanced Java / Raju Poudel / Unit-5: physical page 6.
- Network Programming / Unit-6: physical page 18.

A page can legitimately be blank or contain image-only/non-text material; no replacement content was invented.

## Independent chapter guide

Five taught subjects have **41 unit titles** based on the provided earlier TU syllabus documents. Project II intentionally has no invented chapter diagnosis or project marking rubric. Distributed System's supplied outline literally repeats “Unit 5” for Coordination while subtopics are numbered 6.1–6.7; the guide sequences Coordination as Unit 6 and discloses this discrepancy.

Prioritized rules:

- **S01:** enough current, distinct reviewed MCQ evidence and accuracy below the foundation threshold → foundation revision.
- **S02:** unfinished reading checkpoint → continue reading.
- **S03:** an old explicit reading checkpoint → suggested revisit (planning heuristic).
- **S04:** saved reading checkpoint with insufficient assessment evidence → reviewed practice, not a confident weakness diagnosis.
- **S05:** explicitly mapped, unstarted resource → start chapter.
- **S06:** no matching saved material → find material in the subject-filtered resource pack.
- **S07:** sufficient reviewed evidence above the foundation threshold → missed-question review or further practice.
- **S08:** only whole-subject notes available → locate the chapter in the original; do not claim every chapter has been read.

Rules use `src/lib/expert/policy.js`: currently minimum 5 distinct answers, foundation threshold 50%, further-practice target 80%, revisit interval 3 days. These are **project heuristics pending academic review**, not calibrated mastery or forgetting-rate claims.

Canonical option indices, learner ID, source/question identity, current content version and unit/course/curriculum mapping are saved. Inference recomputes correctness against the current reviewed key; it does not trust a stored correctness flag. Retakes replace prior responses without increasing distinct-question count. Duplicate copies and conflicting answer keys are handled conservatively. Edits, review-status withdrawal, reassignment and wrong-curriculum/learner evidence cannot silently legitimize stale answers.

**Not enabled:** prerequisite diagnosis for sixth-semester subjects; there is no academically approved prerequisite map. No imported/generated content is automatically reviewed. Written self-review and AI/legacy quizzes remain separate. Old sixth-semester quiz history without the new evidence metadata remains history, not retroactively invented diagnostic evidence. The existing DBMS topic engine stays separate.

## Verification scope

- `npm test`: **252 automated checks** (existing 226 plus 26 semester-guide/pack checks). Includes all original-file size/SHA-256 checks, all text-part coverage/limits, safe URLs, reviewed-evidence gates, stale/duplicate/conflicting answers, policy priorities and broad-note boundaries.
- **33 real-browser semester workflow checks:** actual supplied resources saved across all six subjects; original PDF range request; reading persistence; conservative question discovery; real UI question curation, quiz submission, saved canonical evidence, explained foundation recommendation, reload, answer-guide editing invalidation and 320/390/768/1440px layouts. Synthetic, explicitly labeled QA MCQs were entered through the real UI solely to exercise scoring. This is NOT faculty validation of the source content.
- **9 extra checks:** real large-resource part selection, unsaved-edit lock, reopen-without-overwriting edits, real backup serialization/restoration of resource references and the new evidence schema, reduced motion, mobile layout and error handling. The catalog network failure was deliberately injected. The backup evidence serialization fixture was synthetic, not academic evidence.
- Existing **17-check DBMS/written-practice browser regression** passed, including real upload and persistence, reviewed-only gates, inference, stale evidence and scope separation.
- Existing **8-check invalid-file/unconfigured-provider browser regression** passed: unsupported, renamed, corrupt, oversize, blank and empty files, plus no accidental DBMS classification from a browse filter.
- Production build passed. Actual earlier InetAddress PDF upload/save/reload at 390px passed with the file's actual **8 physical pages**. The supplied pasted transcript said 7; the real binary's page tree reports 8, so the running extraction report uses 8 rather than fabricating agreement.
- No uncaught application browser errors or AI-inference requests in the core workflow tests. Existing provider-routing tests use mocked provider responses; **no live Gemini/Groq inference has been verified**.
- The public Cloudflare HTTPS landing, 114-item catalog and provider-status endpoint were checked. The preview opens the actual production build, not a standalone mockup.

Test artifacts are under `docs/qa/semester6`. Not every page was manually read, not every source program compiled, and not every subject's full assessment flow academically validated. Early harness assertions that raced asynchronous document loading were corrected to wait for persisted evidence to render; the final workflow passed. A temporary JSX link syntax error was fixed and the production build rerun successfully.

## Start locally

Use Node 20.19+ or a compatible recent Node release:

```sh
npm ci
npm test
npm run dev -- --host 0.0.0.0
```

Production-like local preview:

```sh
npm run build
npm run preview -- --port 5174
```

The ZIP includes the complete `public/semester6` pack. Do not omit that folder when building or deploying. Dependencies, build output and actual environment-secret files are excluded from the source ZIP.

Gemini/Groq controls and routes remain enabled. Set keys privately in the server environment or `.env.local` using `.env.example`, then restart the server. Do not use `VITE_` credential variables, paste keys into chat, store them in browser backups, or publish `.env.local`. Test live inference separately. A public unauthenticated prototype is not a safe production API-key service.

## What still requires the user / supervisor

1. **Live API tests:** privately configure Gemini/Groq and test the desired models, quotas and errors. No credentials were available in this session.
2. **Supabase Free project access:** connect Auth, private Storage and PostgreSQL; implement server-enforced ownership/RLS, role-controlled review, server-side scoring and controlled local-data migration; test two real users and cross-device persistence. The existing SQL file is a proposal, not an applied or tested Supabase migration. No Supabase project was provisioned or connected; no paid plan is needed/authorized for the current development choice.
3. **Academic review:** confirm the supplied earlier syllabus applies to your cohort; approve answer keys, questions, chapter mapping, thresholds and any prerequisite graph. Review the OCR flags, especially code/formulas. Uploading an entire semester is not academic validation.
4. **Deployment:** choose a durable host and permissions for sharing course files. The Cloudflare quick tunnel is temporary/public and depends on this process remaining running; it is not permanent hosting or real student authentication. Resume/check a paused free Supabase project before a demonstration, and keep backups; no inactivity bypass or guaranteed uptime is implemented.

Local profiles/admin, storage and grading are still a prototype, not secure shared student accounts. Fresh browsers/origins have separate private local workspaces. Workspace backups retain prepared original-file references, **not a second embedded 448 MB copy of the static pack**; keep/distribute the pack with the app. Browser quota can still limit many imported documents or long histories; backup before changing hosts. Other semesters can be populated later through existing uploads and organization controls without starting over.
