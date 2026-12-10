import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  WORKSHEETS_ROOT,
  getWorksheetJsonPath,
  parseWorksheetFilename,
  validatePedalionWorksheetJson,
  findWorksheetJson,
  loadPedalionWorksheet,
  discoverWorksheetPairs,
  pedalionWorksheetToAssignment,
  loadWorksheetRegistry,
  crossCheckWorksheetRegistry,
} from '../src/worksheet-loader.mjs';

function makeValidWorksheetJson(overrides = {}) {
  return {
    source_app: 'pedalion',
    worksheet_id: '100001',
    printed_id: '100001',
    version: 1,
    key_version: 1,
    schema_version: 1,
    external_ref_id: null,
    subject: 'Math',
    grade: 'Kindergarten',
    grade_level: 'K',
    term: 'Term 1',
    assessment_name: 'Count to 5',
    assessment_type: 'worksheet',
    title: 'Count to 5',
    skill: 'Counting 1-5',
    type: 'worksheet',
    question_count: 2,
    total_points: 2,
    points_per_question: 1,
    question_ids: ['q1', 'q2'],
    questions: {
      q1: { question_id: 'q1', type: 'short_answer', text: 'Count the shapes.', points: 1 },
      q2: { question_id: 'q2', type: 'short_answer', text: 'Count the shapes.', points: 1 },
    },
    answer_key: {
      teacher_admin_only: true,
      q1: '3',
      q2: '5',
    },
    answer_sheet: {
      teacher_admin_only: true,
      printed_student_sheet_has_no_correct_answers: true,
    },
    qr: {
      source_app: 'pedalion',
      printed_qr_payload: '100001',
      canonical_printed_qr_payload: '100001',
      encoded_payload: 'https://pedalion-edtech.netlify.app/worksheet-scan.html?id=100001&worksheetId=100001&source=pedalion',
      chooser_url: 'https://pedalion-edtech.netlify.app/worksheet-scan.html?id=100001&worksheetId=100001&source=pedalion',
      contains_answers: false,
    },
    ...overrides,
  };
}

test('getWorksheetJsonPath swaps .pdf for .json', () => {
  assert.equal(
    getWorksheetJsonPath('/tmp/G1_Math_Number_Bonds_to_10.pdf'),
    '/tmp/G1_Math_Number_Bonds_to_10.json'
  );
});

test('parseWorksheetFilename parses canonical G1 names', () => {
  const parsed = parseWorksheetFilename('/x/G1_Math_Number_Bonds_to_10.pdf');
  assert.deepEqual(parsed, {
    gradeToken: '1',
    subjectToken: 'Math',
    titleToken: 'Number_Bonds_to_10',
    extension: 'pdf',
    basename: 'G1_Math_Number_Bonds_to_10',
  });
});

test('validatePedalionWorksheetJson accepts valid JSON', () => {
  const result = validatePedalionWorksheetJson(makeValidWorksheetJson());
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});

test('validatePedalionWorksheetJson rejects missing required fields', () => {
  const bad = makeValidWorksheetJson();
  delete bad.worksheet_id;
  const result = validatePedalionWorksheetJson(bad);
  assert.equal(result.valid, false);
  assert.match(result.errors.join(' | '), /missing required field worksheet_id/);
});

test('validatePedalionWorksheetJson enforces safety/privacy constraints', () => {
  const bad = makeValidWorksheetJson({
    source_app: 'other',
    answer_key: { teacher_admin_only: false, q1: '3' },
    answer_sheet: { teacher_admin_only: true, printed_student_sheet_has_no_correct_answers: false },
    qr: { printed_qr_payload: '1', encoded_payload: 'u', contains_answers: true },
  });
  const result = validatePedalionWorksheetJson(bad);
  assert.equal(result.valid, false);
  assert.match(result.errors.join(' | '), /invalid source_app/);
  assert.match(result.errors.join(' | '), /answer key not teacher-private/);
  assert.match(result.errors.join(' | '), /printed_student_sheet_has_no_correct_answers/);
  assert.match(result.errors.join(' | '), /QR contains answers/);
});

test('findWorksheetJson returns missing metadata error when JSON absent', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skorz-ws-'));
  const pdfPath = path.join(dir, 'G1_Math_Number_Bonds_to_10.pdf');
  fs.writeFileSync(pdfPath, '%PDF-1.4 fake');
  const result = findWorksheetJson(pdfPath);
  assert.equal(result.data, null);
  assert.match(result.error, /missing metadata/);
});

test('loadPedalionWorksheet loads a valid PDF+JSON pair', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skorz-ws-'));
  const pdfPath = path.join(dir, 'G1_Math_Number_Bonds_to_10.pdf');
  const jsonPath = path.join(dir, 'G1_Math_Number_Bonds_to_10.json');
  fs.writeFileSync(pdfPath, '%PDF-1.4 fake');
  fs.writeFileSync(jsonPath, JSON.stringify(makeValidWorksheetJson({
    title: 'Number Bonds to 10',
    assessment_name: 'Number Bonds to 10',
    subject: 'Math',
    grade: 'Grade 1',
    grade_level: '1',
  })));

  const result = loadPedalionWorksheet(pdfPath);
  assert.equal(result.ok, true);
  assert.equal(result.jsonPath, jsonPath);
  assert.equal(result.worksheet.id, '100001');
  assert.equal(result.worksheet.title, 'Number Bonds to 10');
  assert.equal(result.worksheet.subject, 'Math');
  assert.equal(result.worksheet.grade_level, '1');
  assert.equal(result.worksheet.difficulty_color, 'AUTO');
  assert.equal(result.worksheet.student_sheet_has_no_answers, true);
  assert.equal(result.worksheet.answer_key.teacher_admin_only, true);
});

test('loadPedalionWorksheet rejects invalid JSON', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skorz-ws-'));
  const pdfPath = path.join(dir, 'G1_Sci_Bad.pdf');
  const jsonPath = path.join(dir, 'G1_Sci_Bad.json');
  fs.writeFileSync(pdfPath, '%PDF-1.4 fake');
  fs.writeFileSync(jsonPath, JSON.stringify(makeValidWorksheetJson({ source_app: 'nope' })));
  const result = loadPedalionWorksheet(pdfPath);
  assert.equal(result.ok, false);
  assert.match(result.error, /invalid JSON/);
});

test('discoverWorksheetPairs finds PDFs under root', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skorz-root-'));
  const mathDir = path.join(root, 'grade-1', 'math');
  fs.mkdirSync(mathDir, { recursive: true });
  const pdfPath = path.join(mathDir, 'G1_Math_Number_Bonds_to_10.pdf');
  const jsonPath = path.join(mathDir, 'G1_Math_Number_Bonds_to_10.json');
  fs.writeFileSync(pdfPath, '%PDF-1.4 fake');
  fs.writeFileSync(jsonPath, JSON.stringify(makeValidWorksheetJson()));

  const results = discoverWorksheetPairs(root);
  assert.equal(results.length, 1);
  assert.equal(results[0].ok, true);
  assert.equal(results[0].pdfPath, pdfPath);
});

test('pedalionWorksheetToAssignment maps to Skorz assignment shape', () => {
  const worksheet = {
    id: '100001', printed_id: '100001', version: 1, key_version: 1,
    title: 'Count to 5', subject: 'Math', grade: 'Kindergarten', grade_level: 'K',
    total_points: 2, points_per_question: 1, question_ids: ['q1', 'q2'],
    questions: { q1: { points: 1 }, q2: { points: 1 } },
    answer_key: { teacher_admin_only: true, q1: '3', q2: '5' },
    qr_payload: '100001', qr_url: 'https://example.com',
    pdfPath: '/tmp/G1_Math_Count_to_5.pdf', jsonPath: '/tmp/G1_Math_Count_to_5.json',
    source_app: 'pedalion',
  };
  const a = pedalionWorksheetToAssignment(worksheet);
  assert.equal(a.name, 'Count to 5');
  assert.equal(a.subject, 'Math');
  assert.equal(a.gradeLevel, 'K');
  assert.equal(a.totalPointsPossible, 2);
  assert.deepEqual(a.pointsPerQuestion, { q1: 1, q2: 1 });
  assert.equal(a.answerKeyType, 'text');
  assert.match(a.answerKeyText, /q1:3/);
  assert.equal(a.pdfFilename, 'G1_Math_Count_to_5');
  assert.equal(a.jsonFilename, 'G1_Math_Count_to_5');
  assert.equal(a.pedalion.worksheet_id, '100001');
});

test('WORKSHEETS_ROOT points to canonical Pedalion path', () => {
  assert.equal(WORKSHEETS_ROOT, '/home/anthony/Desktop/Edtech Products/All_Assignments/Worksheets');
});

test('crossCheckWorksheetRegistry finds matching worksheet id', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skorz-reg-'));
  const regPath = path.join(dir, 'registry.json');
  fs.writeFileSync(regPath, JSON.stringify([{ worksheet_id: 'G1-MATH-001', filename: 'grade-1/math/G1_Math_Number_Bonds_to_10.pdf' }]));
  const result = crossCheckWorksheetRegistry({ id: 'G1-MATH-001' }, regPath);
  assert.equal(result.ok, true);
  assert.equal(result.match.worksheet_id, 'G1-MATH-001');
});

test('crossCheckWorksheetRegistry warns when registry missing', () => {
  const result = crossCheckWorksheetRegistry({ id: 'X' }, '/tmp/nope-registry.json');
  assert.equal(result.ok, false);
  assert.equal(result.skipped, true);
});
