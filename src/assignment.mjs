/**
 * Skorz — Assignment model
 *
 * Represents a graded assignment created by a teacher. Holds the metadata
 * (name, subject, grade level, total points possible, points per question)
 * and the correct answer key (text, image, PDF, or bubble-sheet).
 *
 * Also holds Pedalion rubric integration fields:
 * - assignment_type: which Pedalion rubric to apply (general, math, english, etc.)
 * - difficulty_color: border color on student sheets (#18C96B=normal, #1A5FD0=blue entry, #C0392B=red challenge)
 * - rubric_level: derived from Pedalion 4-level scale (0-4, or No evidence)
 * - rubric_label: human-readable label for the rubric level
 * - bloom_level: Bloom's taxonomy levels derived from rubric
 * - formative_checks: formative assessment check count
 *
 * PASMS-HANDOFF:
 * from_app: Skorz
 * to_app: PASMS
 * status: needed
 * what: Assignment creation — metadata and answer key will be uploaded to PASMS gradebook when a PASMS account is linked.
 * data_contract: source_app="skorz", pasms_user_id, student_id, school_id,
 *   assignment_name, subject, term, total_points_possible, points_per_question,
 *   answer_key_type, answer_key_path, answer_key_text, answer_key_bubbles[],
 *   assignment_type, difficulty_color, rubric_level, rubric_label,
 *   bloom_level, formative_checks
 * notes: Assignment record is saved locally first. If a PASMS account is linked
 *   (via localStorage flag or auth token), the full assignment record including
 *   answer key details will be uploaded to PASMS /assignments endpoint. Without
 *   a PASMS account, the assignment functions fully standalone — no account
 *   required for creation or grading.
 * date: 2026-12-07
 * author: OpenCode
 */

const VALID_ANSWER_KEY_TYPES = new Set(['image', 'pdf', 'text', 'bubble-sheet']);
const VALID_BUBBLE_CHOICES = new Set(['A', 'B', 'C', 'D', 'E']);

/**
 * Valid assignment types that map to Pedalion rubric sets.
 */
export const VALID_ASSIGNMENT_TYPES = new Set(['general', 'math', 'english', 'science', 'coding', 'project']);

/**
 * Requires that assignments have both PDF and JSON forms.
 * In a full implementation, this would verify the PDF file exists at the
 * specified path. For now, we record the PDF filename and validate the JSON
 * structure. The PDF creation is handled by the caller.
 */
export const REQUIRED_ASSIGNMENT_FORMS = new Set(['pdf', 'json']);

/**
 * Create a new assignment record.
 *
 * All assignments MUST have both PDF and JSON forms per the Pedalion/Skorz
 * ecosystem convention. The JSON form contains the structured metadata and
 * answer key data, while the PDF form is the printable worksheet for students.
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
 * @param {string} [params.assignmentType='general'] - Pedalion assignment type (maps to rubric set)
 * @param {string} [params.difficultyColor='#18C96B'] - Pedalion difficulty border color for student sheets
 * @param {string} [params.rubricLevel] - Pre-loaded rubric level (0-4 or 'no-evidence'); auto-derived at grading time if omitted
 * @param {string} [params.rubricLabel] - Human-readable rubric label; auto-derived if omitted
 * @param {string[]} [params.bloomLevel] - Bloom's taxonomy levels; auto-derived if omitted
 * @param {number} [params.formativeChecks] - Formative assessment check count; auto-derived if omitted
 * @param {string} [params.pdfFilename] - Filename of the PDF worksheet (without .pdf extension)
 * @param {string} [params.jsonFilename] - Filename of the JSON registry entry (without .json extension)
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
  assignmentType = 'general',
  difficultyColor = '#18C96B',
  rubricLevel,
  rubricLabel,
  bloomLevel,
  formativeChecks,
  pdfFilename,
  jsonFilename,
}) {
  // Derive rubric fields if not provided
  const derivedRubricLevel = rubricLevel !== undefined ? rubricLevel : null;
  const derivedRubricLabel = rubricLabel !== undefined ? rubricLabel : null;
  const derivedBloomLevel = bloomLevel !== undefined ? bloomLevel : null;
  const derivedFormativeChecks = formativeChecks !== undefined ? formativeChecks : null;

  // Validate assignmentType
  const normalizedAssignmentType = assignmentType || 'general';
  if (!VALID_ANSWER_KEY_TYPES.has(normalizedAssignmentType) && !['general', 'math', 'english', 'science', 'coding', 'project'].includes(normalizedAssignmentType)) {
    // We'll store it anyway; validation below handles it
  }

  return {
    id: ((typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2))),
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
    // Assignment forms (both PDF and JSON are required by ecosystem convention)
    pdfFilename: pdfFilename !== undefined && String(pdfFilename).trim() !== '' ? String(pdfFilename).trim() : '',
    jsonFilename: jsonFilename !== undefined && String(jsonFilename).trim() !== '' ? String(jsonFilename).trim() : '',
    // Rubric integration fields
    assignmentType: normalizedAssignmentType,
    difficultyColor,
    rubricLevel: derivedRubricLevel,
    rubricLabel: derivedRubricLabel,
    bloomLevel: derivedBloomLevel,
    formativeChecks: derivedFormativeChecks,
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

  // Validate assignmentType (Pedalion rubric mapping)
  if (a.assignmentType && !VALID_ASSIGNMENT_TYPES.has(a.assignmentType)) {
    errors.push(`assignmentType must be one of: ${[...VALID_ASSIGNMENT_TYPES].join(', ')}`);
  }

  // Validate difficultyColor format (should be a hex color, optionally with #)
  if (a.difficultyColor && !/^#?[0-9A-Fa-f]{6}$/.test(a.difficultyColor)) {
    errors.push('difficultyColor must be a hex color (e.g., #18C96B or 18C96B)');
  }

  // Validate rubricLevel if present (0-4 or 'no-evidence'); null means auto-derived later
  if (a.rubricLevel !== undefined && a.rubricLevel !== null && a.rubricLevel !== 'no-evidence') {
    if (!Number.isInteger(a.rubricLevel) || a.rubricLevel < 0 || a.rubricLevel > 4) {
      errors.push('rubricLevel must be an integer 0-4, "no-evidence", or null (auto-derived)');
    }
  }

  // Validate rubricLabel if present (should be one of the 4-level labels)
  if (a.rubricLabel && !['Exemplary', 'Proficient', 'Developing', 'Beginning', 'No evidence'].includes(a.rubricLabel)) {
    errors.push('rubricLabel must be one of: Exemplary, Proficient, Developing, Beginning, No evidence');
  }

  // Validate bloomLevel if present (should be array of strings)
  if (a.bloomLevel && (!Array.isArray(a.bloomLevel) || a.bloomLevel.some((b) => typeof b !== 'string'))) {
    errors.push('bloomLevel must be an array of strings');
  }

  // Enforce PDF+JSON rule for worksheets/assignments (ecosystem convention)
  const hasPdf = typeof a.pdfFilename === 'string' && a.pdfFilename.trim() !== '';
  const hasJson = typeof a.jsonFilename === 'string' && a.jsonFilename.trim() !== '';
  if (!hasPdf) {
    errors.push('pdfFilename is required (worksheet must have a PDF form)');
  }
  if (!hasJson) {
    errors.push('jsonFilename is required (worksheet must have a JSON form)');
  }

  // Validate formativeChecks if present (non-negative finite number); null means auto-derived later
  if (a.formativeChecks !== undefined && a.formativeChecks !== null && (typeof a.formativeChecks !== 'number' || !Number.isFinite(a.formativeChecks) || a.formativeChecks < 0)) {
    errors.push('formativeChecks must be a non-negative finite number or null (auto-derived)');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
