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
import { buildWritingPrompt, parseWritingResponse, isKnownAssignment } from '../src/ai-writing.mjs';
import { buildOpenMathPrompt, parseOpenMathResponse, isOpenMathAssignment } from '../src/open-math.mjs';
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

async function callAiVision({ prompt, image } = {}) {
  // AI vision provider adapter (Slice 2): cloud call with key from secret store (chmod 600, outside repo).
  // Secret file: /home/anthony/.config/opencode/skorz-vision.json -> { apiKey, baseUrl?, model? }
  const fsMod = await import('node:fs');
  let cfg = null;
  try {
    cfg = JSON.parse(fsMod.readFileSync('/home/anthony/.config/opencode/skorz-vision.json', 'utf8'));
  } catch {
    cfg = null;
  }
  if (!cfg || !cfg.apiKey) throw new Error('AI vision provider not configured');
  const baseUrl = String(cfg.baseUrl || 'https://api.groq.com/openai/v1');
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
