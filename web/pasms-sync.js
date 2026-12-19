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
function removeKey(key) { try { localStorage.removeItem(key); } catch { /* ignore */ } }

function hasSecureStore() {
  return Boolean(window.skorzApi && typeof window.skorzApi.secureSet === 'function' && typeof window.skorzApi.secureGet === 'function');
}
async function secureSet(name, value) {
  if (!hasSecureStore()) return { ok: false, skipped: true };
  return window.skorzApi.secureSet({ name, value });
}
async function secureGet(name) {
  if (!hasSecureStore()) return { ok: false, skipped: true, value: null };
  return window.skorzApi.secureGet({ name });
}
async function secureDelete(name) {
  if (!hasSecureStore()) return { ok: false, skipped: true };
  if (typeof window.skorzApi.secureDelete === 'function') return window.skorzApi.secureDelete({ name });
  return secureSet(name, null);
}

export async function getPasmsLink() {
  if (hasSecureStore()) {
    try {
      const res = await secureGet('pasms_link');
      if (res?.ok && res.value && typeof res.value === 'object') return res.value;
    } catch { /* fall back below */ }
    return { enabled: false };
  }
  return readJson(LINK_KEY, { enabled: false });
}

export async function savePasmsLink(link) {
  const next = link || { enabled: false };
  if (hasSecureStore()) {
    await secureSet('pasms_link', next);
    // Remove any legacy localStorage secret copy in Electron mode.
    removeKey(LINK_KEY);
    return next;
  }
  writeJson(LINK_KEY, next);
  return next;
}

// Hydrate/migrate: in Electron, move any legacy localStorage link into safeStorage.
export async function hydratePasmsLinkSecure() {
  if (!hasSecureStore()) return getPasmsLink();
  try {
    const res = await secureGet('pasms_link');
    if (res?.ok && res.value && typeof res.value === 'object') {
      removeKey(LINK_KEY);
      return res.value;
    }
    const local = readJson(LINK_KEY, null);
    if (local && typeof local === 'object') {
      await secureSet('pasms_link', local);
      removeKey(LINK_KEY);
      return local;
    }
  } catch {
    // fall back to localStorage
  }
  return { enabled: false };
}

export async function getOutbox() {
  const v = readJson(OUTBOX_KEY, []);
  return Array.isArray(v) ? v : [];
}
export async function saveOutbox(items) {
  writeJson(OUTBOX_KEY, Array.isArray(items) ? items : []);
  return items;
}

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

export async function canSyncPasms(link) {
  const l = link || await getPasmsLink();
  return Boolean(l?.enabled && l?.pasms_user_id && l?.apiKey && l?.authDomain && l?.projectId);
}

export async function connectPasms(link, email, password) {
  const sdk = await loadFirebaseSdk();
  client = createPasmsFirebaseClient({ apiKey: link.apiKey, authDomain: link.authDomain, projectId: link.projectId }, sdk);
  const user = await client.signIn(email, password);
  const next = { ...link, enabled: true, pasms_user_id: user?.uid || null, pasms_email: user?.email || email, lastError: null };
  await savePasmsLink(next);
  return next;
}

export async function disconnectPasms() {
  try { await client?.signOut?.(); } catch {}
  client = null;
  const link = await getPasmsLink();
  const next = { ...link, enabled: false, pasms_user_id: null, pasms_email: null, lastError: null };
  await savePasmsLink(next);
  return next;
}

export async function syncPending(link) {
  const currentLink = link || await getPasmsLink();
  if (!(await canSyncPasms(currentLink))) return { syncedIds: [], failed: [], skipped: true };
  if (!client) {
    const sdk = await loadFirebaseSdk();
    client = createPasmsFirebaseClient({ apiKey: currentLink.apiKey, authDomain: currentLink.authDomain, projectId: currentLink.projectId }, sdk);
    // no stored password; session may not exist. Caller should connect first.
  }
  if (!client.getCurrentUser()) {
    const err = { ...currentLink, lastError: 'Not signed in. Connect PASMS to sync.' };
    await savePasmsLink(err);
    return { syncedIds: [], failed: [{ external_ref_id: null, error: err.lastError }], skipped: true };
  }
  const pending = (await getOutbox()).filter((i) => i.status !== 'synced');
  if (!pending.length) return { syncedIds: [], failed: [], skipped: false };
  const res = await client.syncOutbox(pending, { pasmsUserId: client.getCurrentUser()?.uid || currentLink.pasms_user_id });
  const latest = await getOutbox();
  const next = latest.map((item) => {
    if (res.syncedIds.includes(item.external_ref_id)) return { ...item, status: 'synced', lastError: null, syncedAt: new Date().toISOString() };
    const f = res.failed.find((x) => x.external_ref_id === item.external_ref_id);
    if (f) return { ...item, status: 'pending', attempts: (item.attempts || 0) + 1, lastError: f.error };
    return item;
  });
  await saveOutbox(next);
  const nextLink = { ...currentLink, lastSyncAt: new Date().toISOString(), lastError: res.failed[0]?.error || null };
  await savePasmsLink(nextLink);
  return { ...res, skipped: false };
}

export async function enqueueAndSyncConfirmedResult(result, context = {}) {
  const link = await getPasmsLink();
  const incoming = buildSkorzOutboxItems([result], context).map((i) => ({ ...i, status: 'pending', attempts: 0, lastError: null }));
  if (!incoming.length) return { enqueued: 0, synced: false, link };
  const merged = mergeOutbox(await getOutbox(), incoming);
  await saveOutbox(merged);
  if (!(await canSyncPasms(link))) return { enqueued: incoming.length, synced: false, link, queued: true };
  const after = await getOutbox();
  const pending = after.filter((i) => i.status !== 'synced');
  if (!pending.length) return { enqueued: incoming.length, synced: true, link, queued: false };
  const res = await syncPending(link);
  return { enqueued: incoming.length, synced: (res.syncedIds || []).length > 0, link: await getPasmsLink(), ...res };
}
