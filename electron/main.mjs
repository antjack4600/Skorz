/**
 * Skorz — Electron main process
 *
 * Creates the BrowserWindow that loads the Skorz web app, enforces security
 * policies, and handles IPC between the renderer and the local file system.
 */

import { app, BrowserWindow, ipcMain, session, safeStorage } from 'electron';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gradeFromRaw } from '../src/grading.mjs';
import { writeGradeXlsx } from '../src/xlsx-writer.mjs';
import { writeIncorrectAnswersTxt } from '../src/txt-writer.mjs';
import { buildMathVisionPrompt, parseVisionResponse } from '../src/ai-vision.mjs';
import { buildWritingPrompt, parseWritingResponse, isKnownAssignment } from '../src/ai-writing.mjs';
import { buildOpenMathPrompt, parseOpenMathResponse, isOpenMathAssignment } from '../src/open-math.mjs';
import { loadPedalionWorksheet, pedalionWorksheetToAssignment, assertPdfPathWithinRoot } from '../src/worksheet-loader.mjs';
import { createProposal } from '../src/proposal.mjs';

let mainWindow = null;
const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Create the main BrowserWindow.
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#F6F3FA',
    icon: join(__dirname, '..', 'assets', 'icon.png'),
    webPreferences: {
      preload: join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  // Load the web app from the local file system
  const indexPath = join(__dirname, '..', 'web', 'assignment-form.html');
  mainWindow.loadFile(indexPath);

  // Open DevTools in development (uncomment for debugging)
  // mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/**
 * App ready.
 */
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    const isLocalApp = webContents.getURL().startsWith('file:');
    const isCapturePermission = permission === 'media' &&
      (details.mediaTypes || []).length > 0 && details.mediaTypes.every((type) => type === 'video');
    callback(isLocalApp && isCapturePermission);
  });
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

/**
 * IPC: Generate and save the grade spreadsheet (.xlsx) and incorrect-answers
 * notes (.txt) for a confirmed grading result. Runs in the main process so
 * ExcelJS (a Node module) is available.
 *
 * @param {Object} params
 * @param {Object} params.result - Confirmed grading result
 * @param {Object} params.assignment - Assignment record
 */
/**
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
 */
ipcMain.handle('skorz:save-grade-files', async (event, { result, assignment }) => {
  if (!result?.confirmed || !result.confirmedBy) {
    throw new Error('Teacher confirmation is required before files can be written.');
  }
  if (!assignment || !Number.isFinite(assignment.totalPointsPossible)) {
    throw new Error('A valid assignment is required before files can be written.');
  }
  const grade = gradeFromRaw(result.pointsEarned, assignment.totalPointsPossible);
  const trustedResult = {
    ...result,
    assignmentName: assignment.name,
    subject: assignment.subject,
    gradeLevel: assignment.gradeLevel,
    totalPointsPossible: assignment.totalPointsPossible,
    percent: grade.percent,
    letter: grade.letter,
    passed: grade.passed,
    // Rubric integration fields from the assignment model
    rubricLevel: assignment.rubricLevel,
    rubricLabel: assignment.rubricLabel,
    bloomLevel: assignment.bloomLevel,
    formativeChecks: assignment.formativeChecks,
    difficultyColor: assignment.difficultyColor,
    assignmentType: assignment.assignmentType,
  };

  const exportsDir = join(app.getPath('documents'), 'Skorz', 'exports');
  mkdirSync(exportsDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeStudent = String(result.studentName || 'student').replace(/[^a-zA-Z0-9._-]/g, '_');

  const xlsxBuffer = await writeGradeXlsx(trustedResult, assignment);
  const xlsxName = `skorz_grades_${safeStudent}_${timestamp}.xlsx`;
  const xlsxPath = join(exportsDir, xlsxName);
  writeFileSync(xlsxPath, Buffer.from(xlsxBuffer));

  const txtContent = writeIncorrectAnswersTxt(trustedResult, assignment);
  const txtName = `skorz_incorrect_answers_${safeStudent}_${timestamp}.txt`;
  const txtPath = join(exportsDir, txtName);
  writeFileSync(txtPath, txtContent);

  // Attempt PASMS upload if a PASMS account is linked;
  // otherwise files are already saved locally with a "pending" flag
  // set by the uploadToPASMS() stub in src/export.mjs.
  try {
    const { default: { uploadToPASMS } } = await import('../src/export.mjs');
    const uploadResult = await uploadToPASMS(
      {
        assignmentName: assignment.name,
        subject: assignment.subject,
        scorePercent: grade.percent,
        pointsEarned: result.pointsEarned,
        totalPoints: assignment.totalPointsPossible,
        letter: grade.letter,
        passed: grade.passed,
        incorrectQuestions: result.questionCorrectness || [],
        scannedAt: new Date().toISOString(),
        // Rubric integration fields
        assignment_type: assignment.assignmentType,
        difficulty_color: assignment.difficultyColor,
        rubric_level: assignment.rubricLevel,
        rubric_label: assignment.rubricLabel,
        bloom_level: assignment.bloomLevel,
        formative_checks: assignment.formativeChecks,
      },
      {
        feedbackNote: result.teacherComments || 'No additional feedback provided.',
        // Rubric feedback note
        rubricNote: `${assignment.rubricLabel || '—'} (Level ${assignment.rubricLevel || '—'})`,
      }
    );
    // Return upload status alongside the local file paths
    return {
      ok: true,
      xlsxPath,
      txtPath,
      grade,
      pasmsUpload: uploadResult,
    };
  } catch (e) {
    // If upload fails (e.g., no PASMS integration yet), still return success
    // for the local file write — the upload can be retried later.
    console.error('PASMS upload deferred:', e);
    return { ok: true, xlsxPath, txtPath, grade, pasmsUpload: { ok: false, message: 'PASMS upload deferred, files saved locally.' } };
  }
});

/**
 * IPC: Run math final-answer AI vision grading proposal for a captured work
 * (Slice 2). Produces an AI proposal only — teacher must confirm before any
 * file write (existing skorz:save-grade-files gate re-checks confirmation).
 * AI/OMR output is proposal-only; gradeFromRaw stays the final authority.
 */
let mathVisionClient = null;

async function callAiVision({ prompt, image } = {}) {
  // AI vision provider adapter (Slice 2): cloud call with key from secret store (chmod 600, outside repo).
  // Config: SKORZ_VISION_CONFIG or ~/.config/opencode/skorz-vision.json -> { apiKey, baseUrl?, model? }
  const fsMod = await import('node:fs');
  const osMod = await import('node:os');
  let cfg = null;
  try {
    const configPath = process.env.SKORZ_VISION_CONFIG
      || join(osMod.homedir(), '.config', 'opencode', 'skorz-vision.json');
    cfg = JSON.parse(fsMod.readFileSync(configPath, 'utf8'));
  } catch {
    cfg = null;
  }
  if (!cfg || !cfg.apiKey) throw new Error('AI vision provider not configured');
  const baseUrl = String(cfg.baseUrl || process.env.SKORZ_AI_BASE_URL || 'https://api.groq.com/openai/v1');
  const model = String(cfg.model || 'llama-3.2-90b-vision');
  const content = image
    ? [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: image } }]
    : [{ type: 'text', text: prompt }];
  const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.apiKey}` },
    body: JSON.stringify({ model, messages: [{ role: 'user', content }] }),
  });
  if (!res.ok) throw new Error(`AI vision provider failed: ${res.status}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  return typeof text === 'string' ? text : JSON.stringify(data);
}

ipcMain.handle('skorz:aiGrade', async (event, { assignment, frame, mediaRecord, image } = {}) => {
  if (!assignment || !Number.isFinite(assignment.totalPointsPossible)) {
    throw new Error('A valid assignment is required');
  }
  const prompt = buildMathVisionPrompt({ assignment, frameMeta: frame || {} });
  const responseText = await callAiVision({ prompt, image: typeof image === 'string' && image ? image : undefined });
  const parsed = parseVisionResponse(responseText, {
    pointsPerQuestion: assignment.pointsPerQuestion || {},
    questionIds: Object.keys(assignment.pointsPerQuestion || {}),
    totalPointsPossible: assignment.totalPointsPossible,
  });
  const aiComments = {};
  const perQuestion = parsed.perQuestion || {};
  for (const [qId, info] of Object.entries(perQuestion)) {
    if (!info) continue;
    if (info.needsReview) aiComments[qId] = `AI answer uncertain for ${qId}; teacher review required`;
    else if (!info.pointsEarned) aiComments[qId] = `AI marked ${qId} incorrect`;
  }
  const proposal = createProposal({
    assignment,
    mediaRecord: mediaRecord || { studentName: 'Unknown' },
    rawPointsEarned: parsed.rawPointsEarned,
    aiComments,
  });
  return { proposal, needsReview: parsed.needsReview, answers: parsed.answers };
});

ipcMain.handle('skorz:load-worksheet-pair', async (_event, { pdfPath } = {}) => {
  if (!pdfPath || typeof pdfPath !== 'string') {
    throw new Error('pdfPath is required');
  }
  assertPdfPathWithinRoot(pdfPath);
  const result = loadPedalionWorksheet(pdfPath);
  if (!result.ok) {
    return { ok: false, error: result.error, errors: result.errors || [] };
  }
  const assignmentSeed = pedalionWorksheetToAssignment(result.worksheet);
  return { ok: true, worksheet: result.worksheet, assignmentSeed, jsonPath: result.jsonPath };
});

// Secure storage (Electron safeStorage) for PASMS secrets/config.
// Stores encrypted JSON blobs under the app's userData directory.
function secureStorePath(name) {
  const safe = String(name || '').replace(/[^a-zA-Z0-9._-]/g, '_');
  return join(app.getPath('userData'), `secure-${safe}.bin`);
}

ipcMain.handle('skorz:secure-set', async (_event, { name, value } = {}) => {
  if (!name || typeof name !== 'string') throw new Error('name required');
  const payload = JSON.stringify(value ?? null);
  const fsMod = await import('node:fs');
  if (safeStorage.isEncryptionAvailable()) {
    const enc = safeStorage.encryptString(payload);
    fsMod.writeFileSync(secureStorePath(name), enc);
    return { ok: true, encrypted: true };
  }
  // Fallback: write plaintext with restrictive perms (still local-only).
  const p = secureStorePath(name);
  fsMod.writeFileSync(p, payload, { encoding: 'utf8', mode: 0o600 });
  return { ok: true, encrypted: false };
});

ipcMain.handle('skorz:secure-get', async (_event, { name } = {}) => {
  if (!name || typeof name !== 'string') throw new Error('name required');
  const fsMod = await import('node:fs');
  const p = secureStorePath(name);
  if (!fsMod.existsSync(p)) return { ok: true, value: null };
  const buf = fsMod.readFileSync(p);
  try {
    if (safeStorage.isEncryptionAvailable()) {
      const txt = safeStorage.decryptString(buf);
      return { ok: true, value: JSON.parse(txt) };
    }
  } catch {
    // fall through to plaintext read
  }
  try {
    return { ok: true, value: JSON.parse(buf.toString('utf8')) };
  } catch {
    return { ok: true, value: null };
  }
});

ipcMain.handle('skorz:secure-delete', async (_event, { name } = {}) => {
  if (!name || typeof name !== 'string') throw new Error('name required');
  const fsMod = await import('node:fs');
  const p = secureStorePath(name);
  if (fsMod.existsSync(p)) fsMod.unlinkSync(p);
  return { ok: true };
});


/**
 * IPC: Run AI open-math grading proposal for a no-known-answer math assignment (Slice 5).
 * AI proposes a score from the work shown (no answer key); teacher must confirm before any
 * file write (existing skorz:save-grade-files gate re-checks confirmation). gradeFromRaw final.
 */
ipcMain.handle('skorz:aiGradeOpenMath', async (event, { assignment, mediaRecord } = {}) => {
  if (!assignment) {
    throw new Error('An assignment is required');
  }
  if (!isOpenMathAssignment(assignment)) {
    throw new Error('Open math grading requires an openMath assignment');
  }
  const prompt = buildOpenMathPrompt({ assignment, frameMeta: {} });
  const responseText = await callAiVision({ prompt });
  const parsed = parseOpenMathResponse(responseText, {
    pointsPerQuestion: assignment.pointsPerQuestion || {},
    questionIds: Object.keys(assignment.pointsPerQuestion || {}),
  });
  const aiComments = {};
  const perQuestion = parsed.perQuestion || {};
  for (const [qId, info] of Object.entries(perQuestion)) {
    if (!info) continue;
    if (info.needsReview) aiComments[qId] = `AI answer uncertain for ${qId}; teacher review required`;
  }
  const proposal = createProposal({
    assignment,
    mediaRecord: mediaRecord || { studentName: 'Unknown' },
    rawPointsEarned: parsed.rawPointsEarned,
    aiComments,
  });
  return { proposal, needsReview: parsed.needsReview, answers: parsed.answers };
});



/**
 * IPC: Run AI writing grading proposal for a known Pedalion assignment (Slice 4, English writing).
 * AI rubric-based scoring proposes points; teacher must confirm before any file write
 * (existing skorz:save-grade-files gate re-checks confirmation). gradeFromRaw stays final.
 */
ipcMain.handle('skorz:aiGradeWriting', async (event, { assignment, mediaRecord, writing } = {}) => {
  if (!assignment || !Number.isFinite(assignment.totalPointsPossible)) {
    throw new Error('A valid assignment is required');
  }
  if (!isKnownAssignment(assignment)) {
    throw new Error('AI writing grading is only available for known Pedalion assignments');
  }
  if (!assignment.rubric) {
    throw new Error('A preloaded rubric is required for AI writing grading');
  }
  const prompt = buildWritingPrompt({ assignment, studentWriting: typeof writing === 'string' ? writing : '' });
  const responseText = await callAiVision({ prompt });
  const parsed = parseWritingResponse(responseText, {
    pointsPerQuestion: assignment.pointsPerQuestion || {},
    questionIds: Object.keys(assignment.pointsPerQuestion || {}),
    rubric: assignment.rubric,
  });
  const aiComments = {};
  const perQuestion = parsed.perQuestion || {};
  for (const [qId, info] of Object.entries(perQuestion)) {
    if (!info) continue;
    if (info.needsReview) aiComments[qId] = `AI answer uncertain for ${qId}; teacher review required`;
    else if (!info.pointsEarned) aiComments[qId] = `AI marked ${qId} incorrect`;
  }
  const proposal = createProposal({
    assignment,
    mediaRecord: mediaRecord || { studentName: 'Unknown' },
    rawPointsEarned: parsed.rawPointsEarned,
    aiComments,
  });
  return { proposal, needsReview: parsed.needsReview, answers: parsed.answers };
});


