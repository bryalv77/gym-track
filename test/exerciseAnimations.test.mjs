import assert from 'node:assert/strict';
import { test } from 'node:test';
import { animationSequence, matchCatalogSlug } from '../src/utils/exerciseAnimationMatch.ts';

test('matches the most specific catalog name', () => {
  assert.equal(matchCatalogSlug('Front Squat'), 'front-squat');
  assert.equal(matchCatalogSlug('Barbell Back Squat'), 'squat');
  assert.equal(matchCatalogSlug('Incline Barbell Bench Press'), 'incline-bench-press');
});

test('matches across plurals, accents and "single" vs "one"', () => {
  assert.equal(matchCatalogSlug('Single Arm Dumbbell Row'), 'one-arm-dumbbell-row');
  assert.equal(matchCatalogSlug('Dumbbell Biceps Curls'), 'bicep-curl');
});

test('returns null instead of guessing for unknown exercises', () => {
  assert.equal(matchCatalogSlug('Towel Snatch'), null);
  assert.equal(matchCatalogSlug('Chest Press'), null);
});

test('animation sequence loops forward and back', () => {
  assert.deepEqual(animationSequence(3), [0, 1, 2, 1]);
  assert.deepEqual(animationSequence(2), [0, 1]);
  assert.deepEqual(animationSequence(1), [0]);
});
