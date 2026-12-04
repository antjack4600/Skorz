# Skorz Hybrid Grading — Slice 1 Design (Bubble Sheet End-to-End)

**Date:** 2026-12-03  
**Status:** Draft for approval  
**Scope:** Small first slice of the Skorz hard problem (reading/grading captured student work)

## Intent

Prove the first reliable end-to-end grading path in Skorz: a teacher/parent captures a **Skorz printed bubble-sheet MCQ** assignment on a mobile/touch-friendly device, Skorz reads the bubbles against a known answer key, proposes a score, the teacher confirms, and Skorz writes the `.xlsx` grade sheet and `.txt` incorrect-answer report.

This slice validates the core loop before tackling harder AI-vision cases (handwritten math, English writing, partial credit).

## Goals

- Mobile/touch-first flow that works on laptop camera and phone camera.
- **Known answer key required before scan/grading.**
- Read Skorz printed bubble sheets from captured image; support video by extracting/selecting a clear frame.
- Produce per-question correctness, score, percent, letter/pass (existing `gradeFromRaw` authority).
- Teacher reviews/corrects low-confidence/uncertain marks before confirm.
- On confirm, write `.xlsx` and `.txt` via existing writers/Electron save path.
- No silent auto-grading; teacher confirmation required before files are written.

## Non-goals (this slice)

- Handwritten math/English writing OCR.
- Partial-credit AI grading.
- Grading without known answers.
- Pedalion preloading/integration (future).
- Cloud upload/email/SMS (already stubbed).

## Anti-goals

- Claiming 100% accuracy. Uncertain reads must be surfaced for teacher review.
- Writing files before teacher confirmation.
- Storing secrets in repo/chat.

## Constraints

- Mobile/touch friendly: large tap targets, minimal typing, clear preview/zoom, easy correction.
- Existing stack: Node ESM, `node --test`, ExcelJS, Electron desktop, web UI in `web/`.
- Current local OMR exists: `src/scantron-layout.mjs`, `src/scantron.mjs`, `web/scantron-reader.mjs`.
- Grading authority remains `src/grading.mjs`.

## Approaches considered

| Approach | Summary | Tradeoff | Decision |
|---|---|---|---|
| **A. Hybrid: local OMR + cloud AI Vision** | Local OMR for Skorz bubble sheets; cloud vision for harder handwritten/math/English later. | Best fit for accuracy/cost; two pipelines over time. | **Selected** |
| B. Cloud AI Vision only | Vision model handles all work types. | Simpler pipeline but unnecessary cost/complexity for bubble sheets. | Rejected for now |
| C. Fully local/on-device | Local OCR/OMR only. | Private/offline, but poor handwriting/math/English reliability. | Rejected for v1 scope |

## Design (Slice 1)

### Flow

1. **Create assignment** — teacher creates MCQ assignment, selects `answerKeyType: bubble-sheet`, enters key bubbles before capture. (Already supported.)
2. **Capture** — teacher captures photo or video of student Skorz printed response sheet. Mobile/touch camera UI; video allowed.
3. **Frame selection** — if video, extract candidate frames client-side (e.g., sample every N ms / on capture), pick sharpest/highest marker-confidence frame; teacher can pick alternate frame.
4. **Local OMR read** — run existing `readBubbleSheetRaster`/reader on selected frame. Return per-question `{bubble, status, confidence, scores}`.
5. **Proposal** — map readings to `createProposal`/review state: marked => correct/incorrect by key; blank/multiple/uncertain => needs review, not silently scored as confident correct.
6. **Review/confirm (touch-friendly)** — show captured frame, detected bubbles, confidence badges, and editable per-question answers/points/comments. Teacher corrects any uncertain item, then confirms.
7. **Export** — on confirm, reuse existing Electron `saveGradeFiles`/writers to produce `.xlsx` and `.txt` in `Documents/Skorz/exports/`.

### Data / rules

- Known key bubbles are authoritative for correctness.
- `blank`, `multiple`, `uncertain` never auto-marked correct; they require review or are counted incorrect with explicit reason.
- Final percent/letter/pass always derived by `gradeFromRaw`.
- Proposal/result includes detection metadata for auditability (status/confidence), but teacher-confirmed values are what get written.

### UX requirements

- Large touch targets (>=44px), mobile-safe spacing, no hover-only actions.
- Camera preview with clear “capture/photo/video/use frame” controls.
- After scan, show “Needs review” count prominently; tap a question to fix.
- Keep confirm button disabled until teacher name present and required corrections resolved or explicitly accepted.

### Risks / mitigations

- **Poor lighting/glare/skew:** use registration markers, frame-quality checks, allow retake/alternate frame.
- **Video blur:** sample multiple frames; choose best marker/read confidence.
- **False confidence:** surface uncertain/multiple/blank; teacher confirmation gate.
- **Mobile performance:** downscale frame before OMR; run locally in browser/Electron renderer.

## Acceptance criteria

- A Skorz printed bubble-sheet assignment with known key can be captured (photo or video frame) on desktop/mobile-style touch UI.
- App reads bubbles and shows per-question detected answer + confidence/status.
- Teacher can correct detected answers before confirming.
- Confirm writes `.xlsx` and `.txt` with correct score and incorrect-answer details.
- No files written before confirmation.
- Existing tests pass; new tests cover frame/reading-to-proposal mapping and uncertain-mark handling.

## Next slices (after Slice 1)

1. **Math final-answer AI vision** (known key, photo/video frame, confidence + teacher correction).
2. **Partial credit math/physics/harder classes** (teacher-defined rubric/steps/point splits).
3. **English writing short-answer key-based grading**.
4. **Pedalion assignment preload/integration**.
