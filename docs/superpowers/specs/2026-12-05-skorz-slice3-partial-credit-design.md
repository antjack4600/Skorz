# Skorz Slice 3 — Partial Credit / Harder Classes Design (2026-12-05)

> **Status:** Approved by owner (2026-12-05) — refined during brainstorming: teacher decides partial credit.

## Intent

Extend Skorz's AI grading (Slice 2 math final-answer + Slice 1 bubble MCQ) toward **partial credit** for harder math/physics classes, while keeping "below grade 4: final answer only" and the proposal → teacher-confirm → `gradeFromRaw` authority.

## Goals / Non-goals / Anti-goals

- **Goals:** teacher decides whether/when a flagged-incorrect question earns partial credit, and how much; AI only flags incorrect (proposal); below grade 4 final answer only; final grading via `gradeFromRaw`.
- **Non-goals:** AI-determined partial credit amounts; English writing rubric (Slice 4); no-known-answer math exception (Slice 5); Pedalion integration (Slice 6).
- **Anti-goals:** silent partial-credit auto-assignment; AI-supplied letters/passed; writes before teacher confirm.

## Constraints (in force)

- Single American grading authority: `gradeFromRaw(pointsEarned, totalPointsPossible)` final.
- Teacher confirmation required before any file write; AI/OMR output is proposal only.
- No secrets in repo; mobile/touch-first; prefer small testable pure helpers.

## Approaches

- **A (chosen):** teacher supplies/applies partial credit on flagged-incorrect questions during review; AI flags incorrect; amounts decided by teacher. Proposal consumes teacher-applied partial points; `gradeFromRaw` final.

## Decisions

- Teacher decides partial credit (user-approved refinement): AI does not determine how much partial credit is given.
- Below grade 4: final answer only (no partial credit) — gate by grade level.

## Out of scope

Partial-credit for physics/harder classes beyond math flow; English writing rubric; no-known-answer math; Pedalion.

## Next

Writing implementation plan → execute (Native).
