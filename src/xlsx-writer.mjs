/**
 * Skorz — Excel grade spreadsheet writer
 *
 * Writes a confirmed grading result to an Excel-compatible .xlsx buffer
 * using ExcelJS. The output opens in Excel, Google Sheets, and LibreOffice.
 *
 * Columns: Student, Assignment, Subject, Grade Level, Date, Total Points
 * Possible, Points Earned, Percent, Letter, Passed, Incorrect Notes,
 * Rubric Level, Rubric Label, Bloom's Level, Formative Checks, Difficulty Color
 */

import ExcelJS from 'exceljs';

/**
 * Write a confirmed grading result to an .xlsx buffer.
 *
 * @param {Object} result - Confirmed grading result
 * @param {Object} assignment - Assignment record
 * @returns {Promise<Buffer>} XLSX file buffer
 */
export async function writeGradeXlsx(result, assignment) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Skorz';
  workbook.lastModifiedBy = 'Skorz';
  workbook.created = new Date();
  workbook.modified = new Date();

  const sheet = workbook.addWorksheet('Grades');

  // Header row
  const headers = [
    'Student',
    'Assignment',
    'Subject',
    'Grade Level',
    'Date',
    'Total Points Possible',
    'Points Earned',
    'Percent',
    'Letter',
    'Passed',
    'Incorrect Notes',
    'Rubric Level',
    'Rubric Label',
    "Bloom's Level",
    'Formative Checks',
    'Difficulty Color',
  ];

  const headerRow = sheet.addRow(headers);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF102D55' },
  };
  headerRow.eachCell((cell) => {
    cell.border = {
      top: { style: 'thin' },
      bottom: { style: 'thin' },
      left: { style: 'thin' },
      right: { style: 'thin' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  // Data row
  const incorrectNotes = (result.incorrectNotes || [])
    .map((n) => `${n.question}: ${n.comment || 'Incorrect'}`)
    .join('; ');

  // Rubric data from the grading result (populated by gradeWithRubric)
  const rubricLevel = result.rubric_level !== undefined ? result.rubric_level : '';
  const rubricLabel = result.rubric_label || '';
  const bloomLevelStr = Array.isArray(result.bloom_level) ? result.bloom_level.join(' > ') : '';
  const formativeChecks = String(result.formative_checks || '');
  const difficultyColor = result.difficulty_color || '#18C96B';

  const dataRow = sheet.addRow([
    result.studentName,
    result.assignmentName || assignment.name,
    result.subject || assignment.subject,
    result.gradeLevel || assignment.gradeLevel,
    result.dateGraded ? new Date(result.dateGraded).toLocaleDateString() : '',
    assignment.totalPointsPossible,
    result.pointsEarned,
    result.percent,
    result.letter,
    result.passed ? 'Yes' : 'No',
    incorrectNotes || '',
    rubricLevel,
    rubricLabel,
    bloomLevelStr,
    formativeChecks,
    difficultyColor,
  ]);

  dataRow.eachCell((cell) => {
    cell.border = {
      top: { style: 'thin' },
      bottom: { style: 'thin' },
      left: { style: 'thin' },
      right: { style: 'thin' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  // Letter grade color
  const letterCell = dataRow.getCell(9);
  if (result.letter === 'F') {
    letterCell.font = { color: { argb: 'FFC62828' }, bold: true };
  } else {
    letterCell.font = { color: { argb: 'FF2E7D32' }, bold: true };
  }

  const detailSheet = workbook.addWorksheet('Question Details');
  const detailHeaders = [
    'Question',
    'Correct',
    'Points Earned',
    'Points Possible',
    'Student Bubble',
    'Answer Key Bubble',
    'Student Answer',
    'Correct Answer',
    'Comment',
  ];
  const detailHeader = detailSheet.addRow(detailHeaders);
  detailHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  detailHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF102D55' } };
  detailHeader.eachCell((cell) => {
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  for (const [questionId, detail] of Object.entries(result.perQuestion || {})) {
    detailSheet.addRow([
      questionId,
      detail.correct ? 'Yes' : 'No',
      Number.isFinite(detail.points) ? detail.points : 0,
      Number.isFinite(assignment.pointsPerQuestion?.[questionId])
        ? assignment.pointsPerQuestion[questionId]
        : '',
      detail.studentBubble || '',
      detail.keyBubble || '',
      detail.wrongAnswer || '',
      detail.correctAnswer || '',
      detail.comment || '',
    ]);
  }

  detailSheet.columns = [18, 12, 16, 18, 18, 22, 32, 32, 48].map((width) => ({ width }));
  detailSheet.views = [{ state: 'frozen', ySplit: 1 }];

  // Auto-size columns
  sheet.columns = headers.map((h) => ({ width: Math.max(h.length + 2, 15) }));

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
