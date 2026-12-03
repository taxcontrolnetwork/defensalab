'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('../js/engine.js');
require('../js/data.js');
const D = globalThis.DefensaData;
const root = path.resolve(__dirname, '..');

test('catalog has twelve complete exercises distributed across all six declared languages', () => {
  assert.equal(D.languages.length, 6);
  assert.equal(D.exercises.length, 12);
  assert.equal(new Set(D.languages.map(language => language.id)).size, 6);
  assert.equal(new Set(D.exercises.map(exercise => exercise.id)).size, 12);
  const expected = { python: 3, cpp: 3, javascript: 3, java: 1, sql: 1, typescript: 1 };
  for (const language of D.languages) {
    assert.ok(language.name && language.description && language.short);
    assert.equal(D.exercises.filter(exercise => exercise.language === language.id).length, expected[language.id]);
  }
});

test('every defense has distinct questions, valid choices and specific reasoning feedback', () => {
  const allQuestionIds = new Set();
  for (const exercise of D.exercises) {
    assert.ok(D.languages.some(language => language.id === exercise.language), exercise.id);
    assert.ok(['Inicial', 'Intermedio'].includes(exercise.level), exercise.id);
    assert.ok(Number.isInteger(exercise.duration) && exercise.duration > 0, exercise.id);
    for (const field of ['title', 'description', 'objective', 'category', 'code', 'takeaway']) {
      assert.ok(typeof exercise[field] === 'string' && exercise[field].trim().length > 0, `${exercise.id}: ${field}`);
    }
    assert.ok(exercise.questions.length >= 3, exercise.id);
    assert.equal(new Set(exercise.questions.map(question => question.misconception)).size, exercise.questions.length, exercise.id);
    for (const question of exercise.questions) {
      assert.ok(!allQuestionIds.has(question.id), `Duplicate question ${question.id}`);
      allQuestionIds.add(question.id);
      assert.ok(question.prompt && question.explanation && question.misconception, question.id);
      assert.ok(typeof question.hint === 'string' && question.hint.trim(), `${question.id}: hint`);
      assert.ok(!question.hint.toLocaleLowerCase().includes(question.options[question.answer].toLocaleLowerCase()), `${question.id}: hint reveals answer`);
      assert.ok(question.options.length >= 3, question.id);
      assert.equal(new Set(question.options).size, question.options.length, question.id);
      assert.ok(question.options.every(option => typeof option === 'string' && option.trim().length), question.id);
      assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length, question.id);
      for (let selected = 0; selected < question.options.length; selected++) {
        const feedback = E.evaluateAnswer(exercise, question.id, selected);
        assert.equal(feedback.correct, selected === question.answer, question.id);
        assert.equal(feedback.explanation, question.explanation, question.id);
        assert.equal(feedback.misconception, selected === question.answer ? null : question.misconception, question.id);
      }
    }
  }
  assert.equal(allQuestionIds.size, 36);
});

test('trace line numbers exist and snapshots cannot mutate earlier array views', () => {
  const seen = new Set();
  function checkValue(value, label) {
    assert.ok(value === null || ['string', 'number', 'boolean'].includes(typeof value) || Array.isArray(value), label);
    if (typeof value === 'number') assert.ok(Number.isFinite(value), label);
    if (Array.isArray(value)) {
      assert.ok(!seen.has(value), `${label} shares an array snapshot`);
      seen.add(value);
      for (const item of value) checkValue(item, label);
    }
  }
  for (const exercise of D.exercises) {
    const lines = exercise.code.split('\n');
    assert.ok(exercise.steps.length >= 5, exercise.id);
    assert.ok(lines.length <= 14, exercise.id);
    let priorOutput = '';
    for (const [index, step] of exercise.steps.entries()) {
      const label = `${exercise.id} step ${index + 1}`;
      assert.ok(Number.isInteger(step.line) && step.line >= 1 && step.line <= lines.length, label);
      assert.ok(lines[step.line - 1].trim().length, `${label} highlights an empty line`);
      assert.equal(typeof step.output, 'string', label);
      assert.ok(step.output.startsWith(priorOutput), `${label} loses accumulated output`);
      priorOutput = step.output;
      assert.ok(typeof step.explanation === 'string' && step.explanation.length >= 15, label);
      assert.ok(step.variables && !Array.isArray(step.variables), label);
      assert.ok(!seen.has(step.variables), `${label} shares a variables object`);
      seen.add(step.variables);
      for (const value of Object.values(step.variables)) checkValue(value, label);
    }
  }
});

test('fixed authored examples have independently checked final outputs', () => {
  const expected = {
    'python-acumulador': '7',
    'python-referencias': '[2, 4, 6]\n[9, 4]',
    'python-busqueda': '0',
    'cpp-limites': '8',
    'cpp-division': '2\n2.5',
    'cpp-referencias': '7 2',
    'javascript-comparaciones': 'false true true',
    'javascript-arreglos': '1,2,3,4\n2,4,6',
    'javascript-alcance': '5\n10',
    'java-cuenta-regresiva': '6',
    'sql-grupos': 'cliente | total\nAna | 50',
    'typescript-tipos': '24 6'
  };
  for (const exercise of D.exercises) {
    assert.equal(exercise.steps.at(-1).output, expected[exercise.id], exercise.id);
  }
});

test('trusted JavaScript fixtures match real JavaScript output in an isolated test context', () => {
  // Only source-controlled catalog fixtures run here. The browser application has no code execution API.
  for (const exercise of D.exercises.filter(item => item.language === 'javascript')) {
    const outputs = [];
    const context = vm.createContext({ console: { log: (...values) => outputs.push(values.map(String).join(' ')) } },
      { codeGeneration: { strings: false, wasm: false } });
    new vm.Script(exercise.code, { filename: `${exercise.id}.fixture.js` }).runInContext(context, { timeout: 1000 });
    assert.equal(outputs.join('\n'), exercise.steps.at(-1).output, exercise.id);
  }
});

test('reference and mutation traces preserve distinct historical states', () => {
  const python = D.exercises.find(exercise => exercise.id === 'python-referencias');
  assert.deepEqual(python.steps.find(step => step.line === 3).variables.copia, [2, 4]);
  assert.deepEqual(python.steps.find(step => step.line === 4).variables.numeros, [2, 4, 6]);
  assert.deepEqual(python.steps.find(step => step.line === 4).variables.copia, [2, 4]);
  assert.deepEqual(python.steps.at(-1).variables.copia, [9, 4]);
  const js = D.exercises.find(exercise => exercise.id === 'javascript-arreglos');
  assert.deepEqual(js.steps[1].variables.numeros, [1, 2, 3]);
  assert.deepEqual(js.steps[2].variables.numeros, [1, 2, 3, 4]);
  assert.deepEqual(js.steps[2].variables.dobles, [2, 4, 6]);
  const scope = D.exercises.find(exercise => exercise.id === 'javascript-alcance');
  assert.equal(scope.steps[3].variables['total exterior'], 10);
  assert.equal(scope.steps[3].variables['total del bloque'], 5);
});

test('SQL explicitly teaches logical stages and retains WHERE filtering before aggregation', () => {
  const sql = D.exercises.find(exercise => exercise.language === 'sql');
  assert.match(sql.steps[0].explanation, /lógica/);
  assert.match(sql.steps[0].explanation, /no representa el plan físico/);
  assert.deepEqual(sql.steps.find(step => step.line === 6).variables.filas, ['Ana | 20', 'Ana | 30', 'Luis | 10']);
  assert.deepEqual(sql.steps.find(step => step.line === 7).variables.grupos, ['Ana: 20 + 30 = 50', 'Luis: 10 = 10']);
});

test('all catalog defenses can be corrected, completed and restored from an exported backup', () => {
  let state = E.createState();
  for (const exercise of D.exercises) {
    for (const question of exercise.questions) {
      state = E.recordAnswer(state, exercise, question.id, (question.answer + 1) % question.options.length);
      assert.ok(E.progress(state, D.exercises).weaknesses.some(weakness => weakness.text === question.misconception));
      state = E.recordAnswer(state, exercise, question.id, question.answer);
    }
    assert.equal(E.exerciseIsComplete(state, exercise), true, exercise.id);
  }
  const backup = E.exportState(state);
  const restored = E.importState(backup);
  assert.deepEqual(restored, state);
  const progress = E.progress(restored, D.exercises);
  assert.equal(progress.completed, 12);
  assert.equal(progress.percent, 100);
  assert.equal(progress.answered, 36);
  assert.equal(progress.correct, 36);
  assert.equal(progress.accuracy, 100);
  assert.deepEqual(progress.weaknesses, []);
  assert.equal(restored.activity.filter(event => event.type === 'complete').length, 12);
});

test('browser runtime stays local and renders catalog code as escaped text', () => {
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  const engine = fs.readFileSync(path.join(root, 'js/engine.js'), 'utf8');
  assert.doesNotMatch(app + engine, /\beval\s*\(|\bnew\s+Function\s*\(|\bFunction\s*\(|\bWebAssembly\b|\bWorker\s*\(/);
  assert.doesNotMatch(app + engine, /\bXMLHttpRequest\b|\bWebSocket\b/);
  assert.match(app, /\bfetch\('\/api\/assistant\/status'/);
  assert.match(app, /\bfetch\('\/api\/assistant'/);
  assert.match(app, /esc\(line\)/);
  assert.match(app, /esc\(state\.notes\[e\.id\]/);
  assert.match(app, /data-action="hint-toggle"/);
  assert.match(app, /aria-expanded="false"/);
  assert.match(app, /class="memory-hint"/);
  assert.match(app, /esc\(q\.hint\)/);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    assert.doesNotMatch(match[1], /^https?:/);
    assert.ok(fs.existsSync(path.join(root, match[1])), `Missing local asset: ${match[1]}`);
  }
});
