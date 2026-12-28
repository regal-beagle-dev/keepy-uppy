import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Balloon } from '../site/js/balloon.js';
import { readFileSync } from 'node:fs';
import {
  bumpsAStage,
  isSet,
  keepPace,
  pace,
  paceFor,
  PACES,
  timesAsHeavy,
  UP_TO_THE_PLAYER,
} from '../site/js/settings.js';
import { air, BUMPS_A_STAGE, LEAST_BUMPS, MOST_BUMPS } from '../site/js/stages.js';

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

test('until a grown-up chooses, the game is played at the player’s own pace', () => {
  const kept = shelf();
  keepPace('slow', kept);

  for (const grownUps of [{}, undefined, { speed: UP_TO_THE_PLAYER }]) {
    assert.equal(isSet(grownUps), false);
    assert.equal(paceFor(grownUps, kept), 'slow');
  }
});

test('a pace a grown-up chose is the pace, whatever the player set', () => {
  const kept = shelf();
  keepPace('slow', kept);

  assert.equal(isSet({ speed: 'fast' }), true);
  assert.equal(paceFor({ speed: 'fast' }, kept), 'fast');
});

test('something that isn’t a pace is not a grown-up’s choice', () => {
  const kept = shelf();

  for (const not of ['warp', '', 7, null]) {
    assert.equal(isSet({ speed: not }), false);
    assert.equal(paceFor({ speed: not }, kept), 'normal');
  }
});

test('a stage is ten bumps until a grown-up sets another number', () => {
  assert.equal(bumpsAStage({}), 10);
  assert.equal(bumpsAStage(undefined), 10);
  assert.equal(bumpsAStage({ 'bumps-a-stage': 5 }), 5);
  assert.equal(bumpsAStage({ 'bumps-a-stage': 20 }), 20);
});

test('a number of bumps a stage can’t be is not believed', () => {
  for (const not of [4, 21, 7.5, '12', null, true]) {
    assert.equal(bumpsAStage({ 'bumps-a-stage': not }), 10);
  }
});

test('arcade.json offers a grown-up what the game reads, with the same limits', () => {
  const said = JSON.parse(readFileSync(new URL('../site/arcade.json', import.meta.url), 'utf8'));
  const [speed, bumps] = said.settings;

  assert.deepEqual(
    said.settings.map((each) => each.key),
    ['speed', 'bumps-a-stage'],
  );
  assert.deepEqual(speed.choices, [UP_TO_THE_PLAYER, ...PACES.map((each) => each.pace)]);
  assert.equal(speed.default, UP_TO_THE_PLAYER);
  assert.deepEqual(
    [bumps.min, bumps.max, bumps.default],
    [LEAST_BUMPS, MOST_BUMPS, BUMPS_A_STAGE],
  );
  for (const setting of said.settings) assert.ok(setting.name.trim());
});
