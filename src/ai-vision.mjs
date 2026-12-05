/**
 * Skorz — AI vision pure helpers (Slice 2, math final-answer grading).
 *
 * Why this exists: cloud AI vision proposes math final answers from a
 * captured frame. These pure helpers build the vision prompt and parse the
 * structured vision response into proposal inputs (raw points + comments).
 */

const CONFIDENCE_THRESHOLD = 0.7;

/**
 * Build the math final-answer vision prompt from the assignment + frame meta.
 * @param {{ assignment?: object, frameMeta?: { durationSeconds?: number, sampledTimes?: number[] } }} params
 * @returns {string}
 */
export function buildMathVisionPrompt({ assignment = {}, frameMeta = {} } = {}) {
  const parts = [];
  parts.push('You are an AI assistant that extracts a students final answer from a math worksheet photograph.');
  parts.push(`Assignment: ${assignment.name || ''}`.trim());
  if (assignment.subject) parts.push(`Subject: ${assignment.subject}`);
  if (assignment.gradeLevel) parts.push(`Grade level: ${assignment.gradeLevel}`);
  parts.push(`Total points possible: ${assignment.totalPointsPossible ?? 0}`);
  const qps = assignment.pointsPerQuestion || {};
  for (const [qId, pts] of Object.entries(qps)) {
    parts.push(`Question ${qId}: ${pts} point(s)`);
  }
  if (assignment.answerKeyText) parts.push(`Answer key: ${assignment.answerKeyText}`);
  const times = frameMeta.sampledTimes || [];
  if (times.length) parts.push(`Frame sample times (seconds): ${times.join(', ')}`);
  parts.push('Respond with ONLY a JSON object of the form {"answers":[{"questionId":"<id>","answer":<number|null>,"confidence":<0-1>}]}');
  return parts.join('\n');
}

/**
 * Parse a raw AI vision response (JSON string) into proposal inputs.
 * @param {string} rawText - Raw text from the vision client (JSON expected).
 * @param {{ pointsPerQuestion?: Record<string, number>, questionIds?: string[], totalPointsPossible?: number }} opts
 * @returns {{ rawPointsEarned: number, answers: Array, perQuestion: Record<string, object>, needsReview: boolean }}
 */
export function parseVisionResponse(rawText, { pointsPerQuestion = {}, questionIds = [], totalPointsPossible } = {}) {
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
  let needsReview = false;
  const ids = questionIds && questionIds.length ? questionIds : Object.keys(pointsPerQuestion || {});
  for (const qId of ids) {
    const a = byId.get(String(qId));
    const pts = pointsPerQuestion[qId] || 0;
    const conf = a && Number(a.confidence);
    const answer = a ? Number(a.answer) : null;
    const confOk = conf != null && Number.isFinite(conf) && conf >= CONFIDENCE_THRESHOLD;
    const answerOk = answer != null && Number.isFinite(answer);
    if (!a || !answerOk) {
      needsReview = true;
      perQuestion[qId] = { pointsEarned: 0, confidence: conf ?? 0, needsReview: true };
      continue;
    }
    if (!confOk) needsReview = true;
    const earned = answer > 0 ? pts : 0;
    rawPointsEarned += earned;
    perQuestion[qId] = { pointsEarned: earned, confidence: conf, needsReview: !confOk };
  }
  if (ids.length === 0) needsReview = true;
  return { rawPointsEarned, answers, perQuestion, needsReview };
}
