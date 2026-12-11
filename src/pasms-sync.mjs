/**
 * PASMS sync helpers for Skorz.
 * Local-first: Skorz works without a PASMS account. When linked, confirmed
 * grades/feedback are queued and uploaded to PASMS.
 *
 * PASMS-HANDOFF:
 * from_app: Skorz
 * to_app: PASMS
 * status: in-progress
 * what: Confirmed scan grades upload to external_grade_records; incorrect-question feedback uploads to external_student_notes.
 * data_contract: source_app="skorz", external_ref_id, pasms_user_id, student_id?, school_id?, student_name, class_name?, subject, term, assessment_name, points_scored, points_possible, percent, recorded_at, updated_at, synced_at; note: note_type, message, related_assessment_ref.
 * notes: Hierarchy PASMS→Pedalion→Skorz→Class Glasses. PASMS is main/system of record; Skorz is #3 standalone component of PASMS. Reference PASMS when making changes. Teacher confirmation required before upload. No AI-to-AI comms.
 */

export function outboxDocId(item) {
  return `${item.source_app || 'skorz'}_${item.external_ref_id}`;
}

export function normalizeSkorzResult(result, context = {}) {
  const externalRefId = String(result?.id || result?.external_ref_id || '');
  const recordedAt = result?.scannedAt || result?.confirmedAt || result?.dateGraded || new Date().toISOString();
  const base = {
    source_app: 'skorz',
    external_ref_id: externalRefId,
    pasms_user_id: context.pasmsUserId || null,
    student_id: context.studentId || result?.student_id || null,
    school_id: context.schoolId || result?.school_id || null,
    student_name: result?.studentName || 'Unknown',
    class_name: result?.className || result?.gradeLevel || null,
    subject: result?.subject || 'unknown',
    term: result?.term || context.term || 'Term 1',
    assessment_name: result?.assignmentName || 'Assignment',
    assessment_type: result?.assessmentType || 'Scanned Assignment',
    points_scored: Number(result?.pointsEarned ?? 0),
    points_possible: Number(result?.totalPointsPossible ?? 0),
    percent: result?.percent == null ? null : Number(result.percent),
    recorded_at: recordedAt,
    updated_at: new Date().toISOString()
  };

  const grade = {
    ...base,
    type: 'grade_record',
    collection: 'external_grade_records'
  };

  const incorrect = Array.isArray(result?.incorrectNotes) ? result.incorrectNotes : [];
  const noteLines = incorrect.map((n) => {
    const q = n?.question || '?';
    const wrong = n?.wrongAnswer ? ` student answer: ${n.wrongAnswer};` : '';
    const right = n?.correctAnswer ? ` correct answer: ${n.correctAnswer};` : '';
    const comment = n?.comment ? ` note: ${n.comment}` : '';
    return `- ${q}:${wrong}${right}${comment}`.trim();
  });
  const message = [
    `Score: ${base.points_scored}/${base.points_possible} (${base.percent ?? 0}%).`,
    incorrect.length ? 'Incorrect questions:' : 'No incorrect questions recorded.',
    ...noteLines
  ].join('\n');

  const note = {
    source_app: 'skorz',
    external_ref_id: `${externalRefId}:note`,
    pasms_user_id: context.pasmsUserId || null,
    student_id: context.studentId || result?.student_id || null,
    school_id: context.schoolId || result?.school_id || null,
    student_name: base.student_name,
    class_name: base.class_name,
    subject: base.subject,
    term: base.term,
    note_type: 'assignment_feedback',
    message,
    related_assessment_ref: externalRefId,
    created_at: recordedAt,
    updated_at: new Date().toISOString(),
    type: 'student_note',
    collection: 'external_student_notes'
  };

  return [grade, note];
}

export function buildSkorzOutboxItems(result, context = {}) {
  return normalizeSkorzResult(result, context).map((payload) => ({
    external_ref_id: outboxDocId(payload),
    type: payload.type,
    collection: payload.collection,
    status: 'pending',
    attempts: 0,
    lastError: null,
    payload
  }));
}

export function mergeOutbox(existing = [], incoming = []) {
  const map = new Map();
  for (const item of existing) {
    if (item?.external_ref_id) map.set(item.external_ref_id, { ...item });
  }
  for (const item of incoming) {
    const key = item?.external_ref_id;
    if (!key) continue;
    const prev = map.get(key);
    if (!prev) { map.set(key, { ...item }); continue; }
    const changed = JSON.stringify(prev.payload) !== JSON.stringify(item.payload);
    map.set(key, {
      ...prev,
      ...item,
      status: changed ? 'pending' : (prev.status || item.status || 'pending'),
      attempts: prev.attempts || 0,
      lastError: changed ? null : (prev.lastError ?? null),
      payload: item.payload
    });
  }
  return [...map.values()];
}
