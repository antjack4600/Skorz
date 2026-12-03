import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyBubbleScores, readBubbleSheetRaster, solveHomography } from '../src/scantron.mjs';
import { getBubbleCenters, getRegistrationMarkerCenters, SCANTRON_SHEET } from '../src/scantron-layout.mjs';

function makeBlankSheet() {
  const { width, height, markerSize } = SCANTRON_SHEET;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let pixel = 0; pixel < width * height; pixel += 1) {
    data[pixel * 4] = 255;
    data[pixel * 4 + 1] = 255;
    data[pixel * 4 + 2] = 255;
    data[pixel * 4 + 3] = 255;
  }
  for (const { x, y } of getRegistrationMarkerCenters()) {
    fillRect(data, width, height, Math.round(x - markerSize / 2), Math.round(y - markerSize / 2), markerSize, markerSize);
  }
  return { data, width, height };
}

function fillRect(data, width, height, left, top, rectWidth, rectHeight) {
  for (let y = top; y < top + rectHeight; y += 1) {
    for (let x = left; x < left + rectWidth; x += 1) {
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const offset = (y * width + x) * 4;
      data[offset] = data[offset + 1] = data[offset + 2] = 0;
    }
  }
}

function fillBubble(raster, center) {
  for (let y = Math.floor(center.y - 5); y <= Math.ceil(center.y + 5); y += 1) {
    for (let x = Math.floor(center.x - 5); x <= Math.ceil(center.x + 5); x += 1) {
      if ((x - center.x) ** 2 + (y - center.y) ** 2 <= 25) {
        const offset = (y * raster.width + x) * 4;
        raster.data[offset] = raster.data[offset + 1] = raster.data[offset + 2] = 0;
      }
    }
  }
}

test('classifies confident marks, blank answers, multiple marks, and uncertainty', () => {
  assert.equal(classifyBubbleScores([0.9, 0.02, 0.01, 0, 0]).bubble, 'A');
  assert.equal(classifyBubbleScores([0, 0, 0, 0, 0]).status, 'blank');
  assert.equal(classifyBubbleScores([0, 0.8, 0.7, 0, 0]).status, 'multiple');
  assert.equal(classifyBubbleScores([0.16, 0.02, 0, 0, 0]).status, 'uncertain');
});

test('solves a perspective transform from four corresponding corners', () => {
  const result = solveHomography(
    [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }],
    [{ x: 5, y: 7 }, { x: 25, y: 7 }, { x: 25, y: 37 }, { x: 5, y: 37 }],
  );
  assert.ok(Math.abs(result[0] - 2) < 1e-8);
  assert.ok(Math.abs(result[2] - 5) < 1e-8);
  assert.ok(Math.abs(result[4] - 3) < 1e-8);
  assert.ok(Math.abs(result[5] - 7) < 1e-8);
});

test('reads marked, blank, and multiple answers from a Skorz response-sheet raster', () => {
  const raster = makeBlankSheet();
  const centers = getBubbleCenters(['q1', 'q2', 'q3']);
  fillBubble(raster, centers.q1.A);
  fillBubble(raster, centers.q2.B);
  fillBubble(raster, centers.q2.C);
  const results = readBubbleSheetRaster(raster, ['q1', 'q2', 'q3']);
  assert.equal(results.q1.bubble, 'A');
  assert.equal(results.q1.status, 'marked');
  assert.equal(results.q2.bubble, 'multiple');
  assert.equal(results.q3.bubble, '');
  assert.equal(results.q3.status, 'blank');
});

test('refuses a raster without four Skorz registration marks', () => {
  const raster = { width: 50, height: 50, data: new Uint8ClampedArray(50 * 50 * 4) };
  assert.throws(() => readBubbleSheetRaster(raster, ['q1']), /four sheet corner markers/);
});
