import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Balloon } from '../site/js/balloon.js';
import { keepPace, pace, PACES, timesAsHeavy } from '../site/js/settings.js';
import { air } from '../site/js/stages.js';

const shelf = () => {
  const held = new Map();
  return { getItem: (key) => held.get(key) ?? null, setItem: (key, value) => held.set(key, value) };
};
const broken = {
  getItem() {
    throw new Error('storage is off');
  },
  setItem() {
    throw new Error('storage is off');
  },
};

test('until someone chooses, the balloons sink at the usual pace', () => {
  assert.equal(pace(shelf()), 'normal');
});

test('a pace that was chosen is the pace next time', () => {
  const kept = shelf();
  keepPace('slow', kept);

  assert.equal(pace(kept), 'slow');
});

test('something that isn’t a pace is neither kept nor believed', () => {
  const kept = shelf();
  keepPace('warp', kept);
  assert.equal(pace(kept), 'normal');

  kept.setItem('keepy-uppy:pace', 'warp');
  assert.equal(pace(kept), 'normal');
});

test('a browser that keeps nothing plays at the usual pace, and nothing throws', () => {
  assert.doesNotThrow(() => keepPace('fast', broken));
  assert.equal(pace(broken), 'normal');
});

test('slow is lighter air than normal, and fast is heavier', () => {
  assert.ok(timesAsHeavy('slow') < 1);
  assert.equal(timesAsHeavy('normal'), 1);
  assert.ok(timesAsHeavy('fast') > 1);
  assert.equal(timesAsHeavy('warp'), 1);
  assert.deepEqual(PACES.map((each) => each.pace), ['slow', 'normal', 'fast']);
});

test('the paces are far enough apart to see: how far a balloon sinks in two seconds', () => {
  const sunk = (chosen) => {
    const balloon = new Balloon(240, 100, 'red');
    for (let step = 0; step < 120; step += 1) balloon.drift(1 / 60, air(1, timesAsHeavy(chosen)));
    return balloon.y - 100;
  };

  assert.ok(sunk('slow') < sunk('normal') * 0.6);
  assert.ok(sunk('fast') > sunk('normal') * 1.5);
});
