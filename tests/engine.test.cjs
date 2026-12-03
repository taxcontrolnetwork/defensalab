'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/engine.js');

const fixture = {
  id: 'python-sum', language: 'python',
  questions: [
    { id: 'initial', options: ['0', '1', '3'], answer: 0, explanation: 'La suma comienza en cero.', misconception: 'Confundir el valor inicial.' },
    { id: 'bound', options: ['2', '3', '4'], answer: 1, explanation: 'El límite superior no se incluye.', misconception: 'Incluir el límite superior.' }
  ]
};
const other = { ...fixture, id: 'cpp-sum', language: 'cpp' };

test('state defaults and empty progress have meaningful zero values', () => {
  const state = E.createState();
  assert.equal(state.version, 1);
  assert.deepEqual(E.progress(state, []), { total: 0, completed: 0, percent: 0, answered: 0, correct: 0, accuracy: 0, byLanguage: [], weaknesses: [] });
});

test('recordAnswer is immutable and reports a specific reasoning misconception', () => {
  const original = E.createState();
  const snapshot = structuredClone(original);
  const result = E.recordAnswer(original, fixture, 'initial', 2);
  assert.deepEqual(original, snapshot);
  assert.equal(result.attempts[fixture.id].initial.correct, false);
  const feedback = E.evaluateAnswer(fixture, 'initial', 2);
  assert.equal(feedback.misconception, 'Confundir el valor inicial.');
  assert.equal(E.progress(result, [fixture]).weaknesses[0].count, 1);
  assert.deepEqual(result.completed, []);
});

test('a corrected answer replaces the misconception and completion requires every correct answer', () => {
  let state = E.recordAnswer(E.createState(), fixture, 'initial', 2);
  state = E.recordAnswer(state, fixture, 'initial', 0);
  assert.equal(E.progress(state, [fixture]).answered, 1);
  assert.deepEqual(E.progress(state, [fixture]).weaknesses, []);
  assert.deepEqual(state.completed, []);
  state = E.recordAnswer(state, fixture, 'bound', 1);
  assert.deepEqual(state.completed, [fixture.id]);
  const progress = E.progress(state, [fixture, other]);
  assert.equal(progress.percent, 50);
  assert.equal(progress.accuracy, 100);
  assert.deepEqual(progress.byLanguage.map(item => item.percent), [100, 0]);
});

test('repeating a checked answer does not inflate activity or completion', () => {
  let state = E.recordAnswer(E.createState(), fixture, 'initial', 0);
  state = E.recordAnswer(state, fixture, 'bound', 1);
  state = E.recordAnswer(state, other, 'initial', 0);
  state = E.recordAnswer(state, other, 'bound', 1);
  state.lastExercise = fixture.id;
  const prior = structuredClone(state);
  state = E.recordAnswer(state, fixture, 'bound', 1);
  assert.deepEqual(state, prior);
  assert.equal(state.activity.filter(item => item.type === 'complete' && item.exerciseId === fixture.id).length, 1);
});

test('a changed wrong answer removes completion until corrected, without duplicating completion events', () => {
  let state = E.recordAnswer(E.createState(), fixture, 'initial', 0);
  state = E.recordAnswer(state, fixture, 'bound', 1);
  state = E.recordAnswer(state, fixture, 'bound', 2);
  assert.deepEqual(state.completed, []);
  assert.equal(E.progress(state, [fixture]).completed, 0);
  state = E.recordAnswer(state, fixture, 'bound', 1);
  assert.equal(state.activity.filter(item => item.type === 'complete').length, 1);
});

test('aggregate progress recomputes correctness instead of trusting imported flags or completed ids', () => {
  const state = E.createState();
  state.completed = [fixture.id, 'no-longer-present'];
  state.attempts[fixture.id] = { initial: { selected: 2, correct: true }, bound: { selected: 1, correct: true } };
  const result = E.progress(state, [fixture]);
  assert.equal(result.completed, 0);
  assert.equal(result.accuracy, 50);
});

test('bookmark and note helpers preserve prior state and remove empty notes', () => {
  const original = E.createState();
  const bookmarked = E.toggleBookmark(original, fixture.id);
  assert.deepEqual(original.bookmarks, []);
  assert.deepEqual(bookmarked.bookmarks, [fixture.id]);
  assert.deepEqual(E.toggleBookmark(bookmarked, fixture.id).bookmarks, []);
  const noted = E.setNote(original, fixture.id, '<script>plain text</script>');
  assert.equal(noted.notes[fixture.id], '<script>plain text</script>');
  assert.deepEqual(original.notes, {});
  assert.deepEqual(E.setNote(noted, fixture.id, '').notes, {});
});

test('export/import roundtrip keeps preferences, progress and notes', () => {
  let state = E.recordAnswer(E.createState(), fixture, 'initial', 0);
  state = E.setNote(state, fixture.id, 'Revisar límites.');
  state = E.toggleBookmark(state, fixture.id);
  state.theme = 'dark';
  state.fontScale = 1.1;
  state.studySeconds = 900;
  assert.deepEqual(E.importState(E.exportState(state)), state);
});

test('corrupt, incompatible, incomplete and malformed imports are rejected', () => {
  for (const json of ['not JSON', 'null', '[]', '{"version":2}', '{"version":1}', JSON.stringify({ ...E.createState(), attempts: { x: { q: { selected: -1, correct: true } } } })]) {
    assert.throws(() => E.importState(json), Error);
  }
});

test('normalization blocks unsafe keys and constrains preferences and content', () => {
  const polluted = JSON.parse('{"version":1,"attempts":{"__proto__":{"polluted":true},"ok":{"constructor":{"selected":0,"correct":true}}},"notes":{"__proto__":"bad","safe":"hola"},"fontScale":999,"studySeconds":-10,"bookmarks":["constructor","ok","ok",12]}');
  const state = E.normalizeState(polluted);
  assert.equal({}.polluted, undefined);
  assert.equal(state.fontScale, 1.3);
  assert.equal(state.studySeconds, 0);
  assert.deepEqual(state.bookmarks, ['ok']);
  assert.deepEqual(state.notes, { safe: 'hola' });
  assert.deepEqual(state.attempts, { ok: {} });
});

test('unknown exercise ids are harmless, invalid questions and selections fail clearly', () => {
  const state = E.createState();
  state.attempts.deleted = { unknown: { selected: 0, correct: false } };
  state.completed.push('deleted');
  assert.equal(E.progress(state, [fixture]).answered, 0);
  assert.throws(() => E.recordAnswer(state, fixture, 'missing', 0), /pregunta/);
  assert.throws(() => E.recordAnswer(state, fixture, 'initial', -1), /Selecciona/);
  assert.throws(() => E.recordAnswer(state, fixture, 'initial', 3), /Selecciona/);
});
