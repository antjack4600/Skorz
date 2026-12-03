import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAssignment, validateAssignment } from '../src/assignment.mjs';

test('creates assignment with all fields', () => {
  const a = createAssignment({
    name: 'Math Quiz 1',
    subject: 'Mathematics',
    gradeLevel: '5',
    totalPointsPossible: 50,
    pointsPerQuestion: { q1: 5, q2: 5, q3: 10, q4: 30 },
    answerKeyType: 'text',
    answerKeyPath: '/local/key.txt',
    answerKeyText: 'q1:A,q2:B,q3:C,q4:D'
  });
  assert.equal(a.name, 'Math Quiz 1');
  assert.equal(a.subject, 'Mathematics');
  assert.equal(a.gradeLevel, '5');
  assert.equal(a.totalPointsPossible, 50);
  assert.equal(a.answerKeyType, 'text');
  assert.ok(a.id);
  assert.ok(a.createdAt);
});
test('rejects zero total points', () => {
  const base = createAssignment({ name: 'X', subject: 'S', gradeLevel: '5', totalPointsPossible: 0, pointsPerQuestion: {}, answerKeyType: 'text', answerKeyPath: '', answerKeyText: '' });
  const { valid, errors } = validateAssignment(base);
  assert.equal(valid, false);
  assert.ok(errors.some((e) => e.includes('totalPointsPossible')));
});
test('accepts bubble-sheet answer key type', () => {
  const a = createAssignment({
    name: 'Scantron Quiz',
    subject: 'Mathematics',
    gradeLevel: '5',
    totalPointsPossible: 20,
    pointsPerQuestion: { q1: 2, q2: 2, q3: 2, q4: 2, q5: 2, q6: 2, q7: 2, q8: 2, q9: 2, q10: 2 },
    answerKeyType: 'bubble-sheet',
    answerKeyPath: '/local/key-bubble.jpg',
    answerKeyText: '',
    answerKeyBubbles: { q1: 'A', q2: 'B', q3: 'C', q4: 'D', q5: 'A', q6: 'B', q7: 'C', q8: 'D', q9: 'A', q10: 'B' }
  });
  assert.equal(a.answerKeyType, 'bubble-sheet');
  assert.equal(a.answerKeyBubbles.q1, 'A');
});

test('requires an A-E bubble key for every bubble-sheet question', () => {
  const assignment = createAssignment({
    name: 'Scantron Quiz',
    subject: 'Math',
    gradeLevel: '5',
    totalPointsPossible: 5,
    pointsPerQuestion: { q1: 5 },
    answerKeyType: 'bubble-sheet',
    answerKeyPath: '',
    answerKeyText: '',
    answerKeyBubbles: { q1: '' },
  });
  const result = validateAssignment(assignment);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes('A to E')));
});
test('rejects missing name', () => {
  const base = createAssignment({ name: '', subject: 'S', gradeLevel: '5', totalPointsPossible: 10, pointsPerQuestion: {}, answerKeyType: 'text', answerKeyPath: '', answerKeyText: '' });
  const { valid, errors } = validateAssignment(base);
  assert.equal(valid, false);
  assert.ok(errors.some((e) => e.includes('name')));
});
test('rejects invalid answer key type', () => {
  const base = createAssignment({ name: 'X', subject: 'S', gradeLevel: '5', totalPointsPossible: 10, pointsPerQuestion: {}, answerKeyType: 'video', answerKeyPath: '', answerKeyText: '' });
  const { valid, errors } = validateAssignment(base);
  assert.equal(valid, false);
  assert.ok(errors.some((e) => e.includes('answerKeyType')));
});
