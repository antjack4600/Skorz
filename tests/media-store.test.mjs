import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMediaRecord, getMediaRecord } from '../src/media-store.mjs';

test('creates media record with assignment link', () => {
  const m = createMediaRecord({ assignmentId: 'a1', studentName: 'Alice', type: 'photo' });
  assert.equal(m.assignmentId, 'a1');
  assert.equal(m.studentName, 'Alice');
  assert.equal(m.type, 'photo');
  assert.ok(m.id);
  assert.ok(m.capturedAt);
  assert.equal(m.status, 'captured');
});
test('getMediaRecord returns the stored record', () => {
  const created = createMediaRecord({ assignmentId: 'a2', studentName: 'Bob', type: 'video' });
  const fetched = getMediaRecord(created.id);
  assert.equal(fetched.studentName, 'Bob');
  assert.equal(fetched.type, 'video');
});
test('getMediaRecord returns undefined for unknown id', () => {
  assert.equal(getMediaRecord('does-not-exist'), undefined);
});
