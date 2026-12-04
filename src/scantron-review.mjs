/**
 * Map a local scantron reading to a reviewable question state.
 *
 * @param {{bubble:string|null,status:string,confidence?:number,scores?:number[]}} reading
 * @param {string} keyBubble
 * @param {number} pointsPossible
 * @returns {{correct:boolean,points:number,comment:string,studentBubble:string,keyBubble:string,needsReview:boolean,detectionStatus:string,detectionConfidence:number}}
 */
export function mapScantronReadingToQuestion(reading, keyBubble, pointsPossible) {
  const status = reading?.status || 'uncertain';
  const confidence = Number.isFinite(reading?.confidence) ? reading.confidence : 0;
  const key = keyBubble || '';
  const possible = Number(pointsPossible) || 0;

  if (status === 'marked') {
    const studentBubble = reading.bubble || '';
    const correct = studentBubble !== '' && studentBubble === key;
    return {
      correct,
      points: correct ? possible : 0,
      comment: correct ? '' : `Detected ${studentBubble}, expected ${key}.`,
      studentBubble,
      keyBubble: key,
      needsReview: false,
      detectionStatus: status,
      detectionConfidence: confidence,
    };
  }

  if (status === 'blank') {
    return {
      correct: false,
      points: 0,
      comment: `No bubble detected; expected ${key}.`,
      studentBubble: '',
      keyBubble: key,
      needsReview: false,
      detectionStatus: status,
      detectionConfidence: confidence,
    };
  }

  if (status === 'multiple') {
    return {
      correct: false,
      points: 0,
      comment: `Multiple bubbles detected; expected ${key}.`,
      studentBubble: 'multiple',
      keyBubble: key,
      needsReview: false,
      detectionStatus: status,
      detectionConfidence: confidence,
    };
  }

  // uncertain / unknown
  return {
    correct: false,
    points: 0,
    comment: `Uncertain reading; expected ${key}. Teacher review required.`,
    studentBubble: '__unreviewed__',
    keyBubble: key,
    needsReview: true,
    detectionStatus: 'uncertain',
    detectionConfidence: confidence,
  };
}
