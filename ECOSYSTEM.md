# Ecosystem (Owner-confirmed, 2026-12-11)

**Hierarchy:** 1) **PASMS** (Pacific Atlantic School Management System) = main app/focus point. 2) **Pedalion**. 3) **Skorz** (this repo). 4) **Class Glasses**.

- PASMS is the main app; all other apps are standalone components of PASMS.
- All apps must integrate with each other but remain functional as standalone products.
- **This app is not PASMS, so any change here must reference PASMS** (worksheet IDs, answer keys, scan/grading contracts, analytics, identity) and remain compatible with PASMS.
- PASMS system-of-record contracts take precedence unless an explicit approved design says otherwise.
- See PASMS source of truth: `/home/anthony/Documents/Pacific Atlantic School Management System/docs/ecosystem.md`.
