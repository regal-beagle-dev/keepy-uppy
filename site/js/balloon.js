// A balloon: light, slow, and pushed about by the air.
//
// It sinks, drifts with the wind, and bounces off the walls and the ceiling. A bump from
// below sends it up, and off to the side if it wasn't hit square on. It is down when it
// touches the ground. It can be any size: a later stage has a smaller one.

export const WIDTH = 480;
export const GROUND = 592;
export const RADIUS = 34;

// The air holds a balloon back, so it never falls faster than a kid can run.
const DRAG = 1.5;
const BUMP = 345;
const GLANCE = 3.4;
const WALL_BOUNCE = 0.6;

export class Balloon {
  constructor(x, y, color, radius = RADIUS) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.color = color;
    this.radius = radius;
    // A moment after a bump in which it can't be bumped again, so one touch counts once.
    this.untouchable = 0;
  }

  get down() {
    return this.y + this.radius >= GROUND;
  }

  /** Moves it on by this many seconds, in air with this gravity and this push sideways. */
  drift(seconds, { gravity, gust = 0 }) {
    this.vy += gravity * seconds;
    this.vx += gust * seconds;
    const slowed = Math.max(0, 1 - DRAG * seconds);
    this.vx *= slowed;
    this.vy *= slowed;
    this.x += this.vx * seconds;
    this.y += this.vy * seconds;
    this.untouchable = Math.max(0, this.untouchable - seconds);

    if (this.x < this.radius) {
      this.x = this.radius;
      this.vx = Math.abs(this.vx) * WALL_BOUNCE;
    } else if (this.x > WIDTH - this.radius) {
      this.x = WIDTH - this.radius;
      this.vx = -Math.abs(this.vx) * WALL_BOUNCE;
    }
    if (this.y < this.radius) {
      this.y = this.radius;
      this.vy = Math.abs(this.vy) * WALL_BOUNCE;
    }
  }

  /**
   * Whether a head at this place, this big, moving this fast, is touching it. If so it is
   * sent up, and sideways by how far off the middle it was hit and how the head was moving.
   * `power` is how many times as hard a wound-up hop hits. `wobble` is a little extra
   * sideways, so that standing still is never enough.
   */
  bumpedBy({ x, y, radius, vx = 0, vy = 0, power = 1 }, wobble = 0) {
    if (this.untouchable > 0) return false;
    const apart = Math.hypot(this.x - x, this.y - y);
    if (apart > this.radius + radius) return false;

    // A head on its way up hits harder.
    this.vy = -BUMP * power + Math.min(vy, 0) * 0.5;
    this.vx = (this.x - x) * GLANCE + vx * 0.35 + wobble;
    this.untouchable = 0.3;
    return true;
  }
}
