/**
 * Skors — Incorrect answers text file writer
 *
 * Produces a plain-text notes file listing every incorrect answer for a
 * confirmed grading result: student name, assignment, date, grade level,
 * and per-question wrong answer / correct answer / comment.
 */

/**
 * Write the incorrect-answers notes file content.
 *
 * @param {Object} result - Confirmed grading result
 * @param {Object} [assignment] - Assignment record (optional)
 * @returns {string} Plain text file content
 */
export function writeIncorrectAnswersTxt(result, assignment = {}) {
  const lines = [];

  lines.push('Skors — Incorrect Answers Report');
  lines.push('==============================');
  lines.push('');
  lines.push(`Student: ${result.studentName || 'Unknown'}`);
  lines.push(`Assignment: ${result.assignmentName || assignment.name || 'Unknown'}`);
  lines.push(`Subject: ${result.subject || assignment.subject || 'Unknown'}`);
  lines.push(`Grade: ${result.gradeLevel || assignment.gradeLevel || 'Unknown'}`);
  lines.push(`Date Graded: ${result.dateGraded || ''}`);
  lines.push(`Total Points Possible: ${result.totalPointsPossible || assignment.totalPointsPossible || 0}`);
  lines.push(`Points Earned: ${result.pointsEarned || 0}`);
  lines.push(`Percent: ${result.percent || 0}%`);
  lines.push(`Letter: ${result.letter || 'N/A'} (${result.passed ? 'Passed' : 'Failed'})`);
  lines.push('');
  lines.push('Incorrect Answers:');
  lines.push('------------------');

  const notes = result.incorrectNotes || [];
  if (notes.length === 0) {
    lines.push('None — perfect score!');
  } else {
    notes.forEach((n, i) => {
      lines.push('');
      lines.push(`${i + 1}. Question ${n.question}`);
      lines.push(`   Wrong answer: ${n.wrongAnswer || 'no answer'}`);
      lines.push(`   Correct answer: ${n.correctAnswer || 'see key'}`);
      lines.push(`   Comment: ${n.comment || 'Incorrect'}`);
    });
  }

  lines.push('');
  lines.push('End of report.');

  return lines.join('\n');
}
