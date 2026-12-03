(function () {
  'use strict';
  const D = globalThis.DefensaData;
  const E = globalThis.DefensaEngine;
  const A = globalThis.DefensaAcademics;
  const S = globalThis.DefensaSpaceStore;
  const H = globalThis.DefensaAssistantContext;
  const app = document.getElementById('app');
  if (!D || !E || !A || !S || !H) { app.textContent = 'No se pudieron cargar los archivos. Extrae todo el ZIP y abre index.html dentro de la carpeta DefensaLab.'; return; }
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths = {
    home:'m3 10 9-7 9 7v10H4V10m5 11v-8h6v8', book:'M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H4zM13 7a3 3 0 0 1 3-3h5v15h-5a4 4 0 0 0-3 2',
    bookmark:'M6 3h12v18l-6-4-6 4z', chart:'M4 20h17M7 16v-5m5 5V5m5 11V8', settings:'m9 3 1 3h4l1-3 3 2-1 3 2 3 3 1-1 4-3 1-2 3-3-1-3 1-2-3-3-1-1-4 3-1 2-3-1-3zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    moon:'M20 15a8 8 0 0 1-11-11A8 8 0 1 0 20 15z', sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    focus:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M9 12h6m-3-3v6', check:'m5 12 4 4L19 6', clock:'M12 8v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
    code:'m8 5-7 7 7 7m8-14 7 7-7 7m-3-17-2 20', leaf:'M20 3C9 2 3 7 6 15c8 5 15-1 14-12zM4 21 16 9', search:'M10 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14m5 12 6 6',
    chevron:'m9 5 7 7-7 7', back:'m15 5-7 7 7 7', play:'m8 4 12 8-12 8z', pause:'M8 5v14M16 5v14', reset:'M4 10a8 8 0 1 1 1 8M4 4v6h6',
    bulb:'M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0l-1 2H9z', shield:'m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6zM8 11l3 3 5-5',
    download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5', upload:'M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4', close:'m5 5 14 14M5 19 19 5', menu:'M4 6h16M4 12h16M4 18h16', circle:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8v5m0 3v.1', trophy:'M8 3h8v8a4 4 0 0 1-8 0zM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 3v5m-4 1h8', chat:'M4 5h16v11H9l-5 4zM8 9h8m-8 3h5'
  };
  const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name] || paths.code}"/></svg>`;
  let storageAvailable = true, spaceStorageAvailable = true, storageMessage = '';
  let state = E.createState();
  try {
    const saved = localStorage.getItem(E.STORAGE_KEY);
    if (saved) state = E.importState(saved);
  } catch (error) { storageMessage = 'No se pudo recuperar el progreso guardado. Puedes importar un respaldo desde Ajustes.'; }
  let spacesState = S.createStore();
  try {
    const savedSpaces = localStorage.getItem(S.STORAGE_KEY);
    if (savedSpaces) {
      spacesState = S.parseStore(savedSpaces);
      const preferences = { theme: state.theme, fontScale: state.fontScale, focusMode: state.focusMode };
      const active = spacesState.spaces.find(space => space.id === spacesState.activeId);
      if (active) state = E.importState(active.progress);
      else if (spacesState.generalProgress) state = E.importState(spacesState.generalProgress);
      state.theme = preferences.theme;
      state.fontScale = preferences.fontScale;
      state.focusMode = preferences.focusMode;
    }
  } catch (error) {
    spaceStorageAvailable = false;
    storageMessage = 'No se pudieron recuperar los espacios guardados. No se modificaron; exporta un respaldo antes de intentar repararlos.';
  }
  let filters = {query:'', language:'all', level:'all', status:'all'};
  let spaceForm = {careerId:'', customCareer:'', search:'', semester:1, duration:10, level:'diagnostic'};
  let assistantCode = '';
  let spaceFormRoute = '';
  let currentExercise = null, stepIndex = 0, questionIndex = 0;
  let assistantMessages = [], assistantBusy = false, assistantError = '', assistantStatus = 'unknown';
  let toastTimeout, lastActive = Date.now(), lastTick = Date.now(), unsavedTime = 0;
  let timerRemaining = 25 * 60, timerRunning = false, timerEnd = 0;
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const language = id => D.languages.find(l => l.id === id);
  const complete = exercise => E.exerciseIsComplete(state, exercise);
  const symbol = id => `<span class="language-symbol ${id}" aria-hidden="true">${esc(language(id)?.short || id)}</span>`;
  function toast(message) {
    const box = document.getElementById('toast'); box.textContent = message; box.classList.add('visible');
    clearTimeout(toastTimeout); toastTimeout = setTimeout(() => box.classList.remove('visible'), 4200);
  }
  const activeSpace = () => spacesState.spaces.find(space => space.id === spacesState.activeId) || null;
  const spaceName = space => {
    const career = space && A.getCareer(space.careerId);
    return space ? space.careerId === 'other' && space.customCareer ? space.customCareer : career.name : 'Práctica general';
  };
  const levelName = level => ({diagnostic:'Sin definir',initial:'Inicial',intermediate:'Intermedio',advanced:'Avanzado'}[level] || 'Sin definir');
  function persistSpaceStore(next) {
    const normalized = S.normalizeStore(next);
    const serialized = S.serializeStore(normalized);
    try { localStorage.setItem(S.STORAGE_KEY, serialized); }
    catch (error) {
      spaceStorageAvailable = false;
      throw new Error('No se pudieron guardar los espacios en este navegador. Libera espacio o exporta un respaldo antes de continuar.');
    }
    spacesState = normalized;
    return normalized;
  }
  function save() {
    let serialized;
    try {
      serialized = E.exportState(state);
      localStorage.setItem(E.STORAGE_KEY, serialized);
    }
    catch (error) {
      if (storageAvailable) toast('El navegador no permite guardar. Exporta un respaldo en Ajustes antes de cerrar.');
      storageAvailable = false;
      return;
    }
    if (!spaceStorageAvailable || (!spacesState.activeId && !spacesState.spaces.length)) return;
    if (spacesState.activeId) {
      const current = spacesState.spaces.find(space => space.id === spacesState.activeId);
      if (!current) {
        spaceStorageAvailable = false;
        toast('No se encontró el espacio activo; su progreso no se modificó.');
        return;
      }
      current.progress = serialized;
    } else {
      spacesState.generalProgress = serialized;
    }
    try { persistSpaceStore(spacesState); }
    catch (error) { toast(error.message); }
  }
  function spaceSwitcherHTML() {
    if (!spacesState.spaces.length) return '';
    return `<div class="space-switcher"><label for="space-switcher">Cambiar espacio</label><select id="space-switcher"><option value="" ${spacesState.activeId?'':'selected'}>Práctica general</option>${spacesState.spaces.map(space => `<option value="${esc(space.id)}" ${spacesState.activeId===space.id?'selected':''}>${esc(spaceName(space))} · Sem. ${space.semester}</option>`).join('')}</select><a href="#/spaces">Gestionar espacios</a></div>`;
  }
  function spaceNavLink(routeId, label, iconName, currentRoute) {
    return `<a href="#/${routeId}" class="${currentRoute===routeId?'active':''}" ${currentRoute===routeId?'aria-current="page"':''}>${icon(iconName)}${label}</a>`;
  }
  function applyPreferences() {
    const theme = state.theme === 'system' ? (systemTheme.matches ? 'dark' : 'light') : state.theme;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.setProperty('--scale', state.fontScale);
    document.body.classList.toggle('focus-mode', state.focusMode);
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#141e27' : '#f0f4f7';
    const button = document.querySelector('[data-action="theme"]');
    if (button) { button.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon'); button.setAttribute('aria-label', theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'); }
    const focus = document.querySelector('[data-action="focus"]');
    if (focus) { focus.classList.toggle('active', state.focusMode); focus.setAttribute('aria-pressed', String(state.focusMode)); }
  }
  systemTheme.addEventListener('change', applyPreferences);
  function route() { return location.hash.slice(1).split('/').filter(Boolean); }
  function shell() {
    const r = route()[0] || 'home';
    const names = {home:'Tu espacio de aprendizaje',catalog:'Catálogo de ejercicios',saved:'Tus ejercicios guardados',progress:'Tu progreso',exercise:'Laboratorio de defensa',spaces:'Espacios de aprendizaje',assistant:'Tutor de programación con IA'};
    app.innerHTML = `<aside class="sidebar" aria-label="Navegación principal">
      <a href="#/home" class="brand"><img src="assets/favicon.svg" alt=""><span>Defensa<span>Lab</span></span></a>
      <p class="brand-caption">Comprende. Explica. Defiende.</p>
      <p class="nav-label">TU LABORATORIO</p>
      <nav class="nav">${[['home','home','Inicio'],['catalog','book','Explorar ejercicios'],['saved','bookmark','Mis guardados'],['progress','chart','Mi progreso']].map(([id,i,label])=>`<a href="#/${id}" class="${r===id?'active':''}" ${r===id?'aria-current="page"':''}>${icon(i)}${label}${id==='saved'?`<span class="count">${state.bookmarks.filter(id=>D.exercises.some(e=>e.id===id)).length}</span>`:''}</a>`).join('')}${spaceNavLink('assistant','Tutor IA','chat',r)}${spaceNavLink('spaces','Espacios de aprendizaje','book',r)}</nav>
      ${spaceSwitcherHTML()}
      <div class="sidebar-bottom"><div class="study-card"><h3>${icon('clock')} Tu tiempo de práctica</h3><strong id="study-total">${Math.floor(state.studySeconds/60)} <small>min</small></strong><p>Un poco cada día también cuenta.</p><div class="progress-track" aria-hidden="true"><span style="width:${Math.min(100,state.studySeconds/15)}%"></span></div><button class="btn text" data-action="timer">${icon('play')} Sesión de 25 min</button></div>
      <button class="sidebar-settings" data-action="settings">${icon('settings')} Ajustes y respaldos</button><p class="local-label">${icon('shield')} Progreso en este navegador</p></div></aside>
      <div class="workspace"><header class="topbar"><div class="row"><button class="icon-btn menu-btn" data-action="menu" aria-label="Abrir navegación" aria-expanded="false">${icon('menu')}</button><div class="breadcrumb">${icon('book')}<span>${esc(names[r] || names.home)}</span></div></div>
      <div class="top-actions"><span class="quiet-pill">${icon('leaf')} Un espacio para pensar</span><div class="focus-timer" id="focus-timer" ${timerRunning || timerRemaining!==1500?'':'hidden'}><span id="timer-output">${timerText()}</span><button class="icon-btn" data-action="timer-toggle" aria-label="${timerRunning?'Pausar':'Continuar'} sesión">${icon(timerRunning?'pause':'play')}</button><button class="icon-btn" data-action="timer-reset" aria-label="Reiniciar temporizador">${icon('reset')}</button></div><button class="icon-btn font-btn" data-action="font-down" aria-label="Reducir tamaño del texto">A−</button><button class="icon-btn font-btn" data-action="font-up" aria-label="Aumentar tamaño del texto">A+</button><span class="divider"></span><button class="icon-btn" data-action="theme" aria-label="Activar modo oscuro">${icon('moon')}</button><button class="icon-btn" data-action="focus" aria-label="Modo concentración" aria-pressed="false" title="Modo concentración">${icon('focus')}</button></div></header>
      <main id="main" tabindex="-1">${storageMessage?`<div class="storage-warning" role="status">${esc(storageMessage)}</div>`:''}<div id="page"></div></main><footer class="footer"><span>DefensaLab · Aprende a defender tus ideas, línea a línea.</span><span>Versión independiente · Hecho para aprender con calma</span></footer></div>`;
    applyPreferences();
  }
  function statsHTML() {
    const p = E.progress(state,D.exercises);
    return `<div class="stats">${[
      ['book',`${p.completed}<span> / ${p.total}</span>`,'Ejercicios completados'],
      ['check',`${p.correct}<span> / ${D.exercises.reduce((n,e)=>n+e.questions.length,0)}</span>`,'Respuestas correctas'],
      ['bulb',`${p.weaknesses.reduce((n,w)=>n+w.count,0)}`,'Razonamientos por revisar'],
      ['clock',`<span id="study-stat-time">${Math.floor(state.studySeconds/60)}</span><span> min</span>`,'Tiempo de estudio activo']
    ].map(([i,value,label])=>`<div class="stat panel"><span class="stat-icon">${icon(i)}</span><div><strong>${value}</strong><p>${label}</p></div></div>`).join('')}</div>`;
  }
  function getSpaceExercises(space) {
    const career = A.getCareer(space.careerId);
    const matching = D.exercises.filter(exercise => career.exerciseLanguages.includes(exercise.language));
    const level = space.level === 'initial' || space.level === 'diagnostic' ? 'Inicial' : 'Intermedio';
    const atLevel = matching.filter(exercise => exercise.level === level);
    return atLevel.length ? atLevel : matching.length ? matching : D.exercises;
  }
  function spaceHomeHTML() {
    const space = activeSpace();
    if (!space) {
      return `<section class="panel space-home space-home-empty"><div><p class="eyebrow">Una ruta que se adapta a ti</p><h2>Añade tu espacio de aprendizaje</h2><p>Elige tu carrera, semestre y nivel para recibir una guía orientativa y recomendaciones de ejercicios, sin perder tu progreso actual.</p></div><a class="btn primary" href="#/spaces/new">+ Añadir espacio nuevo de aprendizaje</a></section>`;
    }
    const guide = A.guidance(space.careerId, space.semester, space.customCareer);
    const exercises = getSpaceExercises(space);
    const progress = E.progress(state, D.exercises);
    const languages = guide.languages.map(name=>`<span class="tag">${esc(name)}</span>`).join('');
    return `<section class="panel space-home"><div class="row between wrap"><div><p class="eyebrow">Tu ruta personalizada</p><h2>${esc(spaceName(space))} · Semestre ${space.semester}</h2><p>${esc(guide.general)}</p></div><div class="row wrap"><a class="btn secondary" href="#/spaces/edit/${esc(space.id)}">Editar espacio</a><a class="btn primary" href="#/spaces/new">+ Añadir espacio</a></div></div><div class="space-home-meta"><span class="tag blue">Nivel: ${levelName(space.level)}</span><span class="tag">${progress.completed} de ${progress.total} ejercicios completados en este espacio</span>${languages}</div><p class="space-home-programming">${esc(guide.programming)}</p><h3>Temas orientativos de esta etapa</h3><ul class="space-topic-list">${guide.topics.slice(0,4).map(topic=>`<li>${esc(topic)}</li>`).join('')}</ul><div class="section-head"><div><h3>Ejercicios recomendados</h3><p>Basados en los lenguajes disponibles y tu nivel elegido. El semestre no fija la dificultad.</p></div><a class="btn text" href="#/catalog">Ver catálogo completo</a></div><div class="space-exercise-grid">${exercises.slice(0,3).map(exercise=>`<article class="space-exercise">${symbol(exercise.language)}<div><h3>${esc(exercise.title)}</h3><p>${language(exercise.language).name} · ${exercise.level}</p></div><a class="btn secondary" href="#/exercise/${exercise.id}">${complete(exercise)?'Repasar':'Practicar'}</a></article>`).join('')}</div><p class="academic-note">Orientación general: los planes de estudio y los lenguajes pueden variar según la institución. Algunas tecnologías sugeridas aún no tienen ejercicios específicos en el catálogo.</p></section>`;
  }
  function spaceCardHTML(space) {
    const career = A.getCareer(space.careerId);
    const guide = A.guidance(space.careerId, space.semester, space.customCareer);
    const progressState = E.importState(space.progress);
    const progress = E.progress(progressState, D.exercises);
    const selected = spacesState.activeId === space.id;
    return `<article class="panel space-card ${selected?'is-active':''}"><div class="row between"><span class="tag ${selected?'green':'blue'}">${selected?'En uso':`Semestre ${space.semester}`}</span><span class="tag">${levelName(space.level)}</span></div><h2>${esc(spaceName(space))}</h2><p>${esc(career.description)}</p><p class="space-card-summary">${esc(guide.programming)}</p><div class="space-home-meta">${guide.languages.map(name=>`<span class="tag">${esc(name)}</span>`).join('')}</div><div class="space-progress"><div class="row between"><span>Ejercicios completados</span><strong>${progress.completed} / ${progress.total}</strong></div><div class="progress-track" role="progressbar" aria-label="Progreso de ${esc(spaceName(space))}" aria-valuenow="${progress.percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${progress.percent}%"></span></div></div><div class="row wrap"><button class="btn ${selected?'secondary':'primary'}" data-action="select-space" data-id="${esc(space.id)}" ${selected?'disabled':''}>${selected?'Espacio actual':'Usar este espacio'}</button><a class="btn text" href="#/spaces/edit/${esc(space.id)}">Editar configuración</a></div></article>`;
  }
  function spacesHTML() {
    const generalState = spacesState.activeId === null ? state : spacesState.generalProgress ? E.importState(spacesState.generalProgress) : E.createState();
    const generalProgress = E.progress(generalState, D.exercises);
    return `<p class="page-kicker">Aprende desde tu contexto</p><h1 class="page-heading">Tus espacios de aprendizaje.</h1><p class="page-subtitle">Cada espacio guarda su propio avance. Puedes volver a tu práctica general en cualquier momento.</p><div class="space-list-actions"><a class="btn primary" href="#/spaces/new">+ Añadir espacio nuevo de aprendizaje</a></div><div class="space-grid">${spacesState.spaces.map(spaceCardHTML).join('')}<article class="panel space-card general-space-card"><span class="tag">Práctica general</span><h2>Catálogo completo</h2><p>Tu espacio original de DefensaLab, independiente de las rutas por carrera.</p><div class="space-progress"><div class="row between"><span>Ejercicios completados</span><strong>${generalProgress.completed} / ${generalProgress.total}</strong></div><div class="progress-track"><span style="width:${generalProgress.percent}%"></span></div></div><button class="btn ${spacesState.activeId===null?'secondary':'primary'}" data-action="select-space" data-id="" ${spacesState.activeId===null?'disabled':''}>${spacesState.activeId===null?'Espacio actual':'Volver a práctica general'}</button></article></div><p class="academic-note">Las guías académicas son orientativas, no mallas curriculares oficiales. Consulta el plan de estudios de tu institución para confirmar materias y tecnologías.</p>`;
  }
  function homeHTML() {
    const p=E.progress(state,D.exercises), resume=D.exercises.find(e=>e.id===state.lastExercise && !complete(e)) || D.exercises.find(e=>!complete(e)) || D.exercises[0];
    const recommendations = [resume,...D.exercises.filter(e=>e.id!==resume.id && !complete(e))].slice(0,3);
    return `${spaceHomeHTML()}<section class="hero" aria-labelledby="hero-title"><div><p class="eyebrow">Tu próximo paso empieza aquí</p><h1 id="hero-title">Entiende tu código.<br><span>Defiende tus ideas.</span></h1><p>Programar es más que llegar a una respuesta. Descubre el porqué de cada línea, pon a prueba tu razonamiento y aprende a explicarlo con confianza.</p><div class="row wrap"><a class="btn primary" href="#/exercise/${resume.id}">${icon('play')} ${state.lastExercise?'Continuar mi práctica':'Empezar a practicar'}</a><a class="btn text" href="#/catalog">Explorar catálogo</a><a class="btn text" href="#/assistant">${icon('chat')} Consultar al tutor IA</a></div></div>
      <div class="hero-visual" aria-label="Ejemplo: suma de números positivos, resultado 7"><div class="mini-code"><div class="mini-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span> mi_razonamiento.py <span class="grow"></span>Python</div><pre><span class="code-comment"># Cada paso tiene una explicación</span>
total = <span class="code-number">0</span>
<span class="code-keyword">for</span> numero <span class="code-keyword">in</span> [<span class="code-number">3, -1, 4, 0</span>]:
    <span class="code-keyword">if</span> numero &gt; <span class="code-number">0</span>:
        total += numero
<span class="code-keyword">print</span>(total)  <span class="code-comment"># 7</span></pre></div><div class="floating-note">${icon('check')}<div><strong>No solo funciona. Lo entiendes.</strong><small>Observa · razona · explica</small></div></div></div></section>
      ${statsHTML()}<section aria-labelledby="languages-title"><div class="section-head"><div><h2 id="languages-title">Un lenguaje, muchas formas de pensar</h2><p>Elige por dónde quieres empezar. Tú marcas el ritmo.</p></div><a class="btn text" href="#/catalog">Ver todos</a></div><div class="language-grid">${D.languages.slice(0,3).map(l=>{const lp=p.byLanguage.find(v=>v.id===l.id);return `<a href="#/catalog/${l.id}" class="panel language-card"><div class="row between">${symbol(l.id)}<span class="tag ${l.id==='cpp'?'purple':l.id==='javascript'?'gold':'blue'}">${lp.total} ejercicios</span></div><h3>${l.name}</h3><p>${esc(l.description)}</p><div class="row between card-meta"><span>${lp.completed===0?'Tu recorrido está por comenzar':`${lp.completed} completados`}</span><span>${lp.percent}%</span></div><div class="progress-track" role="progressbar" aria-label="Progreso en ${l.name}" aria-valuenow="${lp.percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${lp.percent}%"></span></div></a>`;}).join('')}</div><div class="more-langs">También puedes practicar ${D.languages.slice(3).map(l=>`<button data-action="language" data-id="${l.id}">${l.name}</button>`).join('')}<span>· 6 lenguajes, un mismo propósito.</span></div></section>
      <div class="home-bottom"><section><div class="section-head"><div><h2>Un buen lugar para continuar</h2><p>Pequeños retos para construir una comprensión más profunda.</p></div></div><div class="panel exercise-list">${recommendations.map(e=>`<div class="exercise-row">${symbol(e.language)}<div><h3>${esc(e.title)}</h3><p>${language(e.language).name} · ${e.level} · ${e.duration} min</p></div><a class="btn secondary" href="#/exercise/${e.id}">${state.attempts[e.id]?'Continuar':'Practicar'}</a></div>`).join('')}</div></section><aside class="tip-panel"><p class="eyebrow">${icon('bulb')} Piensa como en una defensa</p><h3>Antes de recorrerlo,<br>intenta predecirlo.</h3><p>Haz una predicción, explica por qué y contrástala paso a paso. Equivocarte también te muestra qué necesitas comprender.</p><button class="btn text" data-action="timer">${icon('clock')} Regálate 25 minutos de foco</button></aside></div>`;
  }
  function filteredExercises(savedOnly) {
    const q=filters.query.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    return D.exercises.filter(e=>(!savedOnly || state.bookmarks.includes(e.id)) && (filters.language==='all'||filters.language===e.language) && (filters.level==='all'||filters.level===e.level) && (filters.status==='all'||(filters.status==='complete'?complete(e):!complete(e))) && (!q||`${e.title} ${e.description} ${e.category} ${language(e.language).name}`.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q)));
  }
  function exerciseCard(e) {
    const isDone=complete(e), saved=state.bookmarks.includes(e.id);
    return `<article class="panel exercise-card"><div class="row between"><div class="row">${symbol(e.language)}<span class="tag ${isDone?'green':''}">${isDone?'Completado':e.level}</span></div><button class="icon-btn ${saved?'active':''}" data-action="bookmark" data-id="${e.id}" aria-label="${saved?'Quitar de guardados':'Guardar'}: ${esc(e.title)}" aria-pressed="${saved}">${icon('bookmark')}</button></div><h2>${esc(e.title)}</h2><p>${esc(e.description)}</p><div class="card-info"><span>${icon('clock')} ${e.duration} min</span><span>${e.questions.length} preguntas</span><span>${e.steps.length} pasos</span></div><div class="card-footer"><span class="tag">${language(e.language).name}</span><a href="#/exercise/${e.id}" class="btn secondary">${isDone?'Repasar':state.attempts[e.id]?'Continuar defensa':'Empezar defensa'}</a></div></article>`;
  }
  function catalogHTML(savedOnly=false) {
    const space = activeSpace();
    return `${space?`<p class="space-context-banner">Estás en <strong>${esc(spaceName(space))}</strong>, semestre ${space.semester}, nivel ${levelName(space.level)}. Las recomendaciones destacan los lenguajes disponibles para tu carrera; el catálogo completo sigue abierto.</p>`:''}<p class="page-kicker">${savedOnly?'Tu selección personal':'Practica con intención'}</p><h1 class="page-heading">${savedOnly?'Tus próximos descubrimientos.':'Encuentra tu próximo reto.'}</h1><p class="page-subtitle">${savedOnly?'Los ejercicios que guardas para volver a pensar con calma.':'Ejercicios preparados para que puedas observar, razonar y defender cada decisión. Sin prisas y con una explicación en cada paso.'}</p><div class="catalog-controls"><label class="search-wrap">${icon('search')}<span class="screen-reader">Buscar ejercicios</span><input id="catalog-search" type="search" placeholder="Buscar por tema o ejercicio…" value="${esc(filters.query)}"></label><label><span class="screen-reader">Filtrar por nivel</span><select id="level-filter"><option value="all">Todos los niveles</option><option ${filters.level==='Inicial'?'selected':''}>Inicial</option><option ${filters.level==='Intermedio'?'selected':''}>Intermedio</option></select></label><label><span class="screen-reader">Filtrar por progreso</span><select id="status-filter"><option value="all">Todo el progreso</option><option value="pending" ${filters.status==='pending'?'selected':''}>Por completar</option><option value="complete" ${filters.status==='complete'?'selected':''}>Completados</option></select></label></div><div class="filter-chips" role="group" aria-label="Filtrar por lenguaje">${[{id:'all',name:'Todos los lenguajes'},...D.languages].map(l=>`<button class="filter-chip ${filters.language===l.id?'active':''}" aria-pressed="${filters.language===l.id}" data-action="filter-language" data-id="${l.id}">${l.name}</button>`).join('')}</div><p id="results-label" class="results-label" aria-live="polite"></p><div id="catalog-results" class="catalog-grid"></div>`;
  }
  function updateResults() {
    const list=filteredExercises(route()[0]==='saved');
    document.getElementById('results-label').textContent=`${list.length} ${list.length===1?'ejercicio disponible':'ejercicios disponibles'}`;
    document.getElementById('catalog-results').innerHTML=list.length?list.map(exerciseCard).join(''):`<div class="empty">${icon('bookmark')}<h2>${route()[0]==='saved'&&!state.bookmarks.length?'Tu selección empieza aquí':'No encontramos coincidencias'}</h2><p>${route()[0]==='saved'&&!state.bookmarks.length?'Guarda un ejercicio del catálogo con el icono de marcador. Después aparecerá en este espacio.':'Prueba otra búsqueda o quita los filtros para ver más ejercicios.'}</p><button class="btn secondary" data-action="${route()[0]==='saved'&&!state.bookmarks.length?'go-catalog':'clear-filters'}">${route()[0]==='saved'&&!state.bookmarks.length?'Explorar ejercicios':'Limpiar filtros'}</button></div>`;
  }
  function traceHTML(e) {
    const step=e.steps[stepIndex];
    return `<section class="panel code-panel" aria-label="Recorrido instrumentado"><div class="panel-heading"><span>${icon('code')} ${language(e.language).name} · código del ejercicio</span><span class="tag green">Traza guiada</span></div><div class="code-lines" aria-label="Código de referencia">${e.code.split('\n').map((line,i)=>`<div class="code-line ${i+1===step.line?'current':''}" ${i+1===step.line?'aria-current="step"':''}><span class="line-number">${i+1}</span><code>${esc(line)||' '}</code></div>`).join('')}</div><div class="trace-controls"><button class="icon-btn" data-action="step-reset" aria-label="Volver al primer paso" ${stepIndex===0?'disabled':''}>${icon('reset')}</button><button class="icon-btn" data-action="step-prev" aria-label="Paso anterior" ${stepIndex===0?'disabled':''}>${icon('back')}</button><span class="step-label">Paso ${stepIndex+1} de ${e.steps.length} · Línea ${step.line}</span><button class="icon-btn" data-action="step-next" aria-label="Paso siguiente" ${stepIndex===e.steps.length-1?'disabled':''}>${icon('chevron')}</button></div><div aria-live="polite" aria-atomic="true"><p class="trace-explanation">${esc(step.explanation)}</p><div class="variables"><h3>Variables relevantes de este paso</h3><div class="variable-grid">${Object.entries(step.variables).map(([k,v])=>`<span class="variable"><b>${esc(k)}</b>${esc(typeof v==='string'?JSON.stringify(v):JSON.stringify(v))}</span>`).join('')||'<span class="muted">Sin variables en este paso.</span>'}</div></div><div class="output"><span>SALIDA ACUMULADA</span>${esc(step.output)||'Aún no hay salida.'}</div></div></section><p class="simulation-note">${icon('shield')} Recorrido preparado de este ejemplo. Cada instantánea muestra variables seleccionadas. No se ejecuta código subido ni se simulan entradas diferentes.</p>`;
  }
  function questionHTML(e) {
    const q=e.questions[questionIndex], attempt=state.attempts[e.id]?.[q.id];
    const result=attempt && attempt.selected<q.options.length?E.evaluateAnswer(e,q.id,attempt.selected):null;
    return `<section class="panel question-panel" aria-label="Preguntas de defensa">
      <div class="row between"><span class="eyebrow muted">Defiende tu razonamiento</span><span class="tag">${questionIndex+1} / ${e.questions.length}</span></div>
      <div class="question-dots" aria-label="Preguntas">${e.questions.map((v,i)=>`<button class="question-dot ${state.attempts[e.id]?.[v.id]?.selected===v.answer?'done':''} ${i===questionIndex?'current':''}" data-action="question" data-index="${i}" aria-label="Pregunta ${i+1}${state.attempts[e.id]?.[v.id]?.selected===v.answer?', correcta':''}" ${i===questionIndex?'aria-current="step"':''}>${state.attempts[e.id]?.[v.id]?.selected===v.answer?icon('check'):i+1}</button>`).join('')}</div>
      <h2 id="question-title" tabindex="-1">${esc(q.prompt)}</h2>
      <button class="hint-toggle" type="button" data-action="hint-toggle" aria-expanded="false" aria-controls="memory-hint" title="Mostrar u ocultar una pista para recordar">Pista</button>
      <p id="memory-hint" class="memory-hint" hidden><strong>Recuerda:</strong> ${esc(q.hint)}</p>
      <form id="answer-form">
        <fieldset style="border:0;padding:0;margin:0">
          <legend class="screen-reader">Elige tu respuesta</legend>
          <div class="answers">${q.options.map((text,i)=>`<label class="answer"><input type="radio" name="answer" value="${i}" required ${attempt?.selected===i?'checked':''}><span>${esc(text)}</span></label>`).join('')}</div>
        </fieldset>
        ${result?`<div class="feedback ${result.correct?'correct':''}" role="status"><strong>${icon(result.correct?'check':'bulb')}${result.correct?'Tu razonamiento coincide':'Hay una idea que revisar'}</strong><p>${esc(result.explanation)}</p>${result.misconception?`<p class="diagnosis"><b>Posible error de razonamiento:</b> ${esc(result.misconception)} Recorre el ejemplo y vuelve a intentarlo.</p>`:''}</div>`:''}
        <div class="question-actions">
          <button type="submit" class="btn primary">${icon('shield')} ${result?'Comprobar de nuevo':'Defender respuesta'}</button>
          ${questionIndex<e.questions.length-1?'<button type="button" class="btn secondary" data-action="question-next">Siguiente pregunta</button>':'<a class="btn secondary" href="#/progress">Ver mi progreso</a>'}
        </div>
      </form>
    </section>
    ${complete(e)?`<div class="complete-panel" role="status"><h3>${icon('trophy')} Has completado esta defensa</h3><p>${esc(e.takeaway)}</p><a class="btn secondary" href="#/catalog">Elegir otro ejercicio</a></div>`:''}
    <section class="panel notes-panel">
      <label for="exercise-note">Tu explicación, con tus palabras</label>
      <textarea id="exercise-note" maxlength="10000" placeholder="¿Por qué ocurre? ¿Qué condición o caso borde debes recordar?">${esc(state.notes[e.id]||'')}</textarea>
      <small>Se guarda en este navegador. Esta reflexión es personal y no recibe una evaluación automática.</small>
    </section>`;
  }
  function exerciseHTML(e) {
    const space = activeSpace();
    return `<a href="#/catalog" class="back-link">${icon('back')} Volver al catálogo</a>${space?`<p class="space-context-banner">Espacio: <strong>${esc(spaceName(space))}</strong> · Semestre ${space.semester} · Nivel elegido: ${levelName(space.level)}. Esta práctica conserva su avance dentro de este espacio.</p>`:''}<div class="exercise-header"><div class="row between"><div class="row wrap"><span class="tag blue">${language(e.language).name}</span><span class="tag">${e.level}</span><span class="tag">${e.duration} min orientativos</span></div><button class="icon-btn ${state.bookmarks.includes(e.id)?'active':''}" data-action="bookmark" data-id="${e.id}" aria-label="${state.bookmarks.includes(e.id)?'Quitar de guardados':'Guardar ejercicio'}" aria-pressed="${state.bookmarks.includes(e.id)}">${icon('bookmark')}</button></div><h1>${esc(e.title)}</h1><p>${esc(e.objective)}</p><a class="btn secondary assistant-exercise-link" href="#/assistant/${e.id}">${icon('chat')} Preguntar al tutor sobre este ejercicio</a></div><div class="exercise-layout"><div id="trace-area">${traceHTML(e)}</div><div id="question-area">${questionHTML(e)}</div></div>`;
  }
  function progressHTML() {
    const p=E.progress(state,D.exercises), days=[], space=activeSpace();
    for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const date=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;days.push({label:d.toLocaleDateString('es',{weekday:'short'}),date,count:new Set(state.activity.filter(a=>a.date===date && D.exercises.some(e=>e.id===a.exerciseId)).map(a=>a.exerciseId)).size});}
    return `<p class="page-kicker">Cada idea comprendida cuenta</p><h1 class="page-heading">Haz visible lo que aprendes.</h1><p class="page-subtitle">Tu progreso refleja las respuestas que has contrastado. Puedes corregir una idea y volver a intentarlo tantas veces como necesites.</p>${space?`<p class="space-context-banner">Este avance corresponde únicamente a <strong>${esc(spaceName(space))}</strong>, semestre ${space.semester}. Los demás espacios y la práctica general conservan su propio progreso.</p>`:''}<div class="progress-intro">${statsHTML()}</div><div class="progress-grid"><section class="panel progress-panel"><h2>Tu recorrido por lenguaje</h2><div class="language-progress">${p.byLanguage.map(l=>`<div><div class="row between"><a href="#/catalog/${l.id}">${language(l.id).name}</a><span class="muted">${l.completed} de ${l.total} · ${l.percent}%</span></div><div class="progress-track" role="progressbar" aria-label="Progreso en ${language(l.id).name}" aria-valuenow="${l.percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${l.percent}%"></span></div></div>`).join('')}</div></section><section class="panel progress-panel"><h2>Ideas que merece la pena revisar</h2>${p.weaknesses.length?p.weaknesses.map(w=>{const e=D.exercises.find(e=>e.questions.some(q=>q.misconception===w.text && state.attempts[e.id]?.[q.id] && state.attempts[e.id][q.id].selected!==q.answer));return `<div class="weakness"><p>${esc(w.text)}</p><a href="#/exercise/${e.id}">Repasar ${esc(e.title)}</a></div>`;}).join(''):`<p class="muted readable">${p.answered?'Tus respuestas actuales no muestran errores pendientes. Sigue con un nuevo reto para ampliar tu práctica.':'Al defender una respuesta, verás aquí las ideas que necesitan otra mirada. Aún no has respondido preguntas.'}</p>`}</section><section class="panel progress-panel"><h2>Tu práctica en los últimos 7 días</h2><div class="activity-grid">${days.map(d=>`<div class="day" title="${d.date}: ${d.count} ejercicios practicados"><span class="day-block ${d.count?'studied':''}">${d.count||'·'}</span><span>${esc(d.label)}</span></div>`).join('')}</div><p class="activity-note">Ejercicios con alguna respuesta cada día. Tus últimos intentos: ${p.correct} correctos de ${p.answered} respondidos${p.answered?` (${p.accuracy}%)`:''}.</p></section><section class="tip-panel"><p class="eyebrow">${icon('shield')} Tu aprendizaje, a tu ritmo</p><h3>Entender vale más que terminar rápido.</h3><p>El progreso queda guardado en este navegador. Exporta un respaldo para llevarlo a otro dispositivo o conservarlo antes de borrar los datos del navegador.</p><button class="btn secondary" data-action="export">${icon('download')} Exportar mi progreso</button></section></div>`;
  }
  function assistantStatusText() {
    return ({
      unknown:'Estado del tutor pendiente de comprobar.',
      checking:'Comprobando la configuración del servidor…',
      ready:'Clave configurada; conexión pendiente de comprobar.',
      'missing-key':'Falta configurar GEMINI_API_KEY en el servidor.',
      'needs-server':'Para usar el tutor, inicia el servidor local de DefensaLab y configura su clave.',
      unavailable:'No se pudo consultar el servidor. Comprueba que siga activo.'
    })[assistantStatus] || 'Estado del tutor no disponible.';
  }
  function updateAssistantStatus() {
    const status = document.getElementById('assistant-status');
    if (status) status.textContent = assistantStatusText();
  }
  function checkAssistantStatus() {
    if (location.protocol === 'file:') {
      assistantStatus = 'needs-server';
      updateAssistantStatus();
      return;
    }
    if (assistantStatus !== 'unknown') {
      updateAssistantStatus();
      return;
    }
    assistantStatus = 'checking';
    updateAssistantStatus();
    fetch('/api/assistant/status', {cache:'no-store'})
      .then(response => {
        if (!response.ok) throw new Error('No se pudo comprobar el tutor.');
        return response.json();
      })
      .then(result => { assistantStatus = result.configured ? 'ready' : 'missing-key'; })
      .catch(() => { assistantStatus = 'unavailable'; })
      .finally(updateAssistantStatus);
  }
  function assistantMessagesHTML() {
    if (!assistantMessages.length) {
      return `<div class="assistant-welcome"><h2>¿Qué quieres comprender hoy?</h2><p>Pregunta sobre algoritmos, variables, errores de razonamiento o cómo explicar una decisión de código.</p><div class="assistant-suggestions"><button class="btn secondary" data-action="assistant-prompt" data-prompt="¿Cómo puedo seguir las variables de un programa paso a paso?">Seguir variables</button><button class="btn secondary" data-action="assistant-prompt" data-prompt="¿Cómo explico la diferencia entre una condición y un bucle?">Condiciones y bucles</button><button class="btn secondary" data-action="assistant-prompt" data-prompt="Haceme un cuestionario de 5 preguntas sobre el código disponible. No reveles las respuestas hasta que responda; luego corregí mis respuestas.">Cuestionario de código</button></div></div>`;
    }
    return `${assistantMessages.map(message => `<article class="assistant-message ${message.role==='user'?'user':'model'}"><span>${message.role==='user'?'Tú':'Tutor DefensaLab'}</span><p>${esc(message.content)}</p></article>`).join('')}${assistantBusy?'<p class="assistant-pending" role="status">El tutor está preparando una explicación…</p>':''}`;
  }
  function assistantContext(exerciseId) {
    const space = activeSpace();
    const exercise = D.exercises.find(item => item.id === exerciseId);
    const question = exercise && currentExercise?.id === exercise.id ? exercise.questions[questionIndex] : null;
    const providedCode = assistantCode.trim();
    return {
      career:space?spaceName(space):'Práctica general',
      semester:space?space.semester:null,
      level:space?levelName(space.level):'Sin definir',
      exercise:providedCode?{
        language:'No especificado',
        title:'Código proporcionado por el estudiante',
        objective:'Analizar y defender el código compartido.',
        question:'',
        code:providedCode
      }:exercise?{
        language:language(exercise.language).name,
        title:exercise.title,
        objective:exercise.objective,
        question:question?question.prompt:'',
        code:exercise.code
      }:null
    };
  }
  function assistantHTML(exerciseId) {
    const exercise = D.exercises.find(item => item.id === exerciseId);
    const space = activeSpace();
    const contextLabel = exercise
      ? `Contexto incluido: ${language(exercise.language).name} · ${exercise.title}${space?` · ${spaceName(space)}, semestre ${space.semester}`:''}.`
      : space ? `Contexto académico: ${spaceName(space)} · semestre ${space.semester} · nivel ${levelName(space.level)}.` : 'Puedes preguntar por cualquiera de los lenguajes y ejercicios del catálogo.';
    return `<p class="page-kicker">Una ayuda para comprender, no para reemplazar tu razonamiento</p><h1 class="page-heading">Tutor de programación con IA.</h1><p class="page-subtitle">Haz preguntas sobre programación, algoritmos y defensa de código. El tutor ajusta su explicación a tu espacio de aprendizaje cuando tienes uno activo.</p><div class="assistant-notice"><strong>Antes de preguntar:</strong> las preguntas, el código que pegues y el contexto del ejercicio se envían a Google Gemini para generar la respuesta. No incluyas contraseñas, datos personales ni información privada. El historial solo se mantiene en esta pestaña y no se guarda en tu progreso. La opción de no guardar la interacción no garantiza retención cero por parte del proveedor; revisa sus políticas.</div><p id="assistant-status" class="assistant-status" role="status">${esc(assistantStatusText())}</p><div class="assistant-layout"><section class="panel assistant-chat-panel"><div class="row between wrap assistant-chat-heading"><div><h2>Tu conversación</h2><p>${esc(contextLabel)}</p></div><button class="btn text" type="button" data-action="assistant-clear" ${assistantMessages.length?'':'disabled'}>Nueva conversación</button></div><div id="assistant-messages" class="assistant-messages" role="log" aria-live="polite" aria-relevant="additions text" tabindex="0">${assistantMessagesHTML()}</div><div id="assistant-error" class="assistant-error" role="alert" ${assistantError?'':'hidden'}>${esc(assistantError)}</div><form id="assistant-form" class="assistant-form"><details class="assistant-code-input" ${assistantCode?'open':''}><summary>Pegar código para practicar (opcional)</summary><label for="assistant-code">Tu código</label><textarea id="assistant-code" name="code" maxlength="4000" placeholder="Pega aquí el código que quieres comprender o defender.">${esc(assistantCode)}</textarea><small>Máximo 4000 caracteres. El código se enviará junto con tu pregunta.</small></details><label for="assistant-question">Tu pregunta</label><textarea id="assistant-question" name="question" maxlength="2000" required placeholder="Por ejemplo: ¿por qué este bucle no incluye el último índice?"></textarea><div class="row between wrap"><small>Máximo 2000 caracteres. El tutor no ejecuta ni compila código.</small><button id="assistant-send" class="btn primary" type="submit" ${assistantBusy?'disabled':''}>${assistantBusy?'Consultando…':`${icon('chat')} Enviar pregunta`}</button></div></form></section><aside class="panel assistant-guide"><h2>Cómo aprovechar la ayuda</h2><ol><li>Pega tu código o abre el tutor desde un ejercicio.</li><li>Pide un cuestionario para practicar y responde con tus palabras.</li><li>Revisa la corrección y defiende tus decisiones.</li></ol><p>El modelo puede equivocarse. Verifica los detalles con el código y los ejercicios de DefensaLab; las guías académicas son orientativas.</p>${exercise?`<a class="btn secondary" href="#/exercise/${esc(exercise.id)}">${icon('back')} Volver al ejercicio</a>`:''}</aside></div>`;
  }
  function updateAssistantConversation() {
    const messages = document.getElementById('assistant-messages');
    if (!messages) return;
    messages.innerHTML = assistantMessagesHTML();
    messages.scrollTop = messages.scrollHeight;
    const error = document.getElementById('assistant-error');
    if (error) {
      error.textContent = assistantError;
      error.hidden = !assistantError;
    }
    const input = document.getElementById('assistant-question');
    if (input) input.disabled = assistantBusy;
    const send = document.getElementById('assistant-send');
    if (send) {
      send.disabled = assistantBusy;
      send.innerHTML = assistantBusy?'Consultando…':`${icon('chat')} Enviar pregunta`;
    }
    const clear = document.querySelector('[data-action="assistant-clear"]');
    if (clear) clear.disabled = assistantBusy || !assistantMessages.length;
  }
  async function sendAssistantQuestion(form) {
    if (assistantBusy) return;
    const input = form.elements.question;
    const question = input.value.trim();
    if (!question) return;
    if (location.protocol === 'file:') {
      assistantError = 'Abre DefensaLab con INICIAR.bat y configura GEMINI_API_KEY en el servidor para activar el tutor.';
      updateAssistantConversation();
      return;
    }
    const exerciseId = route()[0] === 'assistant' ? route()[1] : '';
    assistantMessages.push({role:'user', content:question});
    assistantError = '';
    assistantBusy = true;
    input.value = '';
    updateAssistantConversation();
    const history = H.prepareHistory(assistantMessages.slice(-10));
    while (history.length && history[0].role !== 'user') history.shift();
    try {
      const response = await fetch('/api/assistant', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({messages:history, context:assistantContext(exerciseId)})
      });
      let result;
      try { result = await response.json(); }
      catch (error) { throw new Error('El servidor devolvió una respuesta que no se pudo leer.'); }
      if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : 'No se pudo obtener una respuesta.');
      if (typeof result.answer !== 'string' || !result.answer.trim()) throw new Error('El tutor no devolvió una respuesta. Intenta reformular la pregunta.');
      assistantMessages.push({role:'assistant', content:result.answer.trim()});
      if (assistantMessages.length > 20) assistantMessages = assistantMessages.slice(-20);
    } catch (error) {
      assistantMessages.pop();
      assistantError = error.message || 'No se pudo contactar al tutor. Revisa la conexión e inténtalo otra vez.';
      const questionInput = document.getElementById('assistant-question');
      if (questionInput) questionInput.value = question;
    } finally {
      assistantBusy = false;
      updateAssistantConversation();
    }
  }
  function prepareSpaceForm(key) {
    if (spaceFormRoute === key) return true;
    spaceFormRoute = key;
    if (key.startsWith('edit:')) {
      const space = spacesState.spaces.find(item => item.id === key.slice(5));
      if (!space) return false;
      spaceForm = {careerId:space.careerId, customCareer:space.customCareer, search:'', semester:space.semester, duration:space.duration, level:space.level};
    } else {
      spaceForm = {careerId:'', customCareer:'', search:'', semester:1, duration:10, level:'diagnostic'};
    }
    return true;
  }
  function normalizeSearch(value) {
    return value.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  }
  function filteredCareers() {
    const query = normalizeSearch(spaceForm.search);
    return A.careers.filter(career => !query || normalizeSearch(`${career.name} ${career.description} ${career.languages.join(' ')}`).includes(query));
  }
  function careerResultsHTML() {
    const careers = filteredCareers();
    if (!careers.length) return '<p class="empty-careers">No encontramos carreras con ese nombre. Prueba otra búsqueda o elige “Otras carreras”.</p>';
    return careers.map(career=>`<button class="career-option ${spaceForm.careerId===career.id?'selected':''}" type="button" data-action="choose-career" data-id="${career.id}" aria-pressed="${spaceForm.careerId===career.id}"><strong>${esc(career.name)}</strong><span>${esc(career.description)}</span><small>Lenguajes habituales: ${career.languages.map(esc).join(', ')}</small></button>`).join('');
  }
  function learningGuideHTML() {
    if (!spaceForm.careerId) return '<p class="muted">Selecciona una carrera y un semestre para ver una guía de aprendizaje orientativa.</p>';
    const career = A.getCareer(spaceForm.careerId);
    const guide = A.guidance(spaceForm.careerId, spaceForm.semester, spaceForm.customCareer);
    const availableLanguages = career.exerciseLanguages.map(id => language(id)?.name).filter(Boolean);
    const unavailableLanguages = guide.languages.filter(name => !D.languages.some(item => item.name.toLocaleLowerCase('es') === name.toLocaleLowerCase('es')));
    return `<p class="eyebrow">Plan orientativo · Semestre ${spaceForm.semester}</p><h2>Tu etapa de aprendizaje</h2><div class="learning-guide-grid"><section><h3>A. Avance general</h3><p>${esc(guide.general)}</p></section><section><h3>B. Avance en programación</h3><p>${esc(guide.programming)}</p><h4>Temas que podrías encontrar</h4><ul>${guide.topics.map(topic=>`<li>${esc(topic)}</li>`).join('')}</ul></section><section><h3>C. Lenguajes recomendados</h3><div class="space-home-meta">${guide.languages.map(name=>`<span class="tag">${esc(name)}</span>`).join('')}</div><p>Tecnologías que suelen acompañarlos: ${guide.technologies.map(esc).join(', ')}.</p><p>El catálogo actual ofrece ejercicios en: ${availableLanguages.map(esc).join(', ')}.${unavailableLanguages.length?` Aún no tiene ejercicios específicos para: ${unavailableLanguages.map(esc).join(', ')}.`:''}</p></section><section><h3>D. Conocimientos previos</h3><ul>${guide.prerequisites.map(item=>`<li>${esc(item)}</li>`).join('')}</ul></section><section><h3>E. Objetivo de aprendizaje</h3><p>${esc(guide.objective)}</p></section></div><p class="academic-note">Las materias y tecnologías son ejemplos generales, no requisitos universales. Cada universidad puede organizar su plan de estudios de forma distinta.</p><p class="level-note">El semestre orienta los temas, pero no determina la dificultad. Ajusta tu nivel inicial de forma independiente.</p>`;
  }
  function spaceBuilderHTML(editing) {
    const selected = A.getCareer(spaceForm.careerId);
    const canSubmit = selected && (selected.id !== 'other' || spaceForm.customCareer.trim());
    const careerFields = selected ? `<section class="space-form-section"><h2>2. Elige el semestre y el nivel</h2><div class="space-form-grid"><label for="space-duration">Duración de la carrera<select id="space-duration">${[8,9,10].map(value=>`<option value="${value}" ${spaceForm.duration===value?'selected':''}>${value} semestres</option>`).join('')}</select></label><label for="space-semester">Semestre actual<select id="space-semester">${Array.from({length:spaceForm.duration},(_,index)=>index+1).map(value=>`<option value="${value}" ${spaceForm.semester===value?'selected':''}>Semestre ${value}</option>`).join('')}</select></label><label for="space-level">Nivel inicial<select id="space-level">${[['diagnostic','Sin definir (empieza con ejercicios iniciales)'],['initial','Inicial'],['intermediate','Intermedio'],['advanced','Avanzado']].map(([value,label])=>`<option value="${value}" ${spaceForm.level===value?'selected':''}>${label}</option>`).join('')}</select></label></div><p class="level-note">El catálogo actual ofrece niveles inicial e intermedio. Si eliges avanzado, te recomendaremos los ejercicios disponibles más cercanos; puedes ajustar este nivel manualmente.</p>${selected.id==='other'?`<label class="custom-career-field" for="custom-career-name">Nombre de tu carrera<input id="custom-career-name" type="text" maxlength="100" required value="${esc(spaceForm.customCareer)}" placeholder="Escribe el nombre de tu carrera"></label>`:''}<div id="learning-guide" class="learning-guide">${learningGuideHTML()}</div></section>` : '<p class="muted choose-career-message">Selecciona una carrera para continuar con el semestre y tu nivel inicial.</p>';
    return `<p class="page-kicker">Una ruta de estudio que parte de tu contexto</p><h1 class="page-heading">${editing?'Editar espacio de aprendizaje':'Añadir espacio nuevo de aprendizaje'}</h1><p class="page-subtitle">La guía es orientativa y puedes cambiar el nivel cuando quieras. Tu progreso de ejercicios se conservará al editar este espacio.</p><form id="space-form"><section class="space-form-section"><h2>1. Busca y selecciona tu carrera</h2><label class="search-wrap career-search-wrap">${icon('search')}<span class="screen-reader">Buscar carrera</span><input id="career-search" type="search" value="${esc(spaceForm.search)}" placeholder="Buscar por nombre o lenguaje"></label><p class="career-count" id="career-count" aria-live="polite"></p><div id="career-results" class="career-grid">${careerResultsHTML()}</div></section>${careerFields}<div class="space-form-actions"><a class="btn secondary" href="#/spaces">Cancelar</a>${selected?`<button id="space-submit" class="btn primary" type="submit" ${canSubmit?'':'disabled'}>${editing?'Guardar cambios':'Crear mi espacio de aprendizaje'}</button>`:''}</div></form>`;
  }
  function refreshSpaceBuilder(focusId) {
    const page = document.getElementById('page');
    const editing = route()[1] === 'edit';
    page.innerHTML = spaceBuilderHTML(editing);
    document.title = `${editing?'Editar espacio':'Añadir espacio'} · DefensaLab`;
    updateCareerResults();
    if (focusId) document.getElementById(focusId)?.focus({preventScroll:true});
  }
  function updateCareerResults() {
    const results = document.getElementById('career-results');
    if (!results) return;
    results.innerHTML = careerResultsHTML();
    const count = document.getElementById('career-count');
    if (count) count.textContent = `${filteredCareers().length} carreras disponibles`;
  }
  function newSpaceId() {
    let id;
    do { id = `space-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`; }
    while (spacesState.spaces.some(space => space.id === id));
    return id;
  }
  function saveSpaceConfiguration() {
    const routeParts = route();
    const editingId = routeParts[1] === 'edit' ? routeParts[2] : null;
    const existing = editingId ? spacesState.spaces.find(space => space.id === editingId) : null;
    if (!spaceStorageAvailable) { toast('No se puede guardar hasta recuperar el almacenamiento de espacios.'); return; }
    if (!A.getCareer(spaceForm.careerId)) { toast('Selecciona una carrera antes de continuar.'); return; }
    if (spaceForm.careerId === 'other' && !spaceForm.customCareer.trim()) {
      toast('Escribe el nombre de tu carrera para personalizar la guía.');
      document.getElementById('custom-career-name')?.focus();
      return;
    }
    const config = {careerId:spaceForm.careerId, customCareer:spaceForm.customCareer, semester:Number(spaceForm.semester), duration:Number(spaceForm.duration), level:spaceForm.level};
    if (editingId && !existing) { toast('No se encontró el espacio que quieres editar.'); return; }
    if (!editingId && spacesState.spaces.length >= 30) { toast('Puedes guardar hasta 30 espacios de aprendizaje.'); return; }
    if (spacesState.spaces.length) save();
    if (!spaceStorageAvailable) return;
    try {
      if (editingId) {
        const spaces = spacesState.spaces.map(space => space.id === editingId ? {...space, ...config} : space);
        persistSpaceStore({...spacesState, spaces});
        toast('Configuración actualizada. El progreso de este espacio se conservó.');
        location.hash = '/spaces';
        return;
      }
      const initialState = E.createState();
      initialState.theme = state.theme;
      initialState.fontScale = state.fontScale;
      initialState.focusMode = state.focusMode;
      const profile = S.createSpace(config, initialState, newSpaceId());
      const next = {
        ...spacesState,
        activeId: profile.id,
        generalProgress: spacesState.activeId === null ? E.exportState(state) : spacesState.generalProgress,
        spaces: [...spacesState.spaces, profile]
      };
      persistSpaceStore(next);
      state = initialState;
      currentExercise = null;stepIndex = 0;questionIndex = 0;
      save();
      toast('Espacio creado. Tu progreso queda separado por ruta de aprendizaje.');
      location.hash = '/home';
    } catch (error) { toast(error.message || 'No se pudo guardar el espacio.'); }
  }
  function switchLearningSpace(id) {
    const nextId = id || null;
    if (nextId === spacesState.activeId) return;
    if (!spaceStorageAvailable) { toast('No se puede cambiar de espacio hasta recuperar el almacenamiento.'); return; }
    const target = nextId ? spacesState.spaces.find(space => space.id === nextId) : null;
    if (nextId && !target) { toast('No se encontró ese espacio de aprendizaje.'); render({keepScroll:true}); return; }
    const preferences = {theme:state.theme, fontScale:state.fontScale, focusMode:state.focusMode};
    if (spacesState.spaces.length) save();
    if (!spaceStorageAvailable) return;
    const latestTarget = nextId ? spacesState.spaces.find(space => space.id === nextId) : null;
    const nextState = latestTarget ? E.importState(latestTarget.progress) : spacesState.generalProgress ? E.importState(spacesState.generalProgress) : E.createState();
    nextState.theme = preferences.theme;
    nextState.fontScale = preferences.fontScale;
    nextState.focusMode = preferences.focusMode;
    try { persistSpaceStore({...spacesState, activeId:nextId}); }
    catch (error) { toast(error.message); return; }
    state = nextState;
    currentExercise = null;stepIndex = 0;questionIndex = 0;
    save();
    if (route()[0] !== 'home') location.hash = '/home';
    else render();
    toast(`Cambiaste a ${nextId ? spaceName(latestTarget) : 'tu práctica general'}.`);
  }
  function render(options={}) {
    const scroll=window.scrollY, r=route(); shell();
    const page=document.getElementById('page');
    const formKey = r[0] === 'spaces' && r[1] === 'new' ? 'new' : r[0] === 'spaces' && r[1] === 'edit' ? `edit:${r[2] || ''}` : '';
    if (!formKey) spaceFormRoute = '';
    if(r[0]==='catalog'||r[0]==='saved') {
      if(r[1] && D.languages.some(l=>l.id===r[1])) filters.language=r[1];
      page.innerHTML=catalogHTML(r[0]==='saved');updateResults();document.title=`${r[0]==='saved'?'Mis guardados':'Catálogo'} · DefensaLab`;
    } else if(r[0]==='spaces' && (r[1]==='new' || r[1]==='edit')) {
      if (!prepareSpaceForm(formKey)) {
        page.innerHTML='<div class="empty"><h1>No encontramos ese espacio</h1><p>Vuelve a tus espacios para elegir uno existente.</p><a class="btn primary" href="#/spaces">Ver mis espacios</a></div>';
      } else {
        page.innerHTML=spaceBuilderHTML(r[1]==='edit');updateCareerResults();
        document.title=`${r[1]==='edit'?'Editar espacio':'Añadir espacio'} · DefensaLab`;
      }
    } else if(r[0]==='spaces') {
      page.innerHTML=spacesHTML();document.title='Espacios de aprendizaje · DefensaLab';
    } else if(r[0]==='assistant') {
      page.innerHTML=assistantHTML(r[1] || '');document.title='Tutor de programación · DefensaLab';checkAssistantStatus();
    } else if(r[0]==='exercise') {
      const e=D.exercises.find(e=>e.id===r[1]);
      if(!e){page.innerHTML=`<div class="empty"><h1>Este ejercicio no está en el catálogo</h1><p>Elige uno de los ejercicios disponibles para continuar.</p><a class="btn primary" href="#/catalog">Ver catálogo</a></div>`;return;}
      if(currentExercise?.id!==e.id){stepIndex=0;questionIndex=0;currentExercise=e;}
      state.lastExercise=e.id;save();page.innerHTML=exerciseHTML(e);document.title=`${e.title} · DefensaLab`;
    } else if(r[0]==='progress'){page.innerHTML=progressHTML();document.title='Mi progreso · DefensaLab';}
    else {page.innerHTML=homeHTML();document.title='DefensaLab · Aprende a defender tu código';}
    if(options.keepScroll) window.scrollTo(0,scroll);else{window.scrollTo(0,0);document.getElementById('main').focus({preventScroll:true});}
  }
  function showSettings() {
    const dialog=document.getElementById('settings-dialog');
    dialog.innerHTML=`<div class="row between"><h2 id="settings-title">Tu espacio, a tu manera</h2><button class="icon-btn" data-action="close-settings" aria-label="Cerrar ajustes">${icon('close')}</button></div><div class="setting-section"><h3>Apariencia</h3><p>Fondos fríos, contraste legible y colores suaves. Ajusta el entorno según tu iluminación.</p><label for="theme-select" class="screen-reader">Modo de color</label><select id="theme-select">${[['light','Modo claro'],['dark','Modo oscuro'],['system','Según tu dispositivo']].map(([v,t])=>`<option value="${v}" ${state.theme===v?'selected':''}>${t}</option>`).join('')}</select></div><div class="setting-section"><h3>Tamaño de lectura</h3><p>Tipografía Inter, interlineado amplio y párrafos de ancho contenido.</p><div class="row"><button class="btn secondary" data-action="font-down" aria-label="Reducir tamaño del texto en ajustes">A−</button><span id="font-value">${Math.round(state.fontScale*100)}%</span><button class="btn secondary" data-action="font-up" aria-label="Aumentar tamaño del texto en ajustes">A+</button><button class="btn text" data-action="font-reset">Restablecer</button></div></div><div class="setting-section"><h3>Sesiones con pausas</h3><p>Una sesión de 25 minutos es un punto de partida. Haz pausas y adapta la duración de estudio a tus necesidades.</p><button class="btn secondary" data-action="timer">${icon('clock')} Empezar sesión de 25 min</button></div><div class="setting-section"><h3>Respalda tu aprendizaje</h3><p>Sin cuenta ni sincronización en la nube. El respaldo incluye tus respuestas, notas, guardados y preferencias. Importarlo reemplaza el progreso de este navegador.</p><div class="row wrap"><button class="btn secondary" data-action="export">${icon('download')} Exportar respaldo</button><button class="btn secondary" data-action="import">${icon('upload')} Importar respaldo</button></div><input type="file" id="import-file" accept=".json,application/json" hidden><details class="backup-alternative"><summary>Pegar el contenido de un respaldo</summary><label for="backup-text" class="screen-reader">Contenido del respaldo</label><textarea id="backup-text" maxlength="2000000" placeholder="Pega aquí el contenido completo de tu archivo de respaldo"></textarea><button class="btn secondary" data-action="import-text">Restaurar este respaldo</button></details></div><div class="setting-section"><p>Las preguntas y trazas son preparadas. El tutor de IA responde consultas cuando está configurado; no califica automáticamente tus notas ni ejecuta código.</p></div>`;
    dialog.showModal();
  }
  function restoreBackup(json) {
    state=E.importState(json);unsavedTime=0;save();storageMessage='';document.getElementById('settings-dialog').close();render();toast('Respaldo importado. Tu progreso ha sido restaurado.');
  }
  function exportBackup() {
    const blob=new Blob([E.exportState(state)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=`defensalab-progreso-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Respaldo preparado para descargar.');
  }
  function timerText(){return `${String(Math.floor(timerRemaining/60)).padStart(2,'0')}:${String(timerRemaining%60).padStart(2,'0')}`;}
  function refreshTimer(){const box=document.getElementById('focus-timer');if(!box)return;box.hidden=false;document.getElementById('timer-output').textContent=timerText();const b=box.querySelector('[data-action="timer-toggle"]');b.innerHTML=icon(timerRunning?'pause':'play');b.setAttribute('aria-label',timerRunning?'Pausar sesión':'Continuar sesión');}
  function updateQuestion(){document.getElementById('question-area').innerHTML=questionHTML(currentExercise);document.getElementById('question-title').focus({preventScroll:true});}
  document.addEventListener('click',event=>{
    if(event.target.closest('.skip-link')){event.preventDefault();document.getElementById('main').focus();return;}
    const b=event.target.closest('[data-action]');if(!b)return;
    const action=b.dataset.action,id=b.dataset.id;
    if(action==='theme'){state.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';save();applyPreferences();}
    else if(action==='focus'){state.focusMode=!state.focusMode;save();applyPreferences();toast(state.focusMode?'Modo concentración activado. El mismo botón restaura la navegación.':'Navegación restaurada.');}
    else if(action==='menu'){const aside=document.querySelector('.sidebar');aside.classList.toggle('mobile-open');b.setAttribute('aria-expanded',String(aside.classList.contains('mobile-open')));}
    else if(action==='settings')showSettings();
    else if(action==='close-settings')document.getElementById('settings-dialog').close();
    else if(action==='assistant-clear'){assistantMessages=[];assistantCode='';assistantError='';const codeInput=document.getElementById('assistant-code');if(codeInput)codeInput.value='';updateAssistantConversation();}
    else if(action==='assistant-prompt'){const input=document.getElementById('assistant-question');if(input){input.value=b.dataset.prompt || '';input.focus();}}
    else if(action==='choose-career'){spaceForm.careerId=id;spaceForm.semester=1;spaceForm.duration=10;if(id!=='other')spaceForm.customCareer='';refreshSpaceBuilder('career-search');}
    else if(action==='select-space')switchLearningSpace(id);
    else if(action.startsWith('font-')){state.fontScale=action==='font-reset'?1:Math.round(Math.max(.9,Math.min(1.3,state.fontScale+(action==='font-up'?.1:-.1)))*10)/10;save();applyPreferences();const label=document.getElementById('font-value');if(label)label.textContent=`${Math.round(state.fontScale*100)}%`;toast(`Tamaño del texto: ${Math.round(state.fontScale*100)}%`);}
    else if(action==='language'){filters={query:'',language:id,level:'all',status:'all'};location.hash=`/catalog/${id}`;}
    else if(action==='filter-language'){filters.language=id;history.replaceState(null,'',`#/${route()[0]}${id==='all'?'':`/${id}`}`);render({keepScroll:true});}
    else if(action==='clear-filters'){filters={query:'',language:'all',level:'all',status:'all'};history.replaceState(null,'',`#/${route()[0]}`);render({keepScroll:true});}
    else if(action==='go-catalog')location.hash='/catalog';
    else if(action==='bookmark'){state=E.toggleBookmark(state,id);save();render({keepScroll:true});const buttons=[...document.querySelectorAll('[data-action="bookmark"]')];buttons.find(btn=>btn.dataset.id===id)?.focus({preventScroll:true});toast(state.bookmarks.includes(id)?'Ejercicio guardado.':'Ejercicio quitado de guardados.');}
    else if(action.startsWith('step-')){stepIndex=action==='step-reset'?0:Math.max(0,Math.min(currentExercise.steps.length-1,stepIndex+(action==='step-next'?1:-1)));document.getElementById('trace-area').innerHTML=traceHTML(currentExercise);const btn=document.querySelector(`[data-action="${action}"]`);if(btn&&!btn.disabled)btn.focus({preventScroll:true});else document.querySelector('[data-action="step-prev"]:not(:disabled),[data-action="step-next"]:not(:disabled)')?.focus({preventScroll:true});}
    else if(action==='hint-toggle'){const hint=document.getElementById(b.getAttribute('aria-controls'));hint.hidden=!hint.hidden;b.setAttribute('aria-expanded',String(!hint.hidden));}
    else if(action==='question'||action==='question-next'){questionIndex=action==='question'?Number(b.dataset.index):Math.min(currentExercise.questions.length-1,questionIndex+1);updateQuestion();}
    else if(action==='export')exportBackup();
    else if(action==='import')document.getElementById('import-file').click();
    else if(action==='import-text'){try{restoreBackup(document.getElementById('backup-text').value);}catch(error){toast(error.message||'No se pudo importar el respaldo.');}}
    else if(action==='timer'){timerRemaining=1500;timerEnd=Date.now()+timerRemaining*1000;timerRunning=true;refreshTimer();document.getElementById('settings-dialog').close();toast('Sesión iniciada. Al terminar, te recordaremos hacer una pausa.');}
    else if(action==='timer-toggle'){if(timerRemaining===0)timerRemaining=1500;timerRunning=!timerRunning;if(timerRunning)timerEnd=Date.now()+timerRemaining*1000;refreshTimer();}
    else if(action==='timer-reset'){timerRunning=false;timerRemaining=1500;refreshTimer();}
  });
  document.addEventListener('submit',event=>{
    if(event.target.id==='space-form'){event.preventDefault();saveSpaceConfiguration();return;}
    if(event.target.id==='assistant-form'){event.preventDefault();void sendAssistantQuestion(event.target);return;}
    if(event.target.id!=='answer-form')return;event.preventDefault();const selection=new FormData(event.target).get('answer');if(selection===null)return;
    state=E.recordAnswer(state,currentExercise,currentExercise.questions[questionIndex].id,Number(selection));save();updateQuestion();
  });
  document.addEventListener('input',event=>{
    if(event.target.id==='catalog-search'){filters.query=event.target.value;updateResults();}
    if(event.target.id==='assistant-code'){assistantCode=event.target.value;}
    if(event.target.id==='exercise-note'){state=E.setNote(state,currentExercise.id,event.target.value);save();}
    if(event.target.id==='career-search'){spaceForm.search=event.target.value;updateCareerResults();}
    if(event.target.id==='custom-career-name'){
      spaceForm.customCareer=event.target.value;
      const guide=document.getElementById('learning-guide');if(guide)guide.innerHTML=learningGuideHTML();
      const submit=document.getElementById('space-submit');if(submit)submit.disabled=!spaceForm.customCareer.trim();
    }
  });
  document.addEventListener('change',async event=>{
    if(event.target.id==='level-filter'){filters.level=event.target.value;updateResults();}
    if(event.target.id==='status-filter'){filters.status=event.target.value;updateResults();}
    if(event.target.id==='theme-select'){state.theme=event.target.value;save();applyPreferences();}
    if(event.target.id==='space-switcher')switchLearningSpace(event.target.value);
    if(event.target.id==='space-duration'){
      spaceForm.duration=Number(event.target.value);
      if(spaceForm.semester>spaceForm.duration)spaceForm.semester=spaceForm.duration;
      refreshSpaceBuilder('space-duration');
    }
    if(event.target.id==='space-semester'){spaceForm.semester=Number(event.target.value);refreshSpaceBuilder('space-semester');}
    if(event.target.id==='space-level'){spaceForm.level=event.target.value;refreshSpaceBuilder('space-level');}
    if(event.target.id==='import-file'){
      const file=event.target.files[0];if(!file)return;
      try{if(file.size>2000000)throw new Error('El respaldo supera el tamaño permitido (2 MB).');restoreBackup(await file.text());}
      catch(error){toast(error.message||'No se pudo importar el respaldo.');event.target.value='';}
    }
  });
  ['pointerdown','keydown','scroll'].forEach(type=>document.addEventListener(type,()=>{lastActive=Date.now();},{passive:true}));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){document.querySelector('.sidebar')?.classList.remove('mobile-open');document.querySelector('[data-action="menu"]')?.setAttribute('aria-expanded','false');}});
  document.addEventListener('click',event=>{const menu=document.querySelector('.sidebar.mobile-open');if(menu && !menu.contains(event.target) && !event.target.closest('[data-action="menu"]')){menu.classList.remove('mobile-open');document.querySelector('[data-action="menu"]')?.setAttribute('aria-expanded','false');}});
  setInterval(()=>{
    const now=Date.now();
    if(document.visibilityState==='visible' && document.hasFocus() && now-lastActive<120000){const delta=Math.min(2,Math.max(0,(now-lastTick)/1000));unsavedTime+=delta;if(unsavedTime>=15){state.studySeconds+=Math.floor(unsavedTime);unsavedTime%=1;save();const label=document.getElementById('study-total');if(label)label.innerHTML=`${Math.floor(state.studySeconds/60)} <small>min</small>`;const stat=document.getElementById('study-stat-time');if(stat)stat.textContent=Math.floor(state.studySeconds/60);}}
    lastTick=now;
    if(timerRunning){timerRemaining=Math.max(0,Math.ceil((timerEnd-now)/1000));const text=document.getElementById('timer-output');if(text)text.textContent=timerText();if(timerRemaining===0){timerRunning=false;refreshTimer();toast('Sesión completada. Haz una pausa, cambia la mirada y estírate a tu ritmo.');}}
  },1000);
  window.addEventListener('pagehide',()=>{state.studySeconds+=Math.floor(unsavedTime);unsavedTime=0;save();});
  window.addEventListener('hashchange',()=>render());
  render();
})();
