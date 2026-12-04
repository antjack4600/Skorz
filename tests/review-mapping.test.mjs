/**
 * Skorz — tests for scantron reading → review-state mapping (Slice 1, 2026-12-04).
 *
 * Why this exists: the OMR reader can return four statuses (marked, blank,
 * multiple, uncertain). This mapping is the safety gate between "machine
 * read" and "teacher confirms" — an uncertain read must NEVER auto-score as
 * correct; it becomes '__unreviewed__', which blocks the confirm button until
 * a teacher picks the bubble. These tests pin that contract plus the scoring
 * rules for the confident cases.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mapScantronReadingToQuestion } from '../src/scantron-review.mjs';

// Safety gate: an uncertain read must be flagged for review, score 0, and
// carry the '__unreviewed__' sentinel that blocks confirmation.
test('uncertain reading is flagged for review and not auto-correct', () => {
  const q = mapScantronReadingToQuestion({ bubble: null, status: 'uncertain', confidence: 0, scores: [0,0,0,0,0] }, 'A', 2);
  assert.equal(q.needsReview, true);
  assert.equal(q.correct, false);
  assert.equal(q.points, 0);
  assert.equal(q.studentBubble, '__unreviewed__');
});

// Confident read matching the key: full points, no review needed.
test('marked matching bubble is correct', () => {
  const q = mapScantronReadingToQuestion({ bubble: 'B', status: 'marked', confidence: 0.9, scores: [0,0.8,0,0,0] }, 'B', 2);
  assert.equal(q.needsReview, false);
  assert.equal(q.correct, true);
  assert.equal(q.points, 2);
  assert.equal(q.studentBubble, 'B');
});

// Blank and multiple marks are wrong by rule (not uncertain): they are final
// reads the teacher can still override in the review UI, so needsReview=false.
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
