import { getDrafts } from '../src/draft-store.mjs';
import { getBubbleCenters, getRegistrationMarkerCenters, SCANTRON_SHEET } from '../src/scantron-layout.mjs';

const sheet = document.getElementById('responseSheet');
const message = document.getElementById('sheetMessage');
const printButton = document.getElementById('printSheet');

function addPositionedElement(parent, className, x, y, content = '') {
  const element = document.createElement('div');
  element.className = className;
  element.style.left = `${x}px`;
  element.style.top = `${y}px`;
  element.textContent = content;
  parent.appendChild(element);
  return element;
}

function createSheet(assignment) {
  const title = document.createElement('h1');
  title.className = 'sheet-title';
  title.textContent = 'Skorz Bubble Response Sheet';
  sheet.appendChild(title);

  const assignmentName = document.createElement('p');
  assignmentName.className = 'sheet-assignment';
  assignmentName.textContent = assignment.name;
  sheet.appendChild(assignmentName);

  const subject = document.createElement('p');
  subject.className = 'sheet-subject';
  subject.textContent = `${assignment.subject} · Grade ${assignment.gradeLevel}`;
  sheet.appendChild(subject);

  const student = document.createElement('p');
  student.className = 'sheet-student';
  student.append('Student name: ', document.createElement('span'));
  sheet.appendChild(student);

  const instructions = document.createElement('p');
  instructions.className = 'sheet-instructions';
  instructions.textContent = 'Fill one bubble per question completely with a dark pencil. Do not mark more than one choice.';
  sheet.appendChild(instructions);

  for (const { x, y } of getRegistrationMarkerCenters()) {
    addPositionedElement(sheet, 'registration-marker', x - SCANTRON_SHEET.markerSize / 2, y - SCANTRON_SHEET.markerSize / 2);
  }

  const questionIds = Object.keys(assignment.pointsPerQuestion || {});
  const centers = getBubbleCenters(questionIds);
  const rowsPerColumn = Math.ceil(questionIds.length / 2);
  questionIds.forEach((questionId, index) => {
    const column = index >= rowsPerColumn ? 1 : 0;
    const row = index % rowsPerColumn;
    const columnStart = column === 0 ? 42 : 414;
    const y = 205 + row * 31;
    addPositionedElement(sheet, 'scantron-question-number', columnStart, y - 8, `${index + 1}.`);
    for (const choice of SCANTRON_SHEET.choices) {
      const { x, y: bubbleY } = centers[questionId][choice];
      const bubble = document.createElement('span');
      bubble.className = 'scantron-bubble';
      bubble.style.left = `${x}px`;
      bubble.style.top = `${bubbleY}px`;
      bubble.setAttribute('aria-hidden', 'true');
      sheet.appendChild(bubble);
      addPositionedElement(sheet, 'scantron-choice-label', x - 5, bubbleY + 12, choice);
    }
  });

  const footer = document.createElement('p');
  footer.className = 'sheet-footer';
  footer.textContent = `Skorz sheet · ${questionIds.length} questions · Keep all four black corner squares visible in the photo.`;
  sheet.appendChild(footer);
}

try {
  const assignmentId = new URLSearchParams(window.location.search).get('assignmentId');
  const assignment = getDrafts().find((draft) => draft.id === assignmentId && draft.type === 'assignment');
  if (!assignment || assignment.answerKeyType !== 'bubble-sheet') {
    throw new Error('Choose a saved bubble-sheet assignment first.');
  }
  if (Object.keys(assignment.pointsPerQuestion || {}).length > 50) {
    throw new Error('Skorz response sheets support up to 50 questions.');
  }
  createSheet(assignment);
  const fitSheet = () => {
    const scale = Math.min(1, Math.max(0.25, (window.innerWidth - 32) / SCANTRON_SHEET.width));
    sheet.style.transform = `scale(${scale})`;
    sheet.style.transformOrigin = 'top left';
    sheet.style.marginBottom = `${SCANTRON_SHEET.height * (scale - 1)}px`;
  };
  fitSheet();
  window.addEventListener('resize', fitSheet);
  message.textContent = 'Print this sheet and use it for every student on this assignment.';
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
} catch (err) {
  message.textContent = err.message;
  sheet.hidden = true;
}
