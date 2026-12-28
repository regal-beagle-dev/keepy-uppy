// The stages: how the game gets harder as the count climbs.
//
// Every ten bumps is a new stage, unless a grown-up set another number. The air gets
// heavier and the wind picks up, the balloon gets a little smaller and changes color, and
// at the fourth stage a second balloon joins the first. A stage is also a place to come
// back to: "Continue" starts from the last one reached, with its count.

export const BUMPS_A_STAGE = 10;
// The fewest and the most a grown-up can make it.
export const LEAST_BUMPS = 5;
export const MOST_BUMPS = 20;

export const stageAt = (count, bumps = BUMPS_A_STAGE) => 1 + Math.floor(count / bumps);
export const stageName = (stage) => `stage-${stage}`;

/** The count a stage starts from, and so where "Continue" picks up. */
export const startOf = (stage, bumps = BUMPS_A_STAGE) => (stage - 1) * bumps;

/** Where a game that ended on this count can be carried on from. */
export const checkpoint = (count, bumps = BUMPS_A_STAGE) => startOf(stageAt(count, bumps), bumps);

const SECOND_BALLOON_AT = 4;
const THIRD_BALLOON_AT = 8;

// A balloon is this big at the first stage, and never smaller than the smallest.
const BIGGEST = 34;
const SMALLEST = 22;
const SMALLER_EACH_STAGE = 1.5;

/**
 * How the air behaves at a stage, how many balloons are up in it and how big they are. A
 * player can ask for the whole game slower or faster: `timesAsHeavy` is how much harder
 * that pulls.
 */
export function air(stage, timesAsHeavy = 1) {
  const harder = Math.min(stage - 1, 12);
  return {
    // How fast a balloon sinks, in the canvas's own units a second, each second.
    gravity: (230 + harder * 16) * timesAsHeavy,
    // How hard a gust can push sideways.
    wind: 10 + harder * 14,
    balloons: stage >= THIRD_BALLOON_AT ? 3 : stage >= SECOND_BALLOON_AT ? 2 : 1,
    radius: Math.max(SMALLEST, BIGGEST - (stage - 1) * SMALLER_EACH_STAGE),
  };
}

const COLORS = ['#d62828', '#3a86ff', '#fcbf49', '#2a9d8f', '#9b5de5', '#f77f00'];

/** The color of a balloon at a stage: every stage a new one, and no two up at once alike. */
export const colorOf = (stage, which = 0) => COLORS[(stage - 1 + which) % COLORS.length];

/** A few words on what is new at a stage, for the banner that announces it. */
export function news(stage) {
  if (stage <= 1) return '';
  const now = air(stage);
  const before = air(stage - 1);
  if (now.balloons > before.balloons) {
    return now.balloons === 2 ? 'A second balloon!' : 'A third balloon!';
  }
  if (now.radius < before.radius) return 'A smaller balloon, and more wind';
  if (now.gravity > before.gravity) return 'Heavier air, and more wind';
  return 'Keep it up!';
}
