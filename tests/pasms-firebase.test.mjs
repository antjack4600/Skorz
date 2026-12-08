import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPasmsFirebaseClient } from '../src/pasms-firebase.mjs';

test('syncs pending items with deterministic doc ids', async () => {
  const calls = [];
  const sdk = {
    initializeApp: () => ({}),
    getAuth: () => ({}),
    getFirestore: () => ({}),
    signInWithEmailAndPassword: async () => ({ user: { uid: 'u1', email: 'a@b.com' } }),
    signOut: async () => {},
    doc: (_db, col, id) => `${col}/${id}`,
    setDoc: async (ref, data) => calls.push({ ref, data }),
    serverTimestamp: () => 'ts'
  };
  const client = createPasmsFirebaseClient({ apiKey: 'x', authDomain: 'x', projectId: 'x' }, sdk);
  const user = await client.signIn('a@b.com', 'pw');
  assert.equal(user.uid, 'u1');
  const res = await client.syncOutbox([
    { external_ref_id: 'skorz_scan1', collection: 'external_grade_records', payload: { foo: 1 } },
    { external_ref_id: 'skorz_scan1:note', collection: 'external_student_notes', payload: { bar: 2 } }
  ], { pasmsUserId: 'u1' });
  assert.deepEqual(res.syncedIds, ['skorz_scan1', 'skorz_scan1:note']);
  assert.equal(calls[0].ref, 'external_grade_records/skorz_scan1');
  assert.equal(calls[1].ref, 'external_student_notes/skorz_scan1:note');
});
