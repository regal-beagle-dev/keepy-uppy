import assert from 'node:assert/strict';
import { test } from 'node:test';
import { air, checkpoint, colorOf, news, stageAt, stageName, startOf } from '../site/js/stages.js';

test('every ten bumps is a new stage', () => {
  assert.equal(stageAt(0), 1);
  assert.equal(stageAt(9), 1);
  assert.equal(stageAt(10), 2);
  assert.equal(stageAt(37), 4);
});

test('a stage starts on its ten, and a game carries on from the last one reached', () => {
  assert.equal(startOf(1), 0);
  assert.equal(startOf(4), 30);
  assert.equal(checkpoint(7), 0);
  assert.equal(checkpoint(10), 10);
  assert.equal(checkpoint(29), 20);
});

test('a stage has a name the arcade keeps, and it never changes', () => {
  assert.equal(stageName(1), 'stage-1');
  assert.equal(stageName(12), 'stage-12');
});

test('the air gets heavier and windier with each stage, up to a point', () => {
  assert.ok(air(2).gravity > air(1).gravity);
  assert.ok(air(5).wind > air(2).wind);
  assert.ok(air(1).wind > 0);
  assert.deepEqual(air(13), air(40));
});

test('a player can have the balloons sink slower or faster', () => {
  assert.ok(air(1, 0.7).gravity < air(1).gravity);
  assert.ok(air(1, 1.3).gravity > air(1).gravity);
  assert.equal(air(1, 0.7).wind, air(1).wind);
});

test('a second balloon joins at the fourth stage, and a third at the eighth', () => {
  assert.deepEqual(
    [1, 3, 4, 7, 8, 20].map((stage) => air(stage).balloons),
    [1, 1, 2, 2, 3, 3],
  );
});

test('a grown-up can make a stage fewer bumps, or more', () => {
  assert.equal(stageAt(4, 5), 1);
  assert.equal(stageAt(5, 5), 2);
  assert.equal(stageAt(19, 20), 1);
  assert.equal(stageAt(40, 20), 3);
  assert.equal(startOf(3, 5), 10);
  assert.equal(checkpoint(13, 5), 10);
  assert.equal(checkpoint(13, 20), 0);
});

test('the first stage is as it always was: the same air and the same balloon', () => {
  assert.deepEqual(air(1), { gravity: 230, wind: 10, balloons: 1, radius: 34 });
  assert.equal(colorOf(1), '#d62828');
});

test('the balloon gets a little smaller each stage, down to a smallest it stays at', () => {
  assert.ok(air(2).radius < air(1).radius);
  assert.ok(air(5).radius < air(2).radius);
  assert.equal(air(9).radius, 22);
  assert.equal(air(30).radius, 22);
});

test('every stage is a new color, and balloons up together are never the same one', () => {
  for (let stage = 1; stage < 20; stage += 1) {
    assert.notEqual(colorOf(stage), colorOf(stage + 1));
    assert.equal(new Set([0, 1, 2].map((which) => colorOf(stage, which))).size, 3);
  }
});

test('a new stage says what is new about it, in a few words', () => {
  assert.equal(news(1), '');
  assert.equal(news(2), 'A smaller balloon, and more wind');
  assert.equal(news(4), 'A second balloon!');
  assert.equal(news(8), 'A third balloon!');
  assert.equal(news(11), 'Heavier air, and more wind');
  assert.equal(news(14), 'Keep it up!');
  for (let stage = 2; stage < 30; stage += 1) assert.ok(news(stage).length <= 34);
});
