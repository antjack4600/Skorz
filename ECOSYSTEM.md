# PASMS Ecosystem

**PASMS (Pacific Atlantic School Management System) is the main app and the focus point of the
ecosystem. All other apps are standalone components of PASMS.**

Hierarchy: **PASMS → Pedalion → Skorz → Class Glasses**

| # | App | Role |
|---|-----|------|
| 1 | **PASMS** (Pacific Atlantic School Management System) | Main app; system of record for students, schools, accounts and grades |
| 2 | **Pedalion** | Curriculum, worksheets and rubrics (second most important app) |
| 3 | **Skorz** | Grading, answer capture and worksheet loading |
| 4 | **Class Glasses** | Analytics and visualization |

**This repository:** Skorz - grading, answer capture and worksheet loading.

## Rules

- All apps integrate with each other through PASMS data contracts, but each must stay a
  standalone product that works without the others.
- Any change in a non-PASMS app (Pedalion, Skorz, Class Glasses) must reference PASMS: explain in
  the design, code comment, docs or commit message how it integrates with / stays compatible with
  PASMS.
- Use the `PASMS-HANDOFF` comment convention for data exchanged with PASMS.
- Never move PASMS-required data fields without updating the PASMS side.

Saved 2026-12-11. Machine-wide copy: `~/.config/opencode/AGENTS.md`.
