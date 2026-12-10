/**
 * Skorz — Open math + QR helpers (Slice 5).
 *
 * Open math: AI grading for assignments without a known answer key (physics,
 * calculus, derivation-style reasoning). AI proposes from the work shown;
 * teacher reviews/confirms; gradeFromRaw final.
 *
 * QR resolution: QR payloads from physical worksheets encode a Pedalion
 * worksheet id (+ open-math flag); resolved against preloaded Pedalion data.
 */

const CONFIDENCE_THRESHOLD = 0.7;

/**
 * Whether an assignment is an open-math assignment (no known answer key).
 * @param {Object|undefined} assignment
 * @returns {boolean}
 */
export function isOpenMathAssignment(assignment) {
  return !!(assignment && assignment.openMath === true);
}

/**
 * Build the open-math scoring prompt. No answer key is embedded.
 * @param {{ assignment?: object, frameMeta?: { sampledTimes?: number[] } }} params
 * @returns {string}
 */
export function buildOpenMathPrompt({ assignment = {}, frameMeta = {} } = {}) {
  const parts = [];
  parts.push('You are an AI assistant that scores a students math reasoning/derivation work. No known answer key is used.');
  parts.push(`Assignment: ${assignment.name || ''}`.trim());
  if (assignment.subject) parts.push(`Subject: ${assignment.subject}`);
  if (assignment.openMath) parts.push('Open math assignment: no known answer key; score the reasoning shown.');
  if (assignment.totalPointsPossible) parts.push(`Total points possible: ${assignment.totalPointsPossible}`);
  const qps = assignment.pointsPerQuestion || {};
  for (const [qId, pts] of Object.entries(qps)) {
    parts.push(`Question ${qId}: ${pts} point(s)`);
  }
  const times = frameMeta.sampledTimes || [];
  if (times.length) parts.push(`Frame sample times (seconds): ${times.join(', ')}`);
  parts.push('Respond with ONLY a JSON object of the form {"answers":[{"questionId":"<id>","score":<number|null>,"confidence":<0-1>}]}');
  return parts.join('\n');
}

/**
 * Parse a raw open-math AI response into proposal inputs.
 * Low confidence (or missing) → needsReview for teacher.
 * @param {string} rawText - Raw text from the AI (JSON expected).
 * @param {{ pointsPerQuestion?: Record<string, number>, questionIds?: string[] }} opts
 * @returns {{ rawPointsEarned: number, answers: Array, perQuestion: Record<string, object>, needsReview: boolean }}
 */
export function parseOpenMathResponse(rawText, { pointsPerQuestion = {}, questionIds = [] } = {}) {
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

/**
 * Parse a QR code payload (JSON string) into { worksheetId, openMath?, rubric?, answerKey? }.
 * @param {string} text - QR content (JSON expected).
 * @returns {object|null}
 */
export function parseQrPayload(text) {
  const cleaned = String(text || '').trim();
  // URL form (QR chooser link): https://.../worksheet-scan.html?id=100001&worksheetId=100001&source=pedalion
  try {
    const u = new URL(cleaned);
    const worksheetId = String(u.searchParams.get('worksheetId') || u.searchParams.get('id') || u.searchParams.get('worksheet_id') || u.searchParams.get('assignmentId') || '');
    if (worksheetId) {
      const openMath = (u.searchParams.get('openMath') || '').toLowerCase() === 'true';
      return { worksheetId, openMath, source: u.searchParams.get('source') || undefined, url: cleaned };
    }
  } catch { /* not a URL */ }
  try {
    const payload = JSON.parse(cleaned);
    if (typeof payload === 'string' || typeof payload === 'number') {
      const worksheetId = String(payload).trim();
      if (worksheetId) return { worksheetId, openMath: false };
    } else if (payload && typeof payload === 'object') {
      const worksheetId = String(payload?.worksheetId || payload?.assignmentId || payload?.id || payload?.worksheet_id || '');
      if (worksheetId) return { worksheetId, openMath: payload?.openMath === true, rubric: payload?.rubric, answerKey: payload?.answerKey, url: payload?.url };
    }
  } catch {
    // bare numeric/slug id
  }
  if (/^[A-Za-z0-9_-]{1,64}$/.test(cleaned)) return { worksheetId: cleaned, openMath: false };
  return null;
}

/**
 * Resolve a known assignment from preloaded Pedalion data by QR worksheet id.
 * @param {Array|Object} preloaded - Preloaded Pedalion assignments.
 * @param {object|null} qr - Parsed QR payload.
 * @returns {object|null}
 */
export function resolveKnownAssignment(preloaded, qr) {
  const worksheetId = qr?.worksheetId;
  if (!worksheetId) return null;
  const list = Array.isArray(preloaded) ? preloaded : (preloaded ? [preloaded] : []);
  return list.find((a) => String(a?.worksheetId || a?.id || '') === worksheetId) || null;
}
