import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setChanges } from '../src/utils/sets.ts';

const run = (marks, total, set) => {
  const next = new Set(marks);
  for (const [key, done] of setChanges('a', total, marks.includes('a'), (k) => next.has(k), set)) {
    if (done) next.add(key);
    else next.delete(key);
  }
  return [...next].sort();
};

test('one set is partial progress', () => assert.deepEqual(run([], 3, 2), ['a#2']));
test('last set completes the exercise', () => assert.deepEqual(run(['a#1', 'a#2'], 3, 3), ['a']));
test('unchecking a complete exercise keeps the other sets', () =>
  assert.deepEqual(run(['a'], 3, 2), ['a#1', 'a#3']));
test('unchecking a partial set', () => assert.deepEqual(run(['a#1', 'a#2'], 3, 1), ['a#2']));
