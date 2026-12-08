import { buildSkorzOutboxItems, mergeOutbox } from '../src/pasms-sync.mjs';
import { createPasmsFirebaseClient } from '../src/pasms-firebase.mjs';

const LINK_KEY = 'skorz_pasms_link';
const OUTBOX_KEY = 'skorz_pasms_outbox';
let firebaseSdkPromise = null;
let client = null;

function readJson(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
}
function writeJson(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

export function getPasmsLink() { return readJson(LINK_KEY, { enabled: false }); }
export function savePasmsLink(link) { writeJson(LINK_KEY, link || { enabled: false }); return link; }
export function getOutbox() { const v = readJson(OUTBOX_KEY, []); return Array.isArray(v) ? v : []; }
export function saveOutbox(items) { writeJson(OUTBOX_KEY, Array.isArray(items) ? items : []); return items; }

async function loadFirebaseSdk() {
  if (firebaseSdkPromise) return firebaseSdkPromise;
  firebaseSdkPromise = Promise.all([
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js')
  ]).then(([appMod, authMod, fsMod]) => ({
    initializeApp: appMod.initializeApp,
    getApps: appMod.getApps,
    getApp: appMod.getApp,
    getAuth: authMod.getAuth,
    signInWithEmailAndPassword: authMod.signInWithEmailAndPassword,
    signOut: authMod.signOut,
    getFirestore: fsMod.getFirestore,
    doc: fsMod.doc,
    setDoc: fsMod.setDoc,
    serverTimestamp: fsMod.serverTimestamp
  }));
  return firebaseSdkPromise;
}

export function canSyncPasms(link = getPasmsLink()) {
  return Boolean(link?.enabled && link?.pasms_user_id && link?.apiKey && link?.authDomain && link?.projectId);
}

export async function connectPasms(link, email, password) {
  const sdk = await loadFirebaseSdk();
  client = createPasmsFirebaseClient({ apiKey: link.apiKey, authDomain: link.authDomain, projectId: link.projectId }, sdk);
  const user = await client.signIn(email, password);
  const next = { ...link, enabled: true, pasms_user_id: user?.uid || null, pasms_email: user?.email || email, lastError: null };
  savePasmsLink(next);
  return next;
}

export async function disconnectPasms() {
  try { await client?.signOut?.(); } catch {}
  client = null;
  const link = getPasmsLink();
  const next = { ...link, enabled: false, pasms_user_id: null, pasms_email: null, lastError: null };
  savePasmsLink(next);
  return next;
}

export async function syncPending(link = getPasmsLink()) {
  if (!canSyncPasms(link)) return { syncedIds: [], failed: [], skipped: true };
  if (!client) {
    const sdk = await loadFirebaseSdk();
    client = createPasmsFirebaseClient({ apiKey: link.apiKey, authDomain: link.authDomain, projectId: link.projectId }, sdk);
    // no stored password; session may not exist. Caller should connect first.
  }
  if (!client.getCurrentUser()) {
    const err = { ...link, lastError: 'Not signed in. Connect PASMS to sync.' };
    savePasmsLink(err);
    return { syncedIds: [], failed: [{ external_ref_id: null, error: err.lastError }], skipped: true };
  }
  const pending = getOutbox().filter((i) => i.status !== 'synced');
  if (!pending.length) return { syncedIds: [], failed: [], skipped: false };
  const res = await client.syncOutbox(pending, { pasmsUserId: client.getCurrentUser()?.uid || link.pasms_user_id });
  const latest = getOutbox();
  const next = latest.map((item) => {
    if (res.syncedIds.includes(item.external_ref_id)) return { ...item, status: 'synced', lastError: null, syncedAt: new Date().toISOString() };
    const f = res.failed.find((x) => x.external_ref_id === item.external_ref_id);
    if (f) return { ...item, status: 'pending', attempts: (item.attempts || 0) + 1, lastError: f.error };
    return item;
  });
  saveOutbox(next);
  const nextLink = { ...link, lastSyncAt: new Date().toISOString(), lastError: res.failed[0]?.error || null };
  savePasmsLink(nextLink);
  return { ...res, skipped: false };
}

export async function enqueueAndSyncConfirmedResult(result, context = {}) {
  const link = getPasmsLink();
  const incoming = buildSkorzOutboxItems(result, {
    pasmsUserId: link.pasms_user_id || context.pasmsUserId || null,
    studentId: link.student_id || context.studentId || null,
    schoolId: link.school_id || context.schoolId || null,
    term: link.term || context.term || null
  });
  const merged = mergeOutbox(getOutbox(), incoming);
  saveOutbox(merged);
  if (!canSyncPasms(link)) return { queued: merged.length, synced: 0, pending: merged.filter(i=>i.status!=='synced').length, linked: false };
  const res = await syncPending(link);
  const after = getOutbox();
  return { queued: merged.length, synced: (res.syncedIds || []).length, pending: after.filter(i=>i.status!=='synced').length, linked: true, error: res.failed?.[0]?.error || null };
}
