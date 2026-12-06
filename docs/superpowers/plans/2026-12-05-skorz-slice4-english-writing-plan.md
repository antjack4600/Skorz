# Skorz Slice 4 — English Writing / Non-Math Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add AI rubric-based grading for English writing on known Pedalion assignments, as a proposal the teacher confirms, with `gradeFromRaw` final authority and no writes before confirm.

**Architecture:** Pure helpers in `src/ai-writing.mjs` (writing prompt builder, response parser, known-assignment gate) + reuse of the Slice 2 AI vision provider path in Electron main IPC (`skorz:aiGradeWriting`) + preload bridge + renderer wiring into the existing proposal/confirm flow.

**Tech Stack:** Node ESM, `node --test`; Electron 45 (main-process AI call via built-in fetch); browser renderer; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-05-skorz-slice4-english-writing-design.md`

## Global Constraints

- Single American grading authority: `gradeFromRaw(pointsEarned, totalPointsPossible)` final; AI never supplies letter/passed.
- Teacher confirmation required before any file write; AI output is proposal only; no silent auto-grading.
- Known-assignment gate: AI grading only for known Pedalion assignments in this iteration; unknown → manual/teacher-only.
- Preloaded rubric from Pedalion is the rubric source; rubric authoring is deferred (later slice).
- No secrets in repo; mobile/touch-first; prefer small testable pure helpers; browser DOM glue thin.

## Review Focus

1. Known-assignment gate: AI grading must not fire for unknown assignments.
2. `gradeFromRaw` authority: AI writing points flow only through teacher-confirmed/corrected proposal.
3. No file writes before teacher confirm; xlsx/txt only after confirm.
4. Missing rubric / low-confidence → teacher review required before confirm (no silent).

---

### Task 1: Failing tests for English-writing pure helpers + known-assignment gate

**Files:**
- Create: `tests/ai-writing.test.mjs`
- Create: `src/ai-writing.mjs` (stub)

**Interfaces:**
- Consumes: design decisions (preloaded rubric, known assignments).
- Produces: `buildWritingPrompt({ assignment, studentWriting }) -> string`, `parseWritingResponse(rawText, { pointsPerQuestion, questionIds }) -> { rawPointsEarned, answers, needsReview }`, `isKnownAssignment(assignment) -> boolean`.

- [ ] **Step 1: Write the failing tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWritingPrompt, parseWritingResponse, isKnownAssignment } from '../src/ai-writing.mjs';

test('buildWritingPrompt embeds preloaded rubric and student writing', () => {
  const p = buildWritingPrompt({
    assignment: { name: 'English Essay', subject: 'english', totalPointsPossible: 20, rubric: 'Persuasive essay: thesis, 2 supporting paragraphs, conclusion.' },
    studentWriting: 'I believe recycling helps...',
  });
  assert.ok(p.includes('Persuasive essay'));
  assert.ok(p.includes('I believe recycling helps'));
});

test('parseWritingResponse computes raw points from AI answers', () => {
  const r = parseWritingResponse(JSON.stringify({ answers: [{ questionId: 'q1', score: 14, confidence: 0.85 }] }), { pointsPerQuestion: { q1: 20 }, questionIds: ['q1'] });
  assert.equal(r.rawPointsEarned, 14);
});

test('parseWritingResponse flags needsReview when rubric or answer missing', () => {
  const r = parseWritingResponse(JSON.stringify({ answers: [{ questionId: 'q1', score: 14 }] }), { pointsPerQuestion: { q1: 20 }, questionIds: ['q1'] });
  assert.equal(r.needsReview, true);
});

test('isKnownAssignment is false for unknown, true for Pedalion-known', () => {
  assert.equal(isKnownAssignment({ pedalionWorksheetId: 'PED-ENG-5-001' }), true);
  assert.equal(isKnownAssignment({}), false);
});
```

- [ ] **Step 2: Run test to verify it fails** — `node --test tests/ai-writing.test.mjs` → FAIL (module missing).
- [ ] **Step 3: Implement minimal stub** in `src/ai-writing.mjs`.
- [ ] **Step 4: Run test to verify it passes** → PASS.
- [ ] **Step 5: Commit** — `test: failing skorz slice4 english writing tests`.

### Task 2: Implement English-writing pure helpers (GREEN)

- [ ] **Step 1: Implement `src/ai-writing.mjs`** — `buildWritingPrompt`, `parseWritingResponse` (confidence/rubric gates → needsReview), `isKnownAssignment`.
- [ ] **Step 2: Run full suite** → PASS.
- [ ] **Step 3: Commit** — `feat: skorz slice4 english writing ai helpers`.

### Task 3: Wire IPC `skorz:aiGradeWriting` + preload + renderer proposal flow

**Files:**
- Modify: `electron/main.mjs` — add IPC handler reusing provider call; require known assignment + rubric before grading; teacher confirm before write (existing gate reused).
- Modify: `electron/preload.cjs` — bridge `aiGradeWriting`.
- Modify: `web/review.js`, `web/review.html` — "Run AI Writing Grade" button on known-writing assignments; AI proposal → teacher review/confirm; no writes before confirm.

- [ ] **Step 1: Implement IPC + preload + renderer wiring.**
- [ ] **Step 2: Run full suite + esbuild bundle check** → PASS / OK.
- [ ] **Step 3: Commit** — `feat: skorz slice4 english writing ai grading proposal`.

### Task 4: Final verification, docs touch, close-out commit

- [ ] **Step 1:** `npm test` → PASS; `npm run dist` → OK.
- [ ] **Step 2:** Docs update (HANDOFF Slice 4 status).
- [ ] **Step 3:** Commit — `feat: skorz slice4 english writing end-to-end (proposal + verify)`.

## Self-Review

1. Spec coverage: known-assignment gate; preloaded rubric; teacher confirm; gradeFromRaw authority; no pre-confirm writes; rubric deferred.
2. Step scan: one action per step; no TBDs.
3. Type consistency: pinned helper signatures.
4. Review Focus: known-assignment gate; gradeFromRaw authority; write-gating; missing-rubric handling.
5. Proportion: plan matches approved design scope.

## Execution Handoff

**Plan complete and saved to `docs/superpowers/plans/2026-12-05-skorz-slice4-english-writing-plan.md`. Please review the plan. Which execution approach would you prefer?**

- **Subagent-driven / Native** — for this plan I recommend **Native** (tightly coupled to existing Slice 2/3 proposal/confirm flow; plan carries design decisions).
- Does the plan capture what you want, and which approach should we use?