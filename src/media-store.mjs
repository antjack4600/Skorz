/**
 * Skorz — Media store
 *
 * Stores references to captured student work (photo or video). Each record
 * links to an assignment and a student name. The actual media file is kept
 * locally; the record holds a local path and status.
 */

const MEDIA_KEY = 'skorz_media';
let media = [];
let loadError = null;

/** Create a readable persistence error while retaining the original cause. */
function persistenceError(action, cause) {
  return new Error(`Could not ${action} captured-work records. Check device storage and try again.`, { cause });
}

/**
 * Load media records from persistent storage.
 */
function loadMedia() {
  try {
    const raw = localStorage.getItem(MEDIA_KEY);
    if (raw) {
      const loaded = JSON.parse(raw);
      if (!Array.isArray(loaded)) throw new Error('Saved media records are not a list.');
      media = loaded;
    }
  } catch (err) {
    media = [];
    loadError = persistenceError('read', err);
  }
}

/**
 * Save media records to persistent storage.
 */
function saveMedia(nextMedia) {
  try {
    localStorage.setItem(MEDIA_KEY, JSON.stringify(nextMedia));
  } catch (err) {
    throw persistenceError('save', err);
  }
}

function ensureMediaLoaded() {
  if (loadError) throw loadError;
}

loadMedia();

/**
 * Create a media record for captured student work.
 *
 * @param {Object} params
 * @param {string} params.assignmentId - The assignment this work belongs to
 * @param {string} params.studentName - Name of the student
 * @param {'photo'|'video'} params.type - Capture type
 * @returns {Object} MediaRecord { id, assignmentId, studentName, type, capturedAt, localPath, status }
 */
export function createMediaRecord({ assignmentId, studentName, type }) {
  ensureMediaLoaded();
  const record = {
    id: ((typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2))),
    assignmentId,
    studentName,
    type,
    capturedAt: new Date().toISOString(),
    localPath: null,
    status: 'captured',
  };
  const nextMedia = [...media, record];
  saveMedia(nextMedia);
  media = nextMedia;
  return record;
}

/**
 * Get a media record by id.
 *
 * @param {string} id
 * @returns {Object|undefined}
 */
export function getMediaRecord(id) {
  ensureMediaLoaded();
  return media.find((m) => m.id === id);
}

/**
 * Update the local path and status of a media record (e.g. after file save).
 *
 * @param {string} id
 * @param {Object} updates
 */
export function updateMediaRecord(id, updates) {
  ensureMediaLoaded();
  const record = media.find((m) => m.id === id);
  if (!record) {
    throw new Error(`Media record not found: ${id}`);
  }
  const updatedRecord = { ...record, ...updates };
  const nextMedia = media.map((item) => item.id === id ? updatedRecord : item);
  saveMedia(nextMedia);
  media = nextMedia;
  return updatedRecord;
}

/**
 * Get all media records for an assignment.
 *
 * @param {string} assignmentId
 * @returns {Object[]}
 */
export function getMediaForAssignment(assignmentId) {
  ensureMediaLoaded();
  return media.filter((m) => m.assignmentId === assignmentId);
}
