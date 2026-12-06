# Skorz Slice 3 — Partial Credit / Harder Classes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Teacher-decided partial credit for flagged-incorrect math answers; below grade 4 final answer only; `gradeFromRaw` final authority; no writes before confirm.

**Architecture:** Pure module `src/partial-credit.mjs` (partial-credit eligibility + teacher-applied points) + proposal/review wiring.

**Tech Stack:** Node ESM, `node --test`; Electron 45; browser renderer; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-05-skorz-slice3-partial-credit-design.md`

## Global Constraints

- Single American grading authority: `gradeFromRaw(pointsEarned, totalPointsPossible)` final; AI never supplies letter/passed.
- Teacher decides partial credit (user-approved): AI flags incorrect; AI does not determine amounts.
- Teacher confirmation required before any file write; no silent auto-grading.
- No secrets in repo; mobile/touch-first; prefer small testable pure helpers.

## Review Focus

1. Below grade 4 → final answer only (no partial credit).
2. Teacher-entered partial amounts only (no AI-determined amounts).
3. Teacher confirm before writes; gradeFromRaw final.

---

### Task 1: Failing tests for partial-credit resolution

**Files:**
- Create: `tests/partial-credit.test.mjs`
- Create: `src/partial-credit.mjs` (stub)

**Interfaces:**
- Consumes: grade level + teacher-entered partial points.
- Produces: `canUsePartialCredit(gradeLevel) -> boolean`, `teacherAppliedPoints({ incorrectIds, teacherPointsById, pointsPerQuestion }) -> number`.

- [ ] **Step 1: Write the failing tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { canUsePartialCredit, teacherAppliedPoints } from '../src/partial-credit.mjs';

test('below grade 4 is final answer only (no partial credit)', () => {
  assert.equal(canUsePartialCredit('3'), false);
});

test('grade 4 and above may use partial credit', () => {
  assert.equal(canUsePartialCredit('4'), true);
  assert.equal(canUsePartialCredit('5'), true);
});

test('teacher-entered partial points are resolved for flagged questions', () => {
  const pts = teacherAppliedPoints({ incorrectIds: ['q1', 'q2'], teacherPointsById: { q1: 2, q2: 0 }, pointsPerQuestion: { q1: 5, q2: 5 } });
  assert.equal(pts, 2);
});

test('no teacher-entered partial means final-answer-only (0)', () => {
  const pts = teacherAppliedPoints({ incorrectIds: ['q1'], teacherPointsById: {}, pointsPerQuestion: { q1: 5 } });
  assert.equal(pts, 0);
});
```

- [ ] **Step 2: Run test to verify it fails** — `node --test tests/partial-credit.test.mjs` → FAIL (module missing).
- [ ] **Step 3: Implement minimal stub** in `src/partial-credit.mjs`.
- [ ] **Step 4: Run test to verify it passes** → PASS.
- [ ] **Step 5: Commit** — `test: failing skorz slice3 partial credit tests`.

### Task 2: Implement partial-credit resolution + proposal wiring

**Files:**
- Create: `src/partial-credit.mjs` (impl)
- Modify: `src/proposal.mjs` (use teacher-applied partials when partial credit allowed)

**Interfaces:** consumes `src/partial-credit.mjs`; produces proposal honoring teacher-decided partial credit.

- [ ] **Step 1: Implement `src/partial-credit.mjs`.**
- [ ] **Step 2: Wire into proposal** (teacher-entered partial points → proposal earned points; gradeFromRaw final).
- [ ] **Step 3: Run full suite → PASS.**
- [ ] **Step 4: Commit** — `feat: skorz slice3 partial credit teacher-decided grading`.

### Task 3: Final verification, docs touch, close-out commit

- [ ] **Step 1:** `npm test` → PASS; `npm run dist` → OK.
- [ ] **Step 2:** Docs update (HANDOFF Slice 3 status).
- [ ] **Step 3:** Commit — `feat: skorz slice3 partial credit end-to-end (proposal + verify)`.

## Self-Review

1. Spec coverage: teacher-decides partial credit; below grade 4 final answer only; gradeFromRaw authority; no pre-confirm writes.
2. Step scan: one action per step; no TBDs.
3. Type consistency: pinned helper signatures.
4. Review Focus: below-grade-4 gate; teacher-only amounts; write-gating.
5. Proportion: plan matches approved design scope.

## Execution Handoff

**Plan complete and saved to `docs/superpowers/plans/2026-12-05-skorz-slice3-partial-credit-plan.md`. Please review the plan. Which execution approach would you prefer?**

- **Subagent-driven / Native** — for this plan I recommend **Native** (tightly coupled to existing proposal/confirm flow; plan carries design decisions).
- Does the plan capture what you want, and which approach should we use?
