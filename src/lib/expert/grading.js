import { questionVersion, eligibleEvidence } from "./questionBank.js";
export function gradeAssessment(
  assessment,
  answers,
  now = Date.now(),
  newId = () => crypto.randomUUID(),
) {
  if (!assessment?.questions?.length || assessment.questions.length > 50)
    throw new Error("Invalid assessment.");
  const rows = assessment.questions.map((q, i) => {
    const selected = Number(answers[i]);
    if (
      answers[i] === undefined ||
      answers[i] === null ||
      answers[i] === "" ||
      !Number.isInteger(selected) ||
      selected < 0 ||
      selected > 3
    )
      throw new Error("Answer every question before submitting.");
    return { q, selected, correct: selected === q.answer };
  });
  const correct = rows.filter((r) => r.correct).length,
    score = Math.round((100 * correct) / rows.length);
  return {
    score,
    correct,
    mistakes: rows
      .filter((r) => !r.correct)
      .map(({ q, selected }) => ({
        id: newId(),
        assessmentId: assessment.id,
        question: q.question,
        yourAnswer: q.options[selected],
        correctAnswer: q.options[q.answer],
        explanation: q.explanation,
        topic: q.topic || assessment.documentTitle,
        topicId: q.topicId || "",
        status: "review",
        note: "",
        createdAt: now,
      })),
    attempt: {
      id: newId(),
      assessmentId: assessment.id,
      title: assessment.title,
      origin: assessment.origin || "legacy",
      learnerId: assessment.learnerId || "",
      sourceResponseEvidence:
        assessment.origin === "source-bank"
          ? rows
              .filter(
                ({ q }) =>
                  q.sourceId && q.sourceQuestionId && q.sourceQuestionVersion,
              )
              .map(({ q, selected }) => ({
                documentId: q.sourceId,
                questionId: q.sourceQuestionId,
                questionVersion: q.sourceQuestionVersion,
                selected: q.optionOrder ? q.optionOrder[selected] : selected,
              }))
          : [],
      score,
      correct,
      total: rows.length,
      createdAt: now,
      responseEvidence:
        assessment.origin === "local-bank"
          ? rows
              .filter(({ q }) => eligibleEvidence(q))
              .map(({ q, selected, correct }) => ({
                questionId: q.bankId,
                questionVersion: q.bankVersion || questionVersion(q),
                topicId: q.topicId,
                selected: q.optionOrder ? q.optionOrder[selected] : selected,
                correct,
              }))
          : [],
    },
  };
}
