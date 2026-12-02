/**
 * Skors — Grading engine
 *
 * Single American grading authority. All letter/pass/fail decisions are
 * derived here from raw score and total points possible. No caller-supplied
 * letter/passed/level is ever trusted — they are always re-derived.
 *
 * Grading scale (American authority):
 *   fail  < 70  -> F
 *   C     70-79 -> C
 *   B     80-89 -> B
 *   A     90-100 -> A
 *
 * Percent is rounded to 2 decimal places.
 * passed = percent >= 70
 */

/**
 * Compute raw score, percent, letter band, and pass/fail from points earned
 * and total points possible.
 *
 * @param {number} pointsEarned - Points the student earned (0 to totalPointsPossible)
 * @param {number} totalPointsPossible - Total points possible on the assignment (> 0)
 * @returns {{raw: number, percent: number, letter: string, passed: boolean}}
 * @throws {Error} If totalPointsPossible is not a positive finite number
 * @throws {Error} If pointsEarned is negative or exceeds totalPointsPossible
 */
export function gradeFromRaw(pointsEarned, totalPointsPossible) {
  if (!Number.isFinite(totalPointsPossible) || totalPointsPossible <= 0) {
    throw new Error('totalPointsPossible must be a positive finite number');
  }
  if (!Number.isFinite(pointsEarned) || pointsEarned < 0) {
    throw new Error('pointsEarned must be a non-negative finite number');
  }
  if (pointsEarned > totalPointsPossible) {
    throw new Error('pointsEarned cannot exceed totalPointsPossible');
  }

  const raw = pointsEarned;
  const percent = Math.round((pointsEarned / totalPointsPossible) * 10000) / 100;

  let letter;
  let passed;

  if (percent < 70) {
    letter = 'F';
    passed = false;
  } else if (percent < 80) {
    letter = 'C';
    passed = true;
  } else if (percent < 90) {
    letter = 'B';
    passed = true;
  } else {
    letter = 'A';
    passed = true;
  }

  return { raw, percent, letter, passed };
}

/**
 * Return the points assigned to a single question from the points-per-question map.
 *
 * @param {Record<string, number>} pointsPerQuestion - Map of question id to point value
 * @param {string} questionId - The question id to look up
 * @returns {number} The points for that question, or 0 if not found
 */
export function pointsForQuestion(pointsPerQuestion, questionId) {
  if (!pointsPerQuestion || typeof pointsPerQuestion !== 'object') {
    return 0;
  }
  const value = pointsPerQuestion[questionId];
  return Number.isFinite(value) ? value : 0;
}
