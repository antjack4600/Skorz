import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWritingPrompt, parseWritingResponse, isKnownAssignment } from '../src/ai-writing.mjs';

test('buildWritingPrompt embeds preloaded rubric and student writing', () => {
  const p = buildWritingPrompt({
    assignment: { name: 'English Essay', subject: 'english', totalPointsPossible: 20, rubric: 'Persuasive essay: thesis, 2 supporting paragraphs, conclusion.' },
    studentWriting: 'I believe recycling helps the planet.',
  });
  assert.ok(p.includes('Persuasive essay'));
  assert.ok(p.includes('I believe recycling helps'));
});

test('parseWritingResponse computes raw points from AI answers', () => {
  const r = parseWritingResponse(JSON.stringify({ answers: [{ questionId: 'q1', score: 14, confidence: 0.85 }] }), { pointsPerQuestion: { q1: 20 }, questionIds: ['q1'] });
  assert.equal(r.rawPointsEarned, 14);
});

test('parseWritingResponse flags needsReview when rubric or answer missing', () => {
  const r = parseWritingResponse(JSON.stringify({ answers: [{ questionId: 'q1', score: 14 }] }), { pointsPerQuestion: { q1: 20 }, questionIds: ['q1'] });
  assert.equal(r.needsReview, true);
});

test('isKnownAssignment is false for unknown, true for Pedalion-known', () => {
  assert.equal(isKnownAssignment({ pedalionWorksheetId: 'PED-ENG-5-001' }), true);
  assert.equal(isKnownAssignment({}), false);
});
