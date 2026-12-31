/**
 * Skorz local gradebook + student message pipeline.
 * PASMS component: local-first record of confirmed grades and feedback messages.
 *
 * PASMS-HANDOFF:
 * from_app: Skorz
 * to_app: PASMS
 * status: in-progress
 * what: Local gradebook stores confirmed grades; message pipeline stores student feedback with incorrect items.
 * data_contract: source_app="skorz", external_ref_id, student_name, subject, term?, assignment_name, score, points_possible, percent, recorded_at, incorrect_items[], message_body
 */

export function buildIncorrectItems(result) {
  const notes = Array.isArray(result?.incorrectNotes) ? result.incorrectNotes : [];
  return notes.map((n) => ({
    question: n?.question ?? '?',
    student_answer: n?.wrongAnswer ?? '',
    correct_answer: n?.correctAnswer ?? '',
    comment: n?.comment ?? '',
  }));
}

export function buildStudentMessage(result) {
  const incorrect = buildIncorrectItems(result);
  const lines = [
    `Student: ${result?.studentName || 'Unknown'}`,
    `Assignment: ${result?.assignmentName || 'Assignment'}`,
    `Subject: ${result?.subject || ''}`,
    `Score: ${result?.pointsEarned ?? 0}/${result?.totalPointsPossible ?? 0} (${Number(result?.percent ?? 0).toFixed(2)}%)`,
    `Grade: ${result?.letter || ''}${result?.passed ? ' (Pass)' : ' (Needs improvement)'}`,
    '',
    incorrect.length ? 'Incorrect questions:' : 'All answers correct.',
    ...incorrect.map((it) => `- ${it.question}: student answer: ${it.student_answer || '(blank)'}; correct answer: ${it.correct_answer || '(n/a)'}${it.comment ? `; note: ${it.comment}` : ''}`),
  ];
  if (result?.teacherComment) {
    lines.push('', `Teacher comment: ${result.teacherComment}`);
  }
  lines.push('', `Recorded: ${result?.dateGraded || new Date().toISOString()}`);
  lines.push('Source: Skorz (PASMS ecosystem)');
  return lines.join('\n');
}

export function buildGradebookEntry(result, context = {}) {
  const recordedAt = result?.dateGraded || result?.confirmedAt || new Date().toISOString();
  return {
    source_app: 'skorz',
    external_ref_id: String(result?.id || ''),
    student_id: context.studentId || result?.student_id || null,
    school_id: context.schoolId || result?.school_id || null,
    student_name: result?.studentName || 'Unknown',
    class_name: result?.gradeLevel || null,
    subject: result?.subject || 'unknown',
    term: context.term || result?.term || 'Term 1',
    assignment_name: result?.assignmentName || 'Assignment',
    points_scored: Number(result?.pointsEarned ?? 0),
    points_possible: Number(result?.totalPointsPossible ?? 0),
    percent: result?.percent == null ? null : Number(result.percent),
    letter: result?.letter || '',
    passed: Boolean(result?.passed),
    recorded_at: recordedAt,
    teacher: result?.confirmedBy || '',
    incorrect_items: buildIncorrectItems(result),
    message_body: buildStudentMessage(result),
    pasms_sync_status: 'local',
  };
}
