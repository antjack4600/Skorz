/**
 * Skorz — AI writing pure helpers (Slice 4, English writing / non-math grading).
 *
 * Why this exists: AI rubric-based grading for English writing on known
 * Pedalion assignments. The preloaded rubric from the assignment is the
 * rubric source; AI proposes points, teacher confirms, gradeFromRaw final.
 */

const CONFIDENCE_THRESHOLD = 0.7;

/**
 * Whether an assignment is "known" (Pedalion-produced, preloaded) and thus
 * eligible for AI grading in this iteration. Unknown assignments are not
 * AI-graded (manual/teacher-only path).
 *
 * @param {Object|undefined} assignment
 * @returns {boolean}
 */
export function isKnownAssignment(assignment) {
  return !!(assignment && (assignment.pedalionWorksheetId || assignment.known === true));
}

/**
 * Build the writing-scoring vision/prompt from the assignment + student writing.
 * @param {{ assignment?: object, studentWriting?: string }} params
 * @returns {string}
 */
export function buildWritingPrompt({ assignment = {}, studentWriting = '' } = {}) {
  const parts = [];
  parts.push('You are an AI assistant that scores a students English writing against the assignment rubric.');
  parts.push(`Assignment: ${assignment.name || ''}`.trim());
  if (assignment.subject) parts.push(`Subject: ${assignment.subject}`);
  if (assignment.totalPointsPossible) parts.push(`Total points possible: ${assignment.totalPointsPossible}`);
  if (assignment.rubric) parts.push(`Rubric: ${assignment.rubric}`);
  if (assignment.questionText) parts.push(`Question: ${assignment.questionText}`);
  parts.push(`Student writing: ${studentWriting || '(no writing captured)'}`);
  parts.push('Respond with ONLY a JSON object of the form {"answers":[{"questionId":"<id>","score":<number|null>,"confidence":<0-1>}]}');
  return parts.join('\n');
}

/**
 * Parse a raw AI writing response (JSON string) into proposal inputs.
 * @param {string} rawText - Raw text from the AI (JSON expected).
 * @param {{ pointsPerQuestion?: Record<string, number>, questionIds?: string[], rubric?: string }} opts
 * @returns {{ rawPointsEarned: number, answers: Array, perQuestion: Record<string, object>, needsReview: boolean }}
 */
export function parseWritingResponse(rawText, { pointsPerQuestion = {}, questionIds = [], rubric } = {}) {
  let payload = null;
  try {
    const cleaned = String(rawText).replace(/```json/gi, '').replace(/```/g, '').trim();
    payload = JSON.parse(cleaned);
  } catch {
    return { rawPointsEarned: 0, answers: [], perQuestion: {}, needsReview: true, parseError: true };
  }
  const answers = Array.isArray(payload?.answers) ? payload.answers : [];
  const byId = new Map();
  for (const a of answers) byId.set(String(a?.questionId), a);
  let rawPointsEarned = 0;
  const perQuestion = {};
  let needsReview = !rubric;
  const ids = questionIds && questionIds.length ? questionIds : Object.keys(pointsPerQuestion || {});
  for (const qId of ids) {
    const a = byId.get(String(qId));
    const pts = pointsPerQuestion[qId] || 0;
    const conf = a ? Number(a.confidence) : NaN;
    const score = a ? Number(a.score) : NaN;
    const confOk = Number.isFinite(conf) && conf >= CONFIDENCE_THRESHOLD;
    const scoreOk = Number.isFinite(score);
    if (!a || !scoreOk || !confOk) needsReview = true;
    const earned = scoreOk && score > 0 ? Math.min(score, pts) : 0;
    rawPointsEarned += earned;
    perQuestion[qId] = { pointsEarned: earned, confidence: Number.isFinite(conf) ? conf : 0, needsReview: !confOk };
  }
  if (ids.length === 0) needsReview = true;
  return { rawPointsEarned, answers, perQuestion, needsReview };
}
