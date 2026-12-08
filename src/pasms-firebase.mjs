/**
 * PASMS Firebase sync client for Skorz (SDK-injected; no bare firebase imports).
 * PASMS-HANDOFF: Skorz local-first; optional link; teacher-confirmed uploads only.
 */

function resolveApp(sdk, config) {
  const appConfig = {
    apiKey: config?.apiKey,
    authDomain: config?.authDomain,
    projectId: config?.projectId
  };
  const name = `skorz-${config?.projectId || 'pasms'}`;
  if (typeof sdk.getApps === 'function' && typeof sdk.getApp === 'function') {
    const existing = sdk.getApps().find((a) => a?.name === name);
    return existing ? sdk.getApp(name) : sdk.initializeApp(appConfig, name);
  }
  return sdk.initializeApp(appConfig);
}

export function createPasmsFirebaseClient(config, sdk) {
  if (!sdk) throw new Error('Firebase SDK is required');
  const app = resolveApp(sdk, config);
  const auth = sdk.getAuth(app);
  const db = sdk.getFirestore(app);
  let currentUser = auth?.currentUser || null;

  return {
    async signIn(email, password) {
      const cred = await sdk.signInWithEmailAndPassword(auth, email, password);
      currentUser = cred?.user || null;
      return currentUser;
    },
    async signOut() {
      await sdk.signOut(auth);
      currentUser = null;
    },
    getCurrentUser() {
      return currentUser || auth?.currentUser || null;
    },
    async syncOutbox(items = [], { pasmsUserId } = {}) {
      const syncedIds = [];
      const failed = [];
      for (const item of items) {
        const externalRefId = item?.external_ref_id;
        try {
          const collection = item?.collection || 'external_grade_records';
          const ref = sdk.doc(db, collection, externalRefId);
          const now = typeof sdk.serverTimestamp === 'function' ? sdk.serverTimestamp() : new Date().toISOString();
          await sdk.setDoc(ref, {
            ...(item?.payload || {}),
            source_app: item?.payload?.source_app || 'skorz',
            external_ref_id: item?.payload?.external_ref_id || externalRefId,
            pasms_user_id: pasmsUserId || item?.payload?.pasms_user_id || null,
            updated_at: now,
            synced_at: now
          }, { merge: true });
          syncedIds.push(externalRefId);
        } catch (err) {
          failed.push({ external_ref_id: externalRefId, error: err?.message || String(err) });
        }
      }
      return { syncedIds, failed };
    }
  };
}
