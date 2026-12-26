import assert from 'node:assert/strict';
import { test } from 'node:test';
import { air, checkpoint, stageAt, stageName, startOf } from '../site/js/stages.js';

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
