/**
 * Skorz — Partial credit resolution helpers (Slice 3).
 *
 * Teacher-decided partial credit: the AI flags an incorrect final answer;
 * the teacher decides whether the student earns partial credit and how much.
 * Below grade 4 the final answer is the only basis, so partial credit is not used.
 */

/**
 * Whether partial credit may be applied for an assignment's grade level.
 * Below grade 4 (elementary-style final-answer-only) -> false.
 * Grade 4 and above -> true.
 *
 * @param {string|number|undefined} gradeLevel
 * @returns {boolean}
 */
export function canUsePartialCredit(gradeLevel) {
  const n = Number(gradeLevel);
  if (!Number.isFinite(n) || n < 4) return false;
  return true;
}

/**
 * Sum teacher-entered partial credit for flagged-incorrect questions.
 * Teachers only; AI never determines partial credit amounts.
 *
 * @param {Object} params
 * @param {string[]} params.incorrectIds - Question IDs flagged incorrect
 * @param {Record<string, number>} [params.teacherPointsById] - Teacher-entered partial points per question
 * @param {Record<string, number>} [params.pointsPerQuestion] - Points possible per question
 * @returns {number} Total teacher-applied partial credit
 */
export function teacherAppliedPoints({ incorrectIds, teacherPointsById = {}, pointsPerQuestion = {} } = {}) {
  const flagged = new Set(incorrectIds || []);
  const perQuestion = pointsPerQuestion || {};
  let total = 0;
  for (const qId of Object.keys(perQuestion)) {
    if (!flagged.has(qId)) continue;
    const granted = Number(teacherPointsById?.[qId]);
    if (!Number.isFinite(granted) || granted <= 0) continue;
    const cap = Number(perQuestion[qId]) || 0;
    total += Math.min(granted, cap);
  }
  return total;
}
