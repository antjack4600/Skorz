/**
 * Store captured work and answer-key files as blobs in IndexedDB.
 * @module
 */

const DB_NAME = 'skorz-local-files';
const STORE_NAME = 'files';
let databasePromise;

/**
 * Open the local blob database once per renderer session.
 * @returns {Promise<IDBDatabase>}
 */
function openDatabase() {
  if (!globalThis.indexedDB) {
    return Promise.reject(new Error('This browser does not support local file storage.'));
  }
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
          request.result.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open local file storage.'));
    });
  }
  return databasePromise;
}

/**
 * Save a Blob under a namespaced identifier on this device.
 * @param {'media'|'answer-key'} kind
 * @param {string} id
 * @param {Blob} blob
 * @returns {Promise<void>}
 */
export async function saveLocalBlob(kind, id, blob) {
  const db = await openDatabase();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(blob, `${kind}:${id}`);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Could not save the selected file.'));
    transaction.onabort = () => reject(transaction.error || new Error('Saving the selected file was cancelled.'));
  });
}

/**
 * Retrieve a previously saved local Blob.
 * @param {'media'|'answer-key'} kind
 * @param {string} id
 * @returns {Promise<Blob|undefined>}
 */
export async function getLocalBlob(kind, id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(`${kind}:${id}`);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not read the saved file.'));
  });
}
