// The yard: the part of the game that moves. Balloons drift down, the player runs and
// hops along the grass, and a balloon that touches their head is bumped back up.
//
// It knows nothing about counts or stages. It is told what the air is like, and it says
// when a balloon was bumped and when one came down.

import { Balloon, GROUND, RADIUS, WIDTH } from './balloon.js';
import { Legs } from './legs.js';

const HEIGHT = 640;

const PLAYER_HEIGHT = 156;
const PLAYER_WIDTH = PLAYER_HEIGHT * 0.75;
const RUN_SPEED = 390;
// Where the player's head is, measured down from the top of their picture, and how big.
const HEAD_DOWN = 48;
const HEAD_RADIUS = 33;

// No bump is ever dead straight, so a player can't just stand under the balloon.
const WOBBLE = 90;

// A gust builds and dies away over a few seconds, then another comes from somewhere else.
const GUST_SECONDS = 2.6;

const LINE = '#1d2136';
const GOLD = '#fcbf49';
const COLORS = ['#d62828', '#3a86ff', GOLD];

const clouds = [
  { x: 90, y: 110, size: 1 },
  { x: 330, y: 70, size: 0.8 },
  { x: 400, y: 230, size: 0.6 },
];

export class Yard {
  constructor(canvas, { bumped, down }) {
    this.canvas = canvas;
    this.pen = canvas.getContext('2d');
    this.bumped = bumped;
    this.down = down;
    this.balloons = [];
    this.x = WIDTH / 2;
    this.legs = new Legs();
    this.heading = 0;
    this.keys = new Set();
    this.target = undefined;
    this.picture = undefined;
    this.running = false;
    this.air = { gravity: 0, wind: 0, balloons: 1 };
    this.gust = 0;
    this.gustWanted = 0;
    this.gustLeft = 0;
    this.listen();
    this.fit();
  }

  /** The player's picture, as an image, or nothing for the stand-in. */
  wear(picture) {
    this.picture = picture;
  }

  /** A new game: one balloon let go high above the player, in this air. */
  begin(air) {
    this.balloons = [];
    this.x = WIDTH / 2;
    this.legs = new Legs();
    this.gust = 0;
    this.gustLeft = 0;
    this.popped = undefined;
    this.breathe(air);
  }

  /** The air changes, and another balloon comes down if this air has more of them. */
  breathe(air) {
    this.air = air;
    while (this.balloons.length < air.balloons) {
      const first = this.balloons.length === 0;
      const x = first ? WIDTH / 2 : RADIUS + Math.random() * (WIDTH - 2 * RADIUS);
      const color = COLORS[this.balloons.length % COLORS.length];
      this.balloons.push(new Balloon(x, first ? 130 : RADIUS + 4, color));
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.fit();
    this.last = performance.now();
    requestAnimationFrame((now) => this.frame(now));
  }

  stop() {
    this.running = false;
    this.keys.clear();
    this.legs.relax();
    this.target = undefined;
  }

  frame(now) {
    if (!this.running) return;
    // A tab left in the background comes back to where it was, not to a balloon on the grass.
    const seconds = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    if (!this.popped) {
      this.move(seconds);
      this.blow(seconds);
      this.float(seconds);
    }
    this.draw();
    requestAnimationFrame((next) => this.frame(next));
  }

  move(seconds) {
    const left = this.keys.has('ArrowLeft') || this.keys.has('a');
    const right = this.keys.has('ArrowRight') || this.keys.has('d');
    let heading = Number(right) - Number(left);
    if (heading !== 0) this.target = undefined;
    else if (this.target !== undefined) {
      const away = this.target - this.x;
      if (Math.abs(away) < 5) this.target = undefined;
      else heading = Math.sign(away);
    }
    this.heading = heading;
    const reach = PLAYER_WIDTH / 2;
    this.x = Math.min(WIDTH - reach, Math.max(reach, this.x + heading * RUN_SPEED * seconds));
    this.legs.step(seconds);
  }

  blow(seconds) {
    this.gustLeft -= seconds;
    if (this.gustLeft <= 0) {
      this.gustLeft = GUST_SECONDS;
      this.gustWanted = (Math.random() * 2 - 1) * this.air.wind;
    }
    this.gust += (this.gustWanted - this.gust) * Math.min(1, seconds * 1.5);
  }

  float(seconds) {
    const head = {
      x: this.x,
      y: GROUND - this.legs.lift - PLAYER_HEIGHT + HEAD_DOWN,
      radius: HEAD_RADIUS,
      vx: this.heading * RUN_SPEED,
      vy: -this.legs.rising,
      power: this.legs.power,
    };
    for (const balloon of this.balloons) {
      balloon.drift(seconds, { gravity: this.air.gravity, gust: this.gust });
      if (balloon.bumpedBy(head, (Math.random() * 2 - 1) * WOBBLE)) this.bumped();
      if (balloon.down) {
        this.popped = balloon;
        this.down();
        return;
      }
    }
  }

  draw() {
    const { pen } = this;
    pen.setTransform(this.scale, 0, 0, this.scale, 0, 0);

    const day = pen.createLinearGradient(0, 0, 0, HEIGHT);
    day.addColorStop(0, '#3f9bf0');
    day.addColorStop(1, '#bfe6ff');
    pen.fillStyle = day;
    pen.fillRect(0, 0, WIDTH, HEIGHT);

    pen.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const cloud of clouds) {
      for (const [dx, dy, r] of [[0, 0, 30], [34, 8, 24], [-34, 10, 22], [10, -16, 22]]) {
        pen.beginPath();
        pen.arc(cloud.x + dx * cloud.size, cloud.y + dy * cloud.size, r * cloud.size, 0, Math.PI * 2);
        pen.fill();
      }
    }

    pen.fillStyle = '#3fae6a';
    pen.beginPath();
    pen.moveTo(0, GROUND - 4);
    pen.quadraticCurveTo(WIDTH / 2, GROUND - 26, WIDTH, GROUND - 4);
    pen.lineTo(WIDTH, HEIGHT);
    pen.lineTo(0, HEIGHT);
    pen.fill();

    this.drawPlayer();
    this.drawCharge();
    for (const balloon of this.balloons) this.drawBalloon(balloon);
  }

  drawPlayer() {
    const { pen } = this;
    const { lift, charge } = this.legs;
    // Knees bent, they are a little shorter and a little wider, feet still on the grass.
    const height = PLAYER_HEIGHT * (1 - 0.1 * charge);
    const width = PLAYER_WIDTH * (1 + 0.06 * charge);
    const left = this.x - width / 2;
    const top = GROUND - lift - height;
    // A shadow that shrinks as they leave the ground.
    pen.fillStyle = 'rgba(29, 33, 54, 0.22)';
    pen.beginPath();
    pen.ellipse(this.x, GROUND - 2, Math.max(40 - lift * 0.12, 12), 8, 0, 0, Math.PI * 2);
    pen.fill();

    if (this.picture) {
      pen.drawImage(this.picture, left, top, width, height);
      return;
    }
    // Outside the arcade there is nobody to draw, so a round stand-in does the bumping.
    pen.fillStyle = '#ff7a59';
    pen.strokeStyle = LINE;
    pen.lineWidth = 4;
    pen.beginPath();
    pen.roundRect(this.x - 30, top + 76, 60, height - 78, 22);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.arc(this.x, top + HEAD_DOWN, HEAD_RADIUS, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
  }

  // How wound up the hop is, as a bar on the grass under the player. A tap never shows it.
  drawCharge() {
    const { charge } = this.legs;
    if (charge === 0) return;
    const { pen } = this;
    const [width, height] = [72, 12];
    const left = Math.min(WIDTH - width - 6, Math.max(6, this.x - width / 2));
    const top = GROUND + 14;
    pen.fillStyle = 'rgba(29, 33, 54, 0.45)';
    pen.beginPath();
    pen.roundRect(left, top, width, height, height / 2);
    pen.fill();
    pen.fillStyle = charge === 1 ? '#ff7a59' : GOLD;
    pen.beginPath();
    pen.roundRect(left, top, Math.max(width * charge, height), height, height / 2);
    pen.fill();
    pen.strokeStyle = LINE;
    pen.lineWidth = 3;
    pen.beginPath();
    pen.roundRect(left, top, width, height, height / 2);
    pen.stroke();
  }

  drawBalloon(balloon) {
    const { pen } = this;
    if (balloon === this.popped) {
      // What is left of it on the grass.
      pen.strokeStyle = balloon.color;
      pen.lineWidth = 5;
      pen.lineCap = 'round';
      for (let ray = 0; ray < 8; ray += 1) {
        const turn = (Math.PI * 2 * ray) / 8;
        pen.beginPath();
        pen.moveTo(balloon.x + Math.cos(turn) * 18, balloon.y + Math.sin(turn) * 18);
        pen.lineTo(balloon.x + Math.cos(turn) * 40, balloon.y + Math.sin(turn) * 40);
        pen.stroke();
      }
      return;
    }
    pen.strokeStyle = 'rgba(29, 33, 54, 0.55)';
    pen.lineWidth = 2;
    pen.beginPath();
    pen.moveTo(balloon.x, balloon.y + RADIUS + 8);
    pen.quadraticCurveTo(balloon.x - 10 - balloon.vx * 0.05, balloon.y + RADIUS + 30, balloon.x - balloon.vx * 0.08, balloon.y + RADIUS + 52);
    pen.stroke();

    pen.fillStyle = balloon.color;
    pen.strokeStyle = LINE;
    pen.lineWidth = 4;
    pen.beginPath();
    pen.ellipse(balloon.x, balloon.y, RADIUS * 0.88, RADIUS, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.moveTo(balloon.x - 6, balloon.y + RADIUS);
    pen.lineTo(balloon.x + 6, balloon.y + RADIUS);
    pen.lineTo(balloon.x, balloon.y + RADIUS + 9);
    pen.closePath();
    pen.fill();
    pen.stroke();

    pen.fillStyle = 'rgba(255, 255, 255, 0.45)';
    pen.beginPath();
    pen.ellipse(balloon.x - 11, balloon.y - 13, 7, 11, -0.4, 0, Math.PI * 2);
    pen.fill();
  }

  // The canvas has as many dots as the screen will show it with, so the balloon stays sharp.
  fit() {
    const dots = Math.min(window.devicePixelRatio || 1, 3);
    this.scale = dots;
    this.canvas.width = WIDTH * dots;
    this.canvas.height = HEIGHT * dots;
    this.draw();
  }

  listen() {
    const key = (event) => (event.key.length === 1 ? event.key.toLowerCase() : event.key);
    const steers = ['ArrowLeft', 'ArrowRight', 'a', 'd'];
    const hops = ['ArrowUp', 'w', ' '];
    // The hop key bends the knees when it goes down and springs when it comes up, so a
    // tap is a hop and a hold is a bigger one.
    addEventListener('keydown', (event) => {
      if (!this.running) return;
      if (hops.includes(key(event))) this.legs.bend();
      else if (steers.includes(key(event))) this.keys.add(key(event));
      else return;
      // The arrow keys and the space bar would scroll the page under the game.
      event.preventDefault();
    });
    addEventListener('keyup', (event) => {
      if (hops.includes(key(event))) this.legs.spring();
      this.keys.delete(key(event));
    });
    addEventListener('blur', () => {
      this.keys.clear();
      this.legs.relax();
    });

    // A tap or a click says where to go, with a hop on the way: tap at the balloon and the
    // player runs under it and jumps. Held down, it winds the hop up like a held key.
    const walkTo = (event) => {
      const box = this.canvas.getBoundingClientRect();
      this.target = ((event.clientX - box.left) / box.width) * WIDTH;
    };
    this.canvas.addEventListener('pointerdown', (event) => {
      if (!this.running) return;
      this.canvas.setPointerCapture(event.pointerId);
      walkTo(event);
      this.legs.bend();
    });
    this.canvas.addEventListener('pointermove', (event) => {
      if (event.buttons > 0 || event.pointerType === 'touch') walkTo(event);
    });
    this.canvas.addEventListener('pointerup', () => this.legs.spring());
    this.canvas.addEventListener('pointercancel', () => this.legs.relax());
  }
}
