// What is read back from a save: the count to carry on from, and the best count so far.

import { BUMPS_A_STAGE, checkpoint, LEAST_BUMPS } from './stages.js';

// A save as this version writes it, or null for anything else: no save, one from a
// version that kept something different, or one that couldn't be a real place to be. A
// grown-up can change how many bumps make a stage, so a count to carry on from is any
// count a stage could have started on, not only a ten.
export function readSave(data) {
  const count = (value) => Number.isInteger(value) && value >= 0;
  const valid =
    data !== null &&
    typeof data === 'object' &&
    count(data.from) &&
    data.from >= LEAST_BUMPS &&
    count(data.best) &&
    data.best >= data.from;
  return valid ? { from: data.from, best: data.best } : null;
}

/**
 * What to save after a game that ended on this count, or nothing if it didn't get past
 * the first stage and there is nowhere saved already: there is nowhere to continue from.
 */
export function saveAfter(count, saved, bumps = BUMPS_A_STAGE) {
  const from = Math.max(checkpoint(count, bumps), saved?.from ?? 0);
  if (from === 0) return null;
  return { from, best: Math.max(count, saved?.best ?? 0) };
}
