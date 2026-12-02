import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exportToEmail, exportToSms } from '../src/export.mjs';

test('email export stub returns not configured', async () => {
  const r = await exportToEmail([{ name: 'grades.xlsx', data: Buffer.from('x') }]);
  assert.equal(r.ok, false);
  assert.ok(r.message.includes('not configured'));
});

test('sms export stub returns not configured', async () => {
  const r = await exportToSms([{ name: 'grades.xlsx', data: Buffer.from('x') }]);
  assert.equal(r.ok, false);
  assert.ok(r.message.includes('not configured'));
});

test('export stub saves files locally', async () => {
  const r = await exportToEmail([{ name: 'notes.txt', data: Buffer.from('hello') }]);
  assert.equal(r.ok, false);
  assert.ok(r.savedLocally);
});
