/**
 * Skorz — Electron main process
 *
 * Creates the BrowserWindow that loads the Skorz web app, enforces security
 * policies, and handles IPC between the renderer and the local file system.
 */

import { app, BrowserWindow, ipcMain, session } from 'electron';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gradeFromRaw } from '../src/grading.mjs';
import { writeGradeXlsx } from '../src/xlsx-writer.mjs';
import { writeIncorrectAnswersTxt } from '../src/txt-writer.mjs';
import { buildMathVisionPrompt, parseVisionResponse } from '../src/ai-vision.mjs';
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

  return { ok: true, xlsxPath, txtPath, grade };
});

/**
 * IPC: Run math final-answer AI vision grading proposal for a captured work
 * (Slice 2). Produces an AI proposal only — teacher must confirm before any
 * file write (existing skorz:save-grade-files gate re-checks confirmation).
 * AI/OMR output is proposal-only; gradeFromRaw stays the final authority.
 */
let mathVisionClient = null;
async function callMathVision({ prompt }) {
  // AI vision provider adapter (Slice 2): cloud call with key from secret store (chmod 600, outside repo).
  // Not configured yet -> explicit error; provider/credential wiring is a later sub-task.
  if (!mathVisionClient) throw new Error('AI vision provider not configured');
  return mathVisionClient({ prompt });
}

ipcMain.handle('skorz:aiGrade', async (event, { assignment, frame, mediaRecord } = {}) => {
  if (!assignment || !Number.isFinite(assignment.totalPointsPossible)) {
    throw new Error('A valid assignment is required');
  }
  const prompt = buildMathVisionPrompt({ assignment, frameMeta: frame || {} });
  const responseText = await callMathVision({ prompt });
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
