// The player's legs: how they hop.
//
// A tap is the hop it always was. Holding the key first bends the knees, for up to
// FULL_BEND seconds, and letting go springs: a longer hold is a higher hop and a harder
// bump, so the balloon goes further.

const HOP = 470;
const GRAVITY = 1500;

// Shorter than this is a tap, however long a finger takes to come off the key.
const TAP = 0.15;
export const FULL_BEND = 0.6;
// What a full bend is worth: how many times as fast off the ground, and as hard a bump.
const HIGHEST = 1.3;
const HARDEST = 1.5;

/** How wound up a hold of this many seconds is, from 0 for a tap to 1. */
export const wound = (seconds) => Math.min(Math.max((seconds - TAP) / (FULL_BEND - TAP), 0), 1);

export class Legs {
  constructor() {
    // How far off the ground the player is, and how fast they are going up.
    this.lift = 0;
    this.rising = 0;
    // How many times as hard their head hits while this hop lasts.
    this.power = 1;
    this.held = undefined;
  }

  get onTheGround() {
    return this.lift === 0 && this.rising === 0;
  }

  /** How wound up they are now, from 0 to 1. Nothing unless they are bending. */
  get charge() {
    return this.held === undefined ? 0 : wound(this.held);
  }

  /** The key went down. */
  bend() {
    if (this.held === undefined) this.held = 0;
  }

  /** The key came up: off the ground they go, as hard as they wound up. */
  spring() {
    if (this.held === undefined) return;
    const charge = this.charge;
    this.held = undefined;
    if (!this.onTheGround) return;
    this.rising = HOP * (1 + (HIGHEST - 1) * charge);
    this.power = 1 + (HARDEST - 1) * charge;
  }

  /** Straightens up without hopping: the game stopped, or the key was lost. */
  relax() {
    this.held = undefined;
  }

  /** Moves them on by this many seconds. */
  step(seconds) {
    // Only knees bent on the ground wind up: a key held in the air is just waiting.
    if (this.held !== undefined && this.onTheGround) this.held += seconds;
    if (this.onTheGround) return;
    this.lift += this.rising * seconds;
    this.rising -= GRAVITY * seconds;
    if (this.lift <= 0) {
      this.lift = 0;
      this.rising = 0;
      this.power = 1;
    }
  }
}
