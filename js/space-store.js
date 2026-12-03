(function (root) {
  'use strict';

  const STORAGE_KEY = 'defensalab.spaces.v1';
  const maxSpaces = 30;
  const idPattern = /^space-[a-zA-Z0-9-]{1,80}$/;
  const levels = new Set(['diagnostic', 'initial', 'intermediate', 'advanced']);
  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const getDependencies = () => {
    const engine = root.DefensaEngine;
    const academics = root.DefensaAcademics;
    if (!engine || !academics) throw new Error('No se pudieron cargar los datos de espacios de aprendizaje.');
    return { engine, academics };
  };

  function createStore() {
    return { version: 1, activeId: null, generalProgress: null, spaces: [] };
  }

  function normalizeStore(input) {
    const { engine, academics } = getDependencies();
    if (!isObject(input) || input.version !== 1 || !Array.isArray(input.spaces) || input.spaces.length > maxSpaces) {
      throw new Error('Los espacios guardados no tienen una estructura válida.');
    }
    if (!(input.activeId === null || (typeof input.activeId === 'string' && idPattern.test(input.activeId)))) {
      throw new Error('El espacio activo guardado no es válido.');
    }
    if (!(input.generalProgress === null || typeof input.generalProgress === 'string')) {
      throw new Error('El progreso general guardado no es válido.');
    }
    const spaces = [];
    const seen = new Set();
    input.spaces.forEach((value, index) => {
      if (!isObject(value) || typeof value.id !== 'string' || !idPattern.test(value.id) || seen.has(value.id)) {
        throw new Error(`El espacio ${index + 1} tiene un identificador no válido o repetido.`);
      }
      if (!academics.getCareer(value.careerId)) throw new Error(`El espacio ${index + 1} refiere a una carrera desconocida.`);
      if (!Number.isInteger(value.semester) || !Number.isInteger(value.duration)
        || value.semester < 1 || value.duration < 1 || value.duration > 10 || value.semester > value.duration) {
        throw new Error(`El semestre guardado en el espacio ${index + 1} no es válido.`);
      }
      if (!levels.has(value.level) || typeof value.progress !== 'string' || value.progress.length > 2000000) {
        throw new Error(`La configuración o el progreso del espacio ${index + 1} no es válido.`);
      }
      const state = engine.importState(value.progress);
      const customCareer = typeof value.customCareer === 'string' ? value.customCareer.trim().slice(0, 100) : '';
      seen.add(value.id);
      spaces.push({
        id: value.id,
        careerId: value.careerId,
        customCareer: value.careerId === 'other' ? customCareer : '',
        semester: value.semester,
        duration: value.duration,
        level: value.level,
        progress: engine.exportState(state)
      });
    });
    if (input.activeId && !seen.has(input.activeId)) throw new Error('El espacio activo no existe en la lista guardada.');
    const generalProgress = input.generalProgress === null ? null : engine.exportState(engine.importState(input.generalProgress));
    return { version: 1, activeId: input.activeId, generalProgress, spaces };
  }

  function createSpace(config, progressState, id) {
    const { engine, academics } = getDependencies();
    if (!isObject(config) || !academics.getCareer(config.careerId)) throw new Error('Selecciona una carrera válida.');
    if (!Number.isInteger(config.semester) || !Number.isInteger(config.duration)
      || config.semester < 1 || config.duration < 1 || config.duration > 10 || config.semester > config.duration) {
      throw new Error('Selecciona un semestre válido dentro de la duración indicada.');
    }
    if (!levels.has(config.level)) throw new Error('Selecciona un nivel de inicio válido.');
    const safeId = typeof id === 'string' && idPattern.test(id) ? id : '';
    if (!safeId) throw new Error('No se pudo crear un identificador válido para el espacio.');
    const customCareer = typeof config.customCareer === 'string' ? config.customCareer.trim().slice(0, 100) : '';
    return normalizeStore({
      ...createStore(),
      spaces: [{
        id: safeId, careerId: config.careerId, customCareer, semester: config.semester,
        duration: config.duration, level: config.level, progress: engine.exportState(progressState)
      }]
    }).spaces[0];
  }

  function parseStore(json) {
    if (typeof json !== 'string' || json.length > 2000000) throw new Error('El archivo de espacios es demasiado grande o no es válido.');
    let input;
    try { input = JSON.parse(json); }
    catch (_) { throw new Error('No se pudieron leer los espacios guardados. No se reemplazaron los datos anteriores.'); }
    return normalizeStore(input);
  }

  function serializeStore(store) {
    return JSON.stringify(normalizeStore(store), null, 2);
  }

  const api = Object.freeze({ STORAGE_KEY, createStore, normalizeStore, createSpace, parseStore, serializeStore });
  root.DefensaSpaceStore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
