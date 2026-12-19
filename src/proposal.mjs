/**
 * Skorz — Grading proposal engine
 *
 * Compares student work against the assignment's answer key and proposes
 * a raw score, percent, letter band, and per-question correctness. The
 * proposal is NOT a final grade — the teacher must confirm it before any
 * file is written.
 *
 * For bubble-sheet (scantron) assignments, the student's filled bubble per
 * question is compared to the answer key's bubble.
 */

import { gradeFromRaw } from './grading.mjs';
import { canUsePartialCredit } from './partial-credit.mjs';

/**
 * Create a grading proposal from an assignment and captured media.
 *
 * @param {Object} params
 * @param {Object} params.assignment - Assignment record (from createAssignment)
 * @param {Object} params.mediaRecord - Media record (from createMediaRecord)
 * @param {number} params.rawPointsEarned - Points the student earned (proposed by AI/OCR)
 * @param {Record<string, string>} [params.studentBubbles] - Student's filled bubbles (bubble-sheet mode)
 * @param {Record<string, string>} [params.aiComments] - AI-suggested comments per question
 * @param {Record<string, number>} [params.teacherPointsById] - Teacher-entered partial credit per question (flagged-incorrect only, when partial credit is allowed)
 * @returns {Object} Proposal { id, assignmentId, studentName, dateGraded, totalPointsPossible,
 *   pointsEarned, percent, letter, passed, perQuestion, incorrectNotes, isBubbleSheet,
 *   confirmed, confirmedBy, confirmedAt }
 */
export function createProposal({
  assignment,
  mediaRecord,
  rawPointsEarned = 0,
  studentBubbles = {},
  aiComments = {},
  teacherPointsById = {},
}) {
  const { totalPointsPossible, pointsPerQuestion, answerKeyType, answerKeyBubbles } = assignment;

  const perQuestion = {};
  const incorrectNotes = [];

  const questionIds = Object.keys(pointsPerQuestion);
  let bubblePointsEarned = 0;

  // Distribute earned points across questions for non-bubble-sheet keys.
  // For bubble-sheet, points come from bubble matching.
  let pointsRemaining = rawPointsEarned;

  for (const qId of questionIds) {
    const pointsPossible = pointsPerQuestion[qId] || 0;
    let pointsEarned = 0;
    let correct = false;
    let comment = aiComments[qId] || '';
    let studentBubble = studentBubbles[qId] || '';
    let keyBubble = answerKeyBubbles && answerKeyBubbles[qId] ? answerKeyBubbles[qId] : '';

    if (answerKeyType === 'bubble-sheet') {
      correct = studentBubble !== '' && studentBubble === keyBubble;
      pointsEarned = correct ? pointsPossible : 0;
      bubblePointsEarned += pointsEarned;
    } else {
      const isIncorrect = !!aiComments[qId];
      if (!isIncorrect) {
        // Award points up to remaining budget (AI did not flag this question).
        if (pointsRemaining >= pointsPossible) {
          correct = true;
          pointsEarned = pointsPossible;
          pointsRemaining -= pointsPossible;
        } else {
          // No comment and not enough remaining — award what's left
          correct = pointsRemaining > 0;
          pointsEarned = Math.min(pointsRemaining, pointsPossible);
          pointsRemaining = Math.max(0, pointsRemaining - pointsEarned);
        }
      } else {
        // Teacher decides whether a flagged-incorrect final answer earns
        // partial credit. Below grade 4 (final answer only) no partial credit
        // is applied; the teacher may grant partial points via teacherPointsById.
        const teacherGrants = canUsePartialCredit(assignment.gradeLevel) ? Number(teacherPointsById?.[qId]) || 0 : 0;
        const awarded = Number.isFinite(teacherGrants) && teacherGrants > 0 ? Math.min(teacherGrants, pointsPossible) : 0;
        correct = awarded > 0 && awarded >= pointsPossible;
        pointsEarned = awarded;
      }
    }

    perQuestion[qId] = { correct, points: pointsEarned, comment, studentBubble, keyBubble };

    if (!correct) {
      incorrectNotes.push({
        question: qId,
        wrongAnswer: studentBubble || 'no answer',
        correctAnswer: keyBubble || 'see key',
        comment: comment || 'Incorrect',
      });
    }
  }

  // Final score: sum of per-question earned (bubble-sheet: bubble matches;
  // non-bubble: AI answers + teacher-decided partial credit on flagged questions).
  const earnedTotal = Object.values(perQuestion).reduce((sum, q) => sum + (Number(q?.points) || 0), 0);
  const scoreForGrade = answerKeyType === 'bubble-sheet' ? bubblePointsEarned : earnedTotal;
  const graded = gradeFromRaw(scoreForGrade, totalPointsPossible);

  return {
    id: ((typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2))),
    assignmentId: assignment.id,
    studentName: mediaRecord.studentName,
    dateGraded: new Date().toISOString(),
    totalPointsPossible,
    pointsEarned: scoreForGrade,
    percent: graded.percent,
    letter: graded.letter,
    passed: graded.passed,
    perQuestion,
    incorrectNotes,
    isBubbleSheet: answerKeyType === 'bubble-sheet',
    confirmed: false,
    confirmedBy: null,
    confirmedAt: null,
  };
}
