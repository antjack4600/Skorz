# Skorz Slice 5 — No-Known-Answer Math + QR Assignment Resolution Design (2026-12-05)

> **Status:** Design decisions captured this session (owner answers + agent suggestion); owner directed "continue to slice 5 and implement what you suggest."

## Intent

Allow AI grading for math assignments **without a known answer key** (open math: physics, calculus, derivation-style reasoning), and add **QR-code-based assignment resolution** so Pedalion-generated worksheets carry their own grading context — the teacher adds no information when the assignment comes from Pedalion.

## Decisions (owner + agent, this session)

1. **Open-math grading:** teacher/Pedalion marks an assignment as open (no known key). AI proposes a score from the work shown (reasoning/derivation); high confidence requirement + mandatory teacher review; teacher confirms/corrects; `gradeFromRaw` final authority; no writes before confirm.
2. **QR codes:** yes — Pedalion assignments should carry QR codes encoding the Pedalion worksheet ID (grading context: points, rubric/answer key, open-math flag). Skorz resolves the known assignment from the QR at capture/grading time. Teacher adds no info.
3. **Known-assignment gate:** QR-resolved assignments resolve to preloaded Pedalion records and are treated as known.

## Goals / Non-goals / Anti-goals

- **Goals:** open-math AI proposals with guardrails; QR-driven known-assignment loading.
- **Non-goals:** QR camera-scanning UI in this slice (payload parsing + resolution helpers first); physics-specific rubrics; English writing changes.
- **Anti-goals:** AI grading without teacher review for open math; silent auto-grading; teacher-entered info required for Pedalion assignments.

## Constraints (in force)

- Single American grading authority: `gradeFromRaw` final; AI never supplies letter/passed.
- Teacher confirmation before any file write; no silent auto-grading.
- No secrets in repo; mobile/touch-first; prefer small testable pure helpers.

## Approaches

- **A (chosen):** QR payload (`{ worksheetId, openMath }` style) → pure resolver → known assignment → open-math AI proposal via reused provider path.
- **B:** Open-math without QR (teacher marks open in Pedalion manually) — rejected as primary (teacher shouldn't add info).
- **C:** Pure manual grading — rejected.

## Out of scope

QR camera UI integration; open-math for English writing; Pedalion live integration (Slice 6).

## Next

Writing implementation plan → execute (Native).
