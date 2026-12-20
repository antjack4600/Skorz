#!/usr/bin/env node
/**
 * Skorz headless data bridge (PASMS <-> Skorz).
 *
 * Read/write ONLY Skorz-owned storage. No network calls.
 *
 * Storage (Skorz-owned):
 * - Canonical bridge store (JSON): $SKORZ_BRIDGE_STORE or ~/Documents/Skorz/data-bridge/store.json
 * - Exports folder (read/list):    $SKORZ_EXPORT_DIR or ~/Documents/Skorz/exports
 *
 * The canonical store holds headless-accessible runtime data shaped like Skorz's
 * app stores (drafts/media/worksheets/scans/reviews + app state). This allows
 * PASMS to inspect/change Skorz data safely without touching browser profile
 * internals. Electron/browser localStorage/IndexedDB remain the live app stores;
 * this bridge operates on the Skorz-owned JSON store + exports folder.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const SCHEMA = 'skorz.data-bridge.v1';
export const SOURCE_APP = 'Skorz';

function homeDir() {
  return process.env.HOME || os.homedir() || process.cwd();
}

export function resolveStorePath(env = process.env) {
  if (env.SKORZ_BRIDGE_STORE) return path.resolve(env.SKORZ_BRIDGE_STORE);
  return path.join(homeDir(), 'Documents', 'Skorz', 'data-bridge', 'store.json');
}

export function resolveExportDir(env = process.env) {
  if (env.SKORZ_EXPORT_DIR) return path.resolve(env.SKORZ_EXPORT_DIR);
  return path.join(homeDir(), 'Documents', 'Skorz', 'exports');
}

export function emptyData() {
  return {
    drafts: [],
    media: [],
    worksheets: [],
    scans: [],
    reviews: [],
    appState: {}
  };
}

function isObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

const SECRET_KEY_RE = /(token|password|secret|api[-_]?key|service[-_]?account|private[-_]?key|credential|authorization|bearer|refresh[-_]?token|access[-_]?token)/i;

export function redactSecrets(value, keyName = '') {
  if (Array.isArray(value)) return value.map((v) => redactSecrets(v, keyName));
  if (isObject(value)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (SECRET_KEY_RE.test(k)) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = redactSecrets(v, k);
      }
    }
    return out;
  }
  if (typeof value === 'string' && SECRET_KEY_RE.test(keyName)) return '[REDACTED]';
  return value;
}

export function findSecretPaths(value, currentPath = 'data', out = []) {
  if (Array.isArray(value)) {
    value.forEach((v, i) => findSecretPaths(v, `${currentPath}[${i}]`, out));
    return out;
  }
  if (isObject(value)) {
    for (const [k, v] of Object.entries(value)) {
      const next = `${currentPath}.${k}`;
      if (SECRET_KEY_RE.test(k) && v !== '[REDACTED]' && v !== null && v !== undefined) {
        out.push(next);
      }
      findSecretPaths(v, next, out);
    }
  }
  return out;
}

export function normalizeData(data) {
  if (!isObject(data)) throw new Error('data must be an object.');
  const out = emptyData();
  for (const key of ['drafts', 'media', 'worksheets', 'scans', 'reviews']) {
    const v = data[key];
    if (v === undefined) { out[key] = []; continue; }
    if (!Array.isArray(v)) throw new Error(`data.${key} must be an array.`);
    out[key] = v;
  }
  if (data.appState === undefined) out.appState = {};
  else if (!isObject(data.appState)) throw new Error('data.appState must be an object.');
  else out.appState = data.appState;
  // Preserve any additional Skorz-owned arrays/objects (forward-compatible) but not secrets.
  for (const [k, v] of Object.entries(data)) {
    if (k in out) continue;
    out[k] = v;
  }
  return out;
}

export function validateEnvelope(envelope) {
  if (!isObject(envelope)) throw new Error('Import file must be a JSON object.');
  if (envelope.schema !== SCHEMA) throw new Error(`Invalid schema: expected ${SCHEMA}.`);
  if (envelope.source_app !== SOURCE_APP) throw new Error(`Invalid source_app: expected ${SOURCE_APP}.`);
  if (typeof envelope.exported_at !== 'string' || !envelope.exported_at) throw new Error('exported_at must be an ISO string.');
  const data = normalizeData(envelope.data);
  const secretPaths = findSecretPaths(data);
  if (secretPaths.length > 0) {
    throw new Error(`Refusing import: secret/token fields present (${secretPaths.slice(0, 8).join(', ')}).`);
  }
  return { ...envelope, schema: SCHEMA, source_app: SOURCE_APP, data };
}

function readJsonFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Malformed JSON in ${filePath}: ${err.message}`);
  }
}

function ensureDirFor(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function writeJsonFileAtomic(filePath, value, mode = 0o600) {
  ensureDirFor(filePath);
  const tmp = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n', { encoding: 'utf8', mode });
  fs.renameSync(tmp, filePath);
  try { fs.chmodSync(filePath, mode); } catch { /* best effort */ }
}

function backupFileIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = `${filePath}.backup-${ts}.json`;
  fs.copyFileSync(filePath, backupPath);
  try { fs.chmodSync(backupPath, 0o600); } catch { /* best effort */ }
  return backupPath;
}

export function loadStore(storePath = resolveStorePath()) {
  if (!fs.existsSync(storePath)) return { exists: false, storePath, data: emptyData() };
  const parsed = readJsonFile(storePath);
  // Accept either raw data object or full envelope.
  if (isObject(parsed) && parsed.schema === SCHEMA && isObject(parsed.data)) {
    return { exists: true, storePath, data: normalizeData(parsed.data) };
  }
  if (isObject(parsed) && isObject(parsed.data) && !parsed.schema) {
    return { exists: true, storePath, data: normalizeData(parsed.data) };
  }
  if (isObject(parsed)) {
    return { exists: true, storePath, data: normalizeData(parsed) };
  }
  throw new Error(`Store file must contain a JSON object: ${storePath}`);
}

function listExports(exportDir = resolveExportDir()) {
  if (!fs.existsSync(exportDir)) return [];
  return fs.readdirSync(exportDir).map((name) => {
    const p = path.join(exportDir, name);
    let stat;
    try { stat = fs.statSync(p); } catch { return null; }
    if (!stat.isFile()) return null;
    return { name, size: stat.size, mtime: stat.mtime.toISOString() };
  }).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
}

function countData(data) {
  const counts = {};
  for (const [k, v] of Object.entries(data || {})) {
    if (Array.isArray(v)) counts[k] = v.length;
    else if (isObject(v)) counts[k] = Object.keys(v).length;
    else counts[k] = v == null ? 0 : 1;
  }
  return counts;
}

export function buildExportEnvelope(storePath = resolveStorePath(), exportDir = resolveExportDir()) {
  const { data } = loadStore(storePath);
  const redacted = redactSecrets(normalizeData(data));
  const exportsList = listExports(exportDir);
  redacted.exportFiles = exportsList; // metadata only (no file contents, no secrets)
  return {
    schema: SCHEMA,
    exported_at: new Date().toISOString(),
    source_app: SOURCE_APP,
    data: redacted
  };
}

function idOf(item) {
  if (!isObject(item)) return null;
  return item.id ?? item.external_ref_id ?? item.worksheet_id ?? item.local_id ?? null;
}

function mergeArrays(existing, incoming, label) {
  const result = [...existing];
  const index = new Map();
  for (let i = 0; i < result.length; i++) {
    const id = idOf(result[i]);
    if (id != null) index.set(String(id), i);
  }
  let added = 0; let updated = 0; let unchanged = 0;
  for (const item of incoming) {
    const id = idOf(item);
    if (id != null && index.has(String(id))) {
      const i = index.get(String(id));
      if (JSON.stringify(result[i]) === JSON.stringify(item)) { unchanged++; }
      else { result[i] = item; updated++; }
    } else {
      result.push(item);
      if (id != null) index.set(String(id), result.length - 1);
      added++;
    }
  }
  return { result, stats: { label, added, updated, unchanged } };
}

export function mergeData(existing, incoming) {
  const out = { ...existing };
  const stats = [];
  for (const key of ['drafts', 'media', 'worksheets', 'scans', 'reviews']) {
    const a = Array.isArray(existing[key]) ? existing[key] : [];
    const b = Array.isArray(incoming[key]) ? incoming[key] : [];
    const merged = mergeArrays(a, b, key);
    out[key] = merged.result;
    stats.push(merged.stats);
  }
  // appState: shallow merge, incoming wins per key
  const ea = isObject(existing.appState) ? existing.appState : {};
  const ia = isObject(incoming.appState) ? incoming.appState : {};
  const appState = { ...ea };
  let asAdded = 0, asUpdated = 0, asUnchanged = 0;
  for (const [k, v] of Object.entries(ia)) {
    if (!(k in appState)) { appState[k] = v; asAdded++; }
    else if (JSON.stringify(appState[k]) === JSON.stringify(v)) { asUnchanged++; }
    else { appState[k] = v; asUpdated++; }
  }
  out.appState = appState;
  stats.push({ label: 'appState', added: asAdded, updated: asUpdated, unchanged: asUnchanged });

  // extra keys: replace/merge conservatively
  for (const [k, v] of Object.entries(incoming)) {
    if (['drafts','media','worksheets','scans','reviews','appState','exportFiles'].includes(k)) continue;
    if (Array.isArray(v) && Array.isArray(out[k])) {
      const merged = mergeArrays(out[k], v, k);
      out[k] = merged.result; stats.push(merged.stats);
    } else if (!(k in out)) {
      out[k] = v; stats.push({ label: k, added: 1, updated: 0, unchanged: 0 });
    } else if (JSON.stringify(out[k]) === JSON.stringify(v)) {
      stats.push({ label: k, added: 0, updated: 0, unchanged: 1 });
    } else {
      out[k] = v; stats.push({ label: k, added: 0, updated: 1, unchanged: 0 });
    }
  }
  return { data: out, stats };
}

function hasData(data) {
  return Object.entries(normalizeData(data)).some(([k, v]) => {
    if (k === 'exportFiles') return false;
    if (Array.isArray(v)) return v.length > 0;
    if (isObject(v)) return Object.keys(v).length > 0;
    return v != null;
  });
}

export function cmdStatus(storePath = resolveStorePath(), exportDir = resolveExportDir()) {
  const store = loadStore(storePath);
  return {
    ok: true,
    command: 'status',
    schema: SCHEMA,
    source_app: SOURCE_APP,
    storePath,
    storeExists: store.exists,
    exportDir,
    exportDirExists: fs.existsSync(exportDir),
    counts: countData(store.data),
    exportFilesCount: listExports(exportDir).length
  };
}

export function cmdExport(outFile, storePath = resolveStorePath(), exportDir = resolveExportDir()) {
  if (!outFile) throw new Error('export requires --out <file.json>');
  const envelope = buildExportEnvelope(storePath, exportDir);
  writeJsonFileAtomic(path.resolve(outFile), envelope, 0o600);
  return {
    ok: true,
    command: 'export',
    out: path.resolve(outFile),
    storePath,
    exportDir,
    counts: countData(envelope.data),
    exportFilesCount: (envelope.data.exportFiles || []).length
  };
}

export function cmdImport(inFile, opts = {}, storePath = resolveStorePath()) {
  if (!inFile) throw new Error('import requires --in <file.json>');
  const inputPath = path.resolve(inFile);
  const envelope = validateEnvelope(readJsonFile(inputPath));
  const incoming = normalizeData(envelope.data);
  // never import exportFiles metadata as data
  delete incoming.exportFiles;
  const existing = loadStore(storePath);
  const existingHasData = hasData(existing.data);
  if (existingHasData && !opts.merge) {
    throw new Error('Refusing to import into non-empty store without --merge (use --dry-run to preview, then --merge).');
  }

  let nextData;
  let stats;
  if (opts.merge) {
    ({ data: nextData, stats } = mergeData(normalizeData(existing.data), incoming));
  } else {
    nextData = incoming;
    stats = Object.entries(incoming).map(([k, v]) => {
      const n = Array.isArray(v) ? v.length : (isObject(v) ? Object.keys(v).length : (v == null ? 0 : 1));
      return { label: k, added: n, updated: 0, unchanged: 0 };
    });
  }

  let backupPath = null;
  if (!opts.dryRun) {
    backupPath = backupFileIfExists(storePath);
    writeJsonFileAtomic(storePath, { schema: SCHEMA, source_app: SOURCE_APP, updated_at: new Date().toISOString(), data: nextData }, 0o600);
  }

  return {
    ok: true,
    command: 'import',
    dryRun: Boolean(opts.dryRun),
    in: inputPath,
    storePath,
    backupPath,
    merge: Boolean(opts.merge),
    counts: countData(nextData),
    stats
  };
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const opts = { command, out: null, in: null, dryRun: false, merge: false };
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--out') opts.out = rest[++i];
    else if (a === '--in') opts.in = rest[++i];
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--merge') opts.merge = true;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

function usage() {
  return `Usage:
  node scripts/data-bridge.mjs status
  node scripts/data-bridge.mjs export --out <file.json>
  node scripts/data-bridge.mjs import --in <file.json> [--dry-run] [--merge]`;
}

export async function main(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (!opts.command || opts.command === '--help' || opts.command === '-h') {
    console.log(usage());
    return { ok: true, command: 'help' };
  }
  if (opts.command === 'status') return cmdStatus();
  if (opts.command === 'export') return cmdExport(opts.out);
  if (opts.command === 'import') return cmdImport(opts.in, { dryRun: opts.dryRun, merge: opts.merge });
  throw new Error(`Unknown command: ${opts.command}\n${usage()}`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  main().then((res) => {
    console.log(JSON.stringify(res, null, 2));
    process.exit(0);
  }).catch((err) => {
    console.error(JSON.stringify({ ok: false, error: err.message }));
    process.exit(1);
  });
}
