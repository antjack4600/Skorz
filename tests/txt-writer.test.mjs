import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeIncorrectAnswersTxt } from '../src/txt-writer.mjs';

test('writes incorrect answers text', () => {
  const txt = writeIncorrectAnswersTxt({
    studentName: 'Alice',
    assignmentName: 'Math Quiz 1',
    dateGraded: '2026-12-02',
    incorrectNotes: [
      { question: 'q2', wrongAnswer: '5', correctAnswer: '7', comment: 'wrong operation' },
      { question: 'q4', wrongAnswer: '', correctAnswer: '12', comment: 'blank' }
    ]
  });
  assert.ok(txt.includes('Alice'));
  assert.ok(txt.includes('Math Quiz 1'));
  assert.ok(txt.includes('q2'));
  assert.ok(txt.includes('wrong operation'));
  assert.ok(txt.includes('blank'));
});

test('includes grade level and date', () => {
  const txt = writeIncorrectAnswersTxt({
    studentName: 'Bob',
    assignmentName: 'Science Test',
    gradeLevel: '8',
    dateGraded: '2026-12-02',
    incorrectNotes: []
  });
  assert.ok(txt.includes('Grade: 8'));
  assert.ok(txt.includes('2026-12-02'));
});
