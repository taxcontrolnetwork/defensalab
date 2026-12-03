'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const {createServer} = require('../server.cjs');
const {MAX_ASSISTANT_CONTEXT_CHARS, prepareHistory} = require('../js/assistant-context');

test('assistant history shortens long replies without changing the displayed messages', () => {
  const longAnswer = 'Explicación detallada. '.repeat(180);
  const messages = [
    {role:'user', content:'¿Qué es un ciclo for?'},
    {role:'assistant', content:longAnswer},
    {role:'user', content:'¿Cómo funciona la segunda iteración?'}
  ];

  const history = prepareHistory(messages);
  assert.equal(history[1].content.length, MAX_ASSISTANT_CONTEXT_CHARS);
  assert.match(history[1].content, /\[Respuesta anterior abreviada\]/);
  assert.ok(history[1].content.startsWith(longAnswer.slice(0, 100)));
  assert.ok(history[1].content.endsWith(longAnswer.slice(-100)));
  assert.equal(messages[1].content, longAnswer);
  assert.equal(history[2].content, messages[2].content);
});

async function startServer(t) {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(() => new Promise(resolve => server.close(resolve)));
  return `http://127.0.0.1:${server.address().port}`;
}

function request(base, pathname, method = 'GET', body = '') {
  return new Promise((resolve, reject) => {
    const url = new URL(pathname, base);
    const req = http.request(url, {
      method,
      headers:{
        'Connection':'close',
        ...(body ? {'Content-Type':'application/json', 'Content-Length':Buffer.byteLength(body)} : {})
      }
    }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({
        status:res.statusCode,
        headers:res.headers,
        body:Buffer.concat(chunks).toString('utf8')
      }));
    });
    req.on('error', reject);
    req.end(body);
  });
}

function setApiKey(t, value) {
  const previous = process.env.GEMINI_API_KEY;
  if (value) process.env.GEMINI_API_KEY = value;
  else delete process.env.GEMINI_API_KEY;
  t.after(() => {
    if (previous === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previous;
  });
}

test('assistant status reports whether the server has a key without returning it', async t => {
  setApiKey(t, 'private-test-key');
  const base = await startServer(t);
  const response = await request(base, '/api/assistant/status');
  assert.equal(response.status, 200);
  assert.deepEqual(JSON.parse(response.body), {configured:true});
  assert.equal(response.headers['cache-control'], 'no-store');
  assert.equal(response.body.includes('private-test-key'), false);
  const app = await request(base, '/js/app.js');
  assert.match(app.body, /Clave configurada; conexión pendiente de comprobar/);
});

test('static server exposes only the application entry point and js/assets files', async t => {
  const base = await startServer(t);
  for (const pathname of ['/', '/index.html', '/styles.css', '/js/app.js', '/assets/favicon.svg']) {
    const response = await request(base, pathname);
    assert.equal(response.status, 200, pathname);
  }
  for (const pathname of [
    '/server.cjs',
    '/package.json',
    '/tests/',
    '/tests/assistant-api.test.cjs',
    '/LEEME.md',
    '/js/../server.cjs',
    '/assets/../../server.cjs'
  ]) {
    const response = await request(base, pathname);
    assert.equal(response.status, 404, pathname);
  }
});

test('assistant endpoint explains when its server-side key is missing', async t => {
  setApiKey(t, '');
  const base = await startServer(t);
  const response = await request(base, '/api/assistant', 'POST', JSON.stringify({
    messages:[{role:'user', content:'¿Qué es una variable?'}]
  }));
  assert.equal(response.status, 503);
  assert.match(JSON.parse(response.body).error, /configurado/);
});

test('assistant validates conversation order before calling Gemini', async t => {
  setApiKey(t, 'private-test-key');
  const base = await startServer(t);
  const response = await request(base, '/api/assistant', 'POST', JSON.stringify({
    messages:[{role:'assistant', content:'Hola'}]
  }));
  assert.equal(response.status, 400);
  assert.match(JSON.parse(response.body).error, /orden válido/);
});

test('assistant sends stateless, bounded tutoring context and never returns its key', async t => {
  setApiKey(t, 'private-test-key');
  const previousModel = process.env.GEMINI_MODEL;
  delete process.env.GEMINI_MODEL;
  t.after(() => {
    if (previousModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = previousModel;
  });
  const previousFetch = globalThis.fetch;
  let upstream;
  globalThis.fetch = async (url, options) => {
    upstream = {url:String(url), options, body:JSON.parse(options.body)};
    return {
      ok:true,
      status:200,
      json:async()=>({steps:[{type:'model_output', content:[{type:'text', text:'Una variable guarda un valor.'}]}]})
    };
  };
  t.after(() => { globalThis.fetch = previousFetch; });
  const base = await startServer(t);
  const response = await request(base, '/api/assistant', 'POST', JSON.stringify({
    messages:[{role:'user', content:'¿Qué es una variable?'}],
    context:{
      career:'Ingeniería de Sistemas',
      semester:3,
      level:'Inicial',
      exercise:{language:'JavaScript', title:'Un acumulador', objective:'Explicar el recorrido', question:'¿Qué cambia?', code:'for (let i = 0; i < 3; i++) console.log(i);'}
    }
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(JSON.parse(response.body), {answer:'Una variable guarda un valor.'});
  assert.equal(upstream.url, 'https://generativelanguage.googleapis.com/v1beta/interactions');
  assert.equal(upstream.options.headers['x-goog-api-key'], 'private-test-key');
  assert.equal(upstream.options.headers['Api-Revision'], '2026-05-20');
  assert.equal(upstream.body.store, false);
  assert.equal(upstream.body.model, 'gemini-3.5-flash-lite');
  assert.match(upstream.body.system_instruction, /DefensaLab Tutor/);
  assert.match(upstream.body.system_instruction, /cinco preguntas variadas/);
  assert.equal(upstream.body.input[0].type, 'user_input');
  assert.equal(upstream.body.input[0].content[0].type, 'text');
  assert.match(upstream.body.input[0].content[0].text, /Ingeniería de Sistemas/);
  assert.match(upstream.body.input[0].content[0].text, /for \(let i = 0; i < 3; i\+\+\)/);
  assert.equal(response.body.includes('private-test-key'), false);
});

test('assistant bounds long tutor replies in follow-up context', async t => {
  setApiKey(t, 'private-test-key');
  const previousFetch = globalThis.fetch;
  let upstream;
  globalThis.fetch = async (url, options) => {
    upstream = JSON.parse(options.body);
    return {
      ok:true,
      status:200,
      json:async()=>({output_text:'La respuesta continúa.'})
    };
  };
  t.after(() => { globalThis.fetch = previousFetch; });
  const base = await startServer(t);
  const response = await request(base, '/api/assistant', 'POST', JSON.stringify({
    messages:[
      {role:'user', content:'¿Qué es un ciclo for?'},
      {role:'assistant', content:'Explicación detallada. '.repeat(180)},
      {role:'user', content:'¿Cómo funciona la segunda iteración?'}
    ]
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(JSON.parse(response.body), {answer:'La respuesta continúa.'});
  assert.equal(upstream.input[1].type, 'model_output');
  const previousAnswer = upstream.input[1].content[0].text;
  assert.ok(previousAnswer.length <= 2000);
  assert.match(previousAnswer, /\[Respuesta anterior abreviada\]/);
  assert.ok(previousAnswer.startsWith('Explicación detallada. '));
});

test('assistant timeout remains active while reading Gemini response and logs safely', async t => {
  setApiKey(t, 'private-test-key');
  const previousFetch = globalThis.fetch;
  const previousSetTimeout = globalThis.setTimeout;
  const previousInfo = console.info;
  let upstreamSignal;
  let timeoutCallback;
  const logs = [];
  globalThis.setTimeout = (callback, delay, ...args) => {
    const timer = previousSetTimeout(callback, delay, ...args);
    if (delay === 30_000) timeoutCallback = callback;
    return timer;
  };
  globalThis.fetch = async (url, options) => {
    upstreamSignal = options.signal;
    return {
      ok:true,
      status:200,
      json:() => new Promise((resolve, reject) => {
        upstreamSignal.addEventListener('abort', () => {
          reject(Object.assign(new Error('private-test-key ¿pregunta?'), {name:'AbortError'}));
        }, {once:true});
      })
    };
  };
  console.info = message => logs.push(message);
  t.after(() => {
    globalThis.fetch = previousFetch;
    globalThis.setTimeout = previousSetTimeout;
    console.info = previousInfo;
  });
  const base = await startServer(t);
  const responsePromise = request(base, '/api/assistant', 'POST', JSON.stringify({
    messages:[{role:'user', content:'¿pregunta con código privado?'}]
  }));
  while (!timeoutCallback || !upstreamSignal) {
    await new Promise(resolve => previousSetTimeout(resolve, 0));
  }
  assert.equal(upstreamSignal.aborted, false);
  timeoutCallback();
  const response = await responsePromise;

  assert.equal(upstreamSignal.aborted, true);
  assert.equal(response.status, 504);
  assert.equal(logs.length, 1);
  assert.match(logs[0], /duration_ms=\d+ http_status=200 error_type=timeout/);
  assert.doesNotMatch(logs.join('\n'), /private-test-key|pregunta con código privado|authorization/i);
});

test('assistant connection diagnostics include safe error category without leaking error text', async t => {
  setApiKey(t, 'private-test-key');
  const previousFetch = globalThis.fetch;
  const previousInfo = console.info;
  const logs = [];
  globalThis.fetch = async () => {
    throw new TypeError('private-test-key pregunta código privado');
  };
  console.info = message => logs.push(message);
  t.after(() => {
    globalThis.fetch = previousFetch;
    console.info = previousInfo;
  });
  const base = await startServer(t);
  const response = await request(base, '/api/assistant', 'POST', JSON.stringify({
    messages:[{role:'user', content:'pregunta código privado'}]
  }));

  assert.equal(response.status, 502);
  assert.equal(logs.length, 1);
  assert.match(logs[0], /duration_ms=\d+ http_status=none error_type=fetch_type_error/);
  assert.doesNotMatch(logs.join('\n'), /private-test-key|pregunta|código privado|authorization/i);
});

test('assistant HTTP failures log status and category without response contents', async t => {
  setApiKey(t, 'private-test-key');
  const previousFetch = globalThis.fetch;
  const previousInfo = console.info;
  const logs = [];
  globalThis.fetch = async () => ({
    ok:false,
    status:429,
    json:async()=>({error:'private response detail'})
  });
  console.info = message => logs.push(message);
  t.after(() => {
    globalThis.fetch = previousFetch;
    console.info = previousInfo;
  });
  const base = await startServer(t);
  const response = await request(base, '/api/assistant', 'POST', JSON.stringify({
    messages:[{role:'user', content:'pregunta privada'}]
  }));

  assert.equal(response.status, 429);
  assert.equal(logs.length, 1);
  assert.match(logs[0], /duration_ms=\d+ http_status=429 error_type=http_response/);
  assert.doesNotMatch(logs.join('\n'), /private-test-key|pregunta privada|private response detail|authorization/i);
});
