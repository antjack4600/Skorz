/**
 * Skorz — Capture student work
 *
 * Loads saved assignments, lets the teacher pick one, enter a student name,
 * and capture a photo or video of the completed work. In scantron mode the
 * app expects a bubble sheet. The media record is saved locally and the app
 * navigates to the review screen.
 */

import { getDrafts } from '../src/draft-store.mjs';
import { createMediaRecord, updateMediaRecord } from '../src/media-store.mjs';
import { saveLocalBlob } from '../src/blob-store.mjs';

const form = document.getElementById('captureForm');
const studentNameInput = document.getElementById('studentName');
const assignmentSelect = document.getElementById('assignmentSelect');
const printScantronSheet = document.getElementById('printScantronSheet');
const scantronMode = document.getElementById('scantronMode');
const scantronHint = document.getElementById('scantronHint');
const takePhotoBtn = document.getElementById('takePhoto');
const recordVideoBtn = document.getElementById('recordVideo');
const mediaFile = document.getElementById('mediaFile');
const preview = document.getElementById('preview');
const messageEl = document.getElementById('message');

let selectedFile = null;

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
 * Load saved assignments into the assignment select.
 */
async function loadAssignments() {
  try {
    const drafts = getDrafts();
    const assignments = drafts.filter((d) => d.type === 'assignment');
    assignmentSelect.innerHTML = '<option value="">Select an assignment</option>';
    assignments.forEach((a) => {
      const opt = document.createElement('option');
      opt.value = a.id;
      opt.dataset.answerKeyType = a.answerKeyType;
      opt.textContent = `${a.name} (${a.subject}, Grade ${a.gradeLevel})`;
      assignmentSelect.appendChild(opt);
    });
    if (assignments.length === 0) {
      showMessage('No saved assignments yet. Create an assignment first.', 'info');
    }
    syncScantronMode();
  } catch (err) {
    showMessage(`Saved assignments are unavailable: ${err.message}`, 'error');
    assignmentSelect.disabled = true;
  }
}

/** Match the capture guidance to the selected assignment's answer-key type. */
function syncScantronMode() {
  const selectedOption = assignmentSelect.selectedOptions[0];
  const isBubbleSheet = selectedOption?.dataset.answerKeyType === 'bubble-sheet';
  printScantronSheet.hidden = !isBubbleSheet;
  recordVideoBtn.hidden = false;
  mediaFile.accept = 'image/*,video/*';
  if (isBubbleSheet) {
    printScantronSheet.href = `scantron-sheet.html?assignmentId=${encodeURIComponent(assignmentSelect.value)}`;
  }
  if (isBubbleSheet) scantronMode.checked = true;
  else if (scantronMode.disabled) scantronMode.checked = false;
  scantronMode.disabled = isBubbleSheet;
  const showGuidance = isBubbleSheet || scantronMode.checked;
  scantronHint.style.display = showGuidance ? 'block' : 'none';
  scantronHint.textContent = isBubbleSheet
    ? 'Photograph or record a short steady video of the full printed Skorz sheet. Fill one bubble per question and keep all four corner squares visible. Review detected answers before confirming.'
    : 'Photograph or record a flat, well-lit bubble sheet so the filled choices are clear to read.';
}

assignmentSelect.addEventListener('change', syncScantronMode);

/**
 * Handle scantron mode toggle.
 */
scantronMode.addEventListener('change', () => {
  syncScantronMode();
});

/**
 * Take a photo using the device camera.
 */
takePhotoBtn.addEventListener('click', async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
    const track = stream.getVideoTracks()[0];
    const imageCapture = new ImageCapture(track);
    const photo = await imageCapture.takePhoto();
    track.stop();
    stream.getTracks().forEach((t) => t.stop());

    selectedFile = photo;
    showPreview(photo);
    showMessage('Photo captured. Review it below, then submit.');
  } catch (err) {
    // Fallback: let the user pick a file manually
    showMessage('Camera access not available. Please choose a file instead.', 'error');
    mediaFile.click();
  }
});

/**
 * Record a short video using the device camera.
 */
recordVideoBtn.addEventListener('click', async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
    const recorder = new MediaRecorder(stream);
    const chunks = [];

    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      selectedFile = blob;
      showPreview(blob);
      showMessage('Video captured. Review it below, then submit.');
      stream.getTracks().forEach((t) => t.stop());
    };

    recorder.start();
    setTimeout(() => { recorder.stop(); }, 10000); // 10 second max for now
    showMessage('Recording video (max 10 seconds)...');
  } catch (err) {
    showMessage('Camera access not available. Please choose a file instead.', 'error');
    mediaFile.click();
  }
});

/**
 * Handle file picker selection.
 */
mediaFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    selectedFile = file;
    showPreview(file);
    showMessage(`Selected ${file.name}.`);
  }
});

/**
 * Show a preview of the captured media.
 */
function showPreview(file) {
  preview.style.display = 'block';
  preview.innerHTML = '';
  if (file.type.startsWith('image/')) {
    const img = document.createElement('img');
    img.src = URL.createObjectURL(file);
    img.alt = 'Captured student work';
    img.style.maxWidth = '100%';
    img.style.border = '1px solid #ccc';
    preview.appendChild(img);
  } else if (file.type.startsWith('video/')) {
    const vid = document.createElement('video');
    vid.src = URL.createObjectURL(file);
    vid.controls = true;
    vid.style.maxWidth = '100%';
    preview.appendChild(vid);
  }
}

/**
 * Handle form submission — create media record and go to review.
 */
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  messageEl.textContent = '';

  const studentName = studentNameInput.value.trim();
  const assignmentId = assignmentSelect.value;

  if (!studentName) {
    showMessage('Please enter a student name.', 'error');
    return;
  }
  if (!assignmentId) {
    showMessage(window.tSkorz ? window.tSkorz('msg.selectAssignment','Please select an assignment.') : 'Please select an assignment.', 'error');
    return;
  }
  if (!selectedFile) {
    showMessage('Please capture or select a photo or video.', 'error');
    return;
  }
  const isBubbleSheet = assignmentSelect.selectedOptions[0]?.dataset.answerKeyType === 'bubble-sheet';
  // Bubble-sheet video is supported; review extracts a readable frame for OMR.

  const type = selectedFile.type.startsWith('video/') ? 'video' : 'photo';
  let record;
  try {
    record = createMediaRecord({ assignmentId, studentName, type });
  } catch (err) {
    showMessage(`Captured work was not saved: ${err.message}`, 'error');
    return;
  }

  try {
    await saveLocalBlob('media', record.id, selectedFile);
    updateMediaRecord(record.id, {
      localPath: `indexeddb://media/${record.id}`,
      status: 'ready',
    });
  } catch (err) {
    showMessage(`Could not save student work on this device: ${err.message}`, 'error');
    return;
  }

  // Store the media record id so the review page can pick it up.
  sessionStorage.setItem('skorz_current_media_id', record.id);
  sessionStorage.setItem('skorz_current_assignment_id', assignmentId);

  showMessage('Work captured. Proceeding to grade review...', 'success');

  // Navigate to review page
  setTimeout(() => {
    window.location.href = 'review.html';
  }, 800);
});

// Initialize
loadAssignments();
