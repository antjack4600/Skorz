/** Shared geometry for Skorz's printable letter-size Scantron sheet. */
export const SCANTRON_SHEET = Object.freeze({
  width: 816,
  height: 1056,
  markerSize: 26,
  bubbleRadius: 9,
  choices: Object.freeze(['A', 'B', 'C', 'D', 'E']),
});

/**
 * Return the four registration-marker centers in top-left, top-right,
 * bottom-right, bottom-left order.
 * @returns {{x:number,y:number}[]}
 */
export function getRegistrationMarkerCenters() {
  const inset = SCANTRON_SHEET.markerSize / 2 + 8;
  return [
    { x: inset, y: inset },
    { x: SCANTRON_SHEET.width - inset, y: inset },
    { x: SCANTRON_SHEET.width - inset, y: SCANTRON_SHEET.height - inset },
    { x: inset, y: SCANTRON_SHEET.height - inset },
  ];
}

/**
 * Return the printed answer-bubble centers for ordered question ids.
 * The layout uses two columns and supports up to 50 questions.
 * @param {string[]} questionIds
 * @returns {Record<string, {A:{x:number,y:number},B:{x:number,y:number},C:{x:number,y:number},D:{x:number,y:number},E:{x:number,y:number}}>} 
 */
export function getBubbleCenters(questionIds) {
  if (!Array.isArray(questionIds) || questionIds.length > 50) {
    throw new Error('Skorz bubble sheets support up to 50 questions.');
  }
  const rowsPerColumn = Math.ceil(questionIds.length / 2);
  const centers = {};
  questionIds.forEach((questionId, index) => {
    const column = index >= rowsPerColumn ? 1 : 0;
    const row = index % rowsPerColumn;
    const columnStart = column === 0 ? 42 : 414;
    const y = 205 + row * 31;
    const firstChoiceX = columnStart + 112;
    centers[questionId] = Object.fromEntries(
      SCANTRON_SHEET.choices.map((choice, choiceIndex) => [choice, {
        x: firstChoiceX + choiceIndex * 28,
        y,
      }]),
    );
  });
  return centers;
}
