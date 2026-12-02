/**
 * Skorz — Review & confirm grade
 *
 * Loads the captured media record and assignment, lets the teacher review
 * the proposed score, edit per-question comments, and confirm. On confirm,
 * saves the confirmed result to the local draft store.
 */

import { getDrafts, saveDraft, markDraftExported } from '../src/draft-store.mjs';
import { getMediaRecord } from '../src/media-store.mjs';
import { gradeFromRaw } from '../src/grading.mjs';

const form = document.getElementById('reviewForm');
const loading = document.getElementById('loading');
const messageEl = document.getElementById('message');
const questionBreakdown = document.getElementById('questionBreakdown');
const incorrectNotesEl = document.getElementById('incorrectNotes');

const reviewStudentName = document.getElementById('reviewStudentName');
const reviewAssignmentName = document.getElementById('reviewAssignmentName');
const reviewSubject = document.getElementById('reviewSubject');
const reviewGradeLevel = document.getElementById('reviewGradeLevel');
const reviewDate = document.getElementById('reviewDate');
const reviewScoreDisplay = document.getElementById('reviewScoreDisplay');
const reviewPercent = document.getElementById('reviewPercent');
const reviewLetter = document.getElementById('reviewLetter');
const reviewPassed = document.getElementById('reviewPassed');
const teacherNameInput = document.getElementById('teacherName');
const confirmedScoreInput = document.getElementById('confirmedScore');
const teacherCommentInput = document.getElementById('teacherComment');

let currentAssignment = null;
let currentMedia = null;

/**
 * Show a temporary message.
 */
function showMessage(text, type = 'info') {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
  setTimeout(() => { messageEl.textContent = ''; }, 5000);
}

/**
 * Render the per-question breakdown inputs.
 */
function renderBreakdown(pointsPerQuestion, existingPerQuestion = {}) {
  questionBreakdown.innerHTML = '';
  const ids = Object.keys(pointsPerQuestion);
  ids.forEach((qId) => {
    const pointsPossible = pointsPerQuestion[qId] || 0;
    const existing = existingPerQuestion[qId] || { correct: true, points: pointsPossible, comment: '' };

    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.gap = '0.5rem';
    row.style.marginBottom = '0.5rem';
    row.style.padding = '0.5rem';
    row.style.border = '1px solid #ddd';
    row.style.borderRadius = '4px';

    row.innerHTML = `
      <label style="width:120px; font-size:0.9rem;">${qId}</label>
      <input type="number" name="points_${qId}" value="${existing.points}" min="0" max="${pointsPossible}" step="1" style="width:80px;">
      <span style="font-size:0.85rem; color:#666;">of ${pointsPossible}</span>
      <select name="correct_${qId}" style="width:100px;">
        <option value="true" ${existing.correct ? 'selected' : ''}>Correct</option>
        <option value="false" ${!existing.correct ? 'selected' : ''}>Incorrect</option>
      </select>
      <input type="text" name="comment_${qId}" value="${existing.comment || ''}" placeholder="Comment" style="flex:1;">
    `;

    questionBreakdown.appendChild(row);
  });
}

/**
 * Recompute score display from current inputs.
 */
function updateScoreDisplay() {
  const pointsPossible = Number(document.getElementById('totalPointsHidden').value) || 0;
  const formData = new FormData(form);
  let pointsEarned = 0;

  const ids = Object.keys(currentAssignment.pointsPerQuestion || {});
  ids.forEach((qId) => {
    const points = Number(formData.get(`points_${qId}`)) || 0;
    const correct = formData.get(`correct_${qId}`) === 'true';
    if (correct) pointsEarned += points;
  });

  const graded = gradeFromRaw(pointsEarned, pointsPossible || 1);
  confirmedScoreInput.value = pointsEarned;

  reviewScoreDisplay.textContent = `${pointsEarned} / ${pointsPossible}`;
  reviewPercent.textContent = graded.percent;
  reviewLetter.textContent = graded.letter;
  reviewPassed.textContent = graded.passed ? 'Yes' : 'No';

  // Color the letter
  reviewLetter.style.color = graded.passed ? '#2e7d32' : '#c62828';

  // Update incorrect notes preview
  renderIncorrectNotes(ids, formData);
}

/**
 * Render incorrect answers preview.
 */
function renderIncorrectNotes(questionIds, formData) {
  incorrectNotesEl.innerHTML = '';
  let hasIncorrect = false;

  questionIds.forEach((qId) => {
    const correct = formData.get(`correct_${qId}`) === 'true';
    const comment = formData.get(`comment_${qId}`) || '';
    if (!correct) {
      hasIncorrect = true;
      const p = document.createElement('p');
      p.style.fontSize = '0.9rem';
      p.style.margin = '0.25rem 0';
      p.innerHTML = `<strong>${qId}:</strong> Incorrect — ${comment || 'No comment'}`;
      incorrectNotesEl.appendChild(p);
    }
  });

  if (!hasIncorrect) {
    incorrectNotesEl.innerHTML = '<p style="color:#2e7d32;">No incorrect answers — perfect score!</p>';
  }
}

/**
 * Load assignment and media record from session storage.
 */
async function load() {
  const assignmentId = sessionStorage.getItem('skorz_current_assignment_id');
  const mediaId = sessionStorage.getItem('skorz_current_media_id');

  if (!assignmentId || !mediaId) {
    showMessage('No assignment or media found. Please start from capture.', 'error');
    loading.style.display = 'none';
    return;
  }

  // Find assignment in drafts
  const drafts = getDrafts();
  currentAssignment = drafts.find((d) => d.id === assignmentId && d.type === 'assignment');
  currentMedia = getMediaRecord(mediaId);

  if (!currentAssignment) {
    showMessage('Assignment not found.', 'error');
    loading.style.display = 'none';
    return;
  }

  loading.style.display = 'none';
  form.style.display = 'block';

  // Populate header
  reviewStudentName.textContent = currentMedia ? currentMedia.studentName : '—';
  reviewAssignmentName.textContent = currentAssignment.name;
  reviewSubject.textContent = currentAssignment.subject;
  reviewGradeLevel.textContent = currentAssignment.gradeLevel;
  reviewDate.textContent = new Date().toLocaleDateString();

  // Hidden total points
  const totalInput = document.createElement('input');
  totalInput.type = 'hidden';
  totalInput.id = 'totalPointsHidden';
  totalInput.value = currentAssignment.totalPointsPossible;
  form.insertBefore(totalInput, form.firstChild);

  // Set confirmed score input default
  confirmedScoreInput.value = currentAssignment.totalPointsPossible;

  // Render breakdown
  renderBreakdown(currentAssignment.pointsPerQuestion);

  // Initial score update
  updateScoreDisplay();

  // Recompute on input change
  form.addEventListener('input', updateScoreDisplay);
}

/**
 * Handle confirm — save confirmed result.
 */
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  messageEl.textContent = '';

  const teacherName = teacherNameInput.value.trim();
  if (!teacherName) {
    showMessage('Please enter your name.', 'error');
    return;
  }

  const formData = new FormData(form);
  const pointsPossible = Number(currentAssignment.totalPointsPossible);
  let pointsEarned = 0;
  const perQuestion = {};
  const incorrectNotes = [];

  const ids = Object.keys(currentAssignment.pointsPerQuestion || {});
  ids.forEach((qId) => {
    const pointsPossibleQ = currentAssignment.pointsPerQuestion[qId] || 0;
    const points = Number(formData.get(`points_${qId}`)) || 0;
    const correct = formData.get(`correct_${qId}`) === 'true';
    const comment = formData.get(`comment_${qId}`) || '';

    if (correct) pointsEarned += points;

    perQuestion[qId] = { correct, points, comment };

    if (!correct) {
      incorrectNotes.push({
        question: qId,
        wrongAnswer: 'see image',
        correctAnswer: 'see key',
        comment: comment || 'Incorrect',
      });
    }
  });

  const graded = gradeFromRaw(pointsEarned, pointsPossible);

  const confirmedResult = {
    id: (Date.now().toString(36) + Math.random().toString(36).slice(2)),
    type: 'grading_result',
    assignmentId: currentAssignment.id,
    mediaRecordId: currentMedia ? currentMedia.id : null,
    studentName: currentMedia ? currentMedia.studentName : 'Unknown',
    assignmentName: currentAssignment.name,
    subject: currentAssignment.subject,
    gradeLevel: currentAssignment.gradeLevel,
    dateGraded: new Date().toISOString(),
    totalPointsPossible: pointsPossible,
    pointsEarned,
    percent: graded.percent,
    letter: graded.letter,
    passed: graded.passed,
    perQuestion,
    incorrectNotes,
    isBubbleSheet: currentAssignment.answerKeyType === 'bubble-sheet',
    confirmed: true,
    confirmedBy: teacherName,
    confirmedAt: new Date().toISOString(),
    teacherComment: teacherCommentInput.value || '',
    exportedToEmail: false,
    exportedToSms: false,
  };

  saveDraft(confirmedResult);

  // If running in Electron (desktop), save .xlsx + .txt to local Documents folder
  if (window.skorzApi) {
    try {
      const saved = await window.skorzApi.saveGradeFiles({
        result: confirmedResult,
        assignment: currentAssignment,
      });
      showMessage(
        `Grade confirmed for ${confirmedResult.studentName}: ${pointsEarned}/${pointsPossible} (${graded.letter}). ` +
        `Files saved to Documents/Skorz/exports.`,
        'success'
      );
      console.log('Skorz desktop files saved:', saved);
    } catch (err) {
      showMessage(`Grade confirmed but file save failed: ${err.message}`, 'error');
      console.error('Skorz desktop save error:', err);
    }
  } else {
    showMessage(`Grade confirmed for ${confirmedResult.studentName}: ${pointsEarned}/${pointsPossible} (${graded.letter}). Files ready for export.`, 'success');
  }

  // Store the confirmed result id for the export page
  sessionStorage.setItem('skorz_current_result_id', confirmedResult.id);

  // Show export options (stub)
  showExportOptions();
});

/**
 * Show stub export options.
 */
function showExportOptions() {
  const exportDiv = document.createElement('div');
  exportDiv.style.marginTop = '1.5rem';
  exportDiv.style.padding = '1rem';
  exportDiv.style.background = '#f5f7fa';
  exportDiv.style.borderRadius = '4px';
  exportDiv.innerHTML = `
    <h3>Export Files</h3>
    <p><strong>.xlsx grade spreadsheet</strong> and <strong>.txt incorrect answers</strong> will be generated here.</p>
    <button type="button" id="exportEmail">Upload to Email (stub)</button>
    <button type="button" id="exportSms" style="margin-left:0.5rem;">Upload to SMS (stub)</button>
  `;
  form.parentNode.insertBefore(exportDiv, form.nextSibling);

  document.getElementById('exportEmail').addEventListener('click', () => {
    showMessage('Email upload: cloud credentials not configured. File saved locally.', 'info');
  });
  document.getElementById('exportSms').addEventListener('click', () => {
    showMessage('SMS upload: cloud credentials not configured. File saved locally.', 'info');
  });
}

// Initialize
load();
