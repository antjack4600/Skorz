# Skorz Slice 2 — Math Final-Answer AI Vision Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add cloud AI vision grading for math final answers (known key) with teacher confirmation; AI proposes; `gradeFromRaw` final authority; no writes before confirm.

**Architecture:** Pure helpers in `src/ai-vision.mjs` (prompt builder, response parser, proposal-input mapping) + Electron main IPC `skorz:aiGrade` (cloud call) + preload bridge + renderer wiring into existing proposal/confirm flow.

**Tech Stack:** Node ESM, `node --test`; Electron 45 (main-process cloud call via built-in fetch); browser renderer; ExcelJS; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-05-skorz-slice2-math-vision-design.md`

## Global Constraints

- Single American grading authority: `gradeFromRaw(pointsEarned, totalPointsPossible)` final; AI never supplies letter/passed.
- Teacher confirmation required before any file write; AI/OMR output is proposal only; no silent auto-grading.
- Known answer key required before grading (existing); math final-answer key required.
- No secrets in repo; API key via chmod-600 store outside repo; Electron main only.
- Mobile/touch-first (≥44px targets, no hover-only).
- Prefer small testable pure helpers; browser DOM glue thin.

## Review Focus

1. Low/missing AI confidence → teacher must resolve before confirm (no silent).
2. `gradeFromRaw` authority: AI points flow only through teacher-confirmed/corrected proposal.
3. No file writes before teacher confirm; xlsx/txt only after confirm.
4. Math final-answer key schema handling (typed/text key vs bubble).
5. Secret handling: key never in repo/renderer.

---

### Task 1: Failing tests for AI vision pure helpers

**Files:**
- Create: `tests/ai-vision.test.mjs`
- Create: `src/ai-vision.mjs` (stub)

**Interfaces:**
- Consumes: prompt/response shapes (design).
- Produces: `buildMathVisionPrompt({ assignment, frameMeta }) -> string`, `parseVisionResponse(rawText, { pointsPerQuestion, questionIds, totalPointsPossible }) -> { rawPointsEarned, answers, needsReview }`.

- [ ] **Step 1: Write the failing tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMathVisionPrompt, parseVisionResponse } from '../src/ai-vision.mjs';

test('buildMathVisionPrompt embeds assignment + frame meta', () => {
  const p = buildMathVisionPrompt({ assignment: { name: 'Math Quiz', subject: 'Mathematics', gradeLevel: '5', totalPointsPossible: 10, pointsPerQuestion: { q1: 5, q2: 5 }, answerKeyText: '5, 3' }, frameMeta: { durationSeconds: 8, sampledTimes: [0.4, 2.4, 4.4, 6.4, 7.6] } });
  assert.ok(p.includes('Math Quiz'));
  assert.ok(p.includes('5, 3'));
  assert.ok(p.includes('0.4'));
});

test('parseVisionResponse computes raw points from AI answers', () => {
  const r = parseVisionResponse(JSON.stringify({ answers: [{ questionId: 'q1', answer: 5, confidence: 0.9 }, { questionId: 'q2', answer: 0, confidence: 0.8 }] }), { pointsPerQuestion: { q1: 5, q2: 5 }, questionIds: ['q1', 'q2'] });
  assert.equal(r.rawPointsEarned, 5);
});

test('parseVisionResponse flags needsReview when confidence is low', () => {
  const r = parseVisionResponse(JSON.stringify({ answers: [{ questionId: 'q1', answer: 5, confidence: 0.2 }] }), { pointsPerQuestion: { q1: 5 }, questionIds: ['q1'] });
  assert.equal(r.needsReview, true);
});
```

- [ ] **Step 2: Run test to verify it fails** — `node --test tests/ai-vision.test.mjs` → FAIL (module missing).
- [ ] **Step 3: Implement minimal stub** in `src/ai-vision.mjs`.
- [ ] **Step 4: Run test to verify it passes** → PASS.
- [ ] **Step 5: Commit** — `test: failing skorz slice2 ai vision tests`.

### Task 2: Implement AI vision helpers + IPC/preload/renderer wiring

**Files:**
- Create: `src/ai-vision.mjs` (impl)
- Modify: `electron/main.mjs` (`skorz:aiGrade` IPC)
- Modify: `electron/preload.cjs` (bridge)
- Modify: `web/review.js` or proposal path (map AI result → proposal inputs; teacher confirm)

**Interfaces:** consumes `src/ai-vision.mjs`; produces IPC `skorz:aiGrade`.

- [ ] **Step 1: Implement `src/ai-vision.mjs`.**
- [ ] **Step 2: Wire `skorz:aiGrade` in Electron main (cloud call; key from secret store).** 
- [ ] **Step 3: Preload bridge + renderer wiring (AI result → proposal; teacher confirm before write).**
- [ ] **Step 4: Run full suite → PASS.**
- [ ] **Step 5: Commit** — `feat: skorz slice2 math final-answer ai vision grading`.

### Task 3: Final verification, docs touch, close-out commit

- [ ] **Step 1:** `npm test` → PASS; `npm run dist` → OK.
- [ ] **Step 2:** Docs update (README/handoff note: Slice 2 in progress).
- [ ] **Step 3:** Commit — `feat: skorz slice2 math final-answer ai vision end-to-end (proposal + verify)`.

## Self-Review

1. Spec coverage: AI vision proposal, teacher confirm, gradeFromRaw authority, no pre-confirm writes.
2. Step scan: one action per step; no TBDs.
3. Type consistency: pinned helper signatures.
4. Review Focus: confidence, authority, write-gating, secrets, key schema.
5. Proportion: plan matches approved design scope.

## Execution Handoff

**Plan complete and saved to `docs/superpowers/plans/2026-12-05-skorz-slice2-math-vision-plan.md`. Please review the plan. Which execution approach would you prefer?**

- **Subagent-driven / Native** — for this plan I recommend **Native** (tightly coupled to existing Slice 1 proposal/confirm flow; plan carries design decisions).
- Does the plan capture what you want, and which approach should we use?
