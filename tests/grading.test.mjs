import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gradeFromRaw } from '../src/grading.mjs';

test('fail below 70', () => {
  const g = gradeFromRaw(69, 100);
  assert.equal(g.letter, 'F');
  assert.equal(g.passed, false);
  assert.equal(g.percent, 69);
});
test('C band at 70', () => {
  const g = gradeFromRaw(70, 100);
  assert.equal(g.letter, 'C');
  assert.equal(g.passed, true);
});
test('B band at 85', () => {
  const g = gradeFromRaw(85, 100);
  assert.equal(g.letter, 'B');
  assert.equal(g.passed, true);
});
test('A band at 95', () => {
  const g = gradeFromRaw(95, 100);
  assert.equal(g.letter, 'A');
  assert.equal(g.passed, true);
});
test('percent rounded to 2 decimals', () => {
  const g = gradeFromRaw(1, 3);
  assert.equal(g.percent, 33.33);
});
