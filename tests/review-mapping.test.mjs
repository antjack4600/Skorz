import test from 'node:test';
import assert from 'node:assert/strict';
import { mapScantronReadingToQuestion } from '../src/scantron-review.mjs';

test('uncertain reading is flagged for review and not auto-correct', () => {
  const q = mapScantronReadingToQuestion({ bubble: null, status: 'uncertain', confidence: 0, scores: [0,0,0,0,0] }, 'A', 2);
  assert.equal(q.needsReview, true);
  assert.equal(q.correct, false);
  assert.equal(q.points, 0);
  assert.equal(q.studentBubble, '__unreviewed__');
});

test('marked matching bubble is correct', () => {
  const q = mapScantronReadingToQuestion({ bubble: 'B', status: 'marked', confidence: 0.9, scores: [0,0.8,0,0,0] }, 'B', 2);
  assert.equal(q.needsReview, false);
  assert.equal(q.correct, true);
  assert.equal(q.points, 2);
  assert.equal(q.studentBubble, 'B');
});

test('blank and multiple are incorrect and reviewable as resolved detections', () => {
  const blank = mapScantronReadingToQuestion({ bubble: '', status: 'blank', confidence: 0.9, scores: [0,0,0,0,0] }, 'A', 1);
  assert.equal(blank.correct, false);
  assert.equal(blank.needsReview, false);
  assert.equal(blank.studentBubble, '');
  const multi = mapScantronReadingToQuestion({ bubble: 'multiple', status: 'multiple', confidence: 0.8, scores: [0,0.7,0.6,0,0] }, 'A', 1);
  assert.equal(multi.correct, false);
  assert.equal(multi.needsReview, false);
  assert.equal(multi.studentBubble, 'multiple');
});
