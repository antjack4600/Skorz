/**
 * Skorz — Partial credit resolution helpers (Slice 3).
 *
 * Teacher-decided partial credit: AI flags incorrect; teacher decides if
 * partial credit applies and how much. Below grade 4 -> final answer only.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { canUsePartialCredit, teacherAppliedPoints } from '../src/partial-credit.mjs';

test('below grade 4 is final answer only (no partial credit)', () => {
  assert.equal(canUsePartialCredit('3'), false);
});

test('grade 4 and above may use partial credit', () => {
  assert.equal(canUsePartialCredit('4'), true);
  assert.equal(canUsePartialCredit('5'), true);
});

test('teacher-entered partial points are resolved for flagged questions', () => {
  const pts = teacherAppliedPoints({ incorrectIds: ['q1', 'q2'], teacherPointsById: { q1: 2, q2: 0 }, pointsPerQuestion: { q1: 5, q2: 5 } });
  assert.equal(pts, 2);
});

test('no teacher-entered partial means final-answer-only (0)', () => {
  const pts = teacherAppliedPoints({ incorrectIds: ['q1'], teacherPointsById: {}, pointsPerQuestion: { q1: 5 } });
  assert.equal(pts, 0);
});
