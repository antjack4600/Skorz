/**
 * Skors — Assignment creation form handler
 *
 * Handles the Create Assignment form: collects metadata, points per question,
 * and answer key (text/image/PDF/bubble-sheet), validates via the assignment
 * model, and stores the assignment locally.
 */

import { createAssignment, validateAssignment } from '../src/assignment.mjs';
import { saveDraft } from '../src/draft-store.mjs';

const form = document.getElementById('assignmentForm');
const pointsList = document.getElementById('pointsList');
const addQuestionBtn = document.getElementById('addQuestion');
const answerKeyType = document.getElementById('answerKeyType');
const answerKeyFile = document.getElementById('answerKeyFile');
const answerKeyText = document.getElementById('answerKeyText');
const messageEl = document.getElementById('message');

let questionCount = 0;

/**
 * Add a new question row to the points list.
 */
function addQuestionRow() {
  questionCount += 1;
  const qId = `q${questionCount}`;

  const row = document.createElement('div');
  row.className = 'question-row';
  row.innerHTML = `
    <label>Question ${questionCount}</label>
    <input type="number" name="points_${qId}" value="0" min="0" step="1"
           placeholder="points">
    <input type="hidden" name="qid_${qId}" value="${qId}">
    <button type="button" class="remove-question">Remove</button>
  `;

  row.querySelector('.remove-question').addEventListener('click', () => {
    row.remove();
  });

  pointsList.appendChild(row);
}

addQuestionBtn.addEventListener('click', addQuestionRow);

/**
 * Show a temporary message to the user.
 */
function showMessage(text, type = 'info') {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
  setTimeout(() => { messageEl.textContent = ''; }, 5000);
}

/**
 * Collect form data into an assignment params object.
 */
function collectFormData() {
  const formData = new FormData(form);

  const name = formData.get('name');
  const subject = formData.get('subject');
  const gradeLevel = formData.get('gradeLevel');
  const totalPointsPossible = Number(formData.get('totalPointsPossible'));
  const answerKeyTypeVal = formData.get('answerKeyType');

  const pointsPerQuestion = {};
  for (let i = 1; i <= questionCount; i += 1) {
    const qid = formData.get(`qid_${i}`);
    const points = Number(formData.get(`points_${i}`));
    if (qid) {
      pointsPerQuestion[qid] = points;
    }
  }

  let answerKeyPath = '';
  let answerKeyTextVal = formData.get('answerKeyText') || '';

  const file = formData.get('answerKeyFile');
  if (file && file instanceof File) {
    answerKeyPath = `local://${file.name}`;
  }

  const answerKeyBubbles = answerKeyTypeVal === 'bubble-sheet' ? {} : undefined;

  return {
    name,
    subject,
    gradeLevel,
    totalPointsPossible,
    pointsPerQuestion,
    answerKeyType: answerKeyTypeVal,
    answerKeyPath,
    answerKeyText: answerKeyTextVal,
    ...(answerKeyBubbles !== undefined ? { answerKeyBubbles } : {}),
  };
}

/**
 * Handle form submission.
 */
form.addEventListener('submit', (event) => {
  event.preventDefault();
  messageEl.textContent = '';

  const params = collectFormData();
  const { valid, errors } = validateAssignment(params);

  if (!valid) {
    showMessage(errors.join(' '), 'error');
    return;
  }

  const assignment = createAssignment(params);
  saveDraft({ ...assignment, type: 'assignment', status: 'pending' });

  showMessage(`Assignment "${assignment.name}" created. Next: capture student work.`, 'success');
  form.reset();
  pointsList.innerHTML = '';
  questionCount = 0;
});
