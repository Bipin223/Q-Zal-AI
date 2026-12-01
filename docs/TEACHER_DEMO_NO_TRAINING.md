# Q-Zal AI — no-training demonstration

## Start locally (most reliable for an assessment)
Use Node 22 or newer. Run `npm ci`, then `npm run dev -- --host 0.0.0.0`.
Open the localhost address printed by Vite. Enter the local-admin test workspace,
then open Progress → How the expert system works (`/expert-demo`).
The local-admin shortcut is not secure authentication; do not use it as production access control.
No provider keys are needed for this demonstration. Optional AI features still require server configuration.

## Two-minute demonstration
1. Reasoning → Weak topic: show 2/6 correct, 33%, R03, and its conditions.
2. Change one wrong-answer switch to correct: show how the recommendation changes.
3. Prerequisite gap: show higher-priority R01 and the prerequisite explanation.
4. Material relevance: search normalization, then transaction atomicity rollback.
5. Search xyzunmatchedtoken: no result is invented.
6. Run checks → execute the 20 checks, then export the JSON evidence.

The illustrative examples live only in component memory and do not modify a learner's attempts, bank, materials, or history. Their reference clock is fixed for reproducibility. Reloading resets the demo.

## Actual algorithms and files
- `src/lib/expert/grading.js`: deterministic answer-key grading.
- `src/lib/expert/engine.js`: validate provenance and versions, latest distinct response per item, topic facts, single-pass condition evaluation, highest-priority selection, stable rule-ID tie-break and trace. Do not describe it as a trained model or full multi-step forward-chaining engine.
- `src/lib/expert/knowledge.js` + `policy.js`: explicit, versioned topic knowledge and provisional thresholds.
- `src/lib/expert/retrieval.js`: lowercase/stop-word tokenization, normalized TF, smoothed IDF `ln((N+1)/(df+1))+1`, cosine similarity, positive-overlap filtering, stable document-ID tie-break. Title/course and up to 100,000 body characters are indexed. Building corpus statistics is not supervised model training.
- `src/lib/expert/demo.js`: isolated synthetic fixtures and live functional checks using those production functions.

## Reproduce verification
```
npm run test:demo
npm run test:core
npm run test:library
npm run test:planner
npm run test:providers
npm run build
```
The new Node demo test replaces fetch with a throwing stub while evaluating all scenarios and checks: expected provider/network fetch count is zero. Provider-routing regression tests mock upstream services and do not incur charges. The app's global provider-status GET `/api/models` is separate from expert reasoning; it is not an upstream AI inference call.

## Scope and limitations
- Current starter bank: 96 sample MCQs, 16 topics, 9 expert rules (DBMS plus Java starter scope); these counts are shown from code, not invented evaluation results.
- Starter questions are not faculty-reviewed; successful software tests do not establish educational validity. Review and topic mapping must be obtained before claiming a reviewed diagnostic bank.
- Rules/thresholds are documented project heuristics, not validated measures of mastery.
- Relevance scores measure token similarity, not factual correctness, confidence, or mastery. Synonyms and OCR errors can reduce quality.
- Manual reading completion does not add practice points.
- No model training is added. No examination prediction, unrestricted written-answer correctness grading, or demonstrated learning-gain claims.
- Browser records and local-admin identity are not tamper-proof exam records. SQLite persistence and secure shared authentication remain planned.
- Existing optional Gemini/Groq/OpenRouter services are retained; they do not choose these expert decisions. No provider keys are shipped in the source ZIP.

## Explain to the teacher
“Our core computes practice facts and evaluates explicit prioritized rules. Local text retrieval uses TF-IDF and cosine similarity. We demonstrate the actual functions without trained models, and show their outputs, traces, tests and limitations. AI is optional supporting assistance.”
