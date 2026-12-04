# Skorz Hybrid Grading Slice 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Skorz reliably grade a Skorz printed bubble-sheet MCQ from captured photo or video by reading bubbles locally, surfacing uncertain marks for touch-friendly teacher correction, and writing confirmed `.xlsx` + `.txt` exports.

**Architecture:** Keep the existing local OMR (`src/scantron.mjs`, `web/scantron-reader.mjs`) and existing confirm/export path (`web/review.js`, `electron/main.mjs`, `src/xlsx-writer.mjs`, `src/txt-writer.mjs`). Add a small browser-side video-frame extraction path so video capture produces a still image for OMR, then tighten review-state mapping so uncertain/blank/multiple readings are explicit, countable, and correctable before confirmation.

**Tech Stack:** Node ESM, browser DOM APIs (`createImageBitmap`, `video`, `canvas`), Electron 45, ExcelJS, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-03-skorz-hybrid-grading-slice1-design.md`

## Global Constraints

- Mobile/touch-first: controls >=44px tap targets, no hover-only actions, clear preview/correction flow.
- Known answer key must exist before scan/grading; this slice targets `answerKeyType: "bubble-sheet"`.
- No files written before teacher confirmation; `gradeFromRaw` remains the only letter/pass authority.
- Uncertain/blank/multiple detections must never be silently treated as confident correct answers.
- No secrets in repo/chat; keep existing Electron security posture (`contextIsolation` on, `nodeIntegration` off).
- Prefer small, testable pure helpers; browser DOM glue stays thin.

## Review Focus

- **Video capture for bubble sheet:** a recorded/selected video should yield a readable still frame; if frame extraction fails, user gets a clear error and can retake/choose image.
- **Uncertain readings:** `status: "uncertain"` must block silent confirmation and be obvious in the UI with a needs-review count.
- **Blank/multiple marks:** counted incorrect with explicit reason, never correct.
- **Touch correction:** teacher can change a detected bubble on mobile without tiny controls or hidden states.
- **Export integrity:** confirmed `.xlsx` and `.txt` reflect teacher-corrected answers, not raw uncertain OMR guesses.

---

### Task 1: Video Frame Extraction for Bubble-Sheet OMR

**Files:**
- Create: `src/video-frame.mjs`
- Modify: `web/scantron-reader.mjs`
- Test: `tests/video-frame.test.mjs`

**Interfaces:**
- Consumes: browser `Blob` video/image input; existing `readBubbleSheetRaster` from `src/scantron.mjs`.
- Produces: `extractVideoFrameTimes(durationSeconds, maxFrames = 5) -> number[]` pure helper for deterministic sampling; `captureVideoFrameBlob(videoBlob) -> Promise<Blob>` in browser reader (DOM-dependent, manual verification), or equivalent exported browser helper used by capture/review.

- [ ] **Step 1: Write the failing test for frame sampling**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { extractVideoFrameTimes } from '../src/video-frame.mjs';

test('extractVideoFrameTimes returns bounded sample times inside duration', () => {
  assert.deepEqual(extractVideoFrameTimes(10, 5), [0.5, 2.75, 5, 7.25, 9.5]);
  assert.deepEqual(extractVideoFrameTimes(0, 5), [0]);
  assert.deepEqual(extractVideoFrameTimes(2, 1), [1]);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /home/anthony/Desktop/Skorz && node --test tests/video-frame.test.mjs`
Expected: FAIL because `src/video-frame.mjs` or export is missing.

- [ ] **Step 3: Implement minimal pure helper**

In `src/video-frame.mjs`, implement:
```js
export function extractVideoFrameTimes(durationSeconds, maxFrames = 5) { ... }
```
Rules: clamp invalid/short durations to `[0]`; return `maxFrames` evenly spaced times avoiding exact 0/end when possible; always within `[0, durationSeconds]`.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /home/anthony/Desktop/Skorz && node --test tests/video-frame.test.mjs`
Expected: PASS.

- [ ] **Step 5: Extend scantron reader for video blobs**

Modify `web/scantron-reader.mjs` to export:
```js
export async function readBubbleSheetMedia(mediaBlob, questionIds) { ... }
```
Behavior: if `mediaBlob.type.startsWith('image/')`, use existing image path; if `video/`, create hidden video element, load blob URL, sample frames using `extractVideoFrameTimes(duration, 5)`, draw each frame to canvas, read with `readBubbleSheetRaster`, score candidate by `(markedCount - uncertainCount*2 - multipleCount*2)`, return best readings object (`Record<qId, reading>`). Throw clear error if video cannot be decoded or no frame yields registration markers.

Keep existing `readBubbleSheetImage` as a compatibility wrapper that delegates to `readBubbleSheetMedia`.

- [ ] **Step 6: Run targeted tests**

Run: `cd /home/anthony/Desktop/Skorz && node --test tests/scantron.test.mjs tests/video-frame.test.mjs`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
cd /home/anthony/Desktop/Skorz && git add src/video-frame.mjs web/scantron-reader.mjs tests/video-frame.test.mjs
git commit -m "feat: extract video frames for bubble-sheet OMR"
```

### Task 2: Capture Flow Accepts Video for Bubble Sheets

**Files:**
- Modify: `web/capture.js`
- Modify: `web/capture.html`
- Test: manual Electron/browser verification (DOM flow)

**Interfaces:**
- Consumes: `saveLocalBlob`, `createMediaRecord`; assignment `answerKeyType`.
- Produces: stored media record for image or video; for bubble-sheet video, capture still allows submission and review flow receives media id as before.

- [ ] **Step 1: Update capture UI copy/behavior**

In `web/capture.html` and `web/capture.js`: for bubble-sheet assignments, do not hide record video; update hint to “Photograph or record a short steady video of the full Skorz sheet...”. Change file accept to `image/*,video/*` for scantron mode if we support video frame extraction. Remove submit-time hard block that rejects video for bubble sheets.

- [ ] **Step 2: Preserve touch-friendly controls**

Ensure capture buttons remain visible/large on mobile; no hover-only behavior. Keep existing preview. If video selected, preview video; review will handle frame extraction.

- [ ] **Step 3: Manual verification**

Run: `cd /home/anthony/Desktop/Skorz && npm start -- --no-sandbox`
Check: create/select bubble-sheet assignment, record or pick short video, submit goes to review without “needs a photo...” error.

- [ ] **Step 4: Commit**

```bash
cd /home/anthony/Desktop/Skorz && git add web/capture.js web/capture.html
git commit -m "feat: allow bubble-sheet video capture"
```

### Task 3: Review Maps Readings to Needs-Review UX and Safe Confirmation

**Files:**
- Modify: `web/review.js`
- Modify: `web/review.html`
- Modify: `web/style.css`
- Modify: `tests/proposal.test.mjs` (if pure mapping helpers added) or create `tests/review-mapping.test.mjs` for extracted pure helper

**Interfaces:**
- Consumes: `readBubbleSheetMedia` (or compatible reader), `createProposal`, `gradeFromRaw`, `saveDraft`.
- Produces: per-question detection metadata (`status`, `confidence`, `studentBubble`), visible needs-review count, blocked confirmation for unresolved uncertain/invalid items, confirmed export payload reflecting teacher corrections.

- [ ] **Step 1: Write failing test for reading-to-proposal mapping helper**

Create `tests/review-mapping.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { mapScantronReadingToQuestion } from '../src/scantron-review.mjs';

test('uncertain reading is flagged for review and not auto-correct', () => {
  const q = mapScantronReadingToQuestion({ bubble: null, status: 'uncertain', confidence: 0, scores: [0,0,0,0,0] }, 'A', 2);
  assert.equal(q.needsReview, true);
  assert.equal(q.correct, false);
  assert.equal(q.points, 0);
  assert.equal(q.studentBubble, '__unreviewed__');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /home/anthony/Desktop/Skorz && node --test tests/review-mapping.test.mjs`
Expected: FAIL because module/export is missing.

- [ ] **Step 3: Implement minimal mapping and UI state**

Create `src/scantron-review.mjs` with:
```js
export function mapScantronReadingToQuestion(reading, keyBubble, pointsPossible) { ... }
```
Return at minimum `{ correct, points, comment, studentBubble, keyBubble, needsReview, detectionStatus, detectionConfidence }`. Rules: `marked` + matches key => correct/full points; `marked` mismatch => incorrect/0; `blank` => incorrect/0, studentBubble `''`; `multiple` => incorrect/0, studentBubble `'multiple'`; `uncertain` => needsReview true, incorrect/0, studentBubble `'__unreviewed__'`.

In `web/review.js`, use `readBubbleSheetMedia` for bubble-sheet media, store reading status/confidence per question, render “Needs review: N” summary, mark uncertain rows clearly, and keep confirm blocked until no `__unreviewed__` and required fields valid.

- [ ] **Step 4: Run tests**

Run: `cd /home/anthony/Desktop/Skorz && node --test tests/review-mapping.test.mjs tests/proposal.test.mjs tests/scantron.test.mjs`
Expected: PASS.

- [ ] **Step 5: Manual touch/UI verification**

Run: `cd /home/anthony/Desktop/Skorz && npm start -- --no-sandbox`
Check: uncertain marks show count/badges; teacher can tap select and correct; confirm disabled/blocked until resolved; confirmed export saved.

- [ ] **Step 6: Commit**

```bash
cd /home/anthony/Desktop/Skorz && git add src/scantron-review.mjs web/review.js web/review.html web/style.css tests/review-mapping.test.mjs
git commit -m "feat: review scantron detections with needs-review gating"
```

### Task 4: End-to-End Verification and Packaging

**Files:**
- Modify: `docs/superpowers/specs/2026-12-03-skorz-hybrid-grading-slice1-design.md` (status note only, optional)
- Test: existing suites + manual E2E

**Interfaces:**
- Consumes: full Slice 1 flow.
- Produces: verified passing tests, rebuilt desktop package, committed work.

- [ ] **Step 1: Run full test suite**

Run: `cd /home/anthony/Desktop/Skorz && npm test`
Expected: all tests pass.

- [ ] **Step 2: Manual E2E smoke**

Run: `cd /home/anthony/Desktop/Skorz && npm start -- --no-sandbox`
Verify: create bubble-sheet assignment with known key; capture photo and short video; review detects bubbles; uncertain/blank/multiple visible; teacher corrects; confirm writes `.xlsx` and `.txt` to `~/Documents/Skorz/exports/`.

- [ ] **Step 3: Rebuild desktop package**

Run: `cd /home/anthony/Desktop/Skorz && npm run dist`
Expected: build succeeds.

- [ ] **Step 4: Commit all work**

```bash
cd /home/anthony/Desktop/Skorz && git add -A
git status --short
git commit -m "feat: complete Skorz slice 1 bubble-sheet video grading flow"
```

## Notes for Implementer

- Use `@superpowers:test-driven-development` for each new pure helper.
- Before claiming done, use `@superpowers:verification-before-completion`.
- Browser/DOM behavior (camera, video decode, Electron file save) needs manual smoke verification in addition to unit tests.
- Do not broaden scope into math OCR/English writing/partial credit; those are next slices.
