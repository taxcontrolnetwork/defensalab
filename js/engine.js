(function (root) {
  'use strict';

  const STORAGE_KEY = 'defensalab.v1';
  const unsafeKeys = new Set(['__proto__', 'prototype', 'constructor']);
  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const isId = value => typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,99}$/.test(value) && !unsafeKeys.has(value);
  const cleanIds = values => [...new Set(Array.isArray(values) ? values.filter(isId) : [])].slice(0, 1000);

  function createState() {
    return {
      version: 1, theme: 'light', fontScale: 1, focusMode: false,
      bookmarks: [], completed: [], attempts: {}, notes: {}, lastExercise: null,
      activity: [], studySeconds: 0
    };
  }

  function normalizeState(input) {
    const result = createState();
    if (!isObject(input) || input.version !== 1) return result;
    if (['light', 'dark', 'system'].includes(input.theme)) result.theme = input.theme;
    if (typeof input.fontScale === 'number' && Number.isFinite(input.fontScale)) {
      result.fontScale = Math.max(0.9, Math.min(1.3, input.fontScale));
    }
    result.focusMode = input.focusMode === true;
    result.bookmarks = cleanIds(input.bookmarks);
    result.completed = cleanIds(input.completed);
    if (isId(input.lastExercise)) result.lastExercise = input.lastExercise;
    if (typeof input.studySeconds === 'number' && Number.isFinite(input.studySeconds)) {
      result.studySeconds = Math.max(0, Math.min(315360000, Math.floor(input.studySeconds)));
    }
    if (isObject(input.attempts)) {
      Object.entries(input.attempts).slice(0, 1000).forEach(([exerciseId, questions]) => {
        if (!isId(exerciseId) || !isObject(questions)) return;
        const accepted = {};
        Object.entries(questions).slice(0, 100).forEach(([questionId, attempt]) => {
          if (!isId(questionId) || !isObject(attempt)) return;
          if (!Number.isInteger(attempt.selected) || attempt.selected < 0 || attempt.selected > 99 || typeof attempt.correct !== 'boolean') return;
          accepted[questionId] = { selected: attempt.selected, correct: attempt.correct };
        });
        result.attempts[exerciseId] = accepted;
      });
    }
    if (isObject(input.notes)) {
      Object.entries(input.notes).slice(0, 1000).forEach(([id, note]) => {
        if (isId(id) && typeof note === 'string') result.notes[id] = note.slice(0, 10000);
      });
    }
    if (Array.isArray(input.activity)) {
      result.activity = input.activity.filter(event => isObject(event) && isId(event.exerciseId)
        && typeof event.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(event.date)
        && ['answer', 'complete'].includes(event.type))
        .slice(-2000).map(event => ({ date: event.date, exerciseId: event.exerciseId, type: event.type }));
    }
    return result;
  }

  function questionFor(exercise, questionId) {
    if (!exercise || !Array.isArray(exercise.questions)) throw new Error('El ejercicio no contiene preguntas válidas.');
    const question = exercise.questions.find(item => item.id === questionId);
    if (!question) throw new Error('No se encontró esa pregunta en el ejercicio.');
    return question;
  }

  function evaluateAnswer(exercise, questionId, selectedIndex) {
    const question = questionFor(exercise, questionId);
    if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= question.options.length) {
      throw new Error('Selecciona una de las respuestas disponibles.');
    }
    const correct = selectedIndex === question.answer;
    return { correct, explanation: question.explanation, misconception: correct ? null : question.misconception };
  }

  function localDate() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  function exerciseIsComplete(state, exercise) {
    if (!exercise || !Array.isArray(exercise.questions) || exercise.questions.length === 0) return false;
    const attempts = state.attempts[exercise.id] || {};
    return exercise.questions.every(question => attempts[question.id] && attempts[question.id].selected === question.answer);
  }

  function recordAnswer(state, exercise, questionId, selectedIndex) {
    if (!exercise || !isId(exercise.id)) throw new Error('El ejercicio tiene un identificador no válido.');
    if (!isId(questionId)) throw new Error('La pregunta tiene un identificador no válido.');
    const feedback = evaluateAnswer(exercise, questionId, selectedIndex);
    const result = normalizeState(state);
    if (!result.attempts[exercise.id]) result.attempts[exercise.id] = {};
    const previous = result.attempts[exercise.id][questionId];
    result.attempts[exercise.id][questionId] = { selected: selectedIndex, correct: feedback.correct };
    result.lastExercise = exercise.id;
    if (!previous || previous.selected !== selectedIndex || previous.correct !== feedback.correct) {
      result.activity.push({ date: localDate(), exerciseId: exercise.id, type: 'answer' });
    }
    if (exerciseIsComplete(result, exercise)) {
      if (!result.completed.includes(exercise.id)) result.completed.push(exercise.id);
      if (!result.activity.some(event => event.exerciseId === exercise.id && event.type === 'complete')) {
        result.activity.push({ date: localDate(), exerciseId: exercise.id, type: 'complete' });
      }
    } else {
      result.completed = result.completed.filter(id => id !== exercise.id);
    }
    result.activity = result.activity.slice(-2000);
    return result;
  }

  function progress(state, exercises) {
    const safe = normalizeState(state);
    const catalog = Array.isArray(exercises) ? exercises.filter(item => item && isId(item.id) && Array.isArray(item.questions)) : [];
    const languages = new Map();
    const weaknesses = new Map();
    let completed = 0;
    let answered = 0;
    let correct = 0;
    catalog.forEach(exercise => {
      const language = typeof exercise.language === 'string' ? exercise.language : 'other';
      if (!languages.has(language)) languages.set(language, { id: language, total: 0, completed: 0, percent: 0 });
      const languageProgress = languages.get(language);
      languageProgress.total += 1;
      if (exerciseIsComplete(safe, exercise)) {
        completed += 1;
        languageProgress.completed += 1;
      }
      const attempts = safe.attempts[exercise.id] || {};
      exercise.questions.forEach(question => {
        const attempt = attempts[question.id];
        if (!attempt || !Number.isInteger(attempt.selected) || attempt.selected < 0 || attempt.selected >= question.options.length) return;
        answered += 1;
        if (attempt.selected === question.answer) correct += 1;
        else if (typeof question.misconception === 'string') {
          weaknesses.set(question.misconception, (weaknesses.get(question.misconception) || 0) + 1);
        }
      });
    });
    const byLanguage = [...languages.values()].map(item => ({ ...item, percent: Math.round(item.completed / item.total * 100) }));
    return {
      total: catalog.length, completed, percent: catalog.length ? Math.round(completed / catalog.length * 100) : 0,
      answered, correct, accuracy: answered ? Math.round(correct / answered * 100) : 0, byLanguage,
      weaknesses: [...weaknesses.entries()].map(([text, count]) => ({ text, count })).sort((a, b) => b.count - a.count || a.text.localeCompare(b.text))
    };
  }

  function toggleBookmark(state, exerciseId) {
    if (!isId(exerciseId)) throw new Error('El identificador del ejercicio no es válido.');
    const result = normalizeState(state);
    result.bookmarks = result.bookmarks.includes(exerciseId)
      ? result.bookmarks.filter(id => id !== exerciseId) : [...result.bookmarks, exerciseId];
    return result;
  }

  function setNote(state, exerciseId, text) {
    if (!isId(exerciseId) || typeof text !== 'string') throw new Error('La nota no es válida.');
    const result = normalizeState(state);
    if (text.length) result.notes[exerciseId] = text.slice(0, 10000);
    else delete result.notes[exerciseId];
    return result;
  }

  function exportState(state) {
    return JSON.stringify(normalizeState(state), null, 2);
  }

  function importState(json) {
    if (typeof json !== 'string' || json.length > 2000000) throw new Error('El archivo de progreso no es válido o es demasiado grande.');
    let parsed;
    try { parsed = JSON.parse(json); }
    catch (_) { throw new Error('El archivo no contiene un JSON válido. Selecciona una copia exportada desde DefensaLab.'); }
    if (!isObject(parsed)) throw new Error('El archivo debe contener un objeto de progreso de DefensaLab.');
    if (parsed.version !== 1) throw new Error('La versión de este archivo de progreso no es compatible con DefensaLab.');
    if (!Array.isArray(parsed.bookmarks) || !Array.isArray(parsed.completed) || !Array.isArray(parsed.activity)
      || !isObject(parsed.attempts) || !isObject(parsed.notes)
      || !['light', 'dark', 'system'].includes(parsed.theme)
      || typeof parsed.fontScale !== 'number' || !Number.isFinite(parsed.fontScale)
      || typeof parsed.focusMode !== 'boolean'
      || typeof parsed.studySeconds !== 'number' || !Number.isFinite(parsed.studySeconds)
      || !(parsed.lastExercise === null || isId(parsed.lastExercise))) {
      throw new Error('El archivo no tiene la estructura de una copia de progreso de DefensaLab.');
    }
    const normalized = normalizeState(parsed);
    if (normalized.bookmarks.length !== parsed.bookmarks.length || normalized.completed.length !== parsed.completed.length
      || normalized.activity.length !== parsed.activity.length || normalized.fontScale !== parsed.fontScale
      || normalized.studySeconds !== parsed.studySeconds
      || JSON.stringify(normalized.attempts) !== JSON.stringify(parsed.attempts)
      || JSON.stringify(normalized.notes) !== JSON.stringify(parsed.notes)) {
      throw new Error('El archivo contiene datos de progreso no válidos. No se ha reemplazado tu progreso actual.');
    }
    return normalized;
  }

  const api = Object.freeze({ STORAGE_KEY, createState, normalizeState, evaluateAnswer, recordAnswer,
    progress, toggleBookmark, setNote, exportState, importState, exerciseIsComplete });
  root.DefensaEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
