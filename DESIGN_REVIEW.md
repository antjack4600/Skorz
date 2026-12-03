# Skorz Code and Design Review

Reviewed 2026-12-03 against [DESIGN.md](DESIGN.md) and the approved implementation plan.

## Screenshots captured

Responsive screenshots were captured for the assignment, capture, and review screens. The review screen shows its expected empty-state message when opened without assignment/capture session data.

| Screen | Mobile (375px) | Tablet (768px) | Desktop (1280px) |
|---|---|---|---|
| Assignment | [PNG](screenshots/review-assignment-form-mobile-375.png) | [PNG](screenshots/review-assignment-form-tablet-768.png) | [PNG](screenshots/review-assignment-form-desktop-1280.png) |
| Capture | [PNG](screenshots/review-capture-mobile-375.png) | [PNG](screenshots/review-capture-tablet-768.png) | [PNG](screenshots/review-capture-desktop-1280.png) |
| Review | [PNG](screenshots/review-review-mobile-375.png) | [PNG](screenshots/review-review-tablet-768.png) | [PNG](screenshots/review-review-desktop-1280.png) |

Contact sheet: [review-contact-sheet.png](screenshots/review-contact-sheet.png).

## Summary

Skorz has a local teacher workflow with a teacher confirmation gate. The current bubble-sheet path supports Skorz-generated response sheets: it prints a marked template, reads bubbles locally, and requires teacher review before confirming. Image/PDF/text assignments still use manual per-question grading. General handwriting OCR and recognition of third-party bubble sheets are not implemented.

## Current capability boundary

1. **Handwriting OCR is not implemented.** Image/PDF/text assignments still require the teacher to enter per-question correctness and answers. Do not describe those assignment types as automatically graded.
2. **Bubble reading supports only Skorz's printed sheet.** Keep all four corner markers visible in a clear, upright photo. Uncertain marks are left for teacher input. The reader is local and currently uses fixed mark thresholds, so review every result.

## Improvements applied

1. **Electron startup and file saving.** `electron/main.mjs` now uses ESM-safe paths; `electron/preload.cjs` uses CommonJS as Electron expects and exposes the grade writer. The main process rejects unconfirmed results and re-derives percent, letter, and pass/fail from raw points before writing files.
2. **Persistent local files.** Captured student work and uploaded answer keys are stored as IndexedDB blobs and reloaded on the review screen. The previous object URL was temporary and could not serve as a persisted media path.
3. **Manual review accuracy.** Each question starts unreviewed; the teacher must choose Correct or Incorrect before confirmation. Incorrect answers require the teacher to enter the student's answer and the correct answer. Points are validated against each question and the assignment total, and the score is summed from the question entries. The student image/video and answer key appear in the review screen.
4. **Answer-key form.** A typed text key no longer requires a file. Uploaded key files are saved locally; uploaded text files are read into the assignment record.
5. **Export detail.** The workbook now includes a `Question Details` worksheet with per-question correctness, points, comments, student answers, and bubble values. The incorrect-answer report uses answers entered during manual review rather than generic placeholders.
6. **Safer renderer handling.** The preload exposes only the needed grade-file operation; dynamic question and comment values are built with DOM text APIs. Camera access is limited to video from the local app page.

## Remaining work

1. **Broader answer reading.** Add handwriting/OCR only after choosing supported languages, answer formats, and a reviewable confidence policy. Keep all model output as a proposal for the teacher.
2. **External exports.** Email/SMS credentials and delivery are not configured. The current controls remain informational stubs and should not claim a message was sent.
3. **Desktop launch verification.** Electron could not be launched in this environment because the host has no graphics device and no X virtual framebuffer is installed. The main process and preload changes have code/test coverage, but a desktop run still needs a graphical host.

## Verification

- Captured and visually inspected all nine responsive screenshots.
- `node --check` passed for each changed JavaScript module.
- `git diff --check` passed.
- `npm test`: 40/40 tests passed, including assignment validation, proposal scoring, persistence errors, and generated-sheet bubble reading.
- `node --check`: passed for changed app modules.
- `git diff --check`: passed.
- Electron launch remains unverified on this host: it exits because no graphics device is available, and `Xvfb` is not installed.
