/**
 * Skorz — Review & confirm grade
 *
 * Loads the captured media record and assignment, lets the teacher review
 * the proposed score, edit per-question comments, and confirm. On confirm,
 * saves the confirmed result to the local draft store.
 */

import { getDrafts, saveDraft } from '../src/draft-store.mjs';
import { getMediaRecord } from '../src/media-store.mjs';
import { gradeFromRaw, gradeWithRubric } from '../src/grading.mjs';
import { getLocalBlob } from '../src/blob-store.mjs';
import { createProposal } from '../src/proposal.mjs';
import { isKnownAssignment } from '../src/ai-writing.mjs';
import { isOpenMathAssignment } from '../src/open-math.mjs';
import { readBubbleSheetMedia } from './scantron-reader.mjs';
import { mapScantronReadingToQuestion } from '../src/scantron-review.mjs';
import { getPasmsLink, savePasmsLink, hydratePasmsLinkSecure, getOutbox, connectPasms, disconnectPasms, syncPending, enqueueAndSyncConfirmedResult } from './pasms-sync.js';

const form = document.getElementById('reviewForm');
const loading = document.getElementById('loading');
const messageEl = document.getElementById('message');
const questionBreakdown = document.getElementById('questionBreakdown');
const incorrectNotesEl = document.getElementById('incorrectNotes');
const workPreview = document.getElementById('workPreview');
const answerKeyPreview = document.getElementById('answerKeyPreview');
const gradingModeNotice = document.getElementById('gradingModeNotice');
const needsReviewSummary = document.getElementById('needsReviewSummary');
const aiGradeBtn = document.getElementById('aiGradeBtn');
const aiWritingGradeBtn = document.getElementById('aiWritingGradeBtn');
const aiOpenMathGradeBtn = document.getElementById('aiOpenMathGradeBtn');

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

// Expose showMessage to inline page scripts (the HTML has inline handlers
// that call showMessage without importing this module).
window.showMessage = showMessage;


/**
 * Render the per-question breakdown inputs.
 */
function renderBreakdown(pointsPerQuestion, existingPerQuestion = {}) {
  questionBreakdown.innerHTML = '';
  const ids = Object.keys(pointsPerQuestion);
  ids.forEach((qId, index) => {
    const pointsPossible = pointsPerQuestion[qId] || 0;
    const existing = existingPerQuestion[qId] || { correct: null, points: 0, comment: '' };
    const isBubbleSheet = currentAssignment.answerKeyType === 'bubble-sheet';

    const row = document.createElement('div');
    row.className = 'review-question-row';
    const pointsId = `question-points-${index + 1}`;
    const correctnessId = `question-correct-${index + 1}`;
    const commentId = `question-comment-${index + 1}`;
    const wrongAnswerId = `student-answer-${index + 1}`;
    const correctAnswerId = `key-answer-${index + 1}`;
    const detectionId = `bubble-detection-${index + 1}`;
    const questionLabel = document.createElement('label');
    questionLabel.className = 'question-label';
    questionLabel.htmlFor = pointsId;
    questionLabel.textContent = qId;
    const pointsInput = document.createElement('input');
    pointsInput.id = pointsId;
    pointsInput.name = `points_${qId}`;
    pointsInput.type = 'number';
    pointsInput.value = String(existing.points ?? 0);
    pointsInput.min = '0';
    pointsInput.max = String(pointsPossible);
    pointsInput.step = 'any';
    pointsInput.className = 'question-points';
    const bubbleLabel = document.createElement('label');
    const bubbleId = `student-bubble-${index + 1}`;
    bubbleLabel.htmlFor = bubbleId;
    bubbleLabel.textContent = `Student bubble for ${qId}`;
    bubbleLabel.hidden = !isBubbleSheet;
    const bubbleSelect = document.createElement('select');
    bubbleSelect.id = bubbleId;
    bubbleSelect.name = `studentBubble_${qId}`;
    bubbleSelect.className = 'student-bubble-select';
    bubbleSelect.hidden = !isBubbleSheet;
    const bubbleOptions = [
      ['__unreviewed__', 'Read bubble…'],
      ['', 'No bubble'],
      ...['A', 'B', 'C', 'D', 'E'].map((choice) => [choice, choice]),
      ['multiple', 'Multiple bubbles'],
    ];
    bubbleOptions.forEach(([value, label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      bubbleSelect.appendChild(option);
    });
    const keyBubbleText = document.createElement('span');
    keyBubbleText.className = 'key-bubble-value';
    keyBubbleText.textContent = isBubbleSheet ? `Key: ${currentAssignment.answerKeyBubbles[qId]}` : '';
    keyBubbleText.hidden = !isBubbleSheet;
    const detectionBadge = document.createElement('span');
    detectionBadge.id = detectionId;
    detectionBadge.className = 'bubble-detection-badge';
    detectionBadge.hidden = !isBubbleSheet;
    const possibleText = document.createElement('span');
    possibleText.textContent = `of ${pointsPossible}`;
    const correctness = document.createElement('select');
    correctness.id = correctnessId;
    correctness.name = `correct_${qId}`;
    correctness.className = 'question-correct';
    correctness.required = true;
    const correctnessLabel = document.createElement('label');
    correctnessLabel.htmlFor = correctnessId;
    correctnessLabel.textContent = `Result for ${qId}`;
    correctnessLabel.className = 'visually-hidden';
    for (const [value, label] of [['', 'Choose result'], ['true', 'Correct'], ['false', 'Incorrect']]) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      option.selected = String(existing.correct) === value;
      correctness.appendChild(option);
    }
    correctness.addEventListener('change', () => {
      updateAnswerRequirements();
      if (correctness.value === 'true') {
        pointsInput.value = String(pointsPossible);
      } else if (correctness.value === 'false' && Number(pointsInput.value) === Number(pointsPossible)) {
        pointsInput.value = '0';
      }
      pointsInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const commentLabel = document.createElement('label');
    commentLabel.htmlFor = commentId;
    commentLabel.textContent = `Comment for ${qId}`;
    commentLabel.className = 'visually-hidden';
    const commentInput = document.createElement('input');
    commentInput.id = commentId;
    commentInput.name = `comment_${qId}`;
    commentInput.type = 'text';
    commentInput.value = existing.comment || '';
    commentInput.placeholder = 'Comment';
    commentInput.className = 'question-comment';
    const wrongAnswerLabel = document.createElement('label');
    wrongAnswerLabel.htmlFor = wrongAnswerId;
    wrongAnswerLabel.textContent = `Student answer for ${qId}`;
    wrongAnswerLabel.className = 'visually-hidden';
    const wrongAnswerInput = document.createElement('input');
    wrongAnswerInput.id = wrongAnswerId;
    wrongAnswerInput.name = `wrong_${qId}`;
    wrongAnswerInput.type = 'text';
    wrongAnswerInput.placeholder = 'Student answer';
    wrongAnswerInput.className = 'question-answer';
    wrongAnswerInput.value = existing.wrongAnswer || '';
    const correctAnswerLabel = document.createElement('label');
    correctAnswerLabel.htmlFor = correctAnswerId;
    correctAnswerLabel.textContent = `Correct answer for ${qId}`;
    correctAnswerLabel.className = 'visually-hidden';
    const correctAnswerInput = document.createElement('input');
    correctAnswerInput.id = correctAnswerId;
    correctAnswerInput.name = `key_${qId}`;
    correctAnswerInput.type = 'text';
    correctAnswerInput.placeholder = 'Correct answer';
    correctAnswerInput.className = 'question-answer';
    correctAnswerInput.value = existing.correctAnswer || '';
    const updateAnswerRequirements = () => {
      const isIncorrect = correctness.value === 'false';
      wrongAnswerInput.required = isIncorrect;
      correctAnswerInput.required = isIncorrect;
    };
    updateAnswerRequirements();
    bubbleSelect.addEventListener('change', () => {
      if (bubbleSelect.value === '__unreviewed__') return;
      const proposal = createProposal({
        assignment: currentAssignment,
        mediaRecord: currentMedia,
        studentBubbles: { [qId]: bubbleSelect.value },
      });
      const question = proposal.perQuestion[qId];
      correctness.value = String(question.correct);
      pointsInput.value = String(question.points);
      wrongAnswerInput.value = bubbleSelect.value === ''
        ? 'No answer'
        : bubbleSelect.value === 'multiple'
          ? 'Multiple bubbles marked'
          : bubbleSelect.value;
      correctAnswerInput.value = question.keyBubble;
      updateAnswerRequirements();
      detectionBadge.textContent = 'Teacher selected';
      detectionBadge.className = 'bubble-detection-badge teacher-selected';
      pointsInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    row.append(questionLabel, pointsInput, possibleText, correctnessLabel, correctness,
      bubbleLabel, bubbleSelect, keyBubbleText, detectionBadge,
      commentLabel, commentInput, wrongAnswerLabel, wrongAnswerInput, correctAnswerLabel, correctAnswerInput);

    questionBreakdown.appendChild(row);
  });
}

/**
 * Update the needs-review summary for bubble-sheet grading.
 */
function updateNeedsReviewSummary() {
  if (!needsReviewSummary || !currentAssignment || currentAssignment.answerKeyType !== 'bubble-sheet') return;
  const ids = Object.keys(currentAssignment.pointsPerQuestion || {});
  const unread = ids.filter((qId) => {
    const sel = questionBreakdown.querySelector(`[name="studentBubble_${CSS.escape(qId)}"]`);
    return sel && sel.value === '__unreviewed__';
  });
  if (unread.length === 0) {
    needsReviewSummary.hidden = true;
    needsReviewSummary.textContent = '';
    needsReviewSummary.className = 'notice';
    return;
  }
  needsReviewSummary.hidden = false;
  needsReviewSummary.className = 'notice needs-review-notice';
  needsReviewSummary.textContent = `Needs review: ${unread.length} question${unread.length === 1 ? '' : 's'} (${unread.join(', ')}). Select the detected bubble before confirming.`;
}

/**
 * Recompute score display from current inputs.
 */
function updateScoreDisplay() {
  updateNeedsReviewSummary();
  const pointsPossible = Number(document.getElementById('totalPointsHidden')?.value)
    || Number(currentAssignment.totalPointsPossible) || 0;
  const formData = new FormData(form);
  let pointsEarned = 0;

  const ids = Object.keys(currentAssignment.pointsPerQuestion || {});
  if (currentAssignment.answerKeyType === 'bubble-sheet') {
    const unreadQuestion = ids.find((qId) => formData.get(`studentBubble_${qId}`) === '__unreviewed__');
    if (unreadQuestion) {
      confirmedScoreInput.value = '';
      reviewScoreDisplay.textContent = `Read student bubble for ${unreadQuestion}`;
      reviewPercent.textContent = '—';
      reviewLetter.textContent = '—';
      reviewPassed.textContent = '—';
      renderIncorrectNotes(ids, formData);
      return;
    }
  }
  let invalidQuestion = '';
  ids.forEach((qId) => {
    const rawPoints = formData.get(`points_${qId}`);
    const points = rawPoints === '' ? 0 : Number(rawPoints);
    const maxPoints = Number(currentAssignment.pointsPerQuestion[qId]) || 0;
    if (!Number.isFinite(points) || points < 0 || points > maxPoints) {
      invalidQuestion = qId;
      return;
    }
    pointsEarned += points;
  });

  if (invalidQuestion) {
    confirmedScoreInput.value = '';
    reviewScoreDisplay.textContent = 'Check question points';
    reviewPercent.textContent = '—';
    reviewLetter.textContent = '—';
    reviewPassed.textContent = '—';
    showMessage(`Enter a value from 0 to ${currentAssignment.pointsPerQuestion[invalidQuestion]} for ${invalidQuestion}.`, 'error');
    return;
  }

  confirmedScoreInput.value = pointsEarned;

  reviewScoreDisplay.textContent = `${pointsEarned} / ${pointsPossible}`;
  if (pointsEarned > pointsPossible) {
    reviewPercent.textContent = '—';
    reviewLetter.textContent = '—';
    reviewPassed.textContent = '—';
    reviewLetter.style.color = '';
    showMessage(`Question points total ${pointsEarned}, above the assignment total ${pointsPossible}. Adjust the breakdown.`, 'error');
    renderIncorrectNotes(ids, formData);
    return;
  }
  // Derive the full grading result (percent/letter/pass plus Pedalion rubric
  // integration: rubric_level, rubric_label, bloom_level, formative_checks).
  const totalPossible = pointsPossible || 1;
  const result = gradeWithRubric({
    pointsEarned,
    totalPointsPossible: totalPossible,
    assignmentType: currentAssignment && currentAssignment.assignmentType ? currentAssignment.assignmentType : 'general',
    difficultyColor: currentAssignment && currentAssignment.difficultyColor ? currentAssignment.difficultyColor : '#18C96B',
    bloomLevelOverride: Array.isArray(currentAssignment && currentAssignment.bloomLevel) ? currentAssignment.bloomLevel : undefined,
    formativeChecksOverride: currentAssignment && currentAssignment.formativeChecks !== undefined && currentAssignment.formativeChecks !== null ? currentAssignment.formativeChecks : undefined,
  });
  reviewPercent.textContent = result.percent;
  reviewLetter.textContent = result.letter;
  reviewPassed.textContent = result.passed ? 'Yes' : 'No';

  // Color the letter
  reviewLetter.style.color = result.passed ? 'var(--success)' : 'var(--danger)';

  // Display rubric feedback (Pedalion 4-level scale)
  const rubricLevelEl = document.getElementById('reviewRubricLevel');
  const rubricLabelEl = document.getElementById('reviewRubricLabel');
  if (rubricLevelEl) {
    rubricLevelEl.textContent = result.rubric_level !== undefined ? String(result.rubric_level) : '';
  }
  if (rubricLabelEl) {
    rubricLabelEl.textContent = result.rubric_label || '';
  }

  // Display Bloom's taxonomy levels
  const bloomEl = document.getElementById('reviewBloomLevel');
  if (bloomEl) {
    const bloomLevelStr = Array.isArray(result.bloom_level) ? result.bloom_level.join(' > ') : '';
    bloomEl.textContent = bloomLevelStr || '—';
  }

  // Display formative checks count
  const formativeEl = document.getElementById('reviewFormativeChecks');
  if (formativeEl) {
    formativeEl.textContent = result.formative_checks !== undefined && result.formative_checks !== null ? String(result.formative_checks) : '—';
  }

  // Update incorrect notes preview
  renderIncorrectNotes(ids, formData);
}

/**
 * Render incorrect answers preview.
 */
function renderIncorrectNotes(questionIds, formData) {
  incorrectNotesEl.innerHTML = '';
  let hasIncorrect = false;
  let hasUnreviewed = false;

  questionIds.forEach((qId) => {
    const result = formData.get(`correct_${qId}`);
    const correct = result === 'true';
    const comment = formData.get(`comment_${qId}`) || '';
    if (result === '') {
      hasUnreviewed = true;
    } else if (!correct) {
      hasIncorrect = true;
      const p = document.createElement('p');
      p.style.fontSize = '0.9rem';
      p.style.margin = '0.25rem 0';
      const question = document.createElement('strong');
      question.textContent = `${qId}: `;
      const answerDetails = `Student: ${formData.get(`wrong_${qId}`) || 'not entered'}; ` +
        `key: ${formData.get(`key_${qId}`) || 'not entered'}; ${comment || 'No comment'}`;
      p.append(question, document.createTextNode(`Incorrect — ${answerDetails}`));
      incorrectNotesEl.appendChild(p);
    }
  });

  if (hasUnreviewed) {
    const note = document.createElement('p');
    note.textContent = 'Choose Correct or Incorrect for every question after reviewing the work.';
    incorrectNotesEl.appendChild(note);
  } else if (!hasIncorrect) {
    incorrectNotesEl.innerHTML = '<p class="all-correct-note">No incorrect answers — perfect score!</p>';
  }
}

/**
 * Load assignment and media record from session storage.
 */
async function refreshPasmsStatus() {
  const el = document.getElementById('pasmsStatus');
  if (!el) return;
  const link = await getPasmsLink();
  const outbox = await getOutbox();
  const pending = outbox.filter(i => i.status !== 'synced').length;
  const linked = Boolean(link.enabled && link.pasms_user_id);
  el.textContent = `${linked ? 'Linked' : 'Not linked'}${link.pasms_email ? ` (${link.pasms_email})` : ''} · pending ${pending}${link.lastError ? ` · error: ${link.lastError}` : ''}`;
}

async function initPasmsPanel() {
  const link = await getPasmsLink();
  const set = (id, val) => { const el = document.getElementById(id); if (el && val != null && el.value === '') el.value = val; };
  set('pasmsApiKey', link.apiKey || '');
  set('pasmsAuthDomain', link.authDomain || '');
  set('pasmsProjectId', link.projectId || '');
  set('pasmsEmail', link.pasms_email || '');
  set('pasmsStudentId', link.student_id || '');
  set('pasmsSchoolId', link.school_id || '');
  set('pasmsTerm', link.term || '');
  await refreshPasmsStatus();

  document.getElementById('pasmsSaveBtn')?.addEventListener('click', async () => {
    const current = await getPasmsLink();
    const next = {
      ...current,
      enabled: current.enabled || false,
      apiKey: document.getElementById('pasmsApiKey').value.trim(),
      authDomain: document.getElementById('pasmsAuthDomain').value.trim(),
      projectId: document.getElementById('pasmsProjectId').value.trim(),
      student_id: document.getElementById('pasmsStudentId').value.trim() || null,
      school_id: document.getElementById('pasmsSchoolId').value.trim() || null,
      term: document.getElementById('pasmsTerm').value.trim() || null
    };
    await savePasmsLink(next);
    await refreshPasmsStatus();
    showMessage('PASMS settings saved locally.', 'info');
  });

  document.getElementById('pasmsConnectBtn')?.addEventListener('click', async () => {
    try {
      const current = await getPasmsLink();
      const next = {
        ...current,
        apiKey: document.getElementById('pasmsApiKey').value.trim(),
        authDomain: document.getElementById('pasmsAuthDomain').value.trim(),
        projectId: document.getElementById('pasmsProjectId').value.trim(),
        student_id: document.getElementById('pasmsStudentId').value.trim() || null,
        school_id: document.getElementById('pasmsSchoolId').value.trim() || null,
        term: document.getElementById('pasmsTerm').value.trim() || null
      };
      const email = document.getElementById('pasmsEmail').value.trim();
      const password = document.getElementById('pasmsPassword').value;
      await connectPasms(next, email, password);
      const pw = document.getElementById('pasmsPassword'); if (pw) pw.value = '';
      await refreshPasmsStatus();
      showMessage('PASMS account connected.', 'success');
    } catch (err) {
      showMessage(`PASMS connect failed: ${err.message}`, 'error');
      await refreshPasmsStatus();
    }
  });

  document.getElementById('pasmsDisconnectBtn')?.addEventListener('click', async () => {
    await disconnectPasms();
    refreshPasmsStatus();
    showMessage('PASMS disconnected.', 'info');
  });

  document.getElementById('pasmsSyncNowBtn')?.addEventListener('click', async () => {
    try {
      const res = await syncPending(await getPasmsLink());
      refreshPasmsStatus();
      if (res.skipped) showMessage('PASMS sync skipped (not connected or not signed in).', 'info');
      else showMessage(`PASMS sync: ${res.syncedIds.length} synced, ${res.failed.length} failed.`, res.failed.length ? 'error' : 'success');
    } catch (err) {
      showMessage(`PASMS sync failed: ${err.message}`, 'error');
      refreshPasmsStatus();
    }
  });
}

async function load() {
  loading.style.display = 'block';
  // Prefer Electron safeStorage for PASMS secrets when available.
  try { await hydratePasmsLinkSecure(); } catch { /* localStorage fallback */ }
  const assignmentId = sessionStorage.getItem('skorz_current_assignment_id');
  const mediaId = sessionStorage.getItem('skorz_current_media_id');

  if (!assignmentId || !mediaId) {
    showMessage(window.tSkorz ? window.tSkorz('msg.noAssignment','No assignment or media found. Please start from capture.') : 'No assignment or media found. Please start from capture.', 'error');
    loading.style.display = 'none';
    return;
  }

  // Find assignment in drafts
  try {
    const drafts = getDrafts();
    currentAssignment = drafts.find((d) => d.id === assignmentId && d.type === 'assignment');
    currentMedia = getMediaRecord(mediaId);
  } catch (err) {
    showMessage(`Saved grading data is unavailable: ${err.message}`, 'error');
    loading.style.display = 'none';
    return;
  }

  if (!currentAssignment) {
    showMessage('Assignment not found.', 'error');
    loading.style.display = 'none';
    return;
  }
  if (!currentMedia || currentMedia.assignmentId !== currentAssignment.id) {
    showMessage('Captured student work was not found for this assignment.', 'error');
    loading.style.display = 'none';
    return;
  }

  let workBlob;
  try {
    workBlob = await getLocalBlob('media', currentMedia.id);
    if (!workBlob) throw new Error('The saved photo or video is missing. Capture the work again.');
    const mediaUrl = URL.createObjectURL(workBlob);
    const workElement = document.createElement(currentMedia.type === 'video' ? 'video' : 'img');
    workElement.src = mediaUrl;
    if (currentMedia.type === 'video') workElement.controls = true;
    else workElement.alt = `Captured work for ${currentMedia.studentName}`;
    workPreview.appendChild(workElement);
    if (String(currentAssignment.answerKeyText || '').trim()) {
      const keyText = document.createElement('pre');
      keyText.className = 'answer-key-text';
      keyText.textContent = currentAssignment.answerKeyText;
      answerKeyPreview.appendChild(keyText);
    } else {
      const keyBlob = await getLocalBlob('answer-key', currentAssignment.id);
      if (!keyBlob) throw new Error('The saved answer key is missing. Recreate the assignment with its key attached.');
      const keyUrl = URL.createObjectURL(keyBlob);
      if (keyBlob.type.startsWith('image/')) {
        const keyImage = document.createElement('img');
        keyImage.src = keyUrl;
        keyImage.alt = 'Assignment answer key';
        answerKeyPreview.appendChild(keyImage);
      } else if (keyBlob.type === 'application/pdf') {
        const keyDocument = document.createElement('iframe');
        keyDocument.src = keyUrl;
        keyDocument.title = 'Assignment answer key PDF';
        answerKeyPreview.appendChild(keyDocument);
      } else {
        throw new Error('This answer-key file type cannot be previewed here.');
      }
    }
  } catch (err) {
    showMessage(`Could not load the work or answer key: ${err.message}`, 'error');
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
  if (currentAssignment.answerKeyType === 'bubble-sheet') {
    gradingModeNotice.textContent = 'Skorz reads the printed response sheet locally. Review every detected mark below; uncertain marks need your selection. Blank or multiple marks count as incorrect.';
  }

  // Hidden total points
  const totalInput = document.createElement('input');
  totalInput.type = 'hidden';
  totalInput.id = 'totalPointsHidden';
  totalInput.value = currentAssignment.totalPointsPossible;
  form.insertBefore(totalInput, form.firstChild);

  // Score is derived from the question-level points below.
  confirmedScoreInput.value = '0';

  // Render breakdown
  renderBreakdown(currentAssignment.pointsPerQuestion);

  // Initial score update; OMR runs locally for Skorz's printed sheet only.
  updateScoreDisplay();

  if (currentAssignment.answerKeyType === 'bubble-sheet') {
    // Local OMR pass (Slice 1): read the printed sheet, then PREFILL the
    // review form — never auto-confirm. Every reading goes through
    // mapScantronReadingToQuestion(), which is the safety gate: an
    // 'uncertain' read becomes '__unreviewed__' with needsReview=true, so the
    // teacher must pick a bubble before the confirm button unlocks. Confident
    // reads still land in editable inputs, so the teacher can override them.
    try {
      const questionIds = Object.keys(currentAssignment.pointsPerQuestion || {});
      const readings = await readBubbleSheetMedia(workBlob, questionIds);
      const needsReview = [];
      questionIds.forEach((qId, index) => {
        const reading = readings[qId];
        const mapped = mapScantronReadingToQuestion(reading, currentAssignment.answerKeyBubbles[qId], currentAssignment.pointsPerQuestion[qId] || 0);
        const bubbleSelect = questionBreakdown.querySelector(`[name="studentBubble_${CSS.escape(qId)}"]`);
        const badge = document.getElementById(`bubble-detection-${index + 1}`);
        const correctness = questionBreakdown.querySelector(`[name="correct_${CSS.escape(qId)}"]`);
        const pointsInput = questionBreakdown.querySelector(`[name="points_${CSS.escape(qId)}"]`);
        const commentInput = questionBreakdown.querySelector(`[name="comment_${CSS.escape(qId)}"]`);
        const wrongAnswerInput = questionBreakdown.querySelector(`[name="wrong_${CSS.escape(qId)}"]`);
        const correctAnswerInput = questionBreakdown.querySelector(`[name="key_${CSS.escape(qId)}"]`);

        bubbleSelect.value = mapped.studentBubble;
        correctness.value = String(mapped.correct);
        pointsInput.value = String(mapped.points);
        commentInput.value = mapped.comment || '';
        wrongAnswerInput.value = mapped.studentBubble === '' ? 'No answer' : (mapped.studentBubble === 'multiple' ? 'Multiple bubbles marked' : mapped.studentBubble === '__unreviewed__' ? '' : mapped.studentBubble);
        correctAnswerInput.value = mapped.keyBubble;
        wrongAnswerInput.required = !mapped.correct;
        correctAnswerInput.required = !mapped.correct;

        if (mapped.needsReview) {
          needsReview.push(qId);
          badge.textContent = 'Needs teacher check';
          badge.className = 'bubble-detection-badge needs-review';
        } else {
          badge.textContent = reading.status === 'marked'
            ? `Detected ${reading.bubble} · ${Math.round((reading.confidence || 0) * 100)}% confidence`
            : reading.status === 'multiple'
              ? 'Multiple bubbles detected'
              : 'No bubble detected';
          badge.className = `bubble-detection-badge ${reading.status === 'marked' || reading.status === 'blank' ? 'detected' : 'needs-review'}`;
        }
      });
      if (needsReview.length) {
        showMessage(`Needs review: ${needsReview.join(', ')}. Select the correct bubble before confirming.`, 'error');
      }
      updateScoreDisplay();
    } catch (err) {
      showMessage(`Could not read the printed Skorz sheet automatically. Enter the bubbles manually: ${err.message}`, 'info');
    }
  }

  // Recompute on input change
  form.addEventListener('input', updateScoreDisplay);
}

/**
 * Run AI math final-answer grading proposal (Slice 2). AI result is proposal
 * only; teacher confirms via existing flow before any file write.
 */
if (aiGradeBtn) {
  aiGradeBtn.addEventListener('click', async () => {
    if (currentAssignment.answerKeyType === 'bubble-sheet') {
      showMessage('AI math grading is for text/final-answer assignments; bubble sheets use local OMR.', 'info');
      return;
    }
    aiGradeBtn.disabled = true;
    try {
      const mediaBlob = currentMedia ? await getLocalBlob('media', currentMedia.id) : null;
      let image;
      if (mediaBlob) {
        image = await new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.onerror = () => reject(r.error); r.readAsDataURL(mediaBlob); });
      }
      const res = await window.skorzApi.aiGrade({ assignment: currentAssignment, frame: { durationSeconds: 0, sampledTimes: [] }, mediaRecord: currentMedia, image });
      const proposal = res.proposal;
      const ids = Object.keys(currentAssignment.pointsPerQuestion || {});
      let totalEarned = 0;
      ids.forEach((qId) => {
        const info = proposal?.perQuestion?.[qId];
        const pts = info?.points ?? 0;
        const input = questionBreakdown.querySelector(`[name="points_${CSS.escape(qId)}"]`);
        if (input) {
          input.value = String(pts);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
        totalEarned += pts;
      });
      if (res.needsReview) {
        showMessage('AI answers had low confidence; teacher review required before confirming.', 'info');
      } else {
        showMessage('AI math grade proposed. Review the breakdown and confirm before files are written.', 'info');
      }
    } catch (err) {
      showMessage(`AI grade failed: ${err.message}`, 'error');
    } finally {
      aiGradeBtn.disabled = false;
    }
  });
}

/**
 * Run AI English writing grading proposal (Slice 4). AI rubric-based proposal
 * only; teacher confirms via existing flow before any file write. Only known
 * Pedalion assignments are eligible; preloaded rubric is required.
 */
if (aiWritingGradeBtn) {
  aiWritingGradeBtn.addEventListener('click', async () => {
    if (currentAssignment.answerKeyType === 'bubble-sheet') {
      showMessage('AI writing grading is for text-based writing assignments; bubble sheets use local OMR.', 'info');
      return;
    }
    if (!isKnownAssignment(currentAssignment)) {
      showMessage('AI writing grading is only available for known Pedalion assignments.', 'error');
      return;
    }
    const writingEl = document.getElementById('studentWriting');
    const writing = writingEl ? writingEl.value : '';
    aiWritingGradeBtn.disabled = true;
    try {
      const res = await window.skorzApi.aiGradeWriting({ assignment: currentAssignment, mediaRecord: currentMedia, writing });
      const proposal = res.proposal;
      const ids = Object.keys(currentAssignment.pointsPerQuestion || {});
      let totalEarned = 0;
      ids.forEach((qId) => {
        const info = proposal?.perQuestion?.[qId];
        const pts = info?.points ?? 0;
        const input = questionBreakdown.querySelector(`[name="points_${CSS.escape(qId)}"]`);
        if (input) {
          input.value = String(pts);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
        totalEarned += pts;
      });
      if (res.needsReview) {
        showMessage('AI writing answers had low confidence; teacher review required before confirming.', 'info');
      } else {
        showMessage('AI writing grade proposed. Review the breakdown and confirm before files are written.', 'info');
      }
    } catch (err) {
      showMessage(`AI writing grade failed: ${err.message}`, 'error');
    } finally {
      aiWritingGradeBtn.disabled = false;
    }
  });
}

/**
 * Run AI open-math grading proposal (Slice 5). Open-math AI proposal only;
 * teacher confirms via existing flow before any file write. Requires openMath assignment.
 */
if (aiOpenMathGradeBtn) {
  aiOpenMathGradeBtn.addEventListener('click', async () => {
    if (!isOpenMathAssignment(currentAssignment)) {
      showMessage('AI open-math grading requires an openMath assignment (no known answer key).', 'error');
      return;
    }
    aiOpenMathGradeBtn.disabled = true;
    try {
      const res = await window.skorzApi.aiGradeOpenMath({ assignment: currentAssignment, mediaRecord: currentMedia });
      const proposal = res.proposal;
      const ids = Object.keys(currentAssignment.pointsPerQuestion || {});
      let totalEarned = 0;
      ids.forEach((qId) => {
        const info = proposal?.perQuestion?.[qId];
        const pts = info?.points ?? 0;
        const input = questionBreakdown.querySelector(`[name="points_${CSS.escape(qId)}"]`);
        if (input) {
          input.value = String(pts);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
        totalEarned += pts;
      });
      if (res.needsReview) {
        showMessage('AI open-math answers had low confidence; teacher review required before confirming.', 'info');
      } else {
        showMessage('AI open-math grade proposed. Review the breakdown and confirm before files are written.', 'info');
      }
    } catch (err) {
      showMessage(`AI open-math grade failed: ${err.message}`, 'error');
    } finally {
      aiOpenMathGradeBtn.disabled = false;
    }
  });
}

/**
 * Handle confirm — save confirmed result.
 */
// "Edit question points" button: focus the first per-question points input.
const editScoreBtn = document.getElementById('editScoreBtn');
if (editScoreBtn) {
  editScoreBtn.addEventListener('click', () => {
    const first = questionBreakdown.querySelector('input[type="number"], select, textarea, input');
    if (first) {
      first.focus();
      first.scrollIntoView({ block: 'center', behavior: 'smooth' });
      showMessage('Edit the per-question points below. The total updates automatically.', 'info');
    } else {
      showMessage('No question breakdown is available yet.', 'info');
    }
  });
}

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
    const rawPoints = formData.get(`points_${qId}`);
    const points = rawPoints === '' ? 0 : Number(rawPoints);
    const correctnessValue = formData.get(`correct_${qId}`);
    const correct = correctnessValue === 'true';
    const studentBubble = formData.get(`studentBubble_${qId}`) || '';
    const comment = formData.get(`comment_${qId}`) || '';
    const wrongAnswer = formData.get(`wrong_${qId}`) || '';
    const correctAnswer = formData.get(`key_${qId}`) || '';

    if (correctnessValue !== 'true' && correctnessValue !== 'false') {
      showMessage(`Choose Correct or Incorrect for ${qId} before confirming.`, 'error');
      questionBreakdown.querySelector(`[name="correct_${CSS.escape(qId)}"]`)?.focus();
      return;
    }
    if (currentAssignment.answerKeyType === 'bubble-sheet' && studentBubble === '__unreviewed__') {
      showMessage(`Read the student bubble for ${qId} before confirming.`, 'error');
      questionBreakdown.querySelector(`[name="studentBubble_${CSS.escape(qId)}"]`)?.focus();
      return;
    }

    if (!Number.isFinite(points) || points < 0 || points > pointsPossibleQ) {
      showMessage(`Enter points from 0 to ${pointsPossibleQ} for ${qId}.`, 'error');
      questionBreakdown.querySelector(`[name="points_${CSS.escape(qId)}"]`)?.focus();
      return;
    }

    pointsEarned += points;

    perQuestion[qId] = {
      correct, points, comment, wrongAnswer, correctAnswer,
      studentBubble,
      keyBubble: currentAssignment.answerKeyBubbles?.[qId] || '',
    };

    if (!correct) {
      incorrectNotes.push({
        question: qId,
        wrongAnswer,
        correctAnswer,
        comment: comment || 'Incorrect',
      });
    }
  });

  if (Object.keys(perQuestion).length !== ids.length) return;
  if (pointsEarned > pointsPossible) {
    showMessage(`Question points add up to ${pointsEarned}, above the assignment total of ${pointsPossible}. Adjust the breakdown before confirming.`, 'error');
    return;
  }

  const graded = gradeFromRaw(pointsEarned, pointsPossible);

  const confirmedResult = {
    id: ((typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2))),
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

  let draftSaveError = null;
  try {
    saveDraft(confirmedResult);
  } catch (err) {
    draftSaveError = err;
  }

  // If running in Electron (desktop), save .xlsx + .txt to local Documents folder
  if (window.skorzApi) {
    try {
      const saved = await window.skorzApi.saveGradeFiles({
        result: confirmedResult,
        assignment: currentAssignment,
      });
      showMessage(
        draftSaveError
          ? `Files saved, but the result was not added to local drafts: ${draftSaveError.message}`
          : `Grade confirmed for ${confirmedResult.studentName}: ${pointsEarned}/${pointsPossible} (${graded.letter}). Files saved to Documents/Skorz/exports.`,
        draftSaveError ? 'error' : 'success'
      );
      console.log('Skorz desktop files saved:', saved);
    } catch (err) {
      showMessage(`Grade confirmed but file save failed: ${err.message}`, 'error');
      console.error('Skorz desktop save error:', err);
    }
  } else {
    showMessage(draftSaveError
      ? `The result was not saved to local drafts: ${draftSaveError.message}`
      : 'The grade is saved on this device. Launch the Skorz desktop app to create the .xlsx and .txt files.',
    draftSaveError ? 'error' : 'info');
  }

  // PASMS sync (optional, local-first). Only after teacher-confirmed result.
  try {
    const syncRes = await enqueueAndSyncConfirmedResult(confirmedResult, {
      studentId: document.getElementById('pasmsStudentId')?.value?.trim() || null,
      schoolId: document.getElementById('pasmsSchoolId')?.value?.trim() || null,
      term: document.getElementById('pasmsTerm')?.value?.trim() || null
    });
    if (syncRes.linked) {
      if (syncRes.error) showMessage(`Grade saved locally. PASMS sync pending: ${syncRes.error}`, 'info');
      else if (syncRes.synced > 0) showMessage(`Grade saved. Synced ${syncRes.synced} PASMS record(s).`, 'success');
    } else {
      console.log('PASMS not linked; grade queued locally only.');
    }
    await refreshPasmsStatus();
  } catch (err) {
    console.error('PASMS sync error:', err);
    showMessage(`Grade saved locally. PASMS sync error: ${err.message}`, 'info');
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
  exportDiv.style.background = 'var(--surface-alt)';
  exportDiv.style.borderRadius = '10px';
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

  // Initialize export on page load
  setTimeout(initExport, 100);
}

// Initialize
void initPasmsPanel().catch(console.error);
void load();

// Grade export functionality
export async function exportGrade(confirmedResult) {
  const lines = [];
  lines.push(`assignment_name,${confirmedResult.assignmentName}`);
  lines.push(`student_name,${confirmedResult.studentName}`);
  lines.push(`subject,${confirmedResult.subject}`);
  lines.push(`grade_level,${confirmedResult.gradeLevel}`);
  lines.push(`date_graded,${confirmedResult.dateGraded}`);
  lines.push(`total_points_possible,${confirmedResult.totalPointsPossible}`);
  lines.push(`points_earned,${confirmedResult.pointsEarned}`);
  lines.push(`percent,${confirmedResult.percent}`);
  lines.push(`letter_grade,${confirmedResult.letter}`);
  lines.push(`passed,${confirmedResult.passed}`);
  lines.push(`question,student_answer,correct_answer,points,comment`);

  if (confirmedResult.perQuestion && confirmedResult.perQuestion.length > 0) {
    confirmedResult.perQuestion.forEach((q, index) => {
      const studentAns = q.studentBubble ? q.studentBubble.replace(/^__unreviewed__/, 'Not reviewed') : 'N/A';
      const correctAns = q.correctAnswer || 'N/A';
      const pts = q.points !== undefined ? q.points : 0;
      const comment = q.comment || '';
      lines.push(`${index + 1},${studentAns},${correctAns},${pts},${comment}`);
    });
  }

  if (confirmedResult.incorrectNotes && confirmedResult.incorrectNotes.length > 0) {
    lines.push('incorrect_questions,' + confirmedResult.incorrectNotes.map(n => `${n.question}:${n.correctAnswer}`).join(';'));
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Skorz_Grade_Report_${confirmedResult.studentName}_${confirmedResult.dateGraded.slice(0,10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  confirmedResult.exportedToSms = true;
  showMessage('CSV export initiated. File saved to downloads.', 'success');
}

// Initialize export on page load
function initExport() {
  const currentResultId = sessionStorage.getItem('skorz_current_result_id');
  if (currentResultId) {
    // Export will be triggered on button click
  }
}
