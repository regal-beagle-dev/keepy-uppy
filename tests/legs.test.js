import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Balloon } from '../site/js/balloon.js';
import { FULL_BEND, Legs, wound } from '../site/js/legs.js';

const FRAME = 1 / 60;

// Holds the key for this long, lets go, and follows the hop to the ground.
function hopAfter(seconds) {
  const legs = new Legs();
  legs.bend();
  for (let held = 0; held < seconds; held += FRAME) legs.step(FRAME);
  legs.spring();
  const off = { rising: legs.rising, power: legs.power };
  let highest = 0;
  let frames = 0;
  do {
    legs.step(FRAME);
    highest = Math.max(highest, legs.lift);
    frames += 1;
  } while (!legs.onTheGround && frames < 600);
  return { ...off, highest, legs };
}

// How high a balloon gets when a head hops into it from just below, this wound up.
function bumpedTo(seconds) {
  const legs = new Legs();
  legs.bend();
  for (let held = 0; held < seconds; held += FRAME) legs.step(FRAME);
  legs.spring();
  const balloon = new Balloon(240, 380);
  balloon.bumpedBy({ x: 240, y: 440, radius: 33, vy: -legs.rising, power: legs.power });
  let highest = balloon.y;
  for (let frame = 0; frame < 180; frame += 1) {
    balloon.drift(FRAME, { gravity: 230 });
    highest = Math.min(highest, balloon.y);
  }
  return 380 - highest;
}

test('a tap is the hop it always was', () => {
  const tap = hopAfter(0.08);

  assert.equal(tap.rising, 470);
  assert.equal(tap.power, 1);
  assert.ok(tap.highest > 65 && tap.highest < 80, `a tap lifts them ${tap.highest}`);
});

test('a hold shorter than a tap takes winds nothing up, and a full bend is all there is', () => {
  assert.equal(wound(0), 0);
  assert.equal(wound(0.15), 0);
  assert.ok(wound(0.4) > 0 && wound(0.4) < 1);
  assert.equal(wound(FULL_BEND), 1);
  assert.equal(wound(5), 1);
});

test('the longer the key is held, the higher the hop', () => {
  const [tap, half, full] = [0.08, 0.4, FULL_BEND + 0.05].map(hopAfter);

  assert.ok(half.highest > tap.highest);
  assert.ok(full.highest > half.highest);
  assert.ok(full.highest > tap.highest * 1.5, `${full.highest} against ${tap.highest}`);
});

test('holding past a full bend adds nothing more', () => {
  assert.equal(hopAfter(3).rising, hopAfter(FULL_BEND + 0.05).rising);
});

test('a wound-up hop sends the balloon further than a tap does', () => {
  const [tap, full] = [bumpedTo(0.08), bumpedTo(FULL_BEND + 0.05)];

  assert.ok(full > tap * 1.3, `${full} against ${tap}`);
});

test('the charge shows only while the knees are bent, and fills as they bend', () => {
  const legs = new Legs();
  assert.equal(legs.charge, 0);

  legs.bend();
  for (let held = 0; held < 0.4; held += FRAME) legs.step(FRAME);
  const halfway = legs.charge;
  for (let held = 0; held < 0.4; held += FRAME) legs.step(FRAME);

  assert.ok(halfway > 0 && halfway < 1);
  assert.equal(legs.charge, 1);
  legs.spring();
  assert.equal(legs.charge, 0);
});

test('the power of a hop lasts until they land, then a head is just a head again', () => {
  const { legs } = hopAfter(FULL_BEND + 0.05);

  assert.equal(legs.power, 1);
  assert.equal(legs.lift, 0);
});

test('a key pressed in the air waits for the ground: it winds nothing up until they land', () => {
  const legs = new Legs();
  legs.bend();
  legs.spring();
  legs.step(FRAME);
  assert.equal(legs.onTheGround, false);

  legs.bend();
  for (let frame = 0; frame < 10; frame += 1) legs.step(FRAME);
  assert.equal(legs.charge, 0);
  const rising = legs.rising;
  legs.spring();

  // Letting go in the air is no second hop.
  assert.equal(legs.rising, rising);
});

test('straightening up without hopping forgets the bend', () => {
  const legs = new Legs();
  legs.bend();
  for (let held = 0; held < 0.5; held += FRAME) legs.step(FRAME);
  legs.relax();
  legs.spring();

  assert.equal(legs.onTheGround, true);
  assert.equal(legs.charge, 0);
});
