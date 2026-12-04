import test from 'node:test';
import assert from 'node:assert/strict';
import { extractVideoFrameTimes } from '../src/video-frame.mjs';

test('extractVideoFrameTimes returns bounded sample times inside duration', () => {
  assert.deepEqual(extractVideoFrameTimes(10, 5), [0.5, 2.75, 5, 7.25, 9.5]);
  assert.deepEqual(extractVideoFrameTimes(0, 5), [0]);
  assert.deepEqual(extractVideoFrameTimes(2, 1), [1]);
});
