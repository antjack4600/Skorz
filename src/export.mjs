/**
 * Skors — Export to email / SMS (stubbed)
 *
 * Cloud credentials for email and SMS upload are not available until the
 * paid cloud services are set up (2 weeks out). These stubs save the files
 * locally and return a clear "not configured" message so the teacher knows
 * the files are safe on the device.
 *
 * When cloud credentials are available, replace these stubs with real
 * email/SMS integration.
 */

import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const EXPORT_DIR = join(process.cwd(), 'exports');

if (!existsSync(EXPORT_DIR)) {
  mkdirSync(EXPORT_DIR, { recursive: true });
}

const NOT_CONFIGURED_MSG =
  'Cloud credentials not configured — files saved locally. Email/SMS upload available after cloud setup.';

/**
 * Stub: export files to email.
 *
 * @param {Array<{name: string, data: Buffer | string}>} files
 * @returns {Promise<{ok: boolean, message: string, savedLocally: boolean}>}
 */
export async function exportToEmail(files) {
  await saveFilesLocally(files, 'email');
  return {
    ok: false,
    message: NOT_CONFIGURED_MSG,
    savedLocally: true,
  };
}

/**
 * Stub: export files to SMS (school management system).
 *
 * @param {Array<{name: string, data: Buffer | string}>} files
 * @returns {Promise<{ok: boolean, message: string, savedLocally: boolean}>}
 */
export async function exportToSms(files) {
  await saveFilesLocally(files, 'sms');
  return {
    ok: false,
    message: NOT_CONFIGURED_MSG,
    savedLocally: true,
  };
}

/**
 * Save files to the local exports folder.
 */
async function saveFilesLocally(files, destination) {
  for (const file of files) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const destName = `${destination}_${Date.now()}_${safeName}`;
    const fullPath = join(EXPORT_DIR, destName);
    const data = Buffer.isBuffer(file.data) ? file.data : Buffer.from(file.data);
    writeFileSync(fullPath, data);
  }
}
