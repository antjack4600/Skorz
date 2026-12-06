# Skorz Slice 5 — Open-Math Grading + QR Assignment Resolution Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add AI grading for math assignments without a known answer key (open math), plus QR-payload parsing/resolution for known Pedalion assignments.

**Architecture:** Pure helpers in `src/open-math.mjs` (open-math flags, prompt builder, response parser, QR payload parse/resolve) + Electron IPC `skorz:aiGradeOpenMath` reusing the AI provider path + preload/renderer wiring into the existing proposal/confirm flow.

**Tech Stack:** Node ESM, `node --test`; Electron 45; browser renderer; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-05-skorz-slice5-open-math-qr-design.md`

## Global Constraints

- Single American grading authority: `gradeFromRaw` final; AI never supplies letter/passed.
- Teacher confirmation before any file write; no silent auto-grading.
- Teacher adds no information for Pedalion-sourced assignments; QR carries context.
- No secrets in repo; mobile/touch-first; prefer small testable pure helpers.

## Review Focus

1. Open-math proposals require teacher review (no silent); confidence gates intact.
2. `gradeFromRaw` authority for open-math scores.
3. No writes before teacher confirm.
4. QR payload handling (malformed → reject/unknown).

---

### Task 1: Failing tests for open-math + QR helpers

**Files:**
- Create: `tests/open-math-qr.test.mjs`
- Create: `src/open-math.mjs` (stub)

**Interfaces:**
- Consumes: design (open math, QR).
- Produces: `isOpenMathAssignment(assignment) -> boolean`, `buildOpenMathPrompt({ assignment, frameMeta }) -> string`, `parseOpenMathResponse(rawText, { pointsPerQuestion, questionIds }) -> { rawPointsEarned, answers, perQuestion, needsReview }`, `parseQrPayload(text) -> { worksheetId, openMath? }`, `resolveKnownAssignment(preloaded, qr) -> assignment|null`.

- [ ] **Step 1: Write the failing tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { isOpenMathAssignment, buildOpenMathPrompt, parseOpenMathResponse, parseQrPayload, resolveKnownAssignment } from '../src/open-math.mjs';

test('isOpenMathAssignment detects open math', () => {
  assert.equal(isOpenMathAssignment({ openMath: true }), true);
  assert.equal(isOpenMathAssignment({ openMath: false }), false);
  assert.equal(isOpenMathAssignment({}), false);
});

test('buildOpenMathPrompt does not embed answer key and asks for reasoning score', () => {
  const p = buildOpenMathPrompt({ assignment: { name: 'Physics Mech', subject: 'math', openMath: true, totalPointsPossible: 10 }, frameMeta: { sampledTimes: [0.5] } });
  assert.ok(!p.includes('Answer key'));
  assert.ok(p.includes('Physics Mech'));
});

test('parseOpenMathResponse computes raw points and flags low confidence', () => {
  const r = parseOpenMathResponse(JSON.stringify({ answers: [{ questionId: 'q1', score: 8, confidence: 0.4 }] }), { pointsPerQuestion: { q1: 10 }, questionIds: ['q1'] });
  assert.equal(r.rawPointsEarned, 8);
  assert.equal(r.needsReview, true);
});

test('parseQrPayload parses worksheet id + open-math flag', () => {
  const q = parseQrPayload(JSON.stringify({ worksheetId: 'PED-MATH-9-001', openMath: true }));
  assert.equal(q.worksheetId, 'PED-MATH-9-001');
  assert.equal(q.openMath, true);
});

test('resolveKnownAssignment resolves preloaded by worksheet id', () => {
  const preloaded = [{ worksheetId: 'PED-MATH-9-001', totalPointsPossible: 10 }];
  const a = resolveKnownAssignment(preloaded, { worksheetId: 'PED-MATH-9-001', openMath: true });
  assert.equal(a.totalPointsPossible, 10);
  assert.equal(resolveKnownAssignment(preloaded, { worksheetId: 'NOPE' }), null);
});
```

- [ ] **Step 2: Run test to verify it fails** — `node --test tests/open-math-qr.test.mjs` → FAIL (module missing).
- [ ] **Step 3: Implement minimal stub** in `src/open-math.mjs`.
- [ ] **Step 4: Run test to verify it passes** → PASS.
- [ ] **Step 5: Commit** — `test: failing skorz slice5 open math qr tests`.

### Task 2: Implement open-math + QR helpers (GREEN)

- [ ] **Step 1: Implement `src/open-math.mjs`** — `isOpenMathAssignment`, `buildOpenMathPrompt`, `parseOpenMathResponse`, `parseQrPayload`, `resolveKnownAssignment`.
- [ ] **Step 2: Run full suite** → PASS.
- [ ] **Step 3: Commit** — `feat: skorz slice5 open math qr helpers`.

### Task 3: Wire IPC `skorz:aiGradeOpenMath` + preload/renderer proposal flow + QR resolution

- [ ] **Step 1: Implement IPC + preload + renderer wiring** (open-math proposal reusing provider; QR resolution from preloaded store).
- [ ] **Step 2: Run full suite + esbuild bundle check** → PASS / OK.
- [ ] **Step 3: Commit** — `feat: skorz slice5 open math grading proposal`.

### Task 4: Final verification, docs touch, close-out commit

- [ ] **Step 1:** `npm test` → PASS; `npm run dist` → OK.
- [ ] **Step 2:** Docs update (HANDOFF Slice 5 status).
- [ ] **Step 3:** Commit — `feat: skorz slice5 open math end-to-end (proposal + verify)`.

## Self-Review

1. Spec coverage: open-math AI proposal; QR resolution; teacher review; gradeFromRaw authority; no pre-confirm writes; no teacher-entered info for Pedalion assignments.
2. Step scan: one action per step; no TBDs.
3. Type consistency: pinned helper signatures.
4. Review Focus: open-math teacher review; gradeFromRaw authority; QR malformed handling.
5. Proportion: plan matches approved design scope.

## Execution Handoff

**Plan complete and saved to `docs/superpowers/plans/2026-12-05-skorz-slice5-open-math-qr-plan.md`. Please review the plan. Which execution approach would you prefer?**

- **Subagent-driven / Native** — for this plan I recommend **Native**.
- Does the plan capture what you want, and which approach should we use?
