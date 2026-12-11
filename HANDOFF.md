# Skorz — Project Handoff (for Claude / next AI session)

## 0) Quick pickup summary

**Ecosystem hierarchy (owner-confirmed, 2026-12-11):** 1) **PASMS** (Pacific Atlantic School Management System) = main app/focus point. 2) **Pedalion**. 3) **Skorz** (this app). 4) **Class Glasses**. Skorz is a standalone component of PASMS: it must remain functional as a standalone product, but must integrate with PASMS/Pedalion/Class Glasses and **reference PASMS when making any changes** (worksheet IDs, grade/answer-key contracts, scan/review flows, analytics). PASMS owns system-of-record contracts.

- **App name:** **Skorz**
- **Repo:** `/home/anthony/Desktop/Skorz` (git repo, clean at handoff time)
- **GitHub:** `https://github.com/antjack4600/Skorz` (`main`)
- **Current HEAD:** `b329139 docs: add slice 1 hybrid grading spec and plan`
- **Tests:** `npm test` — **44/44 passing** (`node --test tests/*.test.mjs`)
- **Desktop app:** Electron app; packaged binary at `/home/anthony/Desktop/Skorz/release/linux-unpacked/skorz`; desktop shortcut `/home/anthony/Desktop/Skorz.desktop`
- **Current work focus:** **Slice 1 complete (bubble-sheet MCQ, photo/video frame, local OMR, needs-review, confirm -> xlsx/txt)**. **Approach A (PASMS Scan tab) chosen — design doc awaiting Anthony's approval** (section 2). Also pending: Skorz security review report; Slice 2+ hard-problem grading (math/AI vision, partial credit, English short answers).
- **⚠️ Working copy caveat:** `web/assignment-form.html` + `web/assignment-form.js` were edited by a *different live session* (Pedalion import; currently syntactically broken at `assignment-form.js:338`) — do not use or commit them until that session finishes; `b329139` is the clean baseline.

---

## 1) What Skorz is for

**Ecosystem hierarchy (authoritative, 2026-12-11): PASMS → Pedalion → Skorz → Class Glasses.** PASMS is the MAIN app and system of record. Pedalion is #2. Skorz is #3 (this app) — a standalone component of PASMS. Class Glasses is #4. All non-PASMS apps must reference PASMS when making any changes; all four apps must integrate with each other but remain functional as standalone products.

Skorz is a **standalone teacher/parent grading app** (component of PASMS). A teacher creates an assignment (name, subject, grade level, total points possible, points per question, answer key), captures student work with a phone/laptop camera (photo or video), Skorz proposes a score and per-question correctness/comments, the **teacher reviews and confirms before any files are written**, and Skorz produces:

- **Excel-compatible `.xlsx` grade spreadsheet** (Excel/Google Sheets/LibreOffice)
- **`.txt` incorrect-answers report**

Optional export to email/SMS is **stubbed** (no cloud creds configured yet; files saved locally with “not configured” message).

**Design principle:** AI/OMR output is a **proposal only**. Teacher confirmation is required before writing/exporting files.

---

## 2) Integration intent (Pacific Atlantic School Management System + Pedalion)

### Architecture (user-stated 2026-12-04/05)
- **PASMS** = one-stop school-admin system, system of record. Repo: `/home/anthony/Desktop/Pacific Atlantic School Management System` (GitHub `antjack4600/Pacific-Atlantic-School-Management-System`, private, `main`).
- **Pedalion** = standalone worksheet generator (110 English worksheets, Pre-K..Grade 10, in `/home/anthony/Desktop/Edtech Products/assignments_complete/`). Its worksheets **and answer keys** go into the PASMS database.
- **Shared worksheet ID:** every worksheet gets a **unique numeric ID that PASMS, Pedalion, and Skorz all share**; the Pedalion answer sheet is stored alongside so grading uses the stored key.
- **Question-miss stats:** PASMS records per-question correctness and shows "how many students missed question N" in its **stats/analytics component**.
- **Approach A chosen (Anthony, 2026-12-04):** Skorz's capture/OMR/review is **ported into PASMS as a new "Scan" tab**; confirmed grades go through PASMS's existing `sms:submitGrade` IPC and PASMS's single grading authority (`gradeFromPercent`). One sellable app, one authority, one gradebook.
- **Design doc (awaiting approval, build nothing until approved):** `/home/anthony/Desktop/Pacific Atlantic School Management System/docs/superpowers/specs/2026-12-05-skorz-scan-tab-pedalion-worksheet-db-design.md`
- Standalone Skorz keeps working as its own desktop app; the PASMS port uses committed Skorz `b329139` as its source.

---

## 3) Current status — completed vs remaining

## Completed

### Core foundation (Milestone 1)
- Grading engine: `gradeFromRaw`, `pointsForQuestion`; American grading authority: fail < 70, C 70–79, B 80–89, A 90–100; percent = raw/total*100 rounded 2 decimals; letter/pass re-derived.
- Assignment model/validation including `bubble-sheet` answer key type.
- Local draft/media/blob stores (localStorage/IndexedDB patterns as implemented).
- Capture UI: photo/video capture, file picker, scantron mode.
- Proposal engine for bubble-sheet comparisons.
- Review/confirm UI: teacher edits/corrects, confirms before write.
- XLSX writer (ExcelJS) and TXT incorrect-answer writer.
- Export stubs for email/SMS (not configured, save locally).
- Tests: **44/44 passing**.

### Desktop/Electron
- Electron v45 + electron-builder desktop app.
- Main/preload with contextIsolation on, nodeIntegration off, sandbox true, webSecurity true.
- IPC: `skorz:save-grade-files` writes confirmed `.xlsx` and `.txt` to `~/Documents/Skorz/exports/`.
- Desktop shortcut on Anthony’s desktop; packaged Linux unpacked + AppImage build.

### Visual redesign / branding
- Uses real Skorz logo provided by Anthony.
- Modern purple/green brand UI, mobile/touch-friendly improvements, animations respecting `prefers-reduced-motion`.
- Updated app icons and desktop icon.

### Hard-problem Slice 1 (completed)
- **Hybrid approach A selected**: local OMR for Skorz printed bubble sheets; future cloud AI vision for harder cases.
- Known answer key required before scan/grading.
- Video capture supported for bubble sheets; browser extracts/samples frames and selects best readable frame.
- Local scantron reading: `readBubbleSheetMedia` / `readBubbleSheetRaster` / layout/reader.
- Review maps detections to per-question state with confidence/status; `uncertain` becomes needs-review (`__unreviewed__`) and blocks confirmation until resolved.
- Confirm writes `.xlsx` and `.txt` with teacher-corrected values.

## Still needed / next slices

### Slice 2 — Math final-answer AI vision (known key)
- Extract answers from photo/video for math worksheets/final answers.
- Use AI vision/OCR pipeline (cloud API likely needed) with confidence scores and teacher correction.
- Must keep known-answer-before-scan rule.
- **Slice 2 implementation started (2026-12-05)**: pure helpers `src/ai-vision.mjs` (`buildMathVisionPrompt`, `parseVisionResponse`) + IPC `skorz:aiGrade` + preload/renderer wiring landed (`b1734cc`); tests `ai-vision` + full suite **47/47 passing**; `npm run dist` OK. AI proposal → teacher review/confirm → `gradeFromRaw` final authority; no writes before confirm. Provider/credential decision + cloud call still pending (key outside repo, chmod 600).

### Slice 3 — Partial credit / harder classes
- Partial credit for math/physics/harder classes.
- Below grade 4: final answer only.
- Define how teacher provides rubric/steps/acceptable equivalents/point splits.
- **Slice 3 implementation started (2026-12-05)**: teacher-decides partial credit landed — AI flags incorrect; teacher grants partial points via `teacherPointsById` in proposal; below grade 4 final answer only; `gradeFromRaw` final authority; tests **53/53**, `npm run dist` OK (commits `3ac67fd`, `8977b27`).

### Slice 4 — English writing / non-math
- Non-math subjects: final correct answers only (per current user direction).
- English writing scope needs careful definition (short answer vs essay rubric). Current assumption: short written answers graded against known key unless changed.
- **Slice 4 implementation landed (2026-12-05)**: pure helpers `src/ai-writing.mjs` (`buildWritingPrompt`, `parseWritingResponse`, `isKnownAssignment`) + IPC `skorz:aiGradeWriting` + preload/renderer wiring landed (`43479a2`, `5840b9f`); tests `ai-writing` + full suite **57/57 passing**; `npm run dist` OK. Known-assignment gate + preloaded rubric enforced server-side; AI proposal → teacher review/confirm → `gradeFromRaw` final authority; no writes before confirm; rubric authoring deferred (later slice). Owner decision: first iteration grades **known Pedalion assignments only**; rubric comes preloaded from Pedalion; rubric authoring deferred.

### Slice 5 — No-known-answer math exception
- Allow grading without known answers only for some math (physics/calculus/some chemistry etc.), with strong review/guardrails.
- **Slice 5 implementation landed (2026-12-05)**: pure helpers `src/open-math.mjs` (`isOpenMathAssignment`, `buildOpenMathPrompt`, `parseOpenMathResponse`, `parseQrPayload`, `resolveKnownAssignment`) + IPC `skorz:aiGradeOpenMath` + preload/renderer wiring landed (`f56c28b`, `166940f`, `20fe48a`); tests `open-math-qr` + full suite **62/62 passing**; `npm run dist` OK. Open-math AI proposal → teacher review/confirm → `gradeFromRaw` final authority; no writes before confirm. Owner decision: assignments from Pedalion come with preloaded info; QR codes carry worksheet context; teacher adds no info. Rubric authoring deferred.

### Slice 6 — PASMS integration (Approach A — ACTIVE, see section 2)
- Port capture/OMR/review into PASMS as the "Scan" tab; grades via `sms:submitGrade`.
- Shared worksheet registry (`worksheet_id` shared by PASMS/Pedalion/Skorz) + stored answer keys.
- Per-question results → question-miss stats in PASMS analytics/stats component.
- Design doc awaiting Anthony's approval (path in section 2); do not build before approval.
- Auth/roles, data mapping, privacy/security, audit logs follow PASMS rules.

### Product/engineering polish
- Better end-to-end mobile camera QA on real devices.
- Frame selection UI (let teacher pick alternate frame) — basic heuristic exists; UI can be improved.
- Better error states, accessibility audit, offline behavior, packaging polish.
- Real email/SMS export after cloud credentials/process decided.
- Security review for any cloud AI keys/uploads (never commit secrets).

---

## 4) Key decisions / constraints

- **Mobile/touch-friendly is required.**
- **Known answer key before scan/grading** is the default rule.
- **Teacher confirmation required** before any file is written.
- **No secrets in repo/chat/memory.** Keys go in `chmod 600` files outside repo (e.g. `~/.config/opencode/api_keys.json`, app `.env.local`) — never print.
- **Skorz is currently standalone**; PASMS/Pedalion integration is chosen (Approach A) but not yet implemented — design doc pending approval.
- **Grading authority:** `src/grading.mjs` is the single source for percent/letter/pass.
- **Scantron/bubble sheet:** local OMR path exists for printed Skorz sheets.
- **Video:** supported for capture; for bubble sheets, frame extraction samples video and reads best frame.

---

## 5) Important file locations

## Repo / app
- Repo root: `/home/anthony/Desktop/Skorz`
- Handoff: `/home/anthony/Desktop/Skorz/HANDOFF.md`
- Design: `/home/anthony/Desktop/Skorz/DESIGN.md`
- Original plan: `/home/anthony/Desktop/Skorz/docs/superpowers/plans/2026-12-02-skorz.md`
- Slice 1 spec: `/home/anthony/Desktop/Skorz/docs/superpowers/specs/2026-12-03-skorz-hybrid-grading-slice1-design.md`
- Slice 1 plan: `/home/anthony/Desktop/Skorz/docs/superpowers/plans/2026-12-03-skorz-hybrid-grading-slice1-plan.md`
- Design review notes: `/home/anthony/Desktop/Skorz/DESIGN_REVIEW.md`

## Branding / logo
- **Primary provided logo:** `/home/anthony/Desktop/Skorz/skorz_distinctive_logo.svg`
- Web header logo: `/home/anthony/Desktop/Skorz/web/skorz-logo-header.svg`
- Web logo: `/home/anthony/Desktop/Skorz/web/skorz-logo.svg`
- App icons: `/home/anthony/Desktop/Skorz/assets/icon.png`, `/home/anthony/Desktop/Skorz/assets/icon-*.png`, `/home/anthony/Desktop/Skorz/assets/logo.svg`

## Core source
- `src/grading.mjs` — grading authority
- `src/assignment.mjs` — assignment model/validation
- `src/draft-store.mjs` — local draft/result storage
- `src/media-store.mjs` — captured media records
- `src/blob-store.mjs` — local blob storage
- `src/proposal.mjs` — grading proposal
- `src/scantron-layout.mjs` — printed Skorz sheet geometry
- `src/scantron.mjs` — OMR/raster reading
- `src/scantron-review.mjs` — maps scantron reading to review state
- `src/video-frame.mjs` — video frame sampling helper
- `src/xlsx-writer.mjs` — Excel export
- `src/txt-writer.mjs` — incorrect answers text export
- `src/export.mjs` — email/SMS stubs

## Electron
- `electron/main.mjs` — main process, IPC, save confirmed files
- `electron/preload.cjs` — contextBridge API (`skorzApi.saveGradeFiles`)

## Web UI
- `web/assignment-form.html/.js`
- `web/capture.html/.js`
- `web/review.html/.js`
- `web/scantron-reader.mjs` — browser image/video OMR bridge (`readBubbleSheetMedia`)
- `web/scantron-sheet.html/.css/.js` — printable response sheet
- `web/style.css`

## Tests
- `tests/*.test.mjs` (44 tests total)
- Notable: `tests/scantron.test.mjs`, `tests/video-frame.test.mjs`, `tests/review-mapping.test.mjs`, `tests/proposal.test.mjs`, `tests/xlsx-writer.test.mjs`

## Desktop/runtime
- Desktop shortcut: `/home/anthony/Desktop/Skorz.desktop`
- Packaged app: `/home/anthony/Desktop/Skorz/release/linux-unpacked/skorz`
- AppImage: `/home/anthony/Desktop/Skorz/release/Skorz-0.1.0.AppImage` (if present after build)
- Confirmed exports: `~/Documents/Skorz/exports/`

---

## 6) Skills installed / where Claude can find them

> Note: “Installed skills” depend on the harness. Below are the skill locations on this machine (OpenCode setup) and the project-relevant skills to load.

## Skill directories on this machine
- OpenCode global skills: `/home/anthony/.config/opencode/skills/`
- OpenCode global skill dir (alt): `/home/anthony/.config/opencode/skill/`
- OpenCode config/AGENTS: `/home/anthony/.config/opencode/AGENTS.md`
- Superpowers skills (installed): `/home/anthony/.config/opencode/skills/superpowers/skills/` (if present) and `/home/anthony/.config/opencode/skills/` contains many superpower-style skills
- Project-local skills: `/home/anthony/Desktop/Skorz/.agents/skills/` (if created) — currently not required; use global skills.

## Relevant skills for this project
- `brainstorming` — `/home/anthony/.config/opencode/skills/brainstorming/SKILL.md`
- `writing-plans` — `/home/anthony/.config/opencode/skills/writing-plans/SKILL.md`
- `executing-plans` — `/home/anthony/.config/opencode/skills/executing-plans/SKILL.md`
- `test-driven-development` — `/home/anthony/.config/opencode/skills/test-driven-development/SKILL.md`
- `systematic-debugging` — `/home/anthony/.config/opencode/skills/systematic-debugging/SKILL.md`
- `verification-before-completion` — `/home/anthony/.config/opencode/skills/verification-before-completion/SKILL.md`
- `requesting-code-review` — `/home/anthony/.config/opencode/skills/requesting-code-review/SKILL.md`
- `receiving-code-review` — `/home/anthony/.config/opencode/skills/receiving-code-review/SKILL.md`
- `using-git-worktrees` — `/home/anthony/.config/opencode/skills/using-git-worktrees/SKILL.md`
- `webapp-testing` — `/home/anthony/.agents/skills/webapp-testing/SKILL.md` or global equivalent
- `image` / `generate_image` guidance — `/home/anthony/.agents/skills/image/SKILL.md`
- `taste-skill` (design-taste-frontend) — `/home/anthony/.config/opencode/skills/taste-skill/SKILL.md`
- `electron`/desktop patterns — no dedicated Electron skill; use existing Pacific Atlantic patterns and repo code.

## Other system context files
- Obsidian vault: `/home/anthony/Documents/AnthonyVault`
- Global AGENTS: `/home/anthony/.config/opencode/AGENTS.md`
- Repo catalogue: `/home/anthony/Documents/AnthonyVault/05-Reference/Repo Catalogue.md`
- Claude-mem local data: `/home/anthony/.claude-mem/` (do not expose secrets)

---

## 7) How to run / test

```bash
cd /home/anthony/Desktop/Skorz
npm test                  # 44/44 expected
npm start                 # dev Electron (or: npx electron . --no-sandbox)
npm run dist              # rebuild packaged desktop app
./release/linux-unpacked/skorz --no-sandbox
```

Desktop shortcut: `/home/anthony/Desktop/Skorz.desktop`

---

## 8) Current focus / exact next work

**Current focus:** Hard-problem grading pipeline. Slice 1 is done for bubble-sheet MCQ. The next most valuable step is **Slice 2: math final-answer AI vision grading (known key, photo/video frame, confidence + teacher correction)** while preserving mobile/touch UX and confirm-before-write.

**Immediate next task recommendation:**
1. Brainstorm/decide AI vision provider + secret handling (key outside repo, chmod 600).
2. Define assignment schema for math final-answer keys and acceptable equivalent answers.
3. Implement frame extraction/reuse + vision prompt returning structured JSON per question/confidence.
4. Add review UI for AI-extracted answers with teacher correction and explicit uncertainty.
5. Keep `gradeFromRaw` as final authority; write `.xlsx`/`.txt` only after confirm.

**Do not do yet without design:** silent auto-grading, cloud secret storage in repo, or building the PASMS Scan-tab port before Anthony approves the design doc (path in section 2).
