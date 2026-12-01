# Q-ZAL — current product direction

This statement reflects the user's latest clarification and confirms Q-ZAL as a sixth-semester BCA project intended to become a study platform, not only a standalone demonstration.

## Intended product

Q-ZAL is the user's **sixth-semester academic project**, intended to become a student study platform with backend-persisted accounts, resources and progress. The user has selected **Supabase Free for development**. No Pro upgrade or paid provisioning is authorized. Supabase integration and project provisioning have NOT been performed by this hardening pass; deployment decisions remain deferred.

Students should study from available learning resources and their own uploads: notes, syllabi, past questions/answers, MCQs and other supported materials. An independent, explainable **rule-based expert system** is the core: it guides study chapter by chapter, uses appropriate reviewed practice evidence and recommends next steps. Gemini, Groq and other external AI assistance remain optional, supplementary tools. No custom model training or fine-tuning is required.

## Current implementation versus intended destination

- **Implemented now:** integrated browser-local materials, physical PDF page references, explicit draft/review separation, MCQ and written practice, saved local evidence, DBMS rule recommendations with traces, syllabus-unit/topic study-path mapping and TF-IDF/cosine retrieval. Optional server-managed AI routes and provider controls are retained.
- **Not yet implemented:** a production backend, real shared student accounts, server-enforced roles, cross-device persistence and a hosted multi-user service. Local profiles and local-admin controls are prototype conveniences, not security boundaries.
- **Academic boundary (updated):** the original topic diagnostic engine remains DBMS-specific. A separate generic sixth-semester chapter guide now uses explicit unit mappings, saved checkpoints and current reviewed source-MCQ evidence across the five supplied taught subjects. No imported content is automatically reviewed; no prerequisite diagnosis or invented Project II rubric is enabled. Java material never becomes DBMS evidence. Questions, keys, thresholds and prerequisite maps still require academic review. See SEMESTER6_RELEASE.md for actual tested coverage.
- **Chapter guidance:** existing unit/topic mapping supports next-step guidance within the implemented scope. Full chapter-by-chapter coverage requires approved syllabus mappings, prerequisites, reviewed questions/keys and suitable resources per chapter; it is not automatically inferred from arbitrary uploads.

## Latest resource integration

The supplied sixth-semester archive is integrated as a deferred 114-file catalog with preserved originals, physical PDF-page references and OCR review warnings. Existing working features were retained. Chapter guidance now covers the provided earlier-curriculum five-subject/41-unit outline; this is not a validated semester-wide assessment knowledge base. Supabase Free remains selected but unconnected.

## Next decisions, after technical hardening

1. Confirm the first officially supported subject/syllabus and chapter mapping; review assessment content and rule policies with the supervisor.
2. Integrate the user-selected Supabase Free project for PostgreSQL, authentication and resource storage after project access is available. Keep migrations/backups portable; no paid upgrade or provisioning without explicit approval.
3. Move persistence behind authenticated APIs, enforce ownership/roles server-side, migrate local data with explicit user control, and rerun multi-user integration/security tests.
4. Verify live Gemini/Groq separately using privately configured server keys. Core expert recommendations must continue to work without them.

## Semester-wise organization clarified

The intended resource/navigation structure is **BCA curriculum → semester → subject → unit/chapter**, across the degree, rather than a DBMS-only product. The app already offers earlier and revised BCA curriculum structures. The user's batch/curriculum version still needs confirmation before expanding academic mappings; this does not block technical work. Trusted materials means the sources a teacher/student explicitly relies on for correct answers, not a requirement to obtain a separate DBMS-only document immediately. Broad resource availability is distinct from reviewed expert-assessment coverage.

## Initial material scope and backend decision

The user currently has sixth-semester resources only. This is enough to begin the resource library and reviewed-content workflow. Other semesters retain the curriculum structure and honest empty states until resources are added; no invented content or diagnostic coverage. Adding later resources must not require rebuilding the app.

Supabase Free is the selected development backend, not Pro. Planned separation: PostgreSQL for curriculum/reviewed assessment/evidence records; Storage for resource files; Auth plus server-enforced ownership and role policies for private student data; independent expert inference; optional Gemini/Groq with server-side keys. Maintain portable SQL migrations and database/file backups. Free-tier inactivity pausing remains an acknowledged limitation; dummy pings are not an uptime guarantee. No Supabase project has been created, no migrations applied, and no app connection established yet.
