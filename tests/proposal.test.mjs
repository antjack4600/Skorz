import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProposal } from '../src/proposal.mjs';

test('proposal computes percent and letter', () => {
  const p = createProposal({
    assignment: { totalPointsPossible: 50, pointsPerQuestion: { q1: 10, q2: 10, q3: 10, q4: 10, q5: 10 } },
    mediaRecord: { id: 'm1', studentName: 'Bob' },
    rawPointsEarned: 40,
    aiComments: { q2: 'Wrong operation used' }
  });
  assert.equal(p.percent, 80);
  assert.equal(p.letter, 'B');
  assert.equal(p.passed, true);
  assert.equal(p.pointsEarned, 40);
});
test('proposal lists incorrect questions', () => {
  const p = createProposal({
    assignment: { totalPointsPossible: 10, pointsPerQuestion: { q1: 5, q2: 5 } },
    mediaRecord: { id: 'm2', studentName: 'Carol' },
    rawPointsEarned: 5,
    aiComments: {}
  });
  assert.ok(Array.isArray(p.incorrectNotes));
  assert.equal(p.incorrectNotes.length, 1);
});
test('bubble-sheet proposal compares student bubble to key bubble', () => {
  const p = createProposal({
    assignment: {
      answerKeyType: 'bubble-sheet',
      answerKeyBubbles: { q1: 'A', q2: 'B' },
      totalPointsPossible: 10,
      pointsPerQuestion: { q1: 5, q2: 5 }
    },
    mediaRecord: { id: 'm3', studentName: 'Dan', isBubbleSheet: true },
    rawPointsEarned: 5,
    studentBubbles: { q1: 'A', q2: 'C' },
    aiComments: {}
  });
  assert.equal(p.isBubbleSheet, true);
  assert.equal(p.perQuestion.q1.correct, true);
  assert.equal(p.perQuestion.q2.correct, false);
  assert.equal(p.perQuestion.q2.studentBubble, 'C');
  assert.equal(p.perQuestion.q2.keyBubble, 'B');
  assert.equal(p.incorrectNotes.length, 1);
});
test('blank student bubble counts as incorrect', () => {
  const p = createProposal({
    assignment: {
      answerKeyType: 'bubble-sheet',
      answerKeyBubbles: { q1: 'A' },
      totalPointsPossible: 5,
      pointsPerQuestion: { q1: 5 }
    },
    mediaRecord: { id: 'm4', studentName: 'Eve', isBubbleSheet: true },
    rawPointsEarned: 0,
    studentBubbles: { q1: '' },
    aiComments: {}
  });
  assert.equal(p.perQuestion.q1.correct, false);
  assert.equal(p.incorrectNotes.length, 1);
});

test('bubble-sheet score is derived from bubble matches, not supplied raw points', () => {
  const p = createProposal({
    assignment: {
      answerKeyType: 'bubble-sheet',
      answerKeyBubbles: { q1: 'A', q2: 'B' },
      totalPointsPossible: 10,
      pointsPerQuestion: { q1: 5, q2: 5 },
    },
    mediaRecord: { id: 'm6', studentName: 'Pat' },
    rawPointsEarned: 10,
    studentBubbles: { q1: 'A', q2: 'C' },
  });
  assert.equal(p.pointsEarned, 5);
  assert.equal(p.percent, 50);
  assert.equal(p.letter, 'F');
});

test('multiple student bubbles count as incorrect', () => {
  const p = createProposal({
    assignment: {
      answerKeyType: 'bubble-sheet',
      answerKeyBubbles: { q1: 'A' },
      totalPointsPossible: 5,
      pointsPerQuestion: { q1: 5 },
    },
    mediaRecord: { id: 'm7', studentName: 'Sam' },
    studentBubbles: { q1: 'multiple' },
  });
  assert.equal(p.perQuestion.q1.correct, false);
  assert.equal(p.pointsEarned, 0);
  assert.equal(p.incorrectNotes[0].wrongAnswer, 'multiple');
});
test('proposal is not confirmed by default', () => {
  const p = createProposal({
    assignment: { totalPointsPossible: 10, pointsPerQuestion: { q1: 10 } },
    mediaRecord: { id: 'm5', studentName: 'Frank' },
    rawPointsEarned: 10,
    aiComments: {}
  });
  assert.equal(p.confirmed, false);
  assert.equal(p.confirmedBy, null);
  assert.equal(p.confirmedAt, null);
});

test('teacher-decided partial credit applies to flagged incorrect for grade 4', () => {
  const p = createProposal({
    assignment: { totalPointsPossible: 10, gradeLevel: '4', pointsPerQuestion: { q1: 5, q2: 5 } },
    mediaRecord: { id: 'm8', studentName: 'Ivy' },
    rawPointsEarned: 5,
    aiComments: { q1: 'Wrong equation' },
    teacherPointsById: { q1: 2 },
  });
  assert.equal(p.perQuestion.q1.correct, false);
  assert.equal(p.perQuestion.q1.points, 2);
  assert.equal(p.pointsEarned, 7);
});

test('below grade 4 keeps final-answer-only (teacher partial ignored)', () => {
  const p = createProposal({
    assignment: { totalPointsPossible: 10, gradeLevel: '3', pointsPerQuestion: { q1: 5, q2: 5 } },
    mediaRecord: { id: 'm9', studentName: 'Jon' },
    rawPointsEarned: 5,
    aiComments: { q1: 'Wrong equation' },
    teacherPointsById: { q1: 2 },
  });
  assert.equal(p.perQuestion.q1.points, 0);
  assert.equal(p.pointsEarned, 5);
});
