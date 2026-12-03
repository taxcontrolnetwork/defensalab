'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/engine.js');
const A = require('../js/academics.js');
require('../js/data.js');
const D = globalThis.DefensaData;
const S = require('../js/space-store.js');

test('academic catalog provides career-specific guidance for each of ten adaptable stages', () => {
  assert.equal(A.careers.length, 17);
  assert.equal(A.semesters.length, 10);
  const third = A.guidance('systems', 3);
  assert.match(third.general, /Ingeniería de Sistemas/);
  assert.ok(third.topics.some(topic => /estructuras de datos/i.test(topic)));
  assert.ok(third.languages.includes('Python'));
  const custom = A.guidance('other', 5, 'Ingeniería de Alimentos');
  assert.match(custom.general, /Ingeniería de Alimentos/);
  assert.throws(() => A.guidance('unknown', 1), /carrera y un semestre/);
  assert.throws(() => A.guidance('systems', 11), /carrera y un semestre/);
});

test('space profiles round-trip independently and preserve progress when metadata is edited', () => {
  const exercise = D.exercises.find(item => item.language === 'python');
  let firstState = E.recordAnswer(E.createState(), exercise, exercise.questions[0].id, exercise.questions[0].answer);
  firstState = E.setNote(firstState, exercise.id, 'Explicar el recorrido.');
  const first = S.createSpace({careerId:'systems', semester:3, duration:10, level:'initial'}, firstState, 'space-first');
  const second = S.createSpace({careerId:'software', semester:2, duration:8, level:'intermediate'}, E.createState(), 'space-second');
  const stored = {...S.createStore(), activeId:first.id, spaces:[first, second]};
  const restored = S.parseStore(S.serializeStore(stored));
  assert.equal(E.importState(restored.spaces[0].progress).notes[exercise.id], 'Explicar el recorrido.');
  assert.deepEqual(E.importState(restored.spaces[1].progress).attempts, {});

  const edited = S.normalizeStore({
    ...restored,
    spaces:restored.spaces.map(space => space.id === first.id
      ? {...space, careerId:'ai', semester:4, duration:9, level:'advanced'}
      : space)
  });
  assert.equal(edited.spaces[0].careerId, 'ai');
  assert.deepEqual(E.importState(edited.spaces[0].progress), firstState);
  assert.equal(E.progress(E.importState(edited.spaces[1].progress), D.exercises).answered, 0);
});

test('invalid, duplicate, or inconsistent saved spaces are rejected without normalization into success', () => {
  const profile = S.createSpace({careerId:'systems', semester:3, duration:10, level:'initial'}, E.createState(), 'space-safe');
  const base = {...S.createStore(), activeId:profile.id, spaces:[profile]};
  assert.throws(() => S.normalizeStore({...base, activeId:'space-missing'}), /no existe/);
  assert.throws(() => S.normalizeStore({...base, spaces:[profile, profile]}), /repetido/);
  assert.throws(() => S.createSpace({careerId:'unknown', semester:1, duration:8, level:'initial'}, E.createState(), 'space-invalid'), /carrera/);
  assert.throws(() => S.createSpace({careerId:'systems', semester:9, duration:8, level:'initial'}, E.createState(), 'space-invalid'), /semestre/);
  assert.throws(() => S.parseStore('{broken'), /No se pudieron leer/);
});
