# Skorz Slice 4 — English Writing / Non-Math Design (2026-12-05)

> **Status:** Design decisions captured from owner (2026-12-05); awaiting approval → next step writing-plans.

## Intent

Extend the Skorz hard-problem grading pipeline from math final answers (Slice 2) and teacher-decided partial credit (Slice 3) into **English writing / non-math grading**. First iteration is deliberately scoped: only **known Pedalion-produced assignments** get AI-graded; the AI uses the **preloaded Pedalion assignment info (including preloaded rubrics)** to score the writing.

## Goals / Non-goals / Anti-goals

- **Goals:** AI scoring of English writing (short open-ended answers / writing pieces) via preloaded rubrics; teacher confirm/correct → `gradeFromRaw` final authority; no writes before confirm.
- **Non-goals:** rubric authoring UI; English listening/speaking; Pedalion live integration (Slice 6); partial-credit redesign for writing.
- **Anti-goals:** AI grading unknown assignments in v1; silent auto-grading; bypassing teacher confirmation.

## Constraints (in force)

- Single American grading authority: `gradeFromRaw(pointsEarned, totalPointsPossible)` final; AI never supplies letter/passed.
- Teacher confirmation required before any file write; AI/OMR output is proposal only; no silent auto-grading.
- Known-answer/known-assignment before grading: consistent with existing known-key rule.
- No secrets in repo; mobile/touch-first; prefer small testable pure helpers; browser DOM glue thin.

## Approaches

- **A (chosen):** AI rubric-based scoring using the preloaded rubric attached to a known Pedalion assignment; AI proposes per-question points/comments; teacher confirms/corrects; `gradeFromRaw` final.
- **B:** General AI judge without teacher/preloaded rubric — rejected (accountability/consistency for grades).
- **C:** Teacher-only manual grading now — rejected (doesn't advance the hard-problem goal).

## Decisions (owner, 2026-12-05)

1. **Known-assignment gate:** the user may attempt to scan any assignment, but in this iteration only **known** (Pedalion-produced, preloaded) assignments are graded. Unknown assignments → not AI-graded (manual/teacher-only path).
2. **Rubric source:** no separate rubric-authoring step needed now — Pedalion assignments come with **preloaded rubrics**, which the AI consumes as rubric context. Rubric authoring/handling is deferred to a later slice.
3. **Scope boundary:** English writing / non-math first pass = AI scoring of writing via preloaded rubric on known assignments; teacher confirm/correct.

## Out of scope

Rubric authoring UI; rubric tuning; English speaking/listening assessment; Pedalion live integration; Slice 5 (no-known-answer math).

## Next

Writing implementation plan → execute (Native).
