-- PROPOSAL ONLY. Not applied; does not create live authentication/storage.
-- Review hosting, retention, auth integration and ownership policies first.
CREATE TABLE app_user (
 id uuid PRIMARY KEY, email text UNIQUE NOT NULL,
 display_name text NOT NULL, password_hash text,
 role text NOT NULL CHECK (role IN ('student','teacher','admin')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE subject (id text PRIMARY KEY, name text NOT NULL);
CREATE TABLE topic (id text PRIMARY KEY, subject_id text NOT NULL REFERENCES subject(id), name text NOT NULL);
CREATE TABLE topic_prerequisite (
 topic_id text REFERENCES topic(id), prerequisite_id text REFERENCES topic(id),
 PRIMARY KEY(topic_id,prerequisite_id), CHECK(topic_id<>prerequisite_id)
); -- Application validates whole graph for cycles.
CREATE TABLE question (
 id uuid PRIMARY KEY, topic_id text NOT NULL REFERENCES topic(id),
 stem text NOT NULL, options jsonb NOT NULL CHECK(jsonb_array_length(options)=4),
 correct_index integer NOT NULL CHECK(correct_index BETWEEN 0 AND 3),
 explanation text NOT NULL, difficulty text NOT NULL,
 revision integer NOT NULL DEFAULT 1, status text NOT NULL,
 created_by uuid REFERENCES app_user(id), reviewed_by uuid REFERENCES app_user(id)
); -- Do not expose correct_index in pre-submission student API responses.
CREATE TABLE question_revision (
 question_id uuid NOT NULL REFERENCES question(id), revision integer NOT NULL,
 topic_id text NOT NULL REFERENCES topic(id), stem text NOT NULL,
 options jsonb NOT NULL CHECK(jsonb_array_length(options)=4),
 correct_index integer NOT NULL CHECK(correct_index BETWEEN 0 AND 3),
 explanation text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(question_id,revision)
); -- Retain immutable snapshots; enforce no update/delete via migrations and policies.
CREATE TABLE material (
 id uuid PRIMARY KEY, owner_id uuid NOT NULL REFERENCES app_user(id),
 topic_id text REFERENCES topic(id), title text NOT NULL,
 extracted_text text, private_object_key text, visibility text NOT NULL DEFAULT 'private'
);
CREATE TABLE assessment (
 id uuid PRIMARY KEY, owner_id uuid NOT NULL REFERENCES app_user(id), title text NOT NULL,
 origin text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE assessment_question (
 assessment_id uuid REFERENCES assessment(id), question_id uuid REFERENCES question(id),
 question_revision integer NOT NULL, position integer NOT NULL, option_order jsonb NOT NULL,
 PRIMARY KEY(assessment_id,position),
 FOREIGN KEY(question_id,question_revision) REFERENCES question_revision(question_id,revision)
);
CREATE TABLE attempt (
 id uuid PRIMARY KEY, assessment_id uuid NOT NULL REFERENCES assessment(id),
 learner_id uuid NOT NULL REFERENCES app_user(id), submitted_at timestamptz NOT NULL DEFAULT now(),
 score numeric NOT NULL CHECK(score BETWEEN 0 AND 100)
);
CREATE TABLE response (
 attempt_id uuid REFERENCES attempt(id), position integer NOT NULL,
 question_id uuid REFERENCES question(id), question_revision integer NOT NULL,
 selected_original_index integer CHECK(selected_original_index BETWEEN 0 AND 3),
 correct boolean NOT NULL, PRIMARY KEY(attempt_id,position),
 FOREIGN KEY(question_id,question_revision) REFERENCES question_revision(question_id,revision)
); -- Correctness computed server-side from a retained immutable question revision.
CREATE TABLE rule_revision (
 id text NOT NULL, revision integer NOT NULL, conditions jsonb NOT NULL,
 action text NOT NULL, priority integer NOT NULL, reviewed_by uuid REFERENCES app_user(id),
 PRIMARY KEY(id,revision)
);
CREATE TABLE recommendation (
 id uuid PRIMARY KEY, learner_id uuid NOT NULL REFERENCES app_user(id),
 topic_id text REFERENCES topic(id), engine_version text NOT NULL,
 facts jsonb NOT NULL, trace jsonb NOT NULL, generated_at timestamptz NOT NULL DEFAULT now()
);
-- Still required before production: migrations/seed importer; rule/question revision
-- immutability; subject membership; authenticated ownership/role policies or RLS;
-- private file access; sessions; password reset; audited writes; retention and tests.
-- Never store provider API keys in learner tables. Keep them in server env/secrets.

-- Study-library extension proposal. Not applied. Import prototype records only
-- after authenticated ownership, curriculum and examiner review are established.
CREATE TABLE curriculum (
 id text PRIMARY KEY, name text NOT NULL, authority text NOT NULL,
 reference_url text NOT NULL, cohort_note text
);
CREATE TABLE curriculum_course (
 id uuid PRIMARY KEY, curriculum_id text NOT NULL REFERENCES curriculum(id),
 semester integer NOT NULL CHECK(semester BETWEEN 1 AND 8),
 course_code text, name text NOT NULL, elective_slot text,
 UNIQUE(curriculum_id,semester,name)
);
ALTER TABLE material ADD COLUMN curriculum_id text REFERENCES curriculum(id);
ALTER TABLE material ADD COLUMN course_id uuid REFERENCES curriculum_course(id);
ALTER TABLE material ADD COLUMN unit_label text;
ALTER TABLE material ADD COLUMN material_kind text;
ALTER TABLE material ADD COLUMN exam_year_label text;
CREATE TABLE source_question (
 id uuid PRIMARY KEY, material_id uuid NOT NULL REFERENCES material(id),
 kind text NOT NULL CHECK(kind IN ('mcq','brief','short','long')),
 stem text NOT NULL, unit_label text, locator text, marks numeric,
 exam_year_label text, options jsonb, correct_index integer,
 answer_guide text, review_status text NOT NULL,
 reviewed_by uuid REFERENCES app_user(id), version text NOT NULL
); -- Require human review; MCQ keys/answer guides are withheld before submission.
CREATE TABLE reading_checkpoint (
 id uuid PRIMARY KEY, learner_id uuid NOT NULL REFERENCES app_user(id),
 material_id uuid NOT NULL REFERENCES material(id),
 status text NOT NULL CHECK(status IN ('not-started','reading','read','revised')),
 last_page integer NOT NULL DEFAULT 0, total_pages integer NOT NULL DEFAULT 0,
 bookmark text, updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(learner_id,material_id)
); -- History belongs to separate learner-owned events; reset does not delete grades.
CREATE TABLE written_practice (
 id uuid PRIMARY KEY, learner_id uuid NOT NULL REFERENCES app_user(id),
 source_question_id uuid NOT NULL REFERENCES source_question(id), question_version text NOT NULL,
 response text NOT NULL, status text NOT NULL CHECK(status IN ('draft','self-reviewed','teacher-graded')),
 teacher_id uuid REFERENCES app_user(id), teacher_score numeric,
 updated_at timestamptz NOT NULL DEFAULT now()
); -- Self-review is never converted to objective mastery automatically.
