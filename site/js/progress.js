// What is read back from a save: the count to carry on from, and the best count so far.

import { BUMPS_A_STAGE, checkpoint } from './stages.js';

// A save as this version writes it, or null for anything else: no save, one from a
// version that kept something different, or one that couldn't be a real place to be.
export function readSave(data) {
  const count = (value) => Number.isInteger(value) && value >= 0;
  const valid =
    data !== null &&
    typeof data === 'object' &&
    count(data.from) &&
    data.from >= BUMPS_A_STAGE &&
    data.from % BUMPS_A_STAGE === 0 &&
    count(data.best) &&
    data.best >= data.from;
  return valid ? { from: data.from, best: data.best } : null;
}

/**
 * What to save after a game that ended on this count, or nothing if it didn't get past
 * the first stage: there is nowhere to continue from yet.
 */
export function saveAfter(count, saved) {
  const from = Math.max(checkpoint(count), saved?.from ?? 0);
  if (from < BUMPS_A_STAGE) return null;
  return { from, best: Math.max(count, saved?.best ?? 0) };
}
