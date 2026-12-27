// What a player has set on this device: how fast the balloons sink.
//
// It is kept in the browser, not in the arcade: it belongs to the computer a kid is
// sitting at, and the youngest and the oldest may share one.

// Far enough apart to be seen at a glance: a balloon sinks about half as fast on slow, and
// more than half again as fast on fast.
export const PACES = [
  { pace: 'slow', name: 'Slow', times: 0.55 },
  { pace: 'normal', name: 'Normal', times: 1 },
  { pace: 'fast', name: 'Fast', times: 1.6 },
];

const KEPT_AS = 'keepy-uppy:pace';
const USUAL = 'normal';

const known = (pace) => PACES.some((each) => each.pace === pace);

/** The pace chosen on this device, or the usual one. */
export function pace(kept = globalThis.localStorage) {
  try {
    const chosen = kept.getItem(KEPT_AS);
    return known(chosen) ? chosen : USUAL;
  } catch {
    return USUAL;
  }
}

export function keepPace(chosen, kept = globalThis.localStorage) {
  if (!known(chosen)) return;
  try {
    kept.setItem(KEPT_AS, chosen);
  } catch {
    // A browser that keeps nothing plays at the usual pace next time.
  }
}

/** How many times as hard the air pulls a balloon down at this pace. */
export const timesAsHeavy = (chosen) =>
  (PACES.find((each) => each.pace === chosen) ?? PACES[1]).times;
