/**
 * Skorz — Assignment creation form handler
 *
 * Handles the Create Assignment form: collects metadata, points per question,
 * and answer key (text/image/PDF/bubble-sheet/Pedillion), validates via the
 * assignment model, and stores the assignment locally. Supports importing
 * Pedillion worksheets for grading with 10-point scoring (2 pts per question).
 * Integrates with Pacific Atlantic School Management System (PASMS).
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
const worksheetIdInput = document.getElementById('worksheetId');
const lookupWorksheetBtn = document.getElementById('lookupWorksheetIdBtn');
const worksheetInfo = document.getElementById('worksheetInfo');
const worksheetSubject = document.getElementById('worksheetSubject');
const worksheetPoints = document.getElementById('worksheetPoints');
const worksheetTypes = document.getElementById('worksheetTypes');

// Pedillion import state
let pedalionImportStatus = document.getElementById('pedalionStatus');
let pedalionFileInput = document.getElementById('pedalionFile');
let importPedalionBtn = document.getElementById('importPedalionBtn');

// School semester configuration (for PASMS grade organization)
let schoolSemesterConfig = {
  currentSemester: 'Fall 2026',
  currentGradingPeriod: 'Midterm',  // Midterm, 9-week, Final, Quarter
  semesterStartDate: '2026-08-15',
  semesterEndDate: '2026-12-15'
};

// Known worksheet ID → subject/points mapping
const worksheetDatabase = {
  // English worksheets
  'PED-ENG-prek-001': { subject: 'english', points: 10, questionTypes: ['short_answer', 'matching', 'ordering', 'multiple_choice', 'fill_in_blank'] },
  'PED-ENG-prek-002': { subject: 'english', points: 10, questionTypes: ['short_answer', 'matching', 'ordering', 'multiple_choice', 'fill_in_blank'] },
  // Math worksheets
  'PED-MATH-prek-001': { subject: 'math', points: 10, questionTypes: ['short_answer', 'matching', 'ordering', 'multiple_choice', 'fill_in_blank'] },
  'PED-MATH-k-001': { subject: 'math', points: 10, questionTypes: ['short_answer', 'matching', 'ordering', 'multiple_choice', 'fill_in_blank'] },
  // Keyboarding worksheets
  'PED-KEY-3-001': { subject: 'keyboarding', points: 10, questionTypes: ['short_answer', 'matching', 'ordering', 'multiple_choice', 'fill_in_blank'] },
  // Computer worksheets
  'PED-CODE-5-001': { subject: 'computer', points: 10, questionTypes: ['short_answer', 'matching', 'ordering', 'multiple_choice', 'fill_in_blank'] },
  // Default fallback
  default: { subject: 'english', points: 10, questionTypes: ['short_answer', 'matching', 'ordering', 'multiple_choice', 'fill_in_blank'] }
};

/**
 * Look up worksheet ID and populate form fields.
 */
function lookupWorksheetId() {
  const worksheetId = worksheetIdInput.value.trim();
  if (!worksheetId) {
    showMessage('Please enter a worksheet ID.', 'error');
    return;
  }

  // Look up in database
  let lookupResult = worksheetDatabase.default;
  if (worksheetDatabase[worksheetId]) {
    lookupResult = worksheetDatabase[worksheetId];
  } else {
    // Try partial match - extract subject and grade
    const match = worksheetId.match(/^PED-([A-Z]+)-(.+)-/);
    if (match) {
      const subjectCode = match[1].toLowerCase();
      const gradeInfo = match[2];
      // Create a basic lookup
      lookupResult = { subject: subjectCode, points: 10 };
    }
  }

  // Populate form fields
  document.getElementById('subject').value = lookupResult.subject;
  document.getElementById('totalPointsPossible').value = lookupResult.points;

  // Update question rows based on question types
  const questionTypes = lookupResult.questionTypes || [];
  const pointsList = document.getElementById('pointsList');
  pointsList.innerHTML = '';
  let questionCount = 0;

  for (let i = 0; i < questionTypes.length; i += 1) {
    questionCount += 1;
    const rowQId = `q${questionCount}`;

    const row = document.createElement('div');
    row.className = 'question-row';

    const questionLabel = document.createElement('label');
    questionLabel.textContent = `Question ${questionCount}`;
    questionLabel.htmlFor = `points-${rowQId}`;

    const pointsInput = document.createElement('input');
    pointsInput.id = `points-${rowQId}`;
    pointsInput.name = `points_${rowQId}`;
    pointsInput.type = 'number';
    pointsInput.value = 2;  // 2 points per question for 10-point total
    pointsInput.min = '0';
    pointsInput.step = 'any';
    pointsInput.placeholder = '2';

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'remove-question';
    removeButton.textContent = 'Remove';
    row.append(questionLabel, pointsInput, removeButton);

    removeButton.addEventListener('click', () => {
      row.remove();
    });

    pointsList.appendChild(row);
  }

  // Show worksheet info
  worksheetSubject.textContent = lookupResult.subject || '—';
  worksheetPoints.textContent = `${lookupResult.points} points (${lookupResult.questionTypes.length} questions)`;
  worksheetTypes.textContent = lookupResult.questionTypes
    ? lookupResult.questionTypes.join(', ')
    : '—';
  worksheetInfo.style.display = 'block';

  showMessage(`Worksheet ID "${worksheetId}" loaded successfully.`, 'success');
}

/**
 * Convert a Pedillion assignment to Skorz format.
 * Handles all Pedillion question types and maps to 10-point scoring.
 */
function convertPedillionToSkorz(pedalionAssignment) {
  // Build Skorz assignment structure
  const skorzAssignment = {
    id: String(pedalionAssignment.id || pedalionAssignment.assignment_number || '' + (Math.random() * 900000 + 100000).toString(36)),
    name: (pedalionAssignment.topic || 'Worksheet Assignment') + ' - ' + (pedalionAssignment.grade || 'Grade 3'),
    subject: 'english',  // Will be overridden by worksheet lookup
    gradeLevel: pedalionAssignment.grade || 'Grade 3',
    totalPointsPossible: 10,  // Fixed: 10 points per worksheet
    pointsPerQuestion: {
      q1: 2,
      q2: 2,
      q3: 2,
      q4: 2,
      q5: 2
    },
    answerKeyType: 'mixed',
    answerKeyText: '',
    answerKeyBubbles: {},
    answerKeyDetails: {},
    createdAt: new Date().toISOString()
  };

  // Process each question and build answer key
  const questionIds = ['q1', 'q2', 'q3', 'q4', 'q5'];
  const answerKeyParts = [];

  for (let idx = 0; idx < questionIds.length; idx += 1) {
    const qid = questionIds[idx];
    const q = pedalionAssignment.questions && pedalionAssignment.questions[qid] || {};
    const qtype = q.type || 'short_answer';

    // Multiple choice → bubble-sheet
    if (qtype === 'multiple_choice') {
      const options = q.options || [];
      let correct = (q.answer || 'A').toUpperCase();

      // Validate correct answer is among options
      const upperOptions = options.map(opt => opt.toUpperCase().trim());
      if (!upperOptions.includes(correct)) {
        correct = upperOptions[0] || 'A';
      }

      skorzAssignment.answerKeyBubbles[qid] = correct;
      skorzAssignment.answerKeyDetails[qid] = {
        type: 'bubble-sheet',
        options: options,
        correct: correct,
        points: 2,
        questionText: q.question || ''
      };
      answerKeyParts.push(`${qid}: ${correct}`);
    }
    // Short answer → text key
    else if (qtype === 'short_answer') {
      const answer = q.answer || '';
      skorzAssignment.answerKeyDetails[qid] = {
        type: 'text',
        questionText: q.question || '',
        answer: answer,
        points: 2
      };
      answerKeyParts.push(`${qid}: ${answer.substring(0, 20)}...`);
    }
    // Fill in blank → text key
    else if (qtype === 'fill_in_blank') {
      const answer = q.answer || '';
      skorzAssignment.answerKeyDetails[qid] = {
        type: 'text',
        questionText: q.question || '',
        answer: answer,
        points: 2
      };
      answerKeyParts.push(`${qid}: ${answer.substring(0, 20)}...`);
    }
    // Matching → text key
    else if (qtype === 'matching') {
      const choices = q.choices || [];
      const correctLetters = choices.slice(0, 3).map(c => c.letter || '').join('; ');
      skorzAssignment.answerKeyDetails[qid] = {
        type: 'text',
        questionText: q.question || '',
        answer: correctLetters,
        points: 2
      };
      answerKeyParts.push(`${qid}: ${choices.length} matching pairs`);
    }
    // Ordering → text key
    else if (qtype === 'ordering') {
      const items = q.items || [];
      const itemText = items.join(', ');
      skorzAssignment.answerKeyDetails[qid] = {
        type: 'text',
        questionText: q.question || '',
        answer: 'Order: ' + itemText,
        points: 2
      };
      answerKeyParts.push(`${qid}: ${items.length} items order`);
    }
    // Default: short answer text key
    else {
      const answer = q.answer || '';
      skorzAssignment.answerKeyDetails[qid] = {
        type: 'text',
        questionText: q.question || '',
        answer: answer,
        points: 2
      };
      answerKeyParts.push(`${qid}: ${answer.substring(0, 20)}...`);
    }
  }

  skorzAssignment.answerKeyText = answerKeyParts.join(' | ');
  return skorzAssignment;
}

/**
 * Collect form data into an assignment params object.
 */
function collectFormData() {
  const name = (document.getElementById('name')?.value || document.getElementById('assignmentName')?.value || '').trim();
  const subject = (document.getElementById('subject')?.value || '').trim();
  const gradeLevel = (document.getElementById('gradeLevel')?.value || '').trim();
  const totalPointsPossible = Number(document.getElementById('totalPointsPossible')?.value) || 0;
  const answerKeyTypeValue = (document.getElementById('answerKeyType')?.value || 'text').trim();
  const answerKeyTextValue = (document.getElementById('answerKeyText')?.value || '').trim();

  // Build points per question from rows; default to 10 x 1 if none.
  const rows = Array.from(pointsList.querySelectorAll('.question-row'));
  const pointsPerQuestion = {};
  const answerKeyBubbles = {};
  if (rows.length === 0) {
    const count = Math.max(1, Math.min(50, Math.round(totalPointsPossible) || 10));
    const per = totalPointsPossible > 0 ? (totalPointsPossible / count) : 1;
    for (let i = 1; i <= count; i++) {
      pointsPerQuestion[`q${i}`] = per;
    }
  } else {
    rows.forEach((row, idx) => {
      const qid = `q${idx + 1}`;
      const pointsInput = row.querySelector('input[type="number"]');
      pointsPerQuestion[qid] = Number(pointsInput?.value) || 0;
      const bubbleSelect = row.querySelector('select');
      if (bubbleSelect && bubbleSelect.value && /^[A-E]$/.test(bubbleSelect.value)) {
        answerKeyBubbles[qid] = bubbleSelect.value;
      }
    });
  }

  // Paired worksheet filenames (required). Prefer loaded pair; fall back to selected file basename.
  let pdfFilename = (form.dataset.pdfFilename || '').trim();
  let jsonFilename = (form.dataset.jsonFilename || '').trim();
  const selectedFile = answerKeyFile?.files?.[0];
  if (selectedFile?.name) {
    const base = selectedFile.name.replace(/\.[^.]+$/, '').trim();
    if (!pdfFilename && selectedFile.name.toLowerCase().endsWith('.pdf')) pdfFilename = base;
    if (!pdfFilename) pdfFilename = base;
    if (!jsonFilename) jsonFilename = base;
  }

  return {
    name,
    subject,
    gradeLevel,
    totalPointsPossible,
    pointsPerQuestion,
    answerKeyType: answerKeyTypeValue,
    answerKeyPath: '',
    answerKeyText: answerKeyTextValue,
    answerKeyBubbles,
    // Pedalion paired worksheet metadata (auto-filled when PDF+JSON pair loaded)
    pdfFilename,
    jsonFilename,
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
  // Preserve Pedalion worksheet link if loaded
  if (form.dataset.pedalionWorksheetId) {
    assignment.worksheetId = form.dataset.pedalionWorksheetId;
  }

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
  form.dataset.pdfFilename = '';
  form.dataset.jsonFilename = '';
  form.dataset.pedalionWorksheetId = '';
  updateAnswerKeyRequirements();
});

/**
 * Import a Pedillion worksheet and convert it to a Skorz assignment.
 * This function reads a Pedillion assignment JSON file and converts it
 * to Skorz format, populating the form fields.
 */
async function importPedillionAssignment() {
  const file = pedalionFileInput.files?.[0];
  if (!file) {
    showMessage('Please select a Pedillion assignment JSON file first.', 'error');
    return;
  }

  try {
    // Read and parse the Pedillion assignment file
    const text = await file.text();
    const pedalionAssignment = JSON.parse(text);

    // Show processing status
    pedalionImportStatus.textContent = 'Converting Pedillion assignment to Skorz format...';
    pedalionImportStatus.className = 'message info';

    // Convert using the converter function
    const skorzAssignment = convertPedillionToSkorz(pedalionAssignment);

    // Populate the form with converted data
    document.getElementById('assignmentName').value = skorzAssignment.name;
    document.getElementById('subject').value = skorzAssignment.subject;
    document.getElementById('gradeLevel').value = skorzAssignment.gradeLevel;
    document.getElementById('totalPointsPossible').value = skorzAssignment.totalPointsPossible;

    // Update points per question and add question rows
    const pointsList = document.getElementById('pointsList');
    pointsList.innerHTML = '';
    questionCount = 0;

    // Add question rows based on answer key details
    const answerKeyDetails = skorzAssignment.answerKeyDetails || {};
    const questionIds = Object.keys(answerKeyDetails).sort();

    for (let i = 0; i < questionIds.length; i += 1) {
      const qid = questionIds[i];
      const details = answerKeyDetails[qid];

      questionCount += 1;
      const rowQId = `q${questionCount}`;

      // Add row
      const row = document.createElement('div');
      row.className = 'question-row';

      const questionLabel = document.createElement('label');
      questionLabel.textContent = `Question ${questionCount}`;
      questionLabel.htmlFor = `points-${rowQId}`;

      const pointsInput = document.createElement('input');
      pointsInput.id = `points-${rowQId}`;
      pointsInput.name = `points_${rowQId}`;
      pointsInput.type = 'number';
      pointsInput.value = details.points || 2;
      pointsInput.min = '0';
      pointsInput.step = 'any';

      // Add key bubble selector if bubble-sheet type
      if (details.type === 'bubble-sheet') {
        const keyBubbleLabel = document.createElement('label');
        keyBubbleLabel.className = 'key-bubble-label visually-hidden';
        keyBubbleLabel.htmlFor = `key-bubble-${rowQId}`;
        keyBubbleLabel.textContent = `Answer-key bubble for question ${questionCount}`;

        const keyBubbleSelect = document.createElement('select');
        keyBubbleSelect.id = `key-bubble-${rowQId}`;
        keyBubbleSelect.name = `keyBubble_${rowQId}`;
        keyBubbleSelect.className = 'key-bubble-select';

        const bubbleOptions = ['', 'Key bubble', 'A', 'B', 'C', 'D', 'E'];
        bubbleOptions.forEach((choice) => {
          const option = document.createElement('option');
          option.value = choice;
          option.textContent = choice;
          if (choice === details.correct) {
            option.selected = true;
          }
          keyBubbleSelect.appendChild(option);
        });
        row.append(questionLabel, pointsInput, keyBubbleLabel, keyBubbleSelect);
      } else {
        row.append(questionLabel, pointsInput);
      }

      // Add remove button
      const removeButton = document.createElement('button');
      removeButton.type = 'button';
      removeButton.className = 'remove-question';
      removeButton.textContent = 'Remove';
      row.appendChild(removeButton);

      removeButton.addEventListener('click', () => {
        row.remove();
      });

      pointsList.appendChild(row);
    }

    // Populate answer key type and text
    document.getElementById('answerKeyType').value = skorzAssignment.answerKeyType;

    // Show/hide answer key fields based on type
    updateAnswerKeyRequirements();

    // Set answer key text if available
    const answerKeyTextArea = document.getElementById('answerKeyText');
    if (skorzAssignment.answerKeyText) {
      answerKeyTextArea.value = skorzAssignment.answerKeyText;
    }

    // Set answer key bubbles if bubble-sheet
    const answerKeyBubbles = skorzAssignment.answerKeyBubbles || {};
    for (const [qid, bubble] of Object.entries(answerKeyBubbles)) {
      const bubbleSelect = document.querySelector(`select[id="key-bubble-${qid}"]`);
      if (bubbleSelect) {
        bubbleSelect.value = bubble;
      }
    }

    pedalionImportStatus.textContent = 'Pedillion assignment converted successfully! Review and submit the assignment.';
    pedalionImportStatus.className = 'message success';

  } catch (err) {
    console.error('Pedillion import error:', err);
    pedalionImportStatus.textContent = `Error converting assignment: ${err.message}`;
    pedalionImportStatus.className = 'message error';
  }
}

/**
 * Show a temporary message to the user.
 */
function showMessage(text, type = 'info') {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
  setTimeout(() => { messageEl.textContent = ''; }, 5000);
}

// Expose showMessage to inline page scripts (the HTML has inline handlers
// that call showMessage without importing this module).
window.showMessage = showMessage;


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

// Worksheet ID lookup button
lookupWorksheetBtn.addEventListener('click', lookupWorksheetId);

// Add a question row manually (used when the teacher builds a key by hand).
function addQuestionRow(defaultPoints = 1) {
  const row = document.createElement('div');
  row.className = 'question-row';

  const count = pointsList.querySelectorAll('.question-row').length + 1;
  const rowQId = `q${count}`;

  const questionLabel = document.createElement('label');
  questionLabel.textContent = `Question ${count}`;
  questionLabel.htmlFor = `points-${rowQId}`;

  const pointsInput = document.createElement('input');
  pointsInput.id = `points-${rowQId}`;
  pointsInput.name = `points_${rowQId}`;
  pointsInput.type = 'number';
  pointsInput.value = String(defaultPoints);
  pointsInput.min = '0';
  pointsInput.step = 'any';
  pointsInput.placeholder = '1';

  const removeButton = document.createElement('button');
  removeButton.type = 'button';
  removeButton.className = 'remove-question';
  removeButton.textContent = 'Remove';
  removeButton.addEventListener('click', () => row.remove());

  // Bubble-sheet key selector (shown only when answerKeyType is bubble-sheet)
  const keyBubbleLabel = document.createElement('label');
  keyBubbleLabel.className = 'key-bubble-label';
  keyBubbleLabel.textContent = 'Correct bubble';
  keyBubbleLabel.htmlFor = `key-bubble-${rowQId}`;
  keyBubbleLabel.hidden = answerKeyType.value !== 'bubble-sheet';

  const keyBubbleSelect = document.createElement('select');
  keyBubbleSelect.id = `key-bubble-${rowQId}`;
  keyBubbleSelect.name = `keyBubble_${rowQId}`;
  keyBubbleSelect.className = 'key-bubble-select';
  keyBubbleSelect.hidden = answerKeyType.value !== 'bubble-sheet';
  keyBubbleSelect.required = answerKeyType.value === 'bubble-sheet';
  ['', 'A', 'B', 'C', 'D', 'E'].forEach((choice) => {
    const option = document.createElement('option');
    option.value = choice;
    option.textContent = choice === '' ? 'Key bubble' : choice;
    keyBubbleSelect.appendChild(option);
  });

  row.append(questionLabel, pointsInput, keyBubbleLabel, keyBubbleSelect, removeButton);
  pointsList.appendChild(row);
}

if (addQuestionBtn) {
  addQuestionBtn.addEventListener('click', () => addQuestionRow(1));
}

// Wire Pedillion import button (reads the selected JSON and fills the form).
if (importPedalionBtn) {
  importPedalionBtn.addEventListener('click', () => { void importPedillionAssignment(); });
}
// --- Pedalion worksheet PDF+JSON auto-load (Electron) ---
async function tryLoadPedalionWorksheetPair(file) {
  if (!file || !file.name || !file.name.toLowerCase().endsWith('.pdf')) return;
  const api = window.skorzApi;
  if (!api?.loadWorksheetPair || !file.path) return; // Electron path required
  try {
    const res = await api.loadWorksheetPair({ pdfPath: file.path });
    if (!res?.ok || !res.assignmentSeed) {
      if (res?.error) console.warn('Worksheet pair not loaded:', res.error);
      return;
    }
    const seed = res.assignmentSeed;
    const nameEl = document.getElementById('name') || document.getElementById('assignmentName');
    const subjectEl = document.getElementById('subject');
    const gradeEl = document.getElementById('gradeLevel');
    const totalEl = document.getElementById('totalPointsPossible');
    const typeEl = document.getElementById('assignmentType');
    if (nameEl && !nameEl.value) nameEl.value = seed.name || '';
    if (subjectEl && seed.subject) subjectEl.value = String(seed.subject).toLowerCase();
    if (gradeEl && seed.gradeLevel != null) gradeEl.value = String(seed.gradeLevel);
    if (totalEl && seed.totalPointsPossible != null) totalEl.value = String(seed.totalPointsPossible);
    if (typeEl && seed.assignmentType) typeEl.value = seed.assignmentType;
    // Store paired filenames for save/validation
    form.dataset.pdfFilename = seed.pdfFilename || '';
    form.dataset.jsonFilename = seed.jsonFilename || '';
    form.dataset.pedalionWorksheetId = seed.pedalion?.worksheet_id || '';
    // Prefill answer key text (teacher-only form field) when empty
    if (answerKeyType && answerKeyType.value === 'text' && seed.answerKeyText && answerKeyText && !answerKeyText.value) {
      answerKeyText.value = seed.answerKeyText;
    }
    if (typeof showMessage === 'function') {
      showMessage(`Loaded Pedalion worksheet metadata: ${seed.name} (${seed.subject}, Grade ${seed.gradeLevel}).`, 'success');
    }
  } catch (err) {
    console.warn('Worksheet pair load failed:', err);
  }
}

if (answerKeyFile) {
  answerKeyFile.addEventListener('change', () => {
    const file = answerKeyFile.files?.[0];
    void tryLoadPedalionWorksheetPair(file);
  });
}
