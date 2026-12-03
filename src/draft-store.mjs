/**
 * Skorz — Local draft store
 *
 * Offline-first queue of assignments and grading results. Stores drafts
 * locally (IndexedDB with localStorage fallback) so the app works without
 * a network connection. Drafts are exported later when cloud credentials
 * are available.
 */

const STORE_KEY = 'skorz_drafts';
let drafts = [];
let loadError = null;

/** Create a readable persistence error while retaining the original cause. */
function persistenceError(action, cause) {
  return new Error(`Could not ${action} local drafts. Check device storage and try again.`, { cause });
}

/**
 * Load drafts from persistent storage.
 */
function loadDrafts() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const loaded = JSON.parse(raw);
      if (!Array.isArray(loaded)) throw new Error('Saved drafts are not a list.');
      drafts = loaded;
    }
  } catch (err) {
    drafts = [];
    loadError = persistenceError('read', err);
  }
}

/**
 * Save drafts to persistent storage.
 */
function saveDrafts(nextDrafts) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(nextDrafts));
  } catch (err) {
    throw persistenceError('save', err);
  }
}

function ensureDraftsLoaded() {
  if (loadError) throw loadError;
}

loadDrafts();

/**
 * Save or upsert a draft by id.
 *
 * @param {Object} draft - Draft record with an id field
 */
export function saveDraft(draft) {
  ensureDraftsLoaded();
  if (!draft || !draft.id) {
    throw new Error('draft must have an id');
  }
  const nextDrafts = [...drafts];
  const existing = nextDrafts.findIndex((d) => d.id === draft.id);
  const record = { ...draft, updatedAt: new Date().toISOString() };
  if (existing >= 0) {
    nextDrafts[existing] = record;
  } else {
    nextDrafts.push(record);
  }
  saveDrafts(nextDrafts);
  drafts = nextDrafts;
}

/**
 * Get all drafts sorted by updatedAt descending.
 *
 * @returns {Object[]}
 */
export function getDrafts() {
  ensureDraftsLoaded();
  return [...drafts].sort((a, b) => {
    const ta = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const tb = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return tb - ta;
  });
}

/**
 * Get a single draft by id.
 *
 * @param {string} id
 * @returns {Object|undefined}
 */
export function getDraft(id) {
  ensureDraftsLoaded();
  return drafts.find((d) => d.id === id);
}

/**
 * Mark a draft as exported.
 *
 * @param {string} id
 */
export function markDraftExported(id) {
  ensureDraftsLoaded();
  const draft = drafts.find((d) => d.id === id);
  if (draft) {
    const nextDrafts = drafts.map((item) => item.id === id
      ? { ...item, exported: true, updatedAt: new Date().toISOString() }
      : item);
    saveDrafts(nextDrafts);
    drafts = nextDrafts;
  }
}
