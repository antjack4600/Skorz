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
const { saveDraft, getDrafts, getDraft, markDraftExported } = await import('../src/draft-store.mjs');

test('saves and retrieves drafts', () => {
  saveDraft({ id: 'd1', assignmentId: 'a1', status: 'pending' });
  saveDraft({ id: 'd2', assignmentId: 'a2', status: 'pending' });
  const drafts = getDrafts();
  const ids = drafts.map((d) => d.id);
  assert.ok(ids.includes('d1'));
  assert.ok(ids.includes('d2'));
  assert.equal(drafts.length, 2);
});
test('getDraft returns a single draft by id', () => {
  const d = getDraft('d1');
  assert.equal(d.assignmentId, 'a1');
});
test('getDraft returns undefined for unknown id', () => {
  assert.equal(getDraft('nope'), undefined);
});
test('saveDraft upserts by id', () => {
  saveDraft({ id: 'd1', assignmentId: 'a1', status: 'updated' });
  const drafts = getDrafts();
  const d1 = drafts.find((d) => d.id === 'd1');
  assert.equal(d1.status, 'updated');
  const count = drafts.filter((d) => d.id === 'd1').length;
  assert.equal(count, 1); // no duplicate
});
test('markDraftExported sets exported flag', () => {
  markDraftExported('d2');
  const d2 = getDraft('d2');
  assert.equal(d2.exported, true);
});
test('drafts are sorted by updatedAt descending', async () => {
  saveDraft({ id: 'd3', assignmentId: 'a3', status: 'pending' });
  await new Promise((r) => setTimeout(r, 10));
  saveDraft({ id: 'd4', assignmentId: 'a4', status: 'pending' });
  const drafts = getDrafts();
  assert.equal(drafts[0].id, 'd4'); // most recent first
  assert.ok(drafts[0].updatedAt >= drafts[1].updatedAt);
});

test('saveDraft reports local storage write failures without mutating memory', () => {
  const before = getDrafts().length;
  const original = globalThis.localStorage;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: original.getItem, setItem: () => { throw new Error('quota exceeded'); } },
  });
  assert.throws(() => saveDraft({ id: 'write-failure', status: 'pending' }), /Could not save local drafts/);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: original });
  assert.equal(getDrafts().length, before);
});
