# Skorz Slice 2 — Math Final-Answer AI Vision Design (2026-12-05)

> **Status:** Approved by owner (2026-12-05) — approach A agreed; proceeding to implementation plan.

## Intent

Add cloud AI vision grading for **math worksheet final answers** in Skorz (Slice 2 of the hard-problem pipeline), reusing the Slice 1 frame-extraction → review → confirm → export chain. AI proposes; teacher confirms; `gradeFromRaw` remains the single grading authority; no files written before confirmation.

## Goals / Non-goals / Anti-goals

- **Goals:** photo/video of math final-answer work → frame → cloud vision → per-question answers + confidence → teacher review/correction → confirmed proposal → `gradeFromRaw` → xlsx/txt.
- **Non-goals:** partial credit (Slice 3), acceptable-equals framing, no-known-answer math (Slice 5), Pedalion live integration.
- **Anti-goals:** silent auto-grading; cloud secrets in repo; bypassing teacher confirm; trusting AI-supplied letters/passed.

## Constraints (in force)

- Single American grading authority: `gradeFromRaw(pointsEarned, totalPointsPossible)` (percent = raw/total×100, round 2; fail <70, C 70–79, B 80–89, A 90–100; passed = percent ≥70).
- Teacher confirmation required before any file write; AI/OMR output is proposal only.
- No secrets in repo/chat; API key in chmod-600 store outside repo; Electron main process only.
- Mobile/touch-first (≥44px targets, no hover-only).
- Prefer small testable pure helpers; browser DOM glue thin.

## Approaches

- **A (chosen):** cloud AI vision via Electron main → IPC `skorz:aiGrade` → provider API → structured JSON per question/confidence → pure `src/ai-vision.mjs` helpers → existing proposal/confirm flow.
- **B:** on-device vision — rejected (handoff: cloud AI likely needed for handwritten/math).
- **C:** manual-only — rejected (doesn't finish hard problem).

## Decisions

- Cloud vision; provider key handled in Electron main via secret store (chmod 600, outside repo), never in renderer/repo.
- Vision returns per-question final answers + confidence; low/missing confidence → needs teacher resolution before confirm.
- `gradeFromRaw` final authority; AI points flow only through teacher-confirmed/corrected proposal.

## Out of scope

Partial credit, acceptable equivalents, no-known-answer math, Pedalion integration, email/SMS export enablement.

## Next

Writing implementation plan → execute (Native).
