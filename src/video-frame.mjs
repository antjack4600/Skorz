/**
 * Pure helpers for sampling video frames for bubble-sheet OMR.
 */

/**
 * Return evenly spaced sample times inside a video duration.
 * Avoids exact 0 and exact end when possible to reduce black/trim frames.
 *
 * @param {number} durationSeconds
 * @param {number} [maxFrames=5]
 * @returns {number[]}
 */
export function extractVideoFrameTimes(durationSeconds, maxFrames = 5) {
  const duration = Number(durationSeconds);
  const count = Math.max(1, Math.floor(Number(maxFrames) || 1));
  if (!Number.isFinite(duration) || duration <= 0) return [0];
  if (count === 1) return [duration / 2];
  const start = duration * 0.05;
  const end = duration * 0.95;
  const times = [];
  for (let i = 0; i < count; i += 1) {
    const t = start + ((end - start) * i) / (count - 1);
    times.push(Math.min(duration, Math.max(0, t)));
  }
  return times;
}
