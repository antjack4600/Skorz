/**
 * Skors — Media store
 *
 * Stores references to captured student work (photo or video). Each record
 * links to an assignment and a student name. The actual media file is kept
 * locally; the record holds a local path and status.
 */

const MEDIA_KEY = 'skors_media';
let media = [];

/**
 * Load media records from persistent storage.
 */
function loadMedia() {
  try {
    const raw = localStorage.getItem(MEDIA_KEY);
    if (raw) {
      media = JSON.parse(raw);
    }
  } catch (_err) {
    media = [];
  }
}

/**
 * Save media records to persistent storage.
 */
function saveMedia() {
  try {
    localStorage.setItem(MEDIA_KEY, JSON.stringify(media));
  } catch (_err) {
    // Storage may be unavailable in private mode; silently continue.
  }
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
  const record = {
    id: (Date.now().toString(36) + Math.random().toString(36).slice(2)),
    assignmentId,
    studentName,
    type,
    capturedAt: new Date().toISOString(),
    localPath: null,
    status: 'captured',
  };
  media.push(record);
  saveMedia();
  return record;
}

/**
 * Get a media record by id.
 *
 * @param {string} id
 * @returns {Object|undefined}
 */
export function getMediaRecord(id) {
  return media.find((m) => m.id === id);
}

/**
 * Update the local path and status of a media record (e.g. after file save).
 *
 * @param {string} id
 * @param {Object} updates
 */
export function updateMediaRecord(id, updates) {
  const record = media.find((m) => m.id === id);
  if (!record) {
    throw new Error(`Media record not found: ${id}`);
  }
  Object.assign(record, updates);
  saveMedia();
  return record;
}

/**
 * Get all media records for an assignment.
 *
 * @param {string} assignmentId
 * @returns {Object[]}
 */
export function getMediaForAssignment(assignmentId) {
  return media.filter((m) => m.assignmentId === assignmentId);
}
