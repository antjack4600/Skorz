/** Decode a captured image of a printed Skorz bubble sheet in the browser. */

import { readBubbleSheetRaster } from '../src/scantron.mjs';

/**
 * Resize a captured image for local bubble analysis and return its readings.
 * @param {Blob} imageBlob
 * @param {string[]} questionIds
 * @returns {Promise<Record<string,{bubble:string|null,status:string,confidence:number,scores:number[]}>>}
 */
export async function readBubbleSheetImage(imageBlob, questionIds) {
  if (!globalThis.createImageBitmap) {
    throw new Error('This browser cannot decode the captured image. Enter the bubbles manually.');
  }
  const bitmap = await createImageBitmap(imageBlob);
  const scale = Math.min(1, 1600 / bitmap.width, 1800 / bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Could not prepare the captured sheet for local reading.');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return readBubbleSheetRaster(context.getImageData(0, 0, canvas.width, canvas.height), questionIds);
}
