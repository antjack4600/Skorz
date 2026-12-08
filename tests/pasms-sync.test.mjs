import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSkorzResult, buildSkorzOutboxItems, mergeOutbox, outboxDocId } from '../src/pasms-sync.mjs';

test('normalizes confirmed Skorz result into PASMS grade + note records', () => {
  const result = {
    id: 'scan1', assignmentId: 'a1', studentName: 'Aye Aye', assignmentName: 'Math Quiz',
    subject: 'math', gradeLevel: 'Grade 4', totalPointsPossible: 10, pointsEarned: 8,
    percent: 80, letter: 'B', passed: true, term: 'Term 1', scannedAt: '2026-12-08T00:00:00Z',
    incorrectNotes: [{ question: 'q2', wrongAnswer: 'C', correctAnswer: 'B', comment: 'Missed sign' }],
    confirmed: true
  };
  const items = normalizeSkorzResult(result, { pasmsUserId: 'u1', studentId: 's1', schoolId: 'sch1' });
  const grade = items.find(i => i.type === 'grade_record');
  const note = items.find(i => i.type === 'student_note');
  assert.equal(grade.source_app, 'skorz');
  assert.equal(grade.pasms_user_id, 'u1');
  assert.equal(grade.student_id, 's1');
  assert.equal(grade.external_ref_id, 'scan1');
  assert.equal(grade.percent, 80);
  assert.equal(outboxDocId(grade), 'skorz_scan1');
  assert.equal(note.source_app, 'skorz');
  assert.equal(note.related_assessment_ref, 'scan1');
  assert.match(note.message, /q2/);
});

test('mergeOutbox keeps pending update and preserves synced item', () => {
  const existing = [{ external_ref_id: 'scan1:grade', status: 'synced', payload: { percent: 70 } }];
  const incoming = [{ external_ref_id: 'scan1:grade', status: 'pending', payload: { percent: 80 } }];
  const merged = mergeOutbox(existing, incoming);
  assert.equal(merged[0].status, 'pending');
  assert.equal(merged[0].payload.percent, 80);
});
