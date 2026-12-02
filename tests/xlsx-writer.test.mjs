import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeGradeXlsx } from '../src/xlsx-writer.mjs';

test('writes xlsx buffer with student score row', async () => {
  const buf = await writeGradeXlsx({
    studentName: 'Alice',
    assignmentName: 'Math Quiz 1',
    subject: 'Mathematics',
    gradeLevel: '5',
    dateGraded: '2026-12-02',
    totalPointsPossible: 50,
    pointsEarned: 40,
    percent: 80,
    letter: 'B',
    passed: true,
    incorrectNotes: ['q2: wrong operation']
  }, { totalPointsPossible: 50 });
  assert.ok(Buffer.isBuffer(buf));
  assert.ok(buf.length > 0);
});

test('xlsx buffer starts with PK zip signature', async () => {
  const buf = await writeGradeXlsx({
    studentName: 'Bob',
    assignmentName: 'Science Test',
    subject: 'Science',
    gradeLevel: '8',
    dateGraded: '2026-12-02',
    totalPointsPossible: 100,
    pointsEarned: 92,
    percent: 92,
    letter: 'A',
    passed: true,
    incorrectNotes: []
  }, { totalPointsPossible: 100 });
  // XLSX files are ZIP archives starting with 0x50 0x4B ('PK')
  assert.equal(buf[0], 0x50);
  assert.equal(buf[1], 0x4B);
});
