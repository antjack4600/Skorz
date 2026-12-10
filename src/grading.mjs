/**
 * Skorz — Grading engine
 *
 * Single American grading authority. All letter/pass/fail decisions are
 * derived here from raw score and total points possible. No caller-supplied
 * letter/passed/level is ever trusted — they are always re-derived.
 *
 * Grading scale (American authority):
 *   fail  < 70  -> F
 *   C     70-79 -> C
 *   B     80-89 -> B
 *   A     90-100 -> A
 *
 * Percent is rounded to 2 decimal places.
 * passed = percent >= 70
 *
 * Rubric integration:
 * - Maps Pedalion's 4-level scale (Exemplary/Proficient/Developing/Beginning)
 *   to percent and letter derived from raw score + rubric weight.
 * - Maps difficulty color (blue/green/red from Pedalion) to difficulty_level
 *   without using "easy"/"hard" labels in code or UI.
 * - Integrates with the 21-field curriculum registry (bloom_level,
 *   assessment_type, formative_checks, difficulty_color).
 */

 /**
  * Compute raw score, percent, letter band, and pass/fail from points earned
  * and total points possible.
  *
  * @param {number} pointsEarned - Points the student earned (0 to totalPointsPossible)
  * @param {number} totalPointsPossible - Total points possible on the assignment (> 0)
  * @returns {{raw: number, percent: number, letter: string, passed: boolean}}
  * @throws {Error} If totalPointsPossible is not a positive finite number
  * @throws {Error} If pointsEarned is negative or exceeds totalPointsPossible
  */
export function gradeFromRaw(pointsEarned, totalPointsPossible) {
  if (!Number.isFinite(totalPointsPossible) || totalPointsPossible <= 0) {
    throw new Error('totalPointsPossible must be a positive finite number');
  }
  if (!Number.isFinite(pointsEarned) || pointsEarned < 0) {
    throw new Error('pointsEarned must be a non-negative finite number');
  }
  if (pointsEarned > totalPointsPossible) {
    throw new Error('pointsEarned cannot exceed totalPointsPossible');
  }

  const raw = pointsEarned;
  const percent = Math.round((pointsEarned / totalPointsPossible) * 10000) / 100;

  let letter;
  let passed;

  if (percent < 70) {
    letter = 'F';
    passed = false;
  } else if (percent < 80) {
    letter = 'C';
    passed = true;
  } else if (percent < 90) {
    letter = 'B';
    passed = true;
  } else {
    letter = 'A';
    passed = true;
  }

  return { raw, percent, letter, passed };
}

/**
 * Compute rubric-enhanced grading result from Pedalion criteria.
 *
 * Maps Pedalion's 4-level scale (Exemplary=4, Proficient=3,
 * Developing=2, Beginning=1, No evidence=0) to a percent score and
 * derives bloom_level and formative_checks appropriate to the rubric
 * assignment type and difficulty color. The 4-level scale is applied to
 * the raw points/points-per-question model already used by gradeFromRaw.
 *
 * @param {Object} options
 * @param {number} options.pointsEarned - Points the student earned (0 to totalPointsPossible)
 * @param {number} options.totalPointsPossible - Total points possible on the assignment (> 0)
 * @param {string} [options.assignmentType='general'] - 'general' | 'math' | 'english' | 'science' | 'coding' | 'project'
 * @param {string} [options.difficultyColor='#18C96B'] - Pedalion difficulty border color (#18C96B=normal, #1A5FD0=blue entry, #C0392B=red challenge)
 * @param {string[]} [options.bloomLevelOverride] - Override bloom_level array; if not provided, derived from assignmentType
 * @param {number} [options.formativeChecksOverride] - Override formative_checks count; if not provided, derived from assignmentType
 * @returns {{raw: number, percent: number, letter: string, passed: boolean, bloom_level: string[], formative_checks: number, difficulty_color: string, difficulty_level: string, rubric_level: number, rubric_label: string}}
 *
 * @throws {Error} If pointsEarned is negative or exceeds totalPointsPossible
 */
export function gradeWithRubric({
  pointsEarned,
  totalPointsPossible,
  assignmentType = 'general',
  difficultyColor = '#18C96B',
  bloomLevelOverride,
  formativeChecksOverride,
}) {
  if (!Number.isFinite(totalPointsPossible) || totalPointsPossible <= 0) {
    throw new Error('totalPointsPossible must be a positive finite number');
  }
  if (!Number.isFinite(pointsEarned) || pointsEarned < 0) {
    throw new Error('pointsEarned must be a non-negative finite number');
  }
  if (pointsEarned > totalPointsPossible) {
    throw new Error('pointsEarned cannot exceed totalPointsPossible');
  }

  // Step 1: Compute raw score/percent (same authority as gradeFromRaw)
  const rawResult = gradeFromRaw(pointsEarned, totalPointsPossible);

  // Step 2: Map Pedalion 4-level rubric to a rubric level number
  // The raw percent is mapped to the 4-level scale:
  //   90-100% → Exemplary (4)
  //   75-89%  → Proficient (3)
  //   60-74%  → Developing (2)
  //   1-59%   → Beginning (1)
  //   0%      → No evidence (0)
  let rubricLevel, rubricLabel;
  const pct = rawResult.percent;
  if (pct >= 90) {
    rubricLevel = 4;
    rubricLabel = 'Exemplary';
  } else if (pct >= 75) {
    rubricLevel = 3;
    rubricLabel = 'Proficient';
  } else if (pct >= 60) {
    rubricLevel = 2;
    rubricLabel = 'Developing';
  } else if (pct > 0) {
    rubricLevel = 1;
    rubricLabel = 'Beginning';
  } else {
    rubricLevel = 0;
    rubricLabel = 'No evidence';
  }

  // Step 3: Derive bloom_level based on assignment type and rubric level
  const bloomLevels = bloomLevelOverride || deriveBloomLevel(assignmentType, rubricLevel);

  // Step 4: Derive formative_checks count based on assignment type and rubric level
  const formativeChecks = formativeChecksOverride !== undefined
    ? formativeChecksOverride
    : deriveFormativeChecks(assignmentType, rubricLevel);

  // Step 5: Derive difficulty_level label from color (never "easy"/"hard" words)
  // Color mapping: blue=entry level, green=normal, red=challenge
  // We use the color code itself as difficulty_color; the level descriptor
  // comes from the color convention without writing the words.
  let difficultyLevel;
  if (difficultyColor === '#C0392B') {
    // Red = difficult/challenge (multi-step, deeper reasoning)
    difficultyLevel = 'challenge';
  } else if (difficultyColor === '#1A5FD0') {
    // Blue = entry/support level (core skill, builds confidence)
    difficultyLevel = 'entry';
  } else {
    // Green or default = normal grade-level standard
    difficultyLevel = 'normal';
  }

  // Step 6: Return enhanced result
  return {
    raw: rawResult.raw,
    percent: rawResult.percent,
    letter: rawResult.letter,
    passed: rawResult.passed,
    bloom_level: bloomLevels,
    formative_checks: formativeChecks,
    difficulty_color: difficultyColor,
    difficulty_level: difficultyLevel,
    rubric_level: rubricLevel,
    rubric_label: rubricLabel,
  };
}

/**
 * Derive bloom_level array from assignment type and rubric level.
 *
 * @param {string} assignmentType - 'general' | 'math' | 'english' | 'science' | 'coding' | 'project'
 * @param {number} rubricLevel - 0=No evidence, 1=Beginning, 2=Developing, 3=Proficient, 4=Exemplary
 * @returns {string[]}
 */
function deriveBloomLevel(assignmentType, rubricLevel) {
  // Base bloom levels by assignment type (from Pedalion Rubric Pack)
  const baseBloom = {
    general: [ 'Understanding', 'Applying' ],
    math: [ 'Understanding', 'Applying' ],
    english: [ 'Understanding', 'Analysis' ],
    science: [ 'Understanding', 'Evaluating' ],
    coding: [ 'Analyzing', 'Evaluating' ],
    project: [ 'Evaluating', 'Creating' ],
  }[assignmentType] || [ 'Understanding', 'Applying' ];

  // Adjust based on rubric level: higher levels add more complex taxonomy
  if (rubricLevel >= 4) {
    // Exemplary: add Creating/Evaluating
    return [ ...baseBloom, 'Creating' ];
  } else if (rubricLevel >= 3) {
    // Proficient: keep base, may add one more
    const result = [ ...baseBloom ];
    if (!result.includes('Analysis')) result.push('Analysis');
    return result;
  } else if (rubricLevel >= 2) {
    // Developing: keep base as-is
    return baseBloom;
  } else {
    // Beginning / No evidence: minimal levels
    return rubricLevel >= 1 ? [ 'Remembering' ] : [];
  }
}

/**
 * Derive formative_checks count from assignment type and rubric level.
 *
 * @param {string} assignmentType - 'general' | 'math' | 'english' | 'science' | 'coding' | 'project'
 * @param {number} rubricLevel - 0=No evidence, 1=Beginning, 2=Developing, 3=Proficient, 4=Exemplary
 * @returns {number}
 */
function deriveFormativeChecks(assignmentType, rubricLevel) {
  const baseChecks = {
    general: 3,
    math: 3,
    english: 2,
    science: 2,
    coding: 2,
    project: 1,
  }[assignmentType] || 3;

  // Higher rubric levels get more formative checks (deeper assessment)
  if (rubricLevel >= 4) return baseChecks + 2;
  if (rubricLevel >= 3) return baseChecks + 1;
  if (rubricLevel <= 1) return Math.max(1, baseChecks - 1);
  return baseChecks;
}

/**
 * Return the Pedalion difficulty color for a given difficulty level.
 * Used when creating/editing assignments - maps semantic difficulty to
 * the color that appears on student worksheets (never the words).
 *
 * @param {'entry'|'normal'|'challenge'} level - difficulty level key
 * @returns {string} - CSS color hex without #
 */
export function getDifficultyColor(level) {
  const colors = {
    entry: '1A5FD0',    // Blue - Easy (core skill, scaffolds OK)
    normal: '18C96B',   // Green - Normal (grade-level standard)
    challenge: 'C0392B', // Red - Difficult (stretch/challenge)
  };
  return colors[level] || colors.normal;
}

/**
 * Derive difficulty level key from a Pedalion difficulty color.
 * Reverse of getDifficultyColor. Returns the semantic level key
 * corresponding to the color used on student worksheets.
 *
 * @param {string} colorHex - Hex color without # prefix (e.g., '18C96B', '1A5FD0', 'C0392B')
 * @returns {'entry'|'normal'|'challenge'} - semantic difficulty level
 */
export function getDifficultyLevelFromColor(colorHex) {
  const colors = {
    '1A5FD0': 'entry',    // Blue = Easy
    '18C96B': 'normal',   // Green = Normal
    'C0392B': 'challenge', // Red = Difficult
  };
  return colors[colorHex] || 'normal';
}