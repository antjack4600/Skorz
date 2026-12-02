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

/**
 * Load drafts from persistent storage.
 */
function loadDrafts() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      drafts = JSON.parse(raw);
    }
  } catch (_err) {
    drafts = [];
  }
}

/**
 * Save drafts to persistent storage.
 */
function saveDrafts() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(drafts));
  } catch (_err) {
    // Storage may be unavailable in private mode; silently continue.
  }
}

loadDrafts();

/**
 * Save or upsert a draft by id.
 *
 * @param {Object} draft - Draft record with an id field
 */
export function saveDraft(draft) {
  if (!draft || !draft.id) {
    throw new Error('draft must have an id');
  }
  const existing = drafts.findIndex((d) => d.id === draft.id);
  const record = { ...draft, updatedAt: new Date().toISOString() };
  if (existing >= 0) {
    drafts[existing] = record;
  } else {
    drafts.push(record);
  }
  saveDrafts();
}

/**
 * Get all drafts sorted by updatedAt descending.
 *
 * @returns {Object[]}
 */
export function getDrafts() {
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
  return drafts.find((d) => d.id === id);
}

/**
 * Mark a draft as exported.
 *
 * @param {string} id
 */
export function markDraftExported(id) {
  const draft = drafts.find((d) => d.id === id);
  if (draft) {
    draft.exported = true;
    draft.updatedAt = new Date().toISOString();
    saveDrafts();
  }
}
