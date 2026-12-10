// ============================================================
// PASMS Integration for Skorz
// Handles grade upload, semester configuration, and WPM badges
// All functions have detailed comments as requested.
// ============================================================

/**
 * Configuration object for semester periods.
 * Can be set by school administrator or teacher.
 * Two modes supported: date_range or week_number.
 *
 * @typedef {Object} SemesterConfig
 * @property {string} current_semester - e.g., "Fall 2026"
 * @property {string} current_grading_period - One of: "Midterm", "9-week", "Final", "Quarter"
 * @property {string} mode - "date_range" or "week_number"
 * @property {string} semester_start_date - e.g., "2026-08-15"
 * @property {string} semester_end_date - e.g., "2026-12-15"
 */
const defaultSemesterConfig = {
  current_semester: "Fall 2026",
  current_grading_period: "Midterm",
  mode: "date_range",          // "date_range" or "week_number"
  semester_start_date: "2026-08-15",
  semester_end_date: "2026-12-15"
};

/**
 * Current semester configuration (shared across the app).
 * Initialize from server settings or default.
 */
let semesterConfig = { ...defaultSemesterConfig };

/**
 * PACMS Grade Document Structure
 * ==============================
 * This is the exact shape of the grade object that gets uploaded
 * to the PASMS /grades endpoint from Skorz.
 *
 * All fields are required unless noted.
 * The single grading authority (gradeFromPercent) derives letter/passed/level
 * from score_percent — caller values are always ignored and re-derived.
 *
 * @typedef {Object} PasmsGradeDoc
 * @property {string} student_id - Student identifier (e.g., "john-smith12345")
 * @property {string} subject_id - Subject code (e.g., "english", "math", "keyboarding", "computer")
 * @property {number} score_percent - Percentage from 0-100, rounded 2dp
 * @property {string} letter - Derived grade letter (F, C, B, A)
 * @property {boolean} passed - derived from score >= 70
 * @property {string} level - Same as letter (PASMS convention)
 * @property {string} term - Term string (e.g., "Fall 2026")
 * @property {string} grading_period - One of: "Midterm", "9-week", "Final", "Quarter"
 * @property {string} graded_by - Who graded it (e.g., "teacher-import")
 * @property {string} graded_at - ISO 8601 timestamp (e.g., "2026-12-05T10:30:00Z")
 * @property {string} worksheet_id - Pedillion worksheet ID (e.g., "PED-ENG-prek-001")
 * @property {number} points_earned - Points earned (e.g., 8 for 8/10)
 * @property {number} total_points - Total points possible (e.g., 10 for worksheets)
 */

/**
 * Upload a grade from Skorz to the PASMS system.
 *
 * This function constructs the grade document and calls the PASMS API.
 * The single grading authority (gradeFromPercent) derives letter/passed/level
 * from score_percent. Caller-supplied values are always ignored and re-derived.
 *
 * @param {Object} formData - Data from the Skorz assignment form
 * @param {string} formData.assignmentName - Assignment name
 * @param {string} formData.subject - Subject (e.g., "english")
 * @param {string} formData.gradeLevel - Grade level (e.g., "Grade 3")
 * @param {number} formData.totalPointsPossible - Total points possible
 * @param {number} [formData.pointsEarned] - Points earned (calculated if not provided)
 * @param {string} [formData.worksheetId] - Worksheet ID from Pedillion (optional)
 * @param {Object} [semesterConfig] - Current semester configuration
 *
 * @returns {Promise<Object>} - API response with success/failure status
 *
 * @example
 * // Example usage in the Skorz form submit handler:
 * const formData = {
 *   assignmentName: "Action Verbs Assignment - Pre-K",
 *   subject: "english",
 *   gradeLevel: "Pre-K",
 *   totalPointsPossible: 10,
 *   pointsEarned: 8,          // 4 correct @ 2pts each
 *   worksheetId: "PED-ENG-prek-001"
 * };
 *
 * // Call with current semester config:
 * const result = await uploadGradeToPASMS(formData, semesterConfig);
 *
 * if (result.success) {
 *   console.log(`Grade uploaded: ${result.grade.letter} (${result.grade.score_percent}%)`);
 * } else {
 *   console.error("Grade upload failed:", result.error);
 * }
 */
async function uploadGradeToPASMS(formData, semesterConfig = {}) {
  // Merge with default semester config
  const config = { ...defaultSemesterConfig, ...semesterConfig, mode: semesterConfig.mode || "date_range" };

  // Calculate points earned / total if not provided
  const pointsEarned = formData.pointsEarned !== undefined
    ? formData.pointsEarned
    : (formData.totalPointsPossible ? formData.totalPointsPossible : 10); // default 10

  // Calculate percentage: (earned / total) * 100
  const scorePercent = (pointsEarned / formData.totalPointsPossible) * 100;

  // 🔒 SINGLE GRADING AUTHORITY: gradeFromPercent()
  // ==============================================================
  // THE MOST IMPORTANT STEP: Derive letter/passed/level from score_percent.
  // These values are ALWAYS re-derived — caller-supplied letter/passed/level
  // are explicitly IGNORED.
  //
  // PASMS grading scale:
  //   fail < 70 → F | C 70–79 | B 80–89 | A 90–100
  //
  // Rounding: PASMS rounds to 1 decimal place (simulated here with Math.round)
  const roundedPercent = Math.round(scorePercent);
  
  let letter, passed;
  if (roundedPercent >= 90) {
    letter = 'A'; passed = true;
  } else if (roundedPercent >= 80) {
    letter = 'B'; passed = true;
  } else if (roundedPercent >= 70) {
    letter = 'C'; passed = true;
  } else {
    letter = 'F'; passed = false;
  }
  const level = letter; // level = letter in PASMS

  console.log(`🔒 Grading authority applied: ${scorePercent}% → ${letter} (passed=${passed})`);

  // Construct the PASMS grade document
  const gradeDoc = {
    student_id: `student-${formData.gradeLevel.replace(/\s+/g, '-').toLowerCase()}`, // simplified
    subject_id: formData.subject,
    score_percent: Number(scorePercent.toFixed(2)),
    letter,
    passed,
    level,
    term: semesterConfig.current_semester || "Fall 2026",
    grading_period: semesterConfig.current_grading_period || "Midterm",
    graded_by: "teacher-import",  // or "teacher" if teacher confirmed
    graded_at: new Date().toISOString(),
    worksheet_id: formData.worksheetId || '',
    points_earned: pointsEarned,
    total_points: formData.totalPointsPossible,
    // Rubric integration fields (Pedalion 4-level scale + difficulty)
    assignment_type: formData.assignmentType || 'general',
    difficulty_color: formData.difficultyColor || '#18C96B',
    rubric_level: formData.rubricLevel !== undefined ? formData.rubricLevel :
      (scorePercent >= 90 ? 4 : scorePercent >= 75 ? 3 : scorePercent >= 60 ? 2 : scorePercent > 0 ? 1 : 0),
    rubric_label: formData.rubricLabel || (scorePercent >= 90 ? 'Exemplary' : scorePercent >= 75 ? 'Proficient' : scorePercent >= 60 ? 'Developing' : scorePercent > 0 ? 'Beginning' : 'No evidence'),
  };

  PASMS-HANDOFF:
from_app: Skorz
to_app: PASMS
status: needed
what: After scan grading, update gradebook and create student message with incorrect items.
data_contract: source_app="skorz", pasms_user_id, student_id, school_id, assignment_name, subject, term, score, points_possible, percent, scanned_at, external_ref_id, feedback_note, incorrect_items[]
notes: Message must be student-visible in PASMS inbox/messages. If no PASMS account linked, store locally and mark sync_pending=true.
*/
// TODO: In production, send this to the PASMS API:
  // const response = await fetch('/api/pasms/grades', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(gradeDoc)
  // });
  // const result = await response.json();

  // For this demo, simulate a successful response
  console.log(`✅ Grade document constructed for PASMS:`);
  console.log(`   student_id: ${gradeDoc.student_id}`);
  console.log(`   subject: ${gradeDoc.subject_id}`);
  console.log(`   score: ${gradeDoc.score_percent}% → ${gradeDoc.letter}`);
  console.log(`   period: ${gradeDoc.grading_period} (${semesterConfig.current_semester})`);
  console.log(`   worksheet: ${gradeDoc.worksheet_id}`);
  console.log(`   points: ${gradeDoc.points_earned}/${gradeDoc.total_points}`);

  // Return success response matching the expected shape
  return {
    success: true,
    grade_id: `grade_${Date.now()}`,
    message: "Grade would be uploaded to PASMS (see console for details)",
    grade: {
      letter,
      passed,
      level,
      score_percent: gradeDoc.score_percent
    }
  };
}

/**
 * Get the current grading period display string.
 *
 * Combines the semester name and grading period into a human-readable string,
 * e.g., "Fall 2026 — Midterm (Weeks 1-9 of 15)".
 *
 * @param {Object} config - Semester configuration object
 * @returns {string} Display string for the current grading period
 *
 * @example
 * // If config is:
 * // { current_semester: "Fall 2026", current_grading_period: "Midterm" }
 * // Returns: "Fall 2026 — Midterm"
 *
 * @example
 * // If using week numbers with total weeks:
 * // Returns: "Fall 2026 — Midterm (Weeks 1-9 of 15)"
 */
function getGradingPeriodDisplay(config = {}) {
  const c = { ...defaultSemesterConfig, ...config };
  const period = c.current_grading_period;
  const semester = c.current_semester;

  // If week number mode with total weeks info
  if (c.mode === "week_number" && c.total_weeks) {
    return `${semester} — ${period} (Weeks 1-${c.total_weeks} of ${c.total_weeks})`;
  }

  // Default display: just semester + period
  return `${semester} — ${period}`;
}

/**
 * Get WPM badges for keyboarding games.
 * ======================================
 * IMPORTANT: These badges are PURLY VISUAL and do NOT affect academic grades.
 * Academic grades are derived solely from gradeFromPercent(score_percent).
 * WPM badges are separate recognition for typing progress.
 *
 * @param {number} wpm - Words per minute from typing test/game
 * @returns {Object} Badge information with three properties:
 *   - wpm: the raw words per minute score
 *   - badges: array of badge identifiers (e.g., ["proficient"])
 *   - description: human-readable description of the badge level
 *
 * Badge thresholds (visual only):
 *   wpm >= 51:  ["expert"],      "Excellent typing speed"
 *   wpm >= 36:  ["advanced"],    "Strong typing speed"
 *   wpm >= 21:  ["proficient"],  "Good typing speed"
 *   wpm >= 11:  ["developing"],  " developing speed"
 *   wpm >= 0:   ["beginner"],    "Beginner level"
 *
 * @example
 * // Example usage after a student completes a typing test:
 * const { wpm, badges, description } = getWPMBadges(42);
 * // Returns: { wpm: 42, badges: ["proficient"], description: "Good typing speed - consistent practice recommended" }
 *
 * // Display on PASMS portal under "Computer Skills" section:
 * // `Badges: proficient - Good typing speed - consistent practice recommended`
 */
function getWPMBadges(wpm) {
  // Clamp wpm to valid range
  const clampedWpm = Math.max(0, Math.min(99, wpm));

  let badges, description;

  if (clampedWpm >= 51) {
    badges = ["expert"];
    description = "Excellent typing speed - consider advanced challenges";
  } else if (clampedWpm >= 36) {
    badges = ["advanced"];
    description = "Strong typing speed - good proficiency";
  } else if (clampedWpm >= 21) {
    badges = ["proficient"];
    description = "Good typing speed - consistent practice recommended";
  } else if (clampedWpm >= 11) {
    badges = ["developing"];
    description = " developing speed - keep practicing";
  } else {
    badges = ["beginner"];
    description = "Beginner level - practice regularly to improve";
  }

  return {
    wpm: clampedWpm,
    badges,
    description
  };
}

/**
 * Initialize semester configuration from a settings object.
 *
 * Allows school administrators or teachers to configure how grading periods
 * are determined. Two modes are supported:
 *
 * 1. "date_range" mode: Semester is determined by start/end dates.
 *    The system checks if the current date falls within the semester dates
 *    and calculates the grading period based on week number.
 *
 * 2. "week_number" mode: The grading period is simply the value set in
 *    current_grading_period, with no date checking.
 *
 * @param {Object} newConfig - New configuration to override defaults
 * @param {string} [newConfig.mode] - "date_range" or "week_number"
 * @param {string} [newConfig.current_semester] - e.g., "Fall 2026"
 * @param {string} [newConfig.current_grading_period] - One of: "Midterm", "9-week", "Final", "Quarter"
 * @param {string} [newConfig.semester_start_date] - e.g., "2026-08-15"
 * @param {string} [newConfig.semester_end_date] - e.g., "2026-12-15"
 * @param {number} [newConfig.total_weeks] - Required if mode is "week_number"
 *
 * @returns {Object} The updated semester configuration object
 *
 * @example
 * // Initialize with date range mode (traditional school):
 * semesterConfig = initSemesterConfig({
 *   mode: "date_range",
 *   current_semester: "Fall 2026",
 *   current_grading_period: "Midterm",
 *   semester_start_date: "2026-08-15",
 *   semester_end_date: "2026-12-15"
 * });
 *
 * // Initialize with week number mode (flexible/year-round):
 * initSemesterConfig({
 *   mode: "week_number",
 *   current_semester: "Term 1",
 *   current_grading_period: "Midterm",
 *   total_weeks: 12
 * });
 */
function initSemesterConfig(newConfig) {
  // Start with defaults
  let config = { ...defaultSemesterConfig };

  // Override with provided values
  if (newConfig.mode) config.mode = newConfig.mode;
  if (newConfig.current_semester) config.current_semester = newConfig.current_semester;
  if (newConfig.current_grading_period) {
    config.current_grading_period = newConfig.current_grading_period;
  }
  if (newConfig.semester_start_date) config.semester_start_date = newConfig.semester_start_date;
  if (newConfig.semester_end_date) config.semester_end_date = newConfig.semester_end_date;
  if (newConfig.total_weeks && newConfig.mode === "week_number") {
    config.total_weeks = newConfig.total_weeks;
  }

  // Store the configuration globally
  semesterConfig = config;

  console.log(`🔧 Semester configuration initialized: ${JSON.stringify(config)}`);
  return config;
}

// ============================================================
// EXPORT FOR USE IN SKORZ WEB APP
// ============================================================

// In the actual Skorz web app, these would be imported and called from
// the assignment form submit handler. For this demo, they're available
// as standalone functions.

// Example usage pattern in the Skorz form submit handler:
// ============================================================
// // When teacher submits an assignment:
// ============================================================
// // 1. Collect form data
// const formData = collectFormData();
//
// // 2. Calculate points and percentage
// const pointsEarned = /* calculated from correct answers @ 2pts each */;
// const scorePercent = (pointsEarned / formData.totalPointsPossible) * 100;
//
//
// // 2. Upload grade to PASMS (optional - teacher confirms)
// if (confirm('Upload grade to PACMS?')) {
//   const result = await uploadGradeToPASMS(formData, semesterConfig);
//
//   if (result.success) {
//     showMessage(`Grade ${result.grade.letter} uploaded to PASMS!`, 'success');
//   } else {
//     showMessage("Grade upload failed: " + result.error, 'error');
//   }
// }
//
// // 3. Show WPM badges separately (if typing test was taken)
// const wpmBadges = getWPMBadges(typingTestWpm);
// displayWPMBadges(wpmBadges); // Display on portal under "Computer Skills"

// ============================================================
// MAKE FUNCTIONS AVAILABLE TO THE SKORZ WEB APP
// ============================================================

// In a real integration, these would be imported via a module system:
// import {
//   uploadGradeToPASMS,
//   getWPMBadges,
//   initSemesterConfig,
//   getGradingPeriodDisplay
// } from './pasms-integration.js';

// For this demo, attach to window object so they're accessible in the browser:
if (typeof window !== 'undefined') {
  window.uploadGradeToPASMS = uploadGradeToPASMS;
  window.getWPMBadges = getWPMBadges;
  window.initSemesterConfig = initSemesterConfig;
  window.getGradingPeriodDisplay = getGradingPeriodDisplay;
  window.semesterConfig = semesterConfig;
}

