/**
 * Skorz — Assignment creation form handler
 *
 * Handles the Create Assignment form: collects metadata, points per question,
 * and answer key (text/image/PDF/bubble-sheet), validates via the assignment
 * model, and stores the assignment locally.
 */

import { createAssignment, validateAssignment } from '../src/assignment.mjs';
import { saveDraft } from '../src/draft-store.mjs';
import { saveLocalBlob } from '../src/blob-store.mjs';

const form = document.getElementById('assignmentForm');
const pointsList = document.getElementById('pointsList');
const addQuestionBtn = document.getElementById('addQuestion');
const answerKeyType = document.getElementById('answerKeyType');
const answerKeyFile = document.getElementById('answerKeyFile');
const answerKeyText = document.getElementById('answerKeyText');
const answerKeyTextLabel = document.getElementById('answerKeyTextLabel');
const answerKeyFileHelp = document.getElementById('answerKeyFileHelp');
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
    const questionLabel = document.createElement('label');
    questionLabel.textContent = `Question ${questionCount}`;
    questionLabel.htmlFor = `points-${qId}`;
    const pointsInput = document.createElement('input');
    pointsInput.id = `points-${qId}`;
    pointsInput.name = `points_${qId}`;
    pointsInput.type = 'number';
    pointsInput.value = '0';
    pointsInput.min = '0';
    pointsInput.step = 'any';
    pointsInput.placeholder = 'points';
    const keyBubbleLabel = document.createElement('label');
    keyBubbleLabel.className = 'key-bubble-label visually-hidden';
    keyBubbleLabel.htmlFor = `key-bubble-${qId}`;
    keyBubbleLabel.textContent = `Answer-key bubble for question ${questionCount}`;
    const keyBubbleSelect = document.createElement('select');
    keyBubbleSelect.id = `key-bubble-${qId}`;
    keyBubbleSelect.name = `keyBubble_${qId}`;
    keyBubbleSelect.className = 'key-bubble-select';
    const keyOptions = [['', 'Key bubble'], ...['A', 'B', 'C', 'D', 'E'].map((choice) => [choice, choice])];
    keyOptions.forEach(([value, label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      keyBubbleSelect.appendChild(option);
    });
    const questionIdInput = document.createElement('input');
    questionIdInput.type = 'hidden';
    questionIdInput.name = `qid_${qId}`;
    questionIdInput.value = qId;
    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'remove-question';
    removeButton.textContent = 'Remove';
    row.append(questionLabel, pointsInput, keyBubbleLabel, keyBubbleSelect, questionIdInput, removeButton);

    removeButton.addEventListener('click', () => {
    row.remove();
  });

  pointsList.appendChild(row);
}

addQuestionBtn.addEventListener('click', addQuestionRow);

/** Keep the selected answer-key source and its requirement in sync. */
function updateAnswerKeyRequirements() {
  const isText = answerKeyType.value === 'text';
  const isBubbleSheet = answerKeyType.value === 'bubble-sheet';
  answerKeyFile.required = !isText && !isBubbleSheet;
  answerKeyText.required = isText;
  document.querySelectorAll('.key-bubble-label, .key-bubble-select').forEach((field) => {
    field.hidden = !isBubbleSheet;
    field.required = isBubbleSheet && field.classList.contains('key-bubble-select');
  });
  answerKeyText.hidden = isBubbleSheet;
  answerKeyTextLabel.hidden = isBubbleSheet;
  answerKeyFileHelp.textContent = isText
    ? 'Type the correct answers below, or attach a text file.'
    : isBubbleSheet
      ? 'Choose the correct A–E bubble for every question. You may attach the filled key sheet for reference.'
      : 'Choose an answer-key file. The file is stored locally on this device.';
}

answerKeyType.addEventListener('change', updateAnswerKeyRequirements);
updateAnswerKeyRequirements();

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
  if (answerKeyBubbles) {
    for (const qid of Object.keys(pointsPerQuestion)) {
      answerKeyBubbles[qid] = formData.get(`keyBubble_${qid}`) || '';
    }
  }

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
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  messageEl.textContent = '';

  const params = collectFormData();
  const file = answerKeyFile.files?.[0];
  if (file && params.answerKeyType === 'text' && !String(params.answerKeyText).trim()) {
    params.answerKeyText = await file.text();
  }
  const { valid, errors } = validateAssignment(params);

  if (!valid) {
    showMessage(errors.join(' '), 'error');
    return;
  }

  const assignment = createAssignment(params);
  if (file) {
    try {
      await saveLocalBlob('answer-key', assignment.id, file);
      assignment.answerKeyPath = `indexeddb://answer-key/${assignment.id}`;
    } catch (err) {
      showMessage(`Could not save the answer key on this device: ${err.message}`, 'error');
      answerKeyFile.focus();
      return;
    }
  }
  try {
    saveDraft({ ...assignment, type: 'assignment', status: 'pending' });
  } catch (err) {
    showMessage(`Assignment was not saved: ${err.message}`, 'error');
    return;
  }

  showMessage(`Assignment "${assignment.name}" created. Next: capture student work.`, 'success');
  form.reset();
  pointsList.innerHTML = '';
  questionCount = 0;
  updateAnswerKeyRequirements();
});
