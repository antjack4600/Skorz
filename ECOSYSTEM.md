# Ecosystem (Owner-confirmed, 2026-12-11)

**Hierarchy:** 1) **PASMS** (Pacific Atlantic School Management System) = main app / focus point.
2) **Pedalion**. 3) **Skorz**. 4) **Class Glasses**.

**PASMS is the focus point of the ecosystem. All other apps are standalone components of PASMS.**

| # | App | Role |
|---|-----|------|
| 1 | **PASMS** (Pacific Atlantic School Management System) | Main app; system of record |
| 2 | **Pedalion** | Curriculum, worksheets, rubrics (second most important) |
| 3 | **Skorz** | Grading, answer capture, worksheet loading |
| 4 | **Class Glasses** | Analytics and visualization |

**This repository:** Skorz - grading/scan component.

## Rules

- All apps (Pedalion, Skorz, Class Glasses, Pacific Atlantic SMS) should integrate with each other
  but still work as standalone products.
- **This app is not PASMS, so any change here must reference PASMS** - worksheet IDs, answer keys, scan/grading contracts, analytics, identity - and stay
  compatible with PASMS.
- PASMS system-of-record contracts take precedence unless an explicit approved design says
  otherwise.
- Use the `PASMS-HANDOFF` comment convention for data exchanged with PASMS.
- No secrets in repos. No silent destructive overwrites.

**PASMS source of truth:** `/home/anthony/Documents/Pacific Atlantic School Management System/docs/ecosystem.md`

Machine-wide copy: `~/.config/opencode/AGENTS.md`.
