import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  SCHEMA,
  SOURCE_APP,
  cmdStatus,
  cmdExport,
  cmdImport,
  redactSecrets,
  validateEnvelope
} from '../scripts/data-bridge.mjs';

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'skorz-bridge-'));
}

function writeJson(p, v) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(v, null, 2));
}

test('export -> import round trip (empty store -> export -> import into new store)', () => {
  const dir = tmpDir();
  const store = path.join(dir, 'store.json');
  const exportDir = path.join(dir, 'exports');
  const out = path.join(dir, 'export.json');
  fs.mkdirSync(exportDir, { recursive: true });
  fs.writeFileSync(path.join(exportDir, 'email_123_grades.xlsx'), 'fake');

  const status = cmdStatus(store, exportDir);
  assert.equal(status.ok, true);
  assert.equal(status.storeExists, false);
  assert.equal(status.exportFilesCount, 1);

  const exported = cmdExport(out, store, exportDir);
  assert.equal(exported.ok, true);
  const envelope = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(envelope.schema, SCHEMA);
  assert.equal(envelope.source_app, SOURCE_APP);
  assert.equal(Array.isArray(envelope.data.drafts), true);
  assert.equal(envelope.data.exportFiles.length, 1);

  const store2 = path.join(dir, 'store2.json');
  const imported = cmdImport(out, {}, store2);
  assert.equal(imported.ok, true);
  assert.equal(imported.dryRun, false);
  const saved = JSON.parse(fs.readFileSync(store2, 'utf8'));
  assert.equal(saved.schema, SCHEMA);
  assert.deepEqual(saved.data.drafts, []);
});

test('import --dry-run makes no changes and --merge refuses non-empty without merge', () => {
  const dir = tmpDir();
  const store = path.join(dir, 'store.json');
  writeJson(store, { schema: SCHEMA, source_app: SOURCE_APP, updated_at: new Date().toISOString(), data: { drafts: [{ id: 'd1', name: 'A' }], media: [], worksheets: [], scans: [], reviews: [], appState: {} } });
  const inFile = path.join(dir, 'in.json');
  writeJson(inFile, { schema: SCHEMA, source_app: SOURCE_APP, exported_at: new Date().toISOString(), data: { drafts: [{ id: 'd2', name: 'B' }], media: [], worksheets: [], scans: [], reviews: [], appState: {} } });

  const dry = cmdImport(inFile, { dryRun: true, merge: true }, store);
  assert.equal(dry.ok, true);
  assert.equal(dry.dryRun, true);
  const afterDry = JSON.parse(fs.readFileSync(store, 'utf8'));
  assert.equal(afterDry.data.drafts.length, 1); // unchanged

  assert.throws(() => cmdImport(inFile, { merge: false }, store), /Refusing to import into non-empty store/);

  const merged = cmdImport(inFile, { merge: true }, store);
  assert.equal(merged.ok, true);
  assert.ok(merged.backupPath && fs.existsSync(merged.backupPath));
  const after = JSON.parse(fs.readFileSync(store, 'utf8'));
  assert.equal(after.data.drafts.length, 2);
});

test('rejects bad schema / malformed / secret fields', () => {
  const dir = tmpDir();
  const store = path.join(dir, 'store.json');

  const badSchema = path.join(dir, 'bad.json');
  writeJson(badSchema, { schema: 'wrong', source_app: SOURCE_APP, exported_at: new Date().toISOString(), data: {} });
  assert.throws(() => cmdImport(badSchema, {}, store), /Invalid schema/);

  const badSource = path.join(dir, 'badsource.json');
  writeJson(badSource, { schema: SCHEMA, source_app: 'OtherApp', exported_at: new Date().toISOString(), data: {} });
  assert.throws(() => cmdImport(badSource, {}, store), /Invalid source_app/);

  const secret = path.join(dir, 'secret.json');
  writeJson(secret, { schema: SCHEMA, source_app: SOURCE_APP, exported_at: new Date().toISOString(), data: { drafts: [], appState: { apiKey: 'abc123' } } });
  assert.throws(() => cmdImport(secret, {}, store), /secret\/token fields/);

  const malformed = path.join(dir, 'badjson.json');
  fs.writeFileSync(malformed, '{not json');
  assert.throws(() => cmdImport(malformed, {}, store), /Malformed JSON/);
});

test('redactSecrets masks secret keys', () => {
  const redacted = redactSecrets({ name: 'ok', password: 'x', nested: { token: 'y', keep: 1 } });
  assert.equal(redacted.name, 'ok');
  assert.equal(redacted.password, '[REDACTED]');
  assert.equal(redacted.nested.token, '[REDACTED]');
  assert.equal(redacted.nested.keep, 1);
});


test('CLI works end-to-end', () => {
  const dir = tmpDir();
  const store = path.join(dir, 'store.json');
  const exportDir = path.join(dir, 'exports');
  const out = path.join(dir, 'out.json');
  fs.mkdirSync(exportDir, { recursive: true });
  const env = { ...process.env, SKORZ_BRIDGE_STORE: store, SKORZ_EXPORT_DIR: exportDir };
  const cwd = process.cwd();

  const status = spawnSync(process.execPath, ['scripts/data-bridge.mjs', 'status'], { cwd, env, encoding: 'utf8' });
  assert.equal(status.status, 0, status.stderr || status.stdout);
  const statusObj = JSON.parse(status.stdout);
  assert.equal(statusObj.ok, true);
  assert.equal(statusObj.command, 'status');

  const exp = spawnSync(process.execPath, ['scripts/data-bridge.mjs', 'export', '--out', out], { cwd, env, encoding: 'utf8' });
  assert.equal(exp.status, 0, exp.stderr || exp.stdout);
  const expObj = JSON.parse(exp.stdout);
  assert.equal(expObj.ok, true);
  assert.ok(fs.existsSync(out));

  const imp = spawnSync(process.execPath, ['scripts/data-bridge.mjs', 'import', '--in', out, '--dry-run'], { cwd, env, encoding: 'utf8' });
  assert.equal(imp.status, 0, imp.stderr || imp.stdout);
  const impObj = JSON.parse(imp.stdout);
  assert.equal(impObj.ok, true);
  assert.equal(impObj.dryRun, true);

  const bad = spawnSync(process.execPath, ['scripts/data-bridge.mjs', 'import', '--in', out], { cwd, env, encoding: 'utf8' });
  // store is empty so import is allowed; but we should be explicit: first import into empty store is fine
  assert.equal(bad.status, 0, bad.stderr || bad.stdout);
});
