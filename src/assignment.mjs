/**
 * Skorz — Assignment model
 *
 * Represents a graded assignment created by a teacher. Holds the metadata
 * (name, subject, grade level, total points possible, points per question)
 * and the correct answer key (text, image, PDF, or bubble-sheet).
 *
 * Valid answers for answerKeyType: 'image' | 'pdf' | 'text' | 'bubble-sheet'
 */

const VALID_ANSWER_KEY_TYPES = new Set(['image', 'pdf', 'text', 'bubble-sheet']);
const VALID_BUBBLE_CHOICES = new Set(['A', 'B', 'C', 'D', 'E']);

/**
 * Create a new assignment record.
 *
 * @param {Object} params
 * @param {string} params.name - Assignment name
 * @param {string} params.subject - Subject (e.g. 'Mathematics')
 * @param {string} params.gradeLevel - Grade level (e.g. '5')
 * @param {number} params.totalPointsPossible - Total points possible (> 0)
 * @param {Record<string, number>} params.pointsPerQuestion - Map of question id to point value
 * @param {'image'|'pdf'|'text'|'bubble-sheet'} params.answerKeyType - Type of answer key
 * @param {string} params.answerKeyPath - Local file path to the answer key
 * @param {string} params.answerKeyText - OCR-extracted or typed correct answers
 * @param {Record<string, string>} [params.answerKeyBubbles] - Detected bubble letters for bubble-sheet keys
 * @returns {Object} Assignment record with id and createdAt
 */
export function createAssignment({
  name,
  subject,
  gradeLevel,
  totalPointsPossible,
  pointsPerQuestion,
  answerKeyType,
  answerKeyPath,
  answerKeyText,
  answerKeyBubbles,
}) {
  return {
    id: (Date.now().toString(36) + Math.random().toString(36).slice(2)),
    name,
    subject,
    gradeLevel,
    totalPointsPossible,
    pointsPerQuestion: pointsPerQuestion || {},
    answerKeyType,
    answerKeyPath,
    answerKeyText,
    answerKeyBubbles: answerKeyBubbles || {},
    createdAt: new Date().toISOString(),
  };
}

/**
 * Validate an assignment record. Returns { valid, errors }.
 *
 * @param {Object} a - Assignment record
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateAssignment(a) {
  const errors = [];

  if (!a || typeof a !== 'object') {
    return { valid: false, errors: ['assignment is required'] };
  }

  if (!a.name || String(a.name).trim() === '') {
    errors.push('name is required');
  }

  if (!a.subject || String(a.subject).trim() === '') {
    errors.push('subject is required');
  }

  if (!a.gradeLevel || String(a.gradeLevel).trim() === '') {
    errors.push('gradeLevel is required');
  }

  if (!Number.isFinite(a.totalPointsPossible) || a.totalPointsPossible <= 0) {
    errors.push('totalPointsPossible must be a positive number');
  }

  const questionPoints = a.pointsPerQuestion && typeof a.pointsPerQuestion === 'object'
    ? Object.values(a.pointsPerQuestion)
    : [];
  if (questionPoints.length === 0) {
    errors.push('at least one question is required');
  }
  if (questionPoints.some((points) => !Number.isFinite(points) || points < 0)) {
    errors.push('question points must be non-negative finite numbers');
  }

  if (!VALID_ANSWER_KEY_TYPES.has(a.answerKeyType)) {
    errors.push(`answerKeyType must be one of ${[...VALID_ANSWER_KEY_TYPES].join(', ')}`);
  }

  const hasAnswerKeyFile = Boolean(a.answerKeyPath && String(a.answerKeyPath).trim());
  const hasTypedTextKey = a.answerKeyType === 'text' && String(a.answerKeyText || '').trim() !== '';
  if (a.answerKeyType === 'text' && !hasAnswerKeyFile && !hasTypedTextKey) {
    errors.push('Provide a text answer key or select an answer key file');
  } else if (['image', 'pdf'].includes(a.answerKeyType) && !hasAnswerKeyFile) {
    errors.push('answerKeyPath is required for image and PDF keys');
  }

  if (a.answerKeyType === 'bubble-sheet') {
    const questionIds = Object.keys(a.pointsPerQuestion || {});
    const bubbles = a.answerKeyBubbles || {};
    if (questionIds.length > 50) {
      errors.push('bubble-sheet assignments support up to 50 questions');
    }
    if (questionIds.some((id) => !VALID_BUBBLE_CHOICES.has(bubbles[id]))) {
      errors.push('Select an answer-key bubble from A to E for every question');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
