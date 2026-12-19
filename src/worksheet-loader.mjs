/**
 * Skorz — Pedalion worksheet loader
 *
 * Loads Pedalion worksheet PDF+JSON pairs using the canonical convention
 * provided by Pedalion (PASTE BACK TO SKORZ spec).
 *
 * Rules:
 * - Every worksheet must have both PDF and JSON forms (same basename).
 * - JSON is the source-of-truth metadata; answer keys are teacher/admin only.
 * - Student sheets show difficulty by color only (no "easy"/"hard" text).
 * - QR must not contain answers.
 *
 * PASMS-HANDOFF:
 * from_app: Skorz
 * to_app: PASMS
 * status: needed
 * what: Worksheet metadata loaded from Pedalion JSON can be linked to PASMS assignment/gradebook records.
 * data_contract: source_app="pedalion", worksheet_id, subject, grade, grade_level, term,
 *   title, question_count, total_points, points_per_question, question_ids, qr_payload
 * notes: Answer key data is teacher/admin only and must never be shown on student-facing outputs.
 * date: 2026-12-10
 * author: OpenCode
 */

import fs from 'node:fs';
import path from 'node:path';

export const WORKSHEETS_ROOT = '/home/anthony/Desktop/Edtech Products/All_Assignments/Worksheets';

export const REQUIRED_WORKSHEET_JSON_FIELDS = [
  'source_app',
  'worksheet_id',
  'printed_id',
  'version',
  'key_version',
  'schema_version',
  'subject',
  'grade',
  'grade_level',
  'term',
  'assessment_name',
  'assessment_type',
  'title',
  'skill',
  'type',
  'question_count',
  'total_points',
  'points_per_question',
  'question_ids',
  'questions',
  'answer_key',
  'answer_sheet',
  'qr',
];

export const WORKSHEET_FILENAME_RE = /^G(\d+|K)_([A-Za-z]+)_(.+)\.(pdf|json)$/;

export function getWorksheetJsonPath(pdfPath) {
  if (typeof pdfPath !== 'string' || !pdfPath.toLowerCase().endsWith('.pdf')) {
    throw new Error('pdfPath must be a .pdf file path');
  }
  return pdfPath.slice(0, -4) + '.json';
}

/**
 * Security: ensure pdfPath resolves inside the worksheets root (or an
 * explicitly allowed root). Prevents path traversal / arbitrary file read
 * via crafted sibling .json paths.
 */
export function assertPdfPathWithinRoot(pdfPath, rootDir = WORKSHEETS_ROOT) {
  if (typeof pdfPath !== 'string' || !pdfPath.toLowerCase().endsWith('.pdf')) {
    throw new Error('pdfPath must be a .pdf file path');
  }
  const resolved = path.resolve(pdfPath);
  const root = path.resolve(rootDir);
  // Resolve symlinks when possible to prevent symlink escapes.
  let realResolved = resolved;
  let realRoot = root;
  try { realResolved = fs.realpathSync(resolved); } catch { /* file may not exist yet; keep resolved */ }
  try { realRoot = fs.realpathSync(root); } catch { /* keep resolved */ }
  const rel = path.relative(realRoot, realResolved);
  if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`pdfPath must be inside ${root}`);
  }
  return realResolved;
}

export function parseWorksheetFilename(filePath) {
  const base = path.basename(filePath);
  const m = base.match(WORKSHEET_FILENAME_RE);
  if (!m) return null;
  return {
    gradeToken: m[1],
    subjectToken: m[2],
    titleToken: m[3],
    extension: m[4].toLowerCase(),
    basename: base.slice(0, -(m[4].length + 1)),
  };
}

function isObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

export function validatePedalionWorksheetJson(jsonData) {
  const errors = [];

  if (!isObject(jsonData)) {
    return { valid: false, errors: ['Worksheet JSON must be an object'] };
  }

  for (const field of REQUIRED_WORKSHEET_JSON_FIELDS) {
    if (!(field in jsonData)) {
      errors.push(`missing required field ${field}`);
    }
  }

  if ('source_app' in jsonData && jsonData.source_app !== 'pedalion') {
    errors.push('invalid source_app: expected pedalion');
  }
  if ('assessment_type' in jsonData && jsonData.assessment_type !== 'worksheet') {
    errors.push('invalid assessment_type: expected worksheet');
  }

  if ('answer_key' in jsonData) {
    if (!isObject(jsonData.answer_key)) {
      errors.push('answer_key must be an object');
    } else if (jsonData.answer_key.teacher_admin_only !== true) {
      errors.push('answer key not teacher-private');
    }
  }

  if ('answer_sheet' in jsonData) {
    if (!isObject(jsonData.answer_sheet)) {
      errors.push('answer_sheet must be an object');
    } else if (jsonData.answer_sheet.teacher_admin_only !== true) {
      errors.push('answer sheet not teacher-private');
    } else if (jsonData.answer_sheet.printed_student_sheet_has_no_correct_answers !== true) {
      errors.push('answer_sheet.printed_student_sheet_has_no_correct_answers must be true');
    }
  }

  if ('qr' in jsonData) {
    if (!isObject(jsonData.qr)) {
      errors.push('qr must be an object');
    } else if (jsonData.qr.contains_answers !== false) {
      errors.push('QR contains answers - learner output safety violation');
    }
  }

  if ('question_ids' in jsonData && !Array.isArray(jsonData.question_ids)) {
    errors.push('question_ids must be an array');
  }
  if ('questions' in jsonData && !isObject(jsonData.questions)) {
    errors.push('questions must be an object');
  }

  if ('question_count' in jsonData && (!Number.isFinite(jsonData.question_count) || jsonData.question_count <= 0)) {
    errors.push('question_count must be a positive number');
  }
  if ('total_points' in jsonData && (!Number.isFinite(jsonData.total_points) || jsonData.total_points <= 0)) {
    errors.push('total_points must be a positive number');
  }
  if ('points_per_question' in jsonData && (!Number.isFinite(jsonData.points_per_question) || jsonData.points_per_question <= 0)) {
    errors.push('points_per_question must be a positive number');
  }

  return { valid: errors.length === 0, errors };
}

export function findWorksheetJson(pdfPath) {
  const jsonPath = getWorksheetJsonPath(pdfPath);
  if (!fs.existsSync(jsonPath)) {
    return { jsonPath: null, data: null, error: `missing metadata for ${pdfPath}` };
  }
  try {
    const raw = fs.readFileSync(jsonPath, 'utf8');
    const data = JSON.parse(raw);
    return { jsonPath, data, error: null };
  } catch (err) {
    return { jsonPath, data: null, error: `invalid JSON: ${err.message}` };
  }
}

export function loadPedalionWorksheet(pdfPath) {
  const { jsonPath, data, error } = findWorksheetJson(pdfPath);
  if (error) return { ok: false, error };

  const validation = validatePedalionWorksheetJson(data);
  if (!validation.valid) {
    return { ok: false, error: `invalid JSON: ${validation.errors[0]}`, errors: validation.errors, jsonPath };
  }

  // Difficulty is determined by PDF trim/color in the Pedalion flow, not from JSON.
  const worksheet = {
    id: data.worksheet_id,
    printed_id: data.printed_id,
    version: data.version,
    key_version: data.key_version,
    title: data.title,
    subject: data.subject,
    grade: data.grade,
    grade_level: data.grade_level,
    term: data.term,
    assessment_name: data.assessment_name,
    assessment_type: data.assessment_type,
    question_count: data.question_count,
    total_points: data.total_points,
    points_per_question: data.points_per_question,
    answer_key: data.answer_key, // teacher/admin only; never display on student-facing outputs
    qr_payload: data.qr.printed_qr_payload,
    qr_url: data.qr.encoded_payload,
    question_ids: data.question_ids,
    questions: data.questions,
    difficulty_color: 'AUTO',
    student_sheet_has_no_answers: data.answer_sheet.printed_student_sheet_has_no_correct_answers,
    pdfPath,
    jsonPath,
    source_app: data.source_app,
  };

  return { ok: true, worksheet, jsonPath };
}

export function discoverWorksheetPairs(rootDir = WORKSHEETS_ROOT) {
  const results = [];
  if (!fs.existsSync(rootDir)) return results;

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) {
        results.push(full);
      }
    }
  };

  walk(rootDir);
  return results.map((pdfPath) => {
    const loaded = loadPedalionWorksheet(pdfPath);
    return { pdfPath, ...loaded };
  });
}

/**
 * Map a loaded Pedalion worksheet (from JSON) to a Skorz assignment record shape.
 * Answer key remains teacher/admin-only data; caller must not render it on student sheets.
 */
export function pedalionWorksheetToAssignment(worksheet, overrides = {}) {
  if (!worksheet || typeof worksheet !== 'object') {
    throw new Error('worksheet is required');
  }

  // Build points-per-question map from questions when available.
  const pointsPerQuestion = {};
  const qIds = Array.isArray(worksheet.question_ids) ? worksheet.question_ids : [];
  for (const qid of qIds) {
    const q = worksheet.questions && worksheet.questions[qid];
    const pts = q && Number.isFinite(q.points) ? q.points : worksheet.points_per_question;
    pointsPerQuestion[qid] = Number.isFinite(pts) ? pts : 1;
  }

  // Build answer key text from answer_key object (excluding metadata flags).
  let answerKeyText = '';
  if (worksheet.answer_key && typeof worksheet.answer_key === 'object') {
    const entries = qIds
      .filter((qid) => qid in worksheet.answer_key)
      .map((qid) => `${qid}:${worksheet.answer_key[qid]}`);
    answerKeyText = entries.join(', ');
  }

  return {
    name: worksheet.title || worksheet.assessment_name || 'Worksheet',
    subject: worksheet.subject || '',
    gradeLevel: String(worksheet.grade_level ?? worksheet.grade ?? ''),
    totalPointsPossible: worksheet.total_points,
    pointsPerQuestion,
    answerKeyType: 'text',
    answerKeyPath: worksheet.pdfPath || '',
    answerKeyText,
    assignmentType: 'general',
    // Difficulty is determined by PDF trim/color in Pedalion flow; keep AUTO unless caller overrides.
    difficultyColor: overrides.difficultyColor || '#18C96B',
    pdfFilename: worksheet.pdfPath ? path.basename(worksheet.pdfPath, '.pdf') : '',
    jsonFilename: worksheet.jsonPath ? path.basename(worksheet.jsonPath, '.json') : '',
    ...overrides,
    // Preserve Pedalion linkage metadata
    pedalion: {
      worksheet_id: worksheet.id,
      printed_id: worksheet.printed_id,
      version: worksheet.version,
      key_version: worksheet.key_version,
      qr_payload: worksheet.qr_payload,
      qr_url: worksheet.qr_url,
      source_app: worksheet.source_app,
    },
  };
}

export const DEFAULT_WORKSHEET_REGISTRY_PATH = '/home/anthony/Documents/Anthony/pedalion_worksheet_registry.json';

export function loadWorksheetRegistry(registryPath = DEFAULT_WORKSHEET_REGISTRY_PATH) {
  if (!fs.existsSync(registryPath)) return { ok: false, error: `registry not found: ${registryPath}` };
  try {
    const data = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
    const entries = Array.isArray(data) ? data : (Array.isArray(data?.worksheets) ? data.worksheets : []);
    return { ok: true, path: registryPath, entries, raw: data };
  } catch (err) {
    return { ok: false, error: `invalid registry JSON: ${err.message}` };
  }
}

export function crossCheckWorksheetRegistry(worksheet, registryPath = DEFAULT_WORKSHEET_REGISTRY_PATH) {
  const reg = loadWorksheetRegistry(registryPath);
  if (!reg.ok) return { ok: false, skipped: true, warning: reg.error };
  const id = worksheet?.id || worksheet?.worksheet_id;
  if (!id) return { ok: false, skipped: false, error: 'worksheet id missing for registry check' };
  const match = reg.entries.find((e) => String(e.worksheet_id ?? e.id ?? e.printed_id) === String(id));
  if (!match) return { ok: false, skipped: false, error: `worksheet_id ${id} not found in registry` };
  return { ok: true, skipped: false, match };
}
