import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Balloon, GROUND, RADIUS, WIDTH } from '../site/js/balloon.js';

const still = { gravity: 230 };
const head = { x: 240, y: 440, radius: 34 };

function after(balloon, seconds, air = still) {
  for (let step = 0; step < seconds * 60; step += 1) balloon.drift(1 / 60, air);
  return balloon;
}

test('left alone, a balloon sinks, and never faster than a kid can run', () => {
  const balloon = after(new Balloon(240, 100), 2);

  assert.ok(balloon.y > 100);
  assert.ok(balloon.vy > 0);
  assert.ok(balloon.vy < 200, `sinking at ${balloon.vy}`);
});

test('it is down once it touches the ground, and not before', () => {
  assert.equal(new Balloon(240, GROUND - RADIUS - 1).down, false);
  assert.equal(new Balloon(240, GROUND - RADIUS).down, true);
  assert.equal(after(new Balloon(240, 300), 6).down, true);
});

test('a bump from below sends it up', () => {
  const balloon = new Balloon(240, 440 - 60);
  balloon.vy = 120;

  assert.equal(balloon.bumpedBy(head), true);
  assert.ok(balloon.vy < -300);
  assert.ok(after(balloon, 0.5).y < 440 - 60);
});

test('a head that isn’t touching it doesn’t bump it', () => {
  const balloon = new Balloon(240, 200);
  balloon.vy = 120;

  assert.equal(balloon.bumpedBy(head), false);
  assert.equal(balloon.vy, 120);
});

test('hit off the middle, it goes off to that side', () => {
  const toTheRight = new Balloon(270, 400);
  const toTheLeft = new Balloon(210, 400);
  toTheRight.bumpedBy(head);
  toTheLeft.bumpedBy(head);

  assert.ok(toTheRight.vx > 0);
  assert.ok(toTheLeft.vx < 0);
});

test('a head on its way up hits it harder', () => {
  const standing = new Balloon(240, 400);
  const jumping = new Balloon(240, 400);
  standing.bumpedBy(head);
  jumping.bumpedBy({ ...head, vy: -300 });

  assert.ok(jumping.vy < standing.vy);
});

test('a wobble sends even a square hit off to one side', () => {
  const balloon = new Balloon(240, 400);
  balloon.bumpedBy(head, 60);

  assert.equal(balloon.vx, 60);
});

test('one touch counts once: it can’t be bumped again for a moment', () => {
  const balloon = new Balloon(240, 400);

  assert.equal(balloon.bumpedBy(head), true);
  assert.equal(balloon.bumpedBy(head), false);
  balloon.drift(0.35, still);
  balloon.x = 240;
  balloon.y = 400;
  assert.equal(balloon.bumpedBy(head), true);
});

test('it bounces off the walls and the ceiling, and stays in the picture', () => {
  const balloon = new Balloon(60, 80);
  balloon.vx = -600;
  balloon.vy = -600;
  after(balloon, 0.5);

  assert.ok(balloon.x >= RADIUS && balloon.x <= WIDTH - RADIUS);
  assert.ok(balloon.y >= RADIUS);
  assert.ok(balloon.vx > 0);
});

test('a gust pushes it sideways', () => {
  const balloon = after(new Balloon(240, 100), 1, { gravity: 230, gust: 120 });

  assert.ok(balloon.x > 240);
});

test('a wound-up head hits it harder still', () => {
  const tapped = new Balloon(240, 400);
  const wound = new Balloon(240, 400);
  tapped.bumpedBy({ ...head, vy: -300 });
  wound.bumpedBy({ ...head, vy: -300, power: 1.5 });

  assert.ok(wound.vy < tapped.vy - 150, `${wound.vy} against ${tapped.vy}`);
});

test('a smaller balloon has to be nearer to be bumped, and lands later', () => {
  const big = new Balloon(240, 440 - 60);
  const small = new Balloon(240, 440 - 60, 'red', 22);

  assert.equal(big.bumpedBy(head), true);
  assert.equal(small.bumpedBy(head), false);
  assert.equal(new Balloon(240, GROUND - RADIUS).down, true);
  assert.equal(new Balloon(240, GROUND - RADIUS, 'red', 22).down, false);
  assert.equal(new Balloon(240, GROUND - 22, 'red', 22).down, true);
});

test('a smaller balloon still stays in the picture', () => {
  const balloon = new Balloon(30, 30, 'red', 22);
  balloon.vx = -600;
  balloon.vy = -600;
  after(balloon, 0.5);

  assert.ok(balloon.x >= 22 && balloon.x <= WIDTH - 22);
  assert.ok(balloon.y >= 22);
});
