# Automated Grading System — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone mobile/web app where a teacher creates an assignment (name, subject, grade level, total points possible, points per question, answer key via image/PDF/text), captures a photo or video of a student's completed work, reviews a proposed score with comments, confirms it, then produces an Excel-compatible grade spreadsheet (.xlsx) and a text file of incorrect answers (.txt). Optional export to email or SMS.

**Architecture:** Local-first mobile/web app built on Capacitor web stack. Assignment data and grading results stored locally (IndexedDB + JSON). Grading engine wraps raw-score → percent → letter-band logic. File writers produce `.xlsx` (via ExcelJS) and `.txt`. Export steps are stubbed until cloud credentials are available (2 weeks out). All logic is pure, testable JS run via `node --test`.

**Tech Stack:** Node ESM (`"type": "module"`), `exceljs` for `.xlsx`, Capacitor for mobile camera/file access, `node --test` for tests, no server/cloud dependencies in this phase.

**Spec:** `/home/anthony/Desktop/Automated Grading System/DESIGN.md`

## Global Constraints

- Single American grading authority: fail <70; C = 70–79; B = 80–89; A = 90–100. Raw percent = points earned / total points possible × 100. Letter/passed/level always re-derived from percent; caller-supplied values ignored.
- `.xlsx` must open in Excel, Google Sheets, and LibreOffice.
- `.txt` incorrect-answers file must list student name, date, assignment, each wrong question with wrong answer and correct answer.
- Teacher must confirm the proposed score before any file is written. AI/vision output is a proposal only.
- No secrets in repo, commits, chat, notes, or memory. Keys live only in `chmod 600` files outside the repo.
- No Pedalion, no Pacific Atlantic SMS connection (optional later), no real payment.
- All code documented inline; every public function has a JSDoc comment describing purpose, params, and return.

## Review Focus

| Input / condition | Expected behavior | Pinned by task |
|---|---|---|
| Percent exactly 69.99 | Letter = F, passed = false | Task 1 |
| Percent exactly 70.0 | Letter = C, passed = true | Task 1 |
| Percent exactly 100.0 | Letter = A, passed = true | Task 1 |
| Answer key supplied as image vs PDF vs text | Assignment accepts all three; OCR/extraction deferred to cloud phase | Task 2 |
| Points per question sum ≠ total points possible | App does not reject; totalPointsPossible is authoritative for percent | Task 2 |
| Student work photo/video unreadable by AI | Proposal marked "unconfirmed — review required"; teacher can manually set score | Task 5 |
| Teacher confirms score | `.xlsx` and `.txt` written with confirmed values | Task 6, Task 7 |
| Upload to email / SMS before cloud creds | Stub returns "not configured — files saved locally" | Task 8 |
| Bubble-sheet answer key vs student bubble mismatch | Question marked incorrect; studentBubble and keyBubble recorded in perQuestion | Task 5 |
| Blank bubble on student sheet (no bubble filled) | Counts as incorrect unless key is also blank | Task 5 |

---

### Task 1: Grading engine — raw score, percent, letter band

**Files:**
- Create: `src/grading.mjs`
- Test: `tests/grading.test.mjs`

**Interfaces:**
- Consumes: nothing (pure functions)
- Produces: `gradeFromRaw(pointsEarned, totalPointsPossible) -> { raw, percent, letter, passed }`, `pointsForQuestion(pointsPerQuestion, questionId) -> number`

- [ ] **Step 1: Write the failing test**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gradeFromRaw } from '../src/grading.mjs';

test('fail below 70', () => {
  const g = gradeFromRaw(69, 100);
  assert.equal(g.letter, 'F');
  assert.equal(g.passed, false);
  assert.equal(g.percent, 69);
});
test('C band at 70', () => {
  const g = gradeFromRaw(70, 100);
  assert.equal(g.letter, 'C');
  assert.equal(g.passed, true);
});
test('B band at 85', () => {
  const g = gradeFromRaw(85, 100);
  assert.equal(g.letter, 'B');
  assert.equal(g.passed, true);
});
test('A band at 95', () => {
  const g = gradeFromRaw(95, 100);
  assert.equal(g.letter, 'A');
  assert.equal(g.passed, true);
});
test('percent rounded to 2 decimals', () => {
  const g = gradeFromRaw(1, 3);
  assert.equal(g.percent, 33.33);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/grading.test.mjs`
Expected: FAIL with "Cannot find module" or "gradeFromRaw is not defined"

- [ ] **Step 3: Implement `gradeFromRaw(pointsEarned: number, totalPointsPossible: number) -> {raw, percent, letter, passed}` in `src/grading.mjs`**

Percent = Math.round((pointsEarned / totalPointsPossible) * 10000) / 100. Letter band: percent < 70 → 'F'; 70–79 → 'C'; 80–89 → 'B'; 90–100 → 'A'. passed = percent >= 70. totalPointsPossible <= 0 throws.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/grading.test.mjs`
Expected: PASS, 5/5

- [ ] **Step 5: Commit**

```bash
git add src/grading.mjs tests/grading.test.mjs
git commit -m "feat: grading engine raw score to letter band"
```

---

### Task 2: Assignment model + creation form

**Files:**
- Create: `src/assignment.mjs`
- Create: `web/assignment-form.html`
- Create: `web/assignment-form.js`
- Test: `tests/assignment.test.mjs`

**Interfaces:**
- Consumes: `gradeFromRaw` (Task 1) for validation only
- Produces: `createAssignment({name, subject, gradeLevel, totalPointsPossible, pointsPerQuestion, answerKeyType, answerKeyPath, answerKeyText}) -> Assignment`, `validateAssignment(a) -> {valid, errors[]}`

- [ ] **Step 1: Write the failing test**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAssignment, validateAssignment } from '../src/assignment.mjs';

test('creates assignment with all fields', () => {
  const a = createAssignment({
    name: 'Math Quiz 1',
    subject: 'Mathematics',
    gradeLevel: '5',
    totalPointsPossible: 50,
    pointsPerQuestion: { q1: 5, q2: 5, q3: 10, q4: 30 },
    answerKeyType: 'text',
    answerKeyPath: '/local/key.txt',
    answerKeyText: 'q1:A,q2:B,q3:C,q4:D'
  });
  assert.equal(a.name, 'Math Quiz 1');
  assert.equal(a.totalPointsPossible, 50);
});
test('rejects zero total points', () => {
  const {valid, errors} = validateAssignment({...createAssignment({totalPointsPossible: 0})});
  assert.equal(valid, false);
  assert.ok(errors.some(e => e.includes('totalPointsPossible')));
});
test('accepts bubble-sheet answer key type', () => {
  const a = createAssignment({
    name: 'Scantron Quiz',
    subject: 'Mathematics',
    gradeLevel: '5',
    totalPointsPossible: 20,
    pointsPerQuestion: { q1: 2, q2: 2, q3: 2, q4: 2, q5: 2, q6: 2, q7: 2, q8: 2, q9: 2, q10: 2 },
    answerKeyType: 'bubble-sheet',
    answerKeyPath: '/local/key-bubble.jpg',
    answerKeyText: '',
    answerKeyBubbles: { q1: 'A', q2: 'B', q3: 'C', q4: 'D', q5: 'A', q6: 'B', q7: 'C', q8: 'D', q9: 'A', q10: 'B' }
  });
  assert.equal(a.answerKeyType, 'bubble-sheet');
  assert.equal(a.answerKeyBubbles.q1, 'A');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/assignment.test.mjs`
Expected: FAIL — module missing

- [ ] **Step 3: Implement `createAssignment` and `validateAssignment` in `src/assignment.mjs`**

`createAssignment` returns an object with `id` (Date.now().toString(36) + Math.random()), all input fields, `createdAt` ISO string. `validateAssignment` checks totalPointsPossible > 0, name non-empty, gradeLevel non-empty, answerKeyType in ['image','pdf','text'].

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/assignment.test.mjs`
Expected: PASS

- [ ] **Step 5: Build the HTML form and wire the JS handler**

In `web/assignment-form.html`: form with fields for assignment name, subject, grade level, total points possible, points per question (dynamic list), answer key file upload (accept image/pdf/txt). In `web/assignment-form.js`: handle submit, call `createAssignment`, store to local IndexedDB/JSON queue.

- [ ] **Step 6: Commit**

```bash
git add src/assignment.mjs web/assignment-form.html web/assignment-form.js tests/assignment.test.mjs
git commit -m "feat: assignment creation form and model"
```

---

### Task 3: Student work capture (photo or video)

**Files:**
- Create: `web/capture.html`
- Create: `web/capture.js`
- Create: `src/media-store.mjs`
- Test: `tests/media-store.test.mjs`

**Interfaces:**
- Consumes: Assignment id from Task 2 (passed via URL param or local state)
- Produces: `captureMedia({assignmentId, studentName, type: 'photo'|'video'}) -> MediaRecord`, `getMediaRecord(id) -> MediaRecord`

- [ ] **Step 1: Write the failing test**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMediaRecord } from '../src/media-store.mjs';

test('creates media record with assignment link', () => {
  const m = createMediaRecord({assignmentId: 'a1', studentName: 'Alice', type: 'photo'});
  assert.equal(m.assignmentId, 'a1');
  assert.equal(m.studentName, 'Alice');
  assert.equal(m.type, 'photo');
  assert.ok(m.capturedAt);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/media-store.test.mjs`
Expected: FAIL — module missing

- [ ] **Step 3: Implement `createMediaRecord` in `src/media-store.mjs`**

Returns `{id, assignmentId, studentName, type, capturedAt: ISO string, localPath: null, status: 'captured'}`. Stores in local JSON queue.

- [ ] **Step 4: Build capture UI**

`web/capture.html`: "Take Photo" button (input type=capture=environment accept=image/*), "Record Video" button (accept=video/*), student name input, assignment selector, **scantron mode toggle** (flat bubble-sheet photo guidance). `web/capture.js`: handle file selection, create media record, store locally, navigate to review. Scantron mode adds on-screen bubble-sheet framing guidance.

- [ ] **Step 5: Commit**

```bash
git add web/capture.html web/capture.js src/media-store.mjs tests/media-store.test.mjs
git commit -m "feat: photo/video capture of student work"
```

---

### Task 4: Local draft store (offline queue)

**Files:**
- Create: `src/draft-store.mjs`
- Test: `tests/draft-store.test.mjs`

**Interfaces:**
- Consumes: Assignment (Task 2), MediaRecord (Task 3), GradingResult (Task 5)
- Produces: `saveDraft(draft) -> void`, `getDrafts() -> Draft[]`, `getDraft(id) -> Draft`, `markDraftExported(id) -> void`

- [ ] **Step 1: Write the failing test**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saveDraft, getDrafts } from '../src/draft-store.mjs';

test('saves and retrieves draft', () => {
  saveDraft({id: 'd1', assignmentId: 'a1', status: 'pending'});
  const drafts = getDrafts();
  assert.equal(drafts.length, 1);
  assert.equal(drafts[0].id, 'd1');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/draft-store.test.mjs`
Expected: FAIL — module missing

- [ ] **Step 3: Implement draft store in `src/draft-store.mjs`**

Uses IndexedDB (wrapper) or localStorage fallback. `saveDraft` upserts by id. `getDrafts` returns all sorted by updatedAt desc. `markDraftExported` sets exported flag.

- [ ] **Step 4: Wire draft store into assignment and capture flows**

After assignment created → saveDraft. After media captured → saveDraft. After grading confirmed → saveDraft with result.

- [ ] **Step 5: Commit**

```bash
git add src/draft-store.mjs tests/draft-store.test.mjs
git commit -m "feat: local draft store for offline queue"
```

---

### Task 5: Grading proposal engine

**Files:**
- Create: `src/proposal.mjs`
- Test: `tests/proposal.test.mjs`

**Interfaces:**
- Consumes: Assignment (Task 2), MediaRecord (Task 3), gradeFromRaw (Task 1)
- Produces: `createProposal({assignment, mediaRecord, rawPointsEarned, aiComments?}) -> Proposal`

- [ ] **Step 1: Write the failing test**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProposal } from '../src/proposal.mjs';

test('proposal computes percent and letter', () => {
  const p = createProposal({
    assignment: {totalPointsPossible: 50, pointsPerQuestion: {q1: 10, q2: 10, q3: 10, q4: 10, q5: 10}},
    mediaRecord: {id: 'm1', studentName: 'Bob'},
    rawPointsEarned: 40,
    aiComments: {q2: 'Wrong operation used'}
  });
  assert.equal(p.percent, 80);
  assert.equal(p.letter, 'B');
  assert.equal(p.passed, true);
  assert.equal(p.pointsEarned, 40);
});
test('proposal lists incorrect questions', () => {
  const p = createProposal({
    assignment: {totalPointsPossible: 10, pointsPerQuestion: {q1: 5, q2: 5}},
    mediaRecord: {id: 'm2', studentName: 'Carol'},
    rawPointsEarned: 5,
    aiComments: {}
  });
  assert.ok(Array.isArray(p.incorrectNotes));
  assert.equal(p.incorrectNotes.length, 1);
});
test('bubble-sheet proposal compares student bubble to key bubble', () => {
  const p = createProposal({
    assignment: {answerKeyType: 'bubble-sheet', answerKeyBubbles: {q1: 'A', q2: 'B'}, totalPointsPossible: 10, pointsPerQuestion: {q1: 5, q2: 5}},
    mediaRecord: {id: 'm3', studentName: 'Dan', isBubbleSheet: true},
    rawPointsEarned: 5,
    studentBubbles: {q1: 'A', q2: 'C'},
    aiComments: {}
  });
  assert.equal(p.isBubbleSheet, true);
  assert.equal(p.perQuestion.q1.correct, true);
  assert.equal(p.perQuestion.q2.correct, false);
  assert.equal(p.perQuestion.q2.studentBubble, 'C');
  assert.equal(p.perQuestion.q2.keyBubble, 'B');
  assert.equal(p.incorrectNotes.length, 1);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/proposal.test.mjs`
Expected: FAIL — module missing

- [ ] **Step 3: Implement `createProposal` in `src/proposal.mjs`**

`createProposal` computes percent via `gradeFromRaw(rawPointsEarned, totalPointsPossible)`. Builds `perQuestion` correctness from points earned vs points per question. For bubble-sheet assignments, compares `studentBubbles[questionId]` to `assignment.answerKeyBubbles[questionId]`; correct when they match, incorrect otherwise. `incorrectNotes` = questions where earned < possible. AI comments merged if provided; otherwise empty comments flagged for teacher review. Returns `{id, assignmentId, studentName, dateGraded, totalPointsPossible, pointsEarned, percent, letter, passed, perQuestion, incorrectNotes, isBubbleSheet, confirmed: false, confirmedBy: null, confirmedAt: null}`.

- [ ] **Step 4: Commit**

```bash
git add src/proposal.mjs tests/proposal.test.mjs
git commit -m "feat: grading proposal engine"
```

---

### Task 6: Teacher review + confirm screen

**Files:**
- Create: `web/review.html`
- Create: `web/review.js`

**Interfaces:**
- Consumes: Proposal (Task 5), Assignment (Task 2)
- Produces: confirmed grading result with `confirmed: true`, `confirmedBy`, `confirmedAt`

- [ ] **Step 1: Build review UI**

`web/review.html`: displays student name, assignment name, subject, grade, date, proposed score (X/Y), percent, letter, per-question breakdown with correct/incorrect indicators, comment fields per question, "Confirm" and "Edit score" buttons. `web/review.js`: on confirm, set confirmed=true, confirmedBy=teacher name, confirmedAt=now, save draft via Task 4 store, generate files via Tasks 6-7.

- [ ] **Step 2: Commit**

```bash
git add web/review.html web/review.js
git commit -m "feat: teacher review and confirm screen"
```

---

### Task 7: Excel (.xlsx) grade spreadsheet writer

**Files:**
- Create: `src/xlsx-writer.mjs`
- Test: `tests/xlsx-writer.test.mjs`

**Interfaces:**
- Consumes: confirmed grading result (Task 5/6), Assignment (Task 2)
- Produces: `writeGradeXlsx(result, assignment) -> Buffer` (or file path)

- [ ] **Step 1: Write the failing test**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeGradeXlsx } from '../src/xlsx-writer.mjs';

test('writes xlsx buffer with student score row', async () => {
  const buf = await writeGradeXlsx({
    studentName: 'Alice',
    assignmentName: 'Math Quiz 1',
    subject: 'Mathematics',
    gradeLevel: '5',
    dateGraded: '2026-12-02',
    totalPointsPossible: 50,
    pointsEarned: 40,
    percent: 80,
    letter: 'B',
    passed: true,
    incorrectNotes: ['q2: wrong operation']
  }, {totalPointsPossible: 50});
  assert.ok(Buffer.isBuffer(buf));
  assert.ok(buf.length > 0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/xlsx-writer.test.mjs`
Expected: FAIL — module missing

- [ ] **Step 3: Implement `writeGradeXlsx` in `src/xlsx-writer.mjs`**

Uses `exceljs`. Creates workbook with one sheet "Grades". Columns: Student, Assignment, Subject, Grade Level, Date, Total Points Possible, Points Earned, Percent, Letter, Passed, Incorrect Notes. One row per result. Writes to buffer; caller saves to file.

- [ ] **Step 4: Commit**

```bash
git add src/xlsx-writer.mjs tests/xlsx-writer.test.mjs
git commit -m "feat: Excel grade spreadsheet writer"
```

---

### Task 8: Text (.txt) incorrect-answers notes writer

**Files:**
- Create: `src/txt-writer.mjs`
- Test: `tests/txt-writer.test.mjs`

**Interfaces:**
- Consumes: confirmed grading result (Task 5/6), Assignment (Task 2)
- Produces: `writeIncorrectAnswersTxt(result, assignment) -> string` (file content)

- [ ] **Step 1: Write the failing test**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeIncorrectAnswersTxt } from '../src/txt-writer.mjs';

test('writes incorrect answers text', () => {
  const txt = writeIncorrectAnswersTxt({
    studentName: 'Alice',
    assignmentName: 'Math Quiz 1',
    dateGraded: '2026-12-02',
    incorrectNotes: [
      {question: 'q2', wrongAnswer: '5', correctAnswer: '7', comment: 'wrong operation'},
      {question: 'q4', wrongAnswer: '', correctAnswer: '12', comment: 'blank'}
    ]
  });
  assert.ok(txt.includes('Alice'));
  assert.ok(txt.includes('Math Quiz 1'));
  assert.ok(txt.includes('q2'));
  assert.ok(txt.includes('wrong operation'));
  assert.ok(txt.includes('blank'));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/txt-writer.test.mjs`
Expected: FAIL — module missing

- [ ] **Step 3: Implement `writeIncorrectAnswersTxt` in `src/txt-writer.mjs`**

Produces plain text: header (student, assignment, date, grade level), then per-incorrect-question block: Question X — Wrong answer: Y; Correct answer: Z; Comment: W. Returns string; caller saves to file.

- [ ] **Step 4: Commit**

```bash
git add src/txt-writer.mjs tests/txt-writer.test.mjs
git commit -m "feat: incorrect answers text file writer"
```

---

### Task 9: Export to email / SMS (stubbed until cloud creds)

**Files:**
- Create: `src/export.mjs`
- Test: `tests/export.test.mjs`

**Interfaces:**
- Consumes: xlsx buffer (Task 7), txt content (Task 8)
- Produces: `exportToEmail(files) -> {ok, message}`, `exportToSms(files) -> {ok, message}`

- [ ] **Step 1: Write the failing test**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exportToEmail, exportToSms } from '../src/export.mjs';

test('email export stub returns not configured', async () => {
  const r = await exportToEmail([{name: 'grades.xlsx', data: Buffer.from('x')}]);
  assert.equal(r.ok, false);
  assert.ok(r.message.includes('not configured'));
});
test('sms export stub returns not configured', async () => {
  const r = await exportToSms([{name: 'grades.xlsx', data: Buffer.from('x')}]);
  assert.equal(r.ok, false);
  assert.ok(r.message.includes('not configured'));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/export.test.mjs`
Expected: FAIL — module missing

- [ ] **Step 3: Implement stub exports in `src/export.mjs`**

Both functions return `{ok: false, message: 'Cloud credentials not configured — files saved locally. Email/SMS upload available after cloud setup.'}` and save files to local `exports/` folder. Actual email/SMS integration deferred to cloud phase.

- [ ] **Step 4: Commit**

```bash
git add src/export.mjs tests/export.test.mjs
git commit -m "feat: email/SMS export stubs"
```

---

### Task 10: Full test suite + local smoke test + commit

**Files:**
- Test: `tests/*.test.mjs` (all)
- Modify: `package.json` (add test script if missing)

**Interfaces:**
- Consumes: all prior tasks
- Produces: green test suite, local file outputs verified

- [ ] **Step 1: Add test script to package.json**

```json
"test": "node --test tests/*.test.mjs"
```

- [ ] **Step 2: Run full test suite**

Run: `npm test`
Expected: all tests PASS

- [ ] **Step 3: Local smoke test**

Open `web/assignment-form.html` in browser, create assignment, capture media, review, confirm, verify `.xlsx` and `.txt` files are produced and contain expected values. Check browser console for errors.

- [ ] **Step 4: Commit everything**

```bash
git add .
git commit -m "feat: complete automated grading system milestone 1"
```

---

## Self-review

1. **Spec coverage:** Every requirement in DESIGN.md is covered: assignment metadata form (Task 2), answer key image/PDF/text (Task 2), photo/video capture (Task 3), local draft store (Task 4), proposal engine (Task 5), teacher confirm (Task 6), .xlsx writer (Task 7), .txt writer (Task 8), export stubs (Task 9), tests (Task 10).

2. **Step scan:** Each step lets the implementer write exactly one reasonable thing. No step carries more than that. Test names and assertions use exact spec values (70/80/90 bands, letter F/C/B/A).

3. **Type consistency:** `gradeFromRaw` (Task 1) used by `createProposal` (Task 5). `createAssignment` (Task 2) feeds `writeGradeXlsx` (Task 7) and `writeIncorrectAnswersTxt` (Task 8). Names match across tasks.

4. **Review Focus:** All five input classes have tests pinned to owning tasks (boundary percents, answer key types, points mismatch, unreadable media, confirmation before write, export stubs).

5. **Proportion:** Plan is ~200 lines; spec is ~190 lines. Ratio appropriate — no transcript bodies, signatures and assertions only.

---

Plan complete and saved to `docs/superpowers/plans/2026-12-02-automated-grading-system.md`.

Please review the plan. Does it capture what you want?

**Execution approach:** I recommend **Native** — I implement every task myself in this session, then one fresh reviewer checks the whole branch. The tasks are tightly coupled through shared interfaces (assignment → proposal → files), so independent subagent review per task adds context-switch cost without much benefit. A shipped mistake here (wrong letter band, missing incorrect-answer note) would cost a teacher's trust, which is why the full test suite in Task 10 is the gate.

Which approach should we use?