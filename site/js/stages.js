// The stages: how the game gets harder as the count climbs.
//
// Every ten bumps is a new stage. The air gets heavier and the wind picks up, and at the
// fourth stage a second balloon joins the first. A stage is also a place to come back to:
// "Continue" starts from the last one reached, with its count.

export const BUMPS_A_STAGE = 10;

export const stageAt = (count) => 1 + Math.floor(count / BUMPS_A_STAGE);
export const stageName = (stage) => `stage-${stage}`;

/** The count a stage starts from, and so where "Continue" picks up. */
export const startOf = (stage) => (stage - 1) * BUMPS_A_STAGE;

/** Where a game that ended on this count can be carried on from. */
export const checkpoint = (count) => startOf(stageAt(count));

const SECOND_BALLOON_AT = 4;
const THIRD_BALLOON_AT = 8;

/**
 * How the air behaves at a stage, and how many balloons are up in it. A player can ask
 * for the whole game slower or faster: `timesAsHeavy` is how much harder that pulls.
 */
export function air(stage, timesAsHeavy = 1) {
  const harder = Math.min(stage - 1, 12);
  return {
    // How fast a balloon sinks, in the canvas's own units a second, each second.
    gravity: (230 + harder * 16) * timesAsHeavy,
    // How hard a gust can push sideways.
    wind: 10 + harder * 14,
    balloons: stage >= THIRD_BALLOON_AT ? 3 : stage >= SECOND_BALLOON_AT ? 2 : 1,
  };
}
