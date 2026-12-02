# Skorz — Design Document

**Project:** Skorz  
**Date:** 2026-12-02  
**Status:** Approved  
**Separate project — not connected to Pacific Atlantic School Management System, not Pedalion.**

---

## 1. Intent

A teacher creates an assignment in the app: name, subject, grade level, total points possible, points per question, and the correct answers (uploaded as an image, PDF, or text answer key). The teacher then captures a photo or video of a student's completed assignment from a phone. The app grades the student work against the answer key, proposes a raw score and comments, and records which questions were answered incorrectly. After the teacher reviews and confirms, the app produces:

- an **Excel-compatible spreadsheet (.xlsx)** of the score
- a **text file (.txt)** of the incorrect answers

The user can then choose to upload both files to email or to their school management system (SMS). The app works standalone with no SMS connection required; SMS/email export is optional.

---

## 2. Goals, non-goals, anti-goals

### Goals
- Teacher enters assignment metadata before capture: name, subject, grade level, total points possible, points per question
- Teacher supplies the correct answer key as an image, PDF, or text file — including a **filled-in bubble (scantron) sheet** as the answer key image
- Teacher captures student work as photo or video from the phone — **bubble-sheet photos work as scantron input**
- App reads/grades student work against the answer key and proposes:
  - raw score out of total points possible
  - per-question correctness (correct / incorrect / blank)
  - comments per question
  - For bubble sheets: detected filled bubbles per question, compared to the answer key bubbles
- Teacher reviews and confirms before anything is written
- App writes `.xlsx` grade spreadsheet (Excel/Google Sheets/LibreOffice compatible)
- App writes `.txt` incorrect-answers notes file (student name, date, question, wrong answer)
- User can upload both files to email or SMS after creation
- Standalone operation — no SMS account needed

### Non-goals
- No real payment processing / disbursement / tax
- No fully automatic posting without teacher confirmation
- No secrets in git, chat, commits, or memory
- No connection to Pacific Atlantic SMS or Pedalion unless user explicitly adds one later

### Anti-goals
- Any grade path that derives a letter/pass from anything other than the raw score out of total points possible
- Storing API keys, service accounts, or credentials in repo, chat, notes, or memory

---

## 3. User flow (the app)

```
Step 1 — Create assignment
  - Assignment name
  - Subject
  - Grade level
  - Total points possible
  - Points per question (list)
  - Correct answer key: upload image / PDF / text file

Step 2 — Capture student work
  - Select student name (or enter manually)
  - Take photo OR record video of the completed assignment
  - **Scantron mode:** photograph a flat, well-lit bubble sheet so bubbles are clearly detectable

Step 3 — App grades
  - Compares student answers to answer key
  - Proposes raw score / total points
  - Lists correct / incorrect / blank per question
  - Proposes comments per incorrect question

Step 4 — Teacher review
  - Edit proposed score / comments if needed
  - Confirm

Step 5 — Output files
  - Excel spreadsheet (.xlsx): student, assignment, subject, grade, date,
    total points possible, points earned, percent, letter band, per-question breakdown
  - Text file (.txt): student name, date, assignment, each incorrect question
    with wrong answer and correct answer

Step 6 — Export (optional)
  - Upload .xlsx + .txt to email
  - Upload .xlsx + .txt to school management system (SMS)
```

---

## 4. Grading rules

- Raw score = sum of points earned for correct answers
- Percent = raw score / total points possible × 100
- Letter band (single American authority, reused from SMS conventions):
  - fail < 70; C = 70–79; B = 80–89; A = 90–100
- Caller-supplied letter/passed/level are ignored and re-derived from the percent
- No grade path bypasses this authority
- **Scantron / bubble sheets:** The app detects which bubble is filled for each question on both the answer key and the student's sheet. A question is correct when the student's filled bubble matches the key's filled bubble. Blank (no bubble filled) counts as incorrect. Multiple bubbles filled on one question counts as incorrect unless the key also has multiple bubbles for that question.

---

## 5. Data model (local-first, standalone)

### Assignment
```
{
  id: string
  name: string
  subject: string
  gradeLevel: string
  totalPointsPossible: number
  pointsPerQuestion: { [questionId: string]: number }
  answerKeyType: "image" | "pdf" | "text" | "bubble-sheet"
  answerKeyPath: string       // local file reference
  answerKeyText: string       // OCR-extracted or typed correct answers
  answerKeyBubbles?: { [questionId: string]: string }  // detected bubble letters for bubble-sheet keys
  createdAt: ISO date string
}
```

### Grading result (per student)
```
{
  id: string
  assignmentId: string
  studentName: string
  gradeLevel: string
  dateGraded: ISO date string
  totalPointsPossible: number
  pointsEarned: number
  percent: number
  letter: string
  passed: boolean
  perQuestion: { [questionId: string]: { correct: boolean, points: number, comment: string, studentBubble?: string, keyBubble?: string } }
  incorrectNotes: string[]    // for .txt file
  mediaPath: string           // original photo/video reference
  isBubbleSheet: boolean      // true if this was a scantron bubble-sheet grading
  confirmedBy: string         // teacher who confirmed
  confirmedAt: ISO date string
  exportedToEmail: boolean
  exportedToSms: boolean
}
```

---

## 6. Technology stack (standalone, no cloud credentials needed yet)

| Layer | Choice | Reason |
|---|---|---|
| Mobile app | Capacitor web app (existing Pacific Atlantic shell pattern) | Phone camera + file access + works offline |
| Local storage | IndexedDB / local JSON | Assignment + results stored on device |
| Spreadsheet | ExcelJS (`exceljs` already a dependency in SMS repo) | `.xlsx` compatible with Excel/Sheets/LibreOffice |
| Text notes | Native `.txt` writer | Simple, universal |
| Grading logic | Pure JS wrapping raw-score → percent → letter | Reuses American grading authority |
| Tests | `node --test` | 103/103 baseline pattern |
| Build | Node ESM | Matches repo conventions |

Cloud/server pieces (Option C central grading) are deferred until cloud services are paid in 2 weeks. Everything above is buildable now without credentials.

---

### Desktop (Electron)

Skorz is also available as a desktop app so a teacher can use a laptop's built-in camera to photograph student work. The web app (`web/`) is bundled with Electron; `getUserMedia` accesses the laptop camera directly.

| Layer | Choice | Reason |
|---|---|---|
| Desktop app | Electron v45 + electron-builder | Proven stack (used by Pacific Atlantic); native camera access; AppImage/NSIS/DMG packaging; works offline |
| Main process | `electron/main.mjs` | Creates the BrowserWindow, handles IPC, enforces CSP/security |
| Preload script | `electron/preload.cjs` | contextBridge isolates renderer from Node; exposes only safe APIs |
| Renderer | Existing `web/*.html/js` | No changes needed — `getUserMedia` works in Electron |

Desktop-specific security:
- `contextIsolation` ON, `nodeIntegration` OFF in renderer
- CSP restricts network access
- Camera permission handled by the OS on first use
- No secrets stored; files written only to the local `exports/` folder

---

## 7. Security posture

- No secrets in repo, commits, chat, notes, or memory
- Keys/credentials live only in `chmod 600` files outside the repo
- Teacher confirmation is required before any file is written
- AI/vision output is a proposal, not a final grade
- No payment without explicit confirmation

---

## 8. Open items (deferred to cloud phase, 2 weeks out)

- Central server endpoint to receive uploads
- `verifyIdToken` + role checks on server
- **AI vision / bubble detection:** automatically detect filled bubbles from scantron photos and read handwritten answers from images/video
- AI essay/story grading against rubric
- SMS import integration
- Email upload integration

---

## 9. First buildable milestone (no payment required)

1. Assignment creation form (name, subject, grade level, total points, points per question, answer key upload)
2. Student work capture (photo or video)
3. Local draft queue (works offline)
4. Score proposal engine (raw score → percent → letter)
5. Teacher review + confirm screen
6. `.xlsx` grade spreadsheet writer
7. `.txt` incorrect-answers notes writer
8. Unit tests for grading + file writers
9. Optional export to email / SMS (stubbed until cloud creds available)

---

**Approved.** Build may proceed once the implementation plan is written (`writing-plans`).