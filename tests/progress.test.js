import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readSave, saveAfter } from '../site/js/progress.js';

test('a save is the count to carry on from and the best so far', () => {
  assert.deepEqual(readSave({ from: 20, best: 27 }), { from: 20, best: 27 });
});

for (const [what, data] of [
  ['no save', null],
  ['a save that isn’t an object', 20],
  ['a count below the fewest bumps a stage can be', { from: 4, best: 27 }],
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

test('a stage can be any size a grown-up can set, so any such count is a place to continue from', () => {
  assert.deepEqual(readSave({ from: 5, best: 9 }), { from: 5, best: 9 });
  assert.deepEqual(readSave({ from: 23, best: 27 }), { from: 23, best: 27 });
});

test('with shorter stages a game saves sooner, and with longer ones later', () => {
  assert.deepEqual(saveAfter(7, null, 5), { from: 5, best: 7 });
  assert.equal(saveAfter(14, null, 15), null);
  assert.deepEqual(saveAfter(31, null, 15), { from: 30, best: 31 });
});

test('a place saved under shorter stages is kept when the stages get longer', () => {
  assert.deepEqual(saveAfter(7, { from: 5, best: 6 }, 10), { from: 5, best: 7 });
});
