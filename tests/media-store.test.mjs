import { test } from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
  },
});
const { createMediaRecord, getMediaRecord } = await import('../src/media-store.mjs');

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

test('createMediaRecord reports local storage write failures', () => {
  const original = globalThis.localStorage;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: original.getItem, setItem: () => { throw new Error('quota exceeded'); } },
  });
  assert.throws(
    () => createMediaRecord({ assignmentId: 'a3', studentName: 'Lee', type: 'photo' }),
    /Could not save captured-work records/,
  );
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: original });
});
