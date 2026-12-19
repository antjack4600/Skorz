/**
 * Skorz — Export to email / SMS / PASMS (stubbed)
 *
 * Cloud credentials for email and SMS upload are not available until the
 * paid cloud services are set up (2 weeks out). These stubs save the files
 * locally and return a clear "not configured" message so the teacher knows
 * the files are safe on the device.
 *
 * PASMS integration: when a teacher's account is linked to a PASMS account,
 * grades and feedback notes can be automatically uploaded. When no PASMS
 * account is linked, files are saved locally with a "pending" flag so they
 * can be uploaded later. Without a PASMS account, the app functions fully
 * standalone — no account required.
 *
 * When cloud credentials are available, replace these stubs with real
 * email/SMS/PASMS integration.
 *
 * PASMS-HANDOFF:
 * from_app: Skorz
 * to_app: PASMS
 * status: needed
 * what: After scan grading, update gradebook and create student message with incorrect items.
 * data_contract: source_app="skorz", pasms_user_id, student_id, school_id,
 *   assignment_name, subject, term, score, points_possible, percent, scanned_at,
 *   external_ref_id, feedback_note, incorrect_items[]
 * notes: Message must be student-visible in PASMS inbox/messages. If no PASMS
 *   account linked, store locally and mark sync_pending=true.
 * date: 2026-12-07
 * author: OpenCode
 */

import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

function resolveExportDir() {
  if (process.env.SKORZ_EXPORT_DIR) return process.env.SKORZ_EXPORT_DIR;
  const home = process.env.HOME || homedir() || process.cwd();
  return join(home, 'Documents', 'Skorz', 'exports');
}

const EXPORT_DIR = resolveExportDir();

function ensureExportDir() {
  if (!existsSync(EXPORT_DIR)) {
    mkdirSync(EXPORT_DIR, { recursive: true });
  }
}

const NOT_CONFIGURED_MSG =
  'Cloud credentials not configured — files saved locally. Email/SMS upload available after cloud setup.';

const PASMS_PENDING_MSG =
  'PASMS account not linked — files saved locally. Link a PASMS account to upload grades and feedback.';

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
 * Upload grade and feedback to PASMS if a PASMS account is linked.
 * Otherwise, save files locally with a "pending" flag so they can be
 * uploaded later when a PASMS account is linked.
 *
 * PASMS gradebook update fields (per PASMS ecosystem handoff data contract):
 * - source_app: "skorz"
 * - pasms_user_id, student_id, school_id (optional until enrolled)
 * - assignment_name, subject, term
 * - score, points_possible, percent (rounded 2dp)
 * - scanned_at, external_ref_id (Skorz scan id)
 *
 * PASMS student message fields:
 * - source_app: "skorz"
 * - to_student_id / to_pasms_user_id
 * - subject: "Assignment feedback: <assignment_name>"
 * - body: score summary, what was incorrect, corrections/notes,
 *   teacher/scan reference, created_at
 *
 * @param {Object} gradeData - Grading results from the proposal/scan flow
 * @param {Object} gradeData.assignmentName - Assignment name
 * @param {Object} gradeData.subject - Subject (e.g., "english")
 * @param {Object} gradeData.gradeLevel - Grade level (e.g., "Grade 3")
 * @param {number} gradeData.scorePercent - Percentage raw/total*100 rounded 2dp
 * @param {number} gradeData.pointsEarned - Points earned
 * @param {number} gradeData.totalPoints - Total points possible
 * @param {string} gradeData.letter - Derived grade letter (F, C, B, A)
 * @param {boolean} gradeData.passed - Derived from score >= 70
 * @param {Array<string>} gradeData.incorrectQuestions - Question IDs flagged incorrect
 * @param {string} gradeData.scannedAt - ISO 8601 timestamp of when work was scanned
 * @param {Object} feedbackData - Teacher feedback notes
 * @param {string} feedbackData.feedbackNote - Teacher's feedback note for student
 * @param {Array<{id: string, correct: boolean}>} gradeData.incorrectDetails - Per-question correctness from review
 * @returns {Promise<{ok: boolean, message: string, savedLocally: boolean, pasmsUserId?: string}>}
 */
export async function uploadToPASMS(gradeData, feedbackData) {
  // Local-only by design: Skorz has no server-side auth. A "linked" PASMS
  // account means the teacher connected PASMS on this device (link stored in
  // localStorage by web/pasms-sync.js). We never claim an upload happened
  // unless a real upload path exists.
  let link = null;
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem('skorz.pasmsLink');
      link = raw ? JSON.parse(raw) : null;
      // Back-compat: accept legacy sentinel only if it is paired with a user id.
      if (!link && localStorage.getItem('skorz_pasms_account_linked') === 'true') {
        link = { userId: localStorage.getItem('pasms_user_id') || 'unknown-user', legacy: true };
      }
    }
  } catch {
    link = null;
  }
  const pasmsLinked = Boolean(link && link.userId);

  if (pasmsLinked) {
    // Construct the PASMS grade document per the data contract
    const pasmsGradeDoc = {
      source_app: 'skorz',
      pasms_user_id: link.userId || 'unknown-student',
      student_id: (typeof localStorage !== 'undefined' && localStorage.getItem('skorz_selected_student')) || gradeData.studentId || 'unknown-student',
      school_id: link.schoolId || (typeof localStorage !== 'undefined' && localStorage.getItem('skorz_school_id')) || '',
      assignment_name: gradeData.assignmentName || 'Unnamed Assignment',
      subject: gradeData.subject || 'english',
      term: gradeData.term || (typeof localStorage !== 'undefined' && localStorage.getItem('skorz_current_term')) || 'Fall 2026',
      score_percent: gradeData.scorePercent,
      letter: gradeData.letter || 'F',
      passed: gradeData.passed !== undefined ? gradeData.passed : gradeData.scorePercent >= 70,
      graded_by: link.userEmail || 'teacher-import',
      graded_at: gradeData.scannedAt || new Date().toISOString(),
      worksheet_id: (typeof localStorage !== 'undefined' && localStorage.getItem('skorz_worksheet_id')) || '',
      points_earned: gradeData.pointsEarned || 0,
      total_points: gradeData.totalPoints || 10,
      // Rubric integration fields (Pedalion 4-level scale + difficulty)
      assignment_type: gradeData.assignment_type || (typeof localStorage !== 'undefined' && localStorage.getItem('skorz_assignment_type')) || 'general',
      difficulty_color: gradeData.difficulty_color || '#18C96B',
      rubric_level: gradeData.rubric_level !== undefined ? gradeData.rubric_level :
        (gradeData.percent >= 90 ? 4 : gradeData.percent >= 75 ? 3 : gradeData.percent >= 60 ? 2 : gradeData.percent > 0 ? 1 : 0),
      rubric_label: gradeData.rubric_label || (gradeData.percent >= 90 ? 'Exemplary' : gradeData.percent >= 75 ? 'Proficient' : gradeData.percent >= 60 ? 'Developing' : gradeData.percent > 0 ? 'Beginning' : 'No evidence'),
    };

    // Construct the PASMS student message per the data contract
    const messageBody = [
      `Score: ${gradeData.scorePercent}% (${gradeData.pointsEarned || 0}/${gradeData.totalPoints || 10})`,
      `Grade: ${gradeData.letter || 'F'}`,
      ``,
      `Incorrect questions: ${gradeData.incorrectQuestions?.join(', ') || 'None'}`,
      ``,
      (feedbackData && feedbackData.feedbackNote) || 'No additional feedback provided.',
      ``,
      `Rubric: ${gradeData.rubric_label || '—'} (Level ${gradeData.rubric_level || '—'})`,
      `Bloom's: ${gradeData.bloom_level || '—'}`,
      `Formative checks: ${gradeData.formative_checks || '—'}`,
      `Scanned: ${gradeData.scannedAt || new Date().toLocaleDateString()}`,
      `Source: Skorz automated grading system`,
    ].join('\n');

    const messageDoc = {
      source_app: 'skorz',
      to_student_id: pasmsGradeDoc.student_id,
      to_pasms_user_id: pasmsGradeDoc.pasms_user_id,
      subject: `Assignment feedback: ${gradeData.assignmentName || 'Unnamed Assignment'}`,
      body: messageBody,
      created_at: new Date().toISOString(),
    };

    // No direct PASMS API upload is configured in this build. Save locally as a
    // pending record (so it can be synced by the PASMS sync flow) and report honestly.
    ensureExportDir();
    const pendingName = `pasms_pending_${Date.now()}_grade.json`;
    const pendingPath = join(EXPORT_DIR, pendingName);
    writeFileSync(pendingPath, JSON.stringify({ gradeData, feedbackData, pasmsGradeDoc, messageDoc, savedAt: new Date().toISOString(), pasmsLinked: true }, null, 2));

    return {
      ok: false,
      message: `PASMS account is linked, but direct upload is not configured in this build. Grade ${gradeData.letter || 'F'} (${gradeData.pointsEarned || 0}/${gradeData.totalPoints || 10}) was saved locally for sync.`,
      savedLocally: true,
      pasmsUserId: pasmsGradeDoc.pasms_user_id,
    };
  } else {
    // Save files locally with a pending flag so they can be uploaded later
    // when a PASMS account is linked. Use the existing exports/ directory
    // pattern but with "pasms_pending" prefix so they're distinguishable.
    const pendingData = {
      gradeData,
      feedbackData,
      savedAt: new Date().toISOString(),
    };

    const pendingName = `pasms_pending_${Date.now()}_grade.json`;
    ensureExportDir();
    const pendingPath = join(EXPORT_DIR, pendingName);
    writeFileSync(pendingPath, JSON.stringify(pendingData, null, 2));

    return {
      ok: false,
      message: PASMS_PENDING_MSG,
      savedLocally: true,
    };
  }
}

/**
 * Save files to the local exports folder.
 */
async function saveFilesLocally(files, destination) {
  ensureExportDir();
  for (const file of files) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const destName = `${destination}_${Date.now()}_${safeName}`;
    const fullPath = join(EXPORT_DIR, destName);
    const data = Buffer.isBuffer(file.data) ? file.data : Buffer.from(file.data);
    writeFileSync(fullPath, data);
  }
}
