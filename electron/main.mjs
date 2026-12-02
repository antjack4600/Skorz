/**
 * Skorz — Electron main process
 *
 * Creates the BrowserWindow that loads the Skorz web app, enforces security
 * policies, and handles IPC between the renderer and the local file system.
 */

import { app, BrowserWindow, ipcMain, shell } from 'electron';
import { writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import ExcelJS from 'exceljs';

let mainWindow = null;

/**
 * Create the main BrowserWindow.
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // required for getUserMedia camera access in Electron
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
 * IPC: Save a file to the local exports folder.
 * Renderer sends { fileName, contentBase64, mimeType }.
 */
ipcMain.handle('skorz:save-file', async (event, { fileName, contentBase64, mimeType }) => {
  const exportsDir = join(app.getPath('documents'), 'Skorz', 'exports');
  if (!existsSync(exportsDir)) {
    mkdirSync(exportsDir, { recursive: true });
  }

  const safeName = String(fileName).replace(/[^a-zA-Z0-9._-]/g, '_');
  const fullPath = join(exportsDir, safeName);
  const buffer = Buffer.from(contentBase64, 'base64');
  writeFileSync(fullPath, buffer);
  return { ok: true, path: fullPath };
});

/**
 * IPC: List saved export files.
 */
ipcMain.handle('skorz:list-exports', async () => {
  const exportsDir = join(app.getPath('documents'), 'Skorz', 'exports');
  if (!existsSync(exportsDir)) {
    return [];
  }
  return readdirSync(exportsDir).map((f) => ({
    name: f,
    path: join(exportsDir, f),
  }));
});

/**
 * IPC: Open a file in the default system application.
 */
ipcMain.handle('skorz:open-file', async (event, filePath) => {
  await shell.openPath(filePath);
  return { ok: true };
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
  const exportsDir = join(app.getPath('documents'), 'Skorz', 'exports');
  if (!existsSync(exportsDir)) {
    mkdirSync(exportsDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeStudent = String(result.studentName || 'student').replace(/[^a-zA-Z0-9._-]/g, '_');

  // --- Build .xlsx via ExcelJS ---
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Skorz';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Grades');
  const headers = [
    'Student', 'Assignment', 'Subject', 'Grade Level', 'Date',
    'Total Points Possible', 'Points Earned', 'Percent', 'Letter', 'Passed', 'Incorrect Notes',
  ];
  sheet.addRow(headers);

  const incorrectNotes = (result.incorrectNotes || [])
    .map((n) => `${n.question}: ${n.comment || 'Incorrect'}`)
    .join('; ');

  sheet.addRow([
    result.studentName,
    result.assignmentName || assignment.name,
    result.subject || assignment.subject,
    result.gradeLevel || assignment.gradeLevel,
    result.dateGraded ? new Date(result.dateGraded).toLocaleDateString() : '',
    assignment.totalPointsPossible,
    result.pointsEarned,
    result.percent,
    result.letter,
    result.passed ? 'Yes' : 'No',
    incorrectNotes || '',
  ]);

  sheet.columns = headers.map((h) => ({ width: Math.max(h.length + 2, 15) }));

  const xlsxBuffer = await workbook.xlsx.writeBuffer();
  const xlsxName = `skorz_grades_${safeStudent}_${timestamp}.xlsx`;
  const xlsxPath = join(exportsDir, xlsxName);
  writeFileSync(xlsxPath, Buffer.from(xlsxBuffer));

  // --- Build .txt notes ---
  const txtContent = [
    'Skorz — Incorrect Answers Report',
    '==============================',
    '',
    `Student: ${result.studentName || 'Unknown'}`,
    `Assignment: ${result.assignmentName || assignment.name || 'Unknown'}`,
    `Subject: ${result.subject || assignment.subject || 'Unknown'}`,
    `Grade: ${result.gradeLevel || assignment.gradeLevel || 'Unknown'}`,
    `Date Graded: ${result.dateGraded || ''}`,
    `Total Points Possible: ${assignment.totalPointsPossible}`,
    `Points Earned: ${result.pointsEarned || 0}`,
    `Percent: ${result.percent || 0}%`,
    `Letter: ${result.letter || 'N/A'} (${result.passed ? 'Passed' : 'Failed'})`,
    '',
    'Incorrect Answers:',
    '------------------',
    ...((result.incorrectNotes || []).length === 0
      ? ['None — perfect score!']
      : (result.incorrectNotes || []).map((n, i) => [
          '',
          `${i + 1}. Question ${n.question}`,
          `   Wrong answer: ${n.wrongAnswer || 'no answer'}`,
          `   Correct answer: ${n.correctAnswer || 'see key'}`,
          `   Comment: ${n.comment || 'Incorrect'}`,
        ].join('\n'))),
    '',
    'End of report.',
  ].join('\n');

  const txtName = `skorz_incorrect_answers_${safeStudent}_${timestamp}.txt`;
  const txtPath = join(exportsDir, txtName);
  writeFileSync(txtPath, txtContent);

  return { ok: true, xlsxPath, txtPath };
});
