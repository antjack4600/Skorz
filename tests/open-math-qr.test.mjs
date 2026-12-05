import test from 'node:test';
import assert from 'node:assert/strict';
import { isOpenMathAssignment, buildOpenMathPrompt, parseOpenMathResponse, parseQrPayload, resolveKnownAssignment } from '../src/open-math.mjs';

test('isOpenMathAssignment detects open math', () => {
  assert.equal(isOpenMathAssignment({ openMath: true }), true);
  assert.equal(isOpenMathAssignment({ openMath: false }), false);
  assert.equal(isOpenMathAssignment({}), false);
});

test('buildOpenMathPrompt does not embed answer key and asks for reasoning score', () => {
  const p = buildOpenMathPrompt({ assignment: { name: 'Physics Mech', subject: 'math', openMath: true, totalPointsPossible: 10 }, frameMeta: { sampledTimes: [0.5] } });
  assert.ok(!p.includes('Answer key'));
  assert.ok(p.includes('Physics Mech'));
});

test('parseOpenMathResponse computes raw points and flags low confidence', () => {
  const r = parseOpenMathResponse(JSON.stringify({ answers: [{ questionId: 'q1', score: 8, confidence: 0.4 }] }), { pointsPerQuestion: { q1: 10 }, questionIds: ['q1'] });
  assert.equal(r.rawPointsEarned, 8);
  assert.equal(r.needsReview, true);
});

test('parseQrPayload parses worksheet id + open-math flag', () => {
  const q = parseQrPayload(JSON.stringify({ worksheetId: 'PED-MATH-9-001', openMath: true }));
  assert.equal(q.worksheetId, 'PED-MATH-9-001');
  assert.equal(q.openMath, true);
});

test('resolveKnownAssignment resolves preloaded by worksheet id', () => {
  const preloaded = [{ worksheetId: 'PED-MATH-9-001', totalPointsPossible: 10 }];
  const a = resolveKnownAssignment(preloaded, { worksheetId: 'PED-MATH-9-001', openMath: true });
  assert.equal(a.totalPointsPossible, 10);
  assert.equal(resolveKnownAssignment(preloaded, { worksheetId: 'NOPE' }), null);
});
