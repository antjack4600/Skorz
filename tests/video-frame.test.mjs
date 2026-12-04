/**
 * Skorz — tests for video frame sampling (Slice 1, 2026-12-04).
 *
 * Why this exists: bubble-sheet OMR can be fed a short video instead of a
 * photo. extractVideoFrameTimes() decides which timestamps to sample so we
 * avoid the black/trimmed frames at the exact start and end of a recording.
 * The tests pin the sampling contract: bounded (never negative, never past
 * the duration), evenly spread, and safe for degenerate inputs (0 duration,
 * maxFrames=1).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { extractVideoFrameTimes } from '../src/video-frame.mjs';

// Happy path: a 10s video sampled at 5 frames lands on 5%/95% of the
// duration (not 0%/100%) so the first/last sample skips trim frames.
test('extractVideoFrameTimes returns bounded sample times inside duration', () => {
  assert.deepEqual(extractVideoFrameTimes(10, 5), [0.5, 2.75, 5, 7.25, 9.5]);
  // Degenerate duration: a single mid-point sample rather than a crash.
  assert.deepEqual(extractVideoFrameTimes(0, 5), [0]);
  // maxFrames=1 collapses to the middle of the clip.
  assert.deepEqual(extractVideoFrameTimes(2, 1), [1]);
});
