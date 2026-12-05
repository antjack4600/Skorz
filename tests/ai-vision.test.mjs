/**
 * Skorz — AI vision pure helpers (Slice 2, math final-answer grading).
 *
 * Why this exists: cloud AI vision proposes math final answers from a
 * captured frame. These pure helpers build the vision prompt and parse the
 * structured vision response into proposal inputs (raw points + comments).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMathVisionPrompt, parseVisionResponse } from '../src/ai-vision.mjs';

test('buildMathVisionPrompt embeds assignment + frame meta', () => {
  const p = buildMathVisionPrompt({
    assignment: { name: 'Math Quiz', subject: 'Mathematics', gradeLevel: '5', totalPointsPossible: 10, pointsPerQuestion: { q1: 5, q2: 5 }, answerKeyText: '5, 3' },
    frameMeta: { durationSeconds: 8, sampledTimes: [0.4, 2.4, 4.4, 6.4, 7.6] },
  });
  assert.ok(p.includes('Math Quiz'));
  assert.ok(p.includes('5, 3'));
  assert.ok(p.includes('0.4'));
});

test('parseVisionResponse computes raw points from AI answers', () => {
  const r = parseVisionResponse(
    JSON.stringify({ answers: [{ questionId: 'q1', answer: 5, confidence: 0.9 }, { questionId: 'q2', answer: 0, confidence: 0.8 }] }),
    { pointsPerQuestion: { q1: 5, q2: 5 }, questionIds: ['q1', 'q2'] },
  );
  assert.equal(r.rawPointsEarned, 5);
});

test('parseVisionResponse flags needsReview when confidence is low', () => {
  const r = parseVisionResponse(
    JSON.stringify({ answers: [{ questionId: 'q1', answer: 5, confidence: 0.2 }] }),
    { pointsPerQuestion: { q1: 5 }, questionIds: ['q1'] },
  );
  assert.equal(r.needsReview, true);
});
