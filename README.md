# Skorz — Automated Grading System for Teachers

<p align="center">
  <img src="https://raw.githubusercontent.com/antjack4600/Skorz/main/skorz-logo.svg" width="220" alt="Skorz logo"/>
</p>

<p align="center">
  <a href="https://github.com/antjack4600/Skorz/releases"><img src="https://img.shields.io/github/v/release/antjack4600/Skorz?include_prereleases&label=Latest%20release&style=for-the-badge&logo=github" alt="Latest release"/></a>
  <a href="https://github.com/antjack4600/Skorz/commits/main"><img src="https://img.shields.io/github/commit-activity/m/antjack4600/Skorz?label=Commits&style=for-the-badge&logo=git" alt="Commits"/></a>
  <a href="https://github.com/antjack4600/Skorz/stargazers"><img src="https://img.shields.io/github/stars/antjack4600/Skorz?style=for-the-badge&logo=github" alt="Stars"/></a>
  <a href="https://github.com/antjack4600/Skorz/network/members"><img src="https://img.shields.io/github/forks/antjack4600/Skorz?style=for-the-badge&logo=git" alt="Forks"/></a>
  <a href="https://github.com/antjack4600/Skorz/issues"><img src="https://img.shields.io/github/issues/antjack4600/Skorz?style=for-the-badge" alt="Issues"/></a>
</p>

---

## What is Skorz?

[](#what-is-skorz)

**Skorz** is an **automated grading system for teachers**. A teacher creates an assignment (name, subject, grade level, points possible, points per question, and an answer key as image/PDF/text), then captures a photo or video of a student's completed assignment from a phone. Skorz grades the student work against the answer key, proposes a raw score and per-question correctness, and after the teacher reviews and confirms, writes:

- an **Excel-compatible `.xlsx` grade spreadsheet**
- a **`.txt` incorrect-answers notes file**

Skorz works **standalone** — no school management system (SMS) account needed. Uploading results to email or an SMS is optional.

### Who is it for?
- **Teachers** who want to grade paper assignments by capturing photos/videos from a phone
- **Schools** that want fast, scantron-compatible grading without a per-student data entry step
- Anyone who needs a standalone, local-first grading tool that produces Excel-friendly outputs

<p align="center">
  <img src="https://raw.githubusercontent.com/antjack4600/Skorz/main/screenshots/review-assignment-form-desktop-1280.png" width="700" alt="Skorz assignment form screenshot"/>
  <br/><em>Skorz assignment creation form (desktop)</em>
</p>

---

## 🚀 Main features

[](#-main-features)

- 📝 **Create assignments:** name, subject, grade level, total points possible, points per question
- 🔑 **Answer key:** upload image, PDF, or text — including filled-in bubble (scantron) sheets
- 📷 **Capture student work:** photo or video from a phone; bubble-sheet photos work as scantron input
- 📊 **Grade against key:** raw score out of total points, per-question correctness (correct / incorrect / blank), comments per question; detected filled bubbles for bubble sheets
- ✅ **Teacher review & confirm:** nothing is written until the teacher approves
- 📈 **Outputs:** `.xlsx` grade spreadsheet (Excel/Google Sheets/LibreOffice) + `.txt` incorrect-answers file (student, date, question, wrong answer)
- 📤 **Export:** upload both files to email or an SMS after creation (optional)
- 💻 **Standalone:** no SMS account required; runs as an Electron desktop app

---

## 📥 Download & install

[](#-download--install)

Builds are published to GitHub Releases.

| Platform | Download |
|----------|----------|
| Linux | [AppImage](https://github.com/antjack4600/Skorz/releases/latest) |
| Windows | [Setup](https://github.com/antjack4600/Skorz/releases/latest) |
| macOS | [DMG](https://github.com/antjack4600/Skorz/releases/latest) |

Or run from source:

```bash
# Clone
git clone https://github.com/antjack4600/Skorz.git
cd Skorz

# Install dependencies
npm install

# Run the Electron desktop app
npm start

# Run the test suite
npm test

# Package for distribution
npm run dist
```

> Node.js LTS + npm required. `node_modules/` is not committed — install locally.

---

## 🔗 PASMS ecosystem

[](#-pasms-ecosystem)

Skorz is **#3 in the PASMS ecosystem** — grading, answer capture, worksheet loading.

**Hierarchy (owner-confirmed):** **PASMS → Pedalion → Skorz → Class Glasses**

| # | App | Role |
|---|-----|------|
| 1 | **[PASMS](https://github.com/antjack4600/Pacific-Atlantic-School-Management-System)** | Main app / focus point / system of record |
| 2 | **[Pedalion](https://github.com/antjack4600/Pedalion)** | Curriculum, worksheets, rubrics, assignments |
| **3** | **[Skorz]** (this repo) | **Grading, answer capture, worksheet loading** |
| 4 | **[Class Glasses](https://github.com/antjack4600/ClassGlasses)** | Analytics and visualization |

Skorz is a standalone product. It can connect to PASMS (shared account, shared IDs) when the user explicitly adds that link — PASMS remains the system of record for official grades.

---

## 📖 Docs

- [`DESIGN.md`](DESIGN.md) — Skorz design document (intent, goals, user flow)
- [`DESIGN_REVIEW.md`](DESIGN_REVIEW.md) — design review findings
- [`ECOSYSTEM.md`](ECOSYSTEM.md) — ecosystem hierarchy and integration rules
- [`HANDOFF.md`](HANDOFF.md) — project handoff notes
- [`web/`](web/) — web UI sources (assignment form, capture, review, scantron reader)

---

## 🙏 Support & contact

- **Issues & feature requests:** [open an issue](https://github.com/antjack4600/Skorz/issues)
- **Owner:** Anthony Jackson (antjack4600) — [AntJack4600@gmail.com](mailto:AntJack4600@gmail.com)
- **Star this repo** if you find it useful ⭐
- **CashApp:** [$AnthonyJacksonLA](https://cash.app/$AnthonyJacksonLA)

---

<p align="center">
  Built with ❤️ by Anthony Jackson · PASMS ecosystem: <b>PASMS → Pedalion → Skorz → Class Glasses</b>
</p>
