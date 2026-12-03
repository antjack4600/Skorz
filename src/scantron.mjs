/** Local optical-mark reading for Skorz's own printable response sheet. */

import { getBubbleCenters, getRegistrationMarkerCenters, SCANTRON_SHEET } from './scantron-layout.mjs';

const CHOICES = SCANTRON_SHEET.choices;

/**
 * Classify darkness fractions sampled from the five answer bubbles.
 * Low-confidence marks are returned as uncertain for teacher review.
 * @param {number[]} scores - Five values from 0 (white) to 1 (dark)
 * @returns {{bubble:string|null,status:'marked'|'blank'|'multiple'|'uncertain',confidence:number,scores:number[]}}
 */
export function classifyBubbleScores(scores) {
  if (!Array.isArray(scores) || scores.length !== CHOICES.length ||
      scores.some((score) => !Number.isFinite(score) || score < 0 || score > 1)) {
    throw new Error('Bubble reader needs five normalized scores from 0 to 1.');
  }
  const ordered = scores.map((score, index) => ({ score, index })).sort((a, b) => b.score - a.score);
  const [top, second] = ordered;
  const filled = ordered.filter(({ score }) => score >= 0.22);

  if (filled.length >= 2) {
    return { bubble: 'multiple', status: 'multiple', confidence: Math.min(1, filled[1].score), scores };
  }
  if (top.score < 0.08) {
    return { bubble: '', status: 'blank', confidence: Math.max(0, 1 - top.score / 0.08), scores };
  }
  if (top.score < 0.22 || second.score >= 0.12 || top.score - second.score < 0.12) {
    return { bubble: null, status: 'uncertain', confidence: 0, scores };
  }
  return {
    bubble: CHOICES[top.index],
    status: 'marked',
    confidence: Math.min(1, (top.score - second.score) / Math.max(top.score, 0.01)),
    scores,
  };
}

/**
 * Locate four filled square registration markers in an RGBA raster.
 * @param {{data:Uint8ClampedArray,width:number,height:number}} raster
 * @returns {{x:number,y:number}[]} Ordered marker centers.
 */
export function findRegistrationMarkers({ data, width, height }) {
  if (!data || data.length !== width * height * 4) throw new Error('Image pixels are unavailable.');
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  const candidates = [];
  const isDark = (pixel) => {
    const offset = pixel * 4;
    const luminance = data[offset] * 0.299 + data[offset + 1] * 0.587 + data[offset + 2] * 0.114;
    return luminance < 95;
  };

  for (let start = 0; start < width * height; start += 1) {
    if (visited[start] || !isDark(start)) continue;
    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    visited[start] = 1;
    let minX = width;
    let maxX = -1;
    let minY = height;
    let maxY = -1;

    while (head < tail) {
      const pixel = queue[head++];
      const x = pixel % width;
      const y = Math.floor(pixel / width);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      const neighbors = [pixel - 1, pixel + 1, pixel - width, pixel + width];
      for (const neighbor of neighbors) {
        if (neighbor < 0 || neighbor >= width * height || visited[neighbor]) continue;
        const nx = neighbor % width;
        const ny = Math.floor(neighbor / width);
        if (Math.abs(nx - x) + Math.abs(ny - y) !== 1 || !isDark(neighbor)) continue;
        visited[neighbor] = 1;
        queue[tail++] = neighbor;
      }
    }

    const boxWidth = maxX - minX + 1;
    const boxHeight = maxY - minY + 1;
    const boxArea = boxWidth * boxHeight;
    const aspect = boxWidth / boxHeight;
    if (boxWidth >= 18 && boxHeight >= 18 && boxWidth <= 110 && boxHeight <= 110 &&
        aspect >= 0.82 && aspect <= 1.22 && tail / boxArea >= 0.78) {
      candidates.push({ x: (minX + maxX) / 2, y: (minY + maxY) / 2, area: tail });
    }
  }

  if (candidates.length < 4) {
    throw new Error('Could not find all four sheet corner markers. Keep the full Skorz sheet visible and try a clearer photo.');
  }
  const bySum = [...candidates].sort((a, b) => a.x + a.y - (b.x + b.y));
  const byDifference = [...candidates].sort((a, b) => a.x - a.y - (b.x - b.y));
  const corners = [bySum[0], byDifference.at(-1), bySum.at(-1), byDifference[0]];
  if (new Set(corners).size !== 4) {
    throw new Error('Could not orient the Skorz response sheet. Retake the photo upright.');
  }
  return corners.map(({ x, y }) => ({ x, y }));
}

/**
 * Fit a projective transform from four source points to four target points.
 * @param {{x:number,y:number}[]} source
 * @param {{x:number,y:number}[]} target
 * @returns {number[]} Eight homography coefficients.
 */
export function solveHomography(source, target) {
  if (source.length !== 4 || target.length !== 4) throw new Error('A sheet transform needs four corner points.');
  const matrix = [];
  for (let index = 0; index < 4; index += 1) {
    const { x, y } = source[index];
    const { x: u, y: v } = target[index];
    matrix.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    matrix.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }

  for (let column = 0; column < 8; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < 8; row += 1) {
      if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column])) pivot = row;
    }
    if (Math.abs(matrix[pivot][column]) < 1e-10) throw new Error('The sheet corners do not form a readable rectangle.');
    [matrix[column], matrix[pivot]] = [matrix[pivot], matrix[column]];
    const divisor = matrix[column][column];
    for (let cell = column; cell < 9; cell += 1) matrix[column][cell] /= divisor;
    for (let row = 0; row < 8; row += 1) {
      if (row === column) continue;
      const factor = matrix[row][column];
      for (let cell = column; cell < 9; cell += 1) matrix[row][cell] -= factor * matrix[column][cell];
    }
  }
  return matrix.map((row) => row[8]);
}

/** Map a point using an eight-coefficient projective transform. */
function transformPoint(transform, { x, y }) {
  const denominator = transform[6] * x + transform[7] * y + 1;
  return {
    x: (transform[0] * x + transform[1] * y + transform[2]) / denominator,
    y: (transform[3] * x + transform[4] * y + transform[5]) / denominator,
  };
}

/**
 * Read all question bubbles from an RGBA raster of a Skorz printed sheet.
 * @param {{data:Uint8ClampedArray,width:number,height:number}} raster
 * @param {string[]} questionIds
 * @returns {Record<string,ReturnType<typeof classifyBubbleScores>>}
 */
export function readBubbleSheetRaster(raster, questionIds) {
  if (questionIds.length > 50) throw new Error('Skorz bubble sheets support up to 50 questions.');
  const sourceMarkers = findRegistrationMarkers(raster);
  const transform = solveHomography(getRegistrationMarkerCenters(), sourceMarkers);
  const centersByQuestion = getBubbleCenters(questionIds);
  const answers = {};
  const radius = 5;

  for (const questionId of questionIds) {
    const scores = CHOICES.map((choice) => {
      const sample = transformPoint(transform, centersByQuestion[questionId][choice]);
      let dark = 0;
      let count = 0;
      for (let dy = -radius; dy <= radius; dy += 1) {
        for (let dx = -radius; dx <= radius; dx += 1) {
          if (dx * dx + dy * dy > radius * radius) continue;
          const x = Math.round(sample.x + dx);
          const y = Math.round(sample.y + dy);
          if (x < 0 || y < 0 || x >= raster.width || y >= raster.height) continue;
          const offset = (y * raster.width + x) * 4;
          const luminance = raster.data[offset] * 0.299 + raster.data[offset + 1] * 0.587 + raster.data[offset + 2] * 0.114;
          if (luminance < 180) dark += 1;
          count += 1;
        }
      }
      return count ? dark / count : 0;
    });
    answers[questionId] = classifyBubbleScores(scores);
  }
  return answers;
}
