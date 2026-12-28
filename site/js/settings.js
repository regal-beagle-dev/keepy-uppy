// What can be set: how fast the balloons sink, and how many bumps make a stage.
//
// A player's pace is kept in the browser, not in the arcade: it belongs to the computer a
// kid is sitting at, and the youngest and the oldest may share one. A grown-up's settings
// are the arcade's, for everyone who plays here. Where a grown-up has chosen a pace it is
// the pace, whatever the player set.

import { BUMPS_A_STAGE, LEAST_BUMPS, MOST_BUMPS } from './stages.js';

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

/** What a grown-up's setting says when they leave the pace to the player. */
export const UP_TO_THE_PLAYER = "player's choice";

/** Whether a grown-up has chosen the pace for everyone. */
export const isSet = (grownUps) => known(grownUps?.speed);

/** The pace the game is played at: the grown-up's if they chose one, or else the player's. */
export const paceFor = (grownUps, kept = globalThis.localStorage) =>
  isSet(grownUps) ? grownUps.speed : pace(kept);

/** How many times as hard the air pulls a balloon down at this pace. */
export const timesAsHeavy = (chosen) =>
  (PACES.find((each) => each.pace === chosen) ?? PACES[1]).times;

/** How many bumps make a stage: what a grown-up set, if it is a number a stage can be. */
export function bumpsAStage(grownUps) {
  const set = grownUps?.['bumps-a-stage'];
  return Number.isInteger(set) && set >= LEAST_BUMPS && set <= MOST_BUMPS ? set : BUMPS_A_STAGE;
}
