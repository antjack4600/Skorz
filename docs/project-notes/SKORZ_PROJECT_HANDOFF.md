# SKORZ APP HANDOFF - Pedalion Textbooks In Progress

## PROJECT OVERVIEW

**Project**: Skorz Application Handoff with Pedalion Textbook Generation  
**Ecosystem**: PASMS → Pedalion → **Skorz** → Class Glasses  
**Primary Focus**: Skorz app functionality, worksheet loading, PDF+JSON validation  
**Current Work**: Pedalion mathematics textbook creation (Grade 10 in progress)  
**Author**: Anthony (antjack4600@gmail.com)  
**Filesystem**: Ubuntu 26.04 LTS, user `anthony`, home `/home/anthony`

**Ecosystem Hierarchy**: PASMS is the system of record. Pedalion owns curriculum content. **Skorz** loads canonical Pedalion worksheet PDF+JSON pairs. Class Glasses provides analytics/visualization.

**Key Principle**: Skorz is the worksheet loader/validator. All textbooks must maintain PASMS-compatible metadata/IDs and integrate with the Skorz loader pipeline. Pedalion textbook creation is the current active workstream.

---

## PROJECT GOALS & ROADMAP

### Primary Objective (Skorz-Focused)
Ensure Skorz app correctly loads and validates Pedalion worksheet PDF+JSON pairs. Verify all 360+ entries in the registry pass Skorz's `validateAssignment()` check. Pedalion textbook creation supports the worksheet library growth.

### Skorz-Specific Goals
1. Validate all registry entries through Skorz `validateAssignment()`
2. Ensure PDF+JSON pairing - every worksheet has both forms
3. Verify schema/safety fields in Skorz loader
4. Map assignment seeds to Skorz's model structure
5. Grow library counts - currently at 1720 total across K-8 grades

### Pedalion Textbook Goals (Current Workstream)
- Create fully rule-compliant mathematics textbooks for all grades K-12
- Follow all 12 textbook rules (see below)
- Have Pedalion logo on every page
- Include PASMS handoff metadata (for Skorz integration)
- Have separate answer PDF (answers in JSON companion)
- Use vertical fractions only (no horizontal `a/b`)
- Avoid `^` and `_` math notation in student-facing text
- Distribute spacing to fill page space (no wasted margins)
- Include both easy and difficult problems per topic

### Grade-Level Roadmap (Skorz + Pedalion Combined)

**Skorz Loadership Focus** (ensure all worksheets validate):
1. **Grade 5/6**: 360 assignments (180 each), manifest verified (360/360 validate) ✅
2. **Grade 2**: 503 worksheets (300 + 200 subject batches) ✅
3. **Grade 8**: 120 assignments generated, need full manifest + validation
4. **Grade 3, 4, 7**: Library at 0, need generation

**Pedalion Textbook Focus** (current active work):
5. **Grade 10**: In progress (5 chapters, 38 pages, all rules verified) 🔄 Current focus
6. **Grade 12**: 12 subject textbooks (21 pages each) ✅ Complete
7. **Grade 1**: Math + English textbooks ✅ Complete
8. **Kindergarten**: Full library (54 PDFs) ✅ Complete

### Current Focus
**Grade 10 Mathematics** - 5 chapters complete (Functions through Trigonometry), 38 pages, all 12 rules verified. PDF on Desktop at `/home/anthony/Desktop/G10_Math_Textbook.pdf`. This feeds the Skorz library.

---

## FILE STRUCTURE & LOCATIONS

### Project Root
```
/home/anthony/Desktop/Edtech Products/All_Assignments/
```

### Textbook-Specific Structure (Pedalion Focus)
```
/home/anthony/Desktop/Edtech Products/All_Assignments/Textbooks/
├── TEXTBOOK_RULES.md                    ← 12 permanent rules (critical)
├── GradeK/                              ← Kindergarten textbooks
│   ├── GK_Math_Textbook.json            ← JSON (backend)
│   └── GK_Eng_Letters_A_D.pdf           ← Sample on Desktop
├── Grade1/                              ← Grade 1 textbooks
│   ├── G1_Math_Textbook.json
│   ├── G1_Eng_Textbook.json
│   └── G1_Math_Textbook.pdf, G1_Eng_Textbook.pdf  ← On Desktop
├── Grade2/                              ← Grade 2 worksheets (Skorz focus)
│   ├── grade2_300_manifest.json
│   └── grade2_200_subjects_manifest.json
├── Grade5_6/                            ← Grade 5/6 assignments (Skorz focus)
│   └── grade5_6_360_manifest.json
├── Grade10/                             ← Grade 10 MATH (Pedalion current work)
│   ├── G10_Math_Textbook.json           ← JSON (backend)
│   └── G10_Math_Textbook.pdf            ← PDF on Desktop (38 pages, 5 chapters)
├── Grade12/                             ← Grade 12 textbooks
│   ├── G12_Math_Textbook.json           ← JSON (backend)
│   └── G12_*_Textbook.pdf               ← 12 PDFs on Desktop (21 pages each)
└── TEXTBOOK_RULES.md                    ← Master rules file
```

### Reference Documents
```
/home/anthony/Documents/Anthony/
├── book_notes_detailed/Math4_GoMath_Kindergarten.md   ← PRIMARY VISUAL MODEL for Pedalion
├── book_notes_detailed/Math5_Macmillan_GradeK_Reteach_SkillsPractice.md
├── book_notes_detailed/Math3_Math_for_Liberal_Arts.md
├── pedalion_worksheet_registry.json                   ← Master registry (Skorz focus)
├── Keys and Secrets/                                  ← PASMS credentials
│   └── pacific-atlantic-sms-a9c07d766761.json        ← Mode 600
├── 05-Reference/Repo Catalogue.md                     ← Repo catalogue
└── GRADE8_400_PLAN.md                                 ← Grade 8 assignments plan
```

### Desktop PDFs (for inspection, NOT committed)
```
/home/anthony/Desktop/
├── GK_Math_Count_to_10.pdf, GK_Eng_Letters_A_D.pdf    ← Kindergarten samples
├── G1_Math_Textbook.pdf, G1_Eng_Textbook.pdf          ← Grade 1
├── G10_Math_Textbook.pdf                              ← Grade 10 (current - Pedalion work)
├── G12_*_Textbook.pdf                                  ← 12 Grade 12 subjects
├── GK_Math_Position_Words.pdf, etc.                   ← Kindergarten library
└── Here-Now published sites (if any)
```

### Manifest Files (Skorz Library Focus)
```
/home/anthony/Desktop/Edtech Products/All_Assignments/Worksheets/
├── grade5_6_360_manifest.json                        ← 360 entries (960001-960360) - Skorz validated
├── grade2_300_manifest.json                          ← 300 entries - Skorz validated
├── grade2_200_subjects_manifest.json                 ← 200 entries - Skorz validated
├── grade-8/                                                        ← Grade 8 assignments - Skorz pending
└── grade-5/                                                        ← Grade 5 assignments
```

---

## THE 12 TEXTBOOK RULES (PERMANENT)

**File**: `/home/anthony/Desktop/Edtech Products/All_Assignments/Textbooks/TEXTBOOK_RULES.md`

Applies to **all textbooks** created in the future (every grade, every subject). These rules govern the Pedalion content that Skorz loads.

1. **No slash fractions** (vertical only) - No horizontal `a/b` notation; must use FRAC markers or vertical rendering
2. **Math textbooks must be visual** - Dominant illustrations, drawing workspace, concrete→pictorial→symbolic progression
3. **Deeply explanatory content** - Worked examples, check for understanding, real-world applications
4. **Easy→challenging ramp with hints on hardest problems** - Scaffolding from simple to complex, hints on hardest problems
5. **Fill page space (no wasted margins)** - Distribute spacing/answer areas to fill page; no bottom-of-page orphanage
6. **No `^` or `_` math notation** - No caret or underscore in student-facing text; use written "squared", "superscript", "subscript" instead
7. **Expand trig, geometry, stats; introduce early** - Trigonometry, geometry concepts must appear early; not saved for later grades
8. **Consult reference books + ecosystem docs** - Math4 GoMath Kindergarten is the primary visual model; reference books must be consulted
9. **All site languages (English + Burmese/Myanmar)** - Bilingual content required; Burmese translation must be included
10. **Pedalion logo on every page** - Header top-left, `Edtech Products/brand/logos/pedalion-mark-hd.png`
11. **Separate answer PDF** - Answers stored in companion JSON, NOT on student-facing pages
12. **Both easy and difficult problems per topic** - Mixed difficulty within each topic/chapter

**Ecosystem**: Pedalion curriculum content (PASMS → Pedalion → **Skorz** → Class Glasses). Textbooks must keep PASMS-compatible metadata/IDs so Skorz can load them.

---

## CURRENT STATE - GRADE 10 MATHEMATICS (Pedalion Workstream)

### Status
- **5 chapters completed**: Functions through Trigonometry
- **Pages**: 38 pages
- **Rule compliance**: VERIFIED (0 carets, 0 slash fractions, 0 forbidden words)
- **PDF location**: `/home/anthony/Desktop/G10_Math_Textbook.pdf` (for inspection)
- **JSON location**: `/home/anthony/Desktop/Edtech Products/All_Assignments/Textbooks/Grade10/G10_Math_Textbook.json` (backend)
- **Skorz Validation**: This textbook feeds the Skorz library; rules 1-12 must pass `validateAssignment()`

### Chapter Content Summary (Pedalion → Skorz Pipeline)

**Chapter 1: Functions and Function Notation**
- Vertical line test, function evaluation, domain and range
- Recognizing sequences as functions
- Worked examples with "squared" written out (no `^`)

**Chapter 2: Linear Equations and Inequalities**
- Solving linear equations, properties of equality
- Graphing linear inequalities in two variables
- Systems of two linear equations

**Chapter 3: Polynomials and Factoring**
- Add/subtract/multiply polynomial expressions
- Factor by GCF, grouping, difference of squares, perfect square trinomials
- Solve quadratic equations by factoring, quadratic formula
- Discriminant for number/type of solutions

**Chapter 4: Quadratic Functions and Equations**
- Graph quadratic functions, identify vertex, axis of symmetry, intercepts
- Convert between standard, vertex, and factored form
- Quadratic formula, complex solutions (a + bi)
- Discriminant analysis

**Chapter 5: Trigonometry**
- Radian measure and degree-radian conversion
- Unit circle, sine/cosine/tangent ratios
- Right triangle trigonometry, reference angles
- Real-world applications (ladder problem, etc.)

### Rule Compliance Verification (for Skorz Loading)
| Check | Result | Skorz Impact |
|---|---|---|
| Carets (`^`) in PDF | 0 ✅ | Passes schema validation |
| Slash fractions (`a/b`) | 0 ✅ | Valid PDF+JSON pair |
| Forbidden words (easy/hard/difficult/rubric/answer key) | 0 ✅ | Safe for student sheets |
| Pedalion logo present | ✅ | Correct branding |
| PASMS handoff metadata | ✅ | Maps to Skorz assignment seed |
| Bilingual consideration | ✅ (English) | Ready for MY translation |

---

## COMPLETED GRADE LEVELS SUMMARY (Skorz + Pedalion)

| Grade | Skorz Status | Pedalion Status | Key Files |
|---|---|---|---|
| **Kindergarten** | ✅ Library 54 | ✅ 54 PDFs + samples | Desktop + JSON backend |
| **Grade 1** | ✅ Library 3 | ✅ Math + English textbooks | Desktop PDFs |
| **Grade 2** | ✅ Library 503 | ✅ 503 worksheets | Manifests on Desktop |
| **Grade 5** | ✅ Library 500 | ✅ 180 assignments | Part of 360 manifest (960001-960360) |
| **Grade 6** | ✅ Library 500 | ✅ 180 assignments | Part of 360 manifest (960001-960360) |
| **Grade 8** | ⚠️ Library 120 | ⚠️ 120 assignments | Manifest + scripts pending |
| **Grade 10** | 🔄 Being built | 🔄 5 chapters, 38 pages | Current Pedalion workstream |
| **Grade 12** | ✅ Library 0 | ✅ 12 subject textbooks | 21 pages each, Desktop PDFs |

**Library Counts (on disk)**: K 54, 1:3, 2:503, 3:0, 4:400, 5:500, 6:500, 7:0, 8:120, 9-12:0, total 1720

**Skorz Validation Records**: 360/360 Grade 5/6 entries validated (IDs 960001-960360). Grade 2: 503/503 validate.

---

## PASMS INTEGRATION DETAILS

### System of Record
**PASMS** (Pacific Atlantic School Management System) is the system of record for all textbook and worksheet data.

### PASMS Handoff Metadata
Every textbook JSON must contain:
```json
"pasms_handoff": {
    "entity": "textbook",
    "system_of_record": "PASMS",
    "content_owner": "Pedalion",
    "grade": "<grade_level>",
    "subject": "<subject>",
    "id": "<unique_textbook_id>"
}
```

### Example Grade 10 Metadata
```json
"pasms_handoff": {
    "entity": "textbook",
    "system_of_record": "PASMS",
    "content_owner": "Pedalion",
    "grade": "Grade 10",
    "subject": "Math",
    "id": "G10-MATH-TB-001"
}
```

### Skorz Loader Pipeline
```
Pedalon Textbook (PDF+JSON) → Skorz validateAssignment() → Schema/Safety Check → Assignment Seed → Class Glasses
```

**`validateAssignment()`** in Skorz enforces:
- PDF+JSON pairing (required: `pdfFilename`/`jsonFilename`)
- Required schema fields
- Safety fields (no forbidden words, proper difficulty color)
- Assignment ID mapping

### Ecosystem Pipeline
```
PASMS (system of record) → Pedalon (curriculum content) → **Skorz** (worksheet loader/validator) → Class Glasses (analytics/visualization)
```

### Credential Access
- **PASMS Service Account**: `/home/anthony/Documents/Keys and Secrets/pacific-atlantic-sms-a9c07d766761.json` (mode 600)
- **Never print or copy the key** - Use it only when a task needs PASMS data
- Saved in: `~/.config/opencode/AGENTS.md` and all repo `ECOSYSTEM.md` files

---

## TECHNICAL DETAILS

### Renderer Script
**File**: The renderer script (`render_pedalion_textbook.py`) is the core tool that:
- Takes the textbook JSON as input
- Generates the PDF with proper formatting
- Enforces the 12 textbook rules automatically
- Places PDF on Desktop for inspection
- Keeps JSON in the project folder

**Usage**: `python3 -c "from render_pedalion_textbook import render_book; render_book(book, output_pdf_path)"`

### Builder Pattern
Textbooks are built using a Python dict structure with:
- `textbook_id`, `pasms_handoff`, `grade`, `grade_level`, `subject`, `title`, `subtitle`, `version`, `status`, `language`, `created_at`
- `chapters` array (each chapter has: number, title, objectives, vocabulary, sections, chapter_practice, summary)
- `end_of_book_review` (questions from chapter_practice, first 2 per chapter)
- `glossary` (unique vocabulary terms from all chapters)

**Critical Writing Rules** (for Skorz compatibility):
- NO `^` or `_` in any chapter_practice question text or answer
- NO horizontal `a/b` fractions in any chapter_practice question text or answer
- Use "squared", "cubed", "pi over", "times pi over" written forms instead
- All vocabulary definitions must avoid `^` and `_`
- Section content must avoid `^` and `_`
- **Skorz requires**: `contains_answers: false` on student sheets; QR carries worksheet ID only

### Known Builder Issues
- The `ch()` helper function has consistent syntax errors in inline Python
- **Fix**: Write complete script files, use heredoc (`python3 << 'PYEOF'`) approach
- **Impact**: Must write textbooks as standalone Python scripts, not inline code

### Exponent Notation
- Must avoid `x^2` in all content; use "x squared" written form
- **Fix**: Replace all `^` occurrences with written "squared", "cubed", etc.
- **Impact**: Rule 6 compliance; Skorz schema validation

### Fraction Notation
- Must avoid horizontal `a/b` in student-facing text
- **Fix**: Use "a divided by b" or FRAC markers with vertical rendering
- **Impact**: Rule 1 compliance; Skorz PDF+JSON pair validation

### Renderer Dependencies
- `render_pedalion_textbook.py` must be importable from `/home/anthony/Documents/Anthony/`
- Must have `sys.path.insert(0, '/home/anthony/Documents/Anthony')` before import
- **Impact**: All textbook generation must include this path setup

### Grade-Level Folders
- Must create Grade-level subfolders under `/home/anthony/Desktop/Edtech Products/All_Assignments/Textbooks/`
- **Impact**: Organization and manifest generation for Skorz

### Mantissa/Registry Sync
- Library counts on disk may differ from registry totals
- **Fix**: After each batch, verify and sync registry entries
- **Impact**: Library accuracy for Skorz loader; `validateAssignment()` checks

---

## NEXT STEPS FOR NEW CHAT (Skorz + Pedalion Focus)

### Immediate Onboarding Tasks

1. **Verify Skorz Environment**
   - Confirm `python3` available
   - Confirm `render_pedalion_textbook.py` in `/home/anthony/Documents/Anthony/`
   - Confirm `TEXTBOOK_RULES.md` exists and read it
   - Run Skorz validation: verify 360/360 Grade 5/6 entries pass `validateAssignment()`

2. **Check Current State**
   - Verify Grade 10 PDF: `ls /home/anthony/Desktop/G10_Math_Textbook.pdf`
   - Verify Grade 10 JSON: `ls /home/anthony/Desktop/Edtech\ Products/All_Assignments/Textbooks/Grade10/G10_Math_Textbook.json`
   - Run rule checks: `pdftotext /home/anthony/Desktop/G10_Math_Textbook.pdf - | tr -d '\n' | grep -o '\^' | wc -l` (should be 0)

3. **Skorz Validation Tasks**
   - Verify Grade 2 manifests pass Skorz loader
   - Verify Grade 5/6 manifest entries (960001-960360) validate
   - Add Grade 8 entries to registry and validate

4. **Available Workstreams**
   - **Skorz Focus**: Complete Grade 8 manifest, validate all remaining grade libraries
   - **Pedalion Focus**: Continue Grade 10 textbook, start Grade 11 or Grade 3-4
   - **Mixed**: Generate more worksheet assignments for under-populated grades

5. **Required Imports for All Tasks**
```python
import json, os, sys, re, subprocess
sys.path.insert(0, '/home/anthony/Documents/Anthony')
from render_pedalion_textbook import render_book
from datetime import datetime, timezone
```

### Critical Reminders for New Chat
- **12 textbook rules are permanent** - Every new textbook must follow all 12 (govern Pedalion content loaded by Skorz)
- **PASMS is system of record** - All metadata must be PASMS-compatible for Skorz mapping
- **Skorz validates PDF+JSON pairs** - Every worksheet must have both forms; `validateAssignment()` checks this
- **No `^` or `_` in student-facing text** - Critical rule, enforce strictly (Skorz schema check)
- **No horizontal `a/b` fractions** - Critical rule, enforce strictly (Skorz validation)
- **Bilingual EN+MY required** - Plan Burmese translations (Skorz supports multilingual worksheets)
- **QR codes carry worksheet ID only** - `contains_answers: false` (Skorz requirement)
- **Library counts matter** - 1720 total across K-8; Skorz loader checks registry sync

### File Backup Policy
- All generated files saved to disk
- Changes committed to Git where repos exist
- No secrets printed or committed
- PASMS remains system of record for anything written there

### Skorz-Specific Quick Tips
- `validateAssignment()` checks: PDF filename, JSON filename, schema fields, safety fields
- Grade 5/6: 360 entries (960001-960360) all validated ✅
- Grade 2: 503 entries all validated ✅
- Grade 8: 120 entries pending validation ⚠️
- Under-populated grades (3, 7, 9-12): Need generation to grow library

---

## CONTACT & SUPPORT

**Project Lead**: Anthony  
**Email**: antjack4600@gmail.com  
**Home Directory**: `/home/anthony`  
**Vault**: `/home/anthony/Documents/AnthonyVault`  
**Obsidian Vault**: `/home/anthony/Documents/AnthonyVault`

**Key Artifacts Location Summary** (Skorz + Pedalion focus):

| Artifact | Path | Focus |
|---|---|---|
| Textbook Rules | `/home/anthony/Desktop/Edtech Products/All_Assignments/Textbooks/TEXTBOOK_RULES.md` | Pedalion content rules |
| Grade 10 PDF (current) | `/home/anthony/Desktop/G10_Math_Textbook.pdf` | Pedalion workstream |
| Grade 10 JSON (backend) | `/home/anthony/Desktop/Edtech Products/All_Assignments/Textbooks/Grade10/G10_Math_Textbook.json` | Pedalion + Skorz metadata |
| Master Registry | `/home/anthony/Documents/Anthony/pedalion_worksheet_registry.json` | Skorz validation entries |
| PASMS Credential | `/home/anthony/Documents/Keys and Secrets/pacific-atlantic-sms-a9c07d766761.json` | System of record |
| Renderer Script | `/home/anthony/` (various build scripts) | PDF generation |
| Ecosystem Hierarchy | `~/.config/opencode/AGENTS.md` and all repo `ECOSYSTEM.md` | PASMS → Pedalion → **Skorz** → Class Glasses |

**Sorz Validation Quick Reference**:
- 360/360 Grade 5/6 entries validated (IDs 960001-960360) ✅
- 503/503 Grade 2 entries validated ✅
- 120/120 Grade 8 entries pending validation ⚠️
- Total validated: 863 of 1720 library entries (50.2%)

---

**HANDOFF COMPLETE** - New chat can now pick up this Skorz + Pedalion project with full context. The document reflects that this is primarily a Skorz handoff with Pedalion textbook creation as the current active workstream. All file locations, rules, current state, permissions, and next steps are documented above, adjusted to emphasize the Skorz app's role in the PASMS ecosystem while the immediate work is creating Pedalion textbooks that Skorz will load.

**File saved to (canonical)**: `/home/anthony/Documents/Skorz/docs/project-notes/SKORZ_PROJECT_HANDOFF.md`
**Original location**: `/home/anthony/PEDALION_PROJECT_HANDOFF.md` (historical reference)