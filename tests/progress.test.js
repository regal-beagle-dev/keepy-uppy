import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readSave, saveAfter } from '../site/js/progress.js';

test('a save is the count to carry on from and the best so far', () => {
  assert.deepEqual(readSave({ from: 20, best: 27 }), { from: 20, best: 27 });
});

for (const [what, data] of [
  ['no save', null],
  ['a save that isn’t an object', 20],
  ['a count that isn’t the start of a stage', { from: 23, best: 27 }],
  ['the very beginning', { from: 0, best: 7 }],
  ['a best below where it carries on from', { from: 20, best: 12 }],
  ['a count that isn’t whole', { from: 20.5, best: 27 }],
  ['another game’s save', { skill: 'math.add', level: 3 }],
]) {
  test(`${what} is not a place to continue from`, () => {
    assert.equal(readSave(data), null);
  });
}

test('a game that didn’t reach ten leaves nothing to continue from', () => {
  assert.equal(saveAfter(9, null), null);
});

test('a game saves the last stage it reached, and its count as the best', () => {
  assert.deepEqual(saveAfter(27, null), { from: 20, best: 27 });
  assert.deepEqual(saveAfter(10, null), { from: 10, best: 10 });
});

test('a worse game never takes away the place or the best already saved', () => {
  const saved = { from: 30, best: 38 };

  assert.deepEqual(saveAfter(4, saved), saved);
  assert.deepEqual(saveAfter(33, saved), saved);
  assert.deepEqual(saveAfter(41, saved), { from: 40, best: 41 });
});
