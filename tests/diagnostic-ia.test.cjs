'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const path = require('node:path');

const projectDirectory = path.join(__dirname, '..');

function runHelper(source) {
  const result = spawnSync(process.execPath, ['-e', source], {
    cwd:projectDirectory,
    encoding:'utf8'
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test('diagnostic rejects a key header with control characters locally', () => {
  const output = runHelper(`
    process.env.GEMINI_API_KEY = 'fake-key\\nwith-control';
    globalThis.fetch = async () => { throw new Error('fetch must not run'); };
    require('./DIAGNOSTICO-IA.cjs');
  `);

  assert.match(output, /stage=models duration_ms=0 http_status=none error_category=invalid_key_header/);
  assert.match(output, /stage=interactions duration_ms=0 http_status=none error_category=invalid_key_header/);
  assert.doesNotMatch(output, /fake-key|fetch must not run/);
});

test('diagnostic classifies the exact invalid key header cause without logging its message', () => {
  const output = runHelper(`
    process.env.GEMINI_API_KEY = 'fake-diagnostic-key';
    globalThis.fetch = async () => {
      const cause = Object.assign(new Error('invalid x-goog-api-key header'), {code:'UND_ERR_INVALID_ARG'});
      throw Object.assign(new TypeError('fake-diagnostic-key must stay private'), {cause});
    };
    require('./DIAGNOSTICO-IA.cjs');
  `);

  assert.match(output, /error_category=invalid_key_header error_name=TypeError/);
  assert.match(output, /cause\.code:UND_ERR_INVALID_ARG/);
  assert.doesNotMatch(output, /invalid x-goog-api-key header|fake-diagnostic-key|must stay private/);
});

test('diagnostic reports aggregate error names and technical codes only', () => {
  const output = runHelper(`
    process.env.GEMINI_API_KEY = 'fake-diagnostic-key';
    globalThis.fetch = async () => {
      const first = Object.assign(new Error('fake-diagnostic-key must stay private'), {code:'ENOTFOUND'});
      const cause = Object.assign(new Error('fake-diagnostic-key must stay private'), {code:'ECONNRESET'});
      const second = Object.assign(new TypeError('fake-diagnostic-key must stay private'), {cause});
      throw new AggregateError([first, second], 'fake-diagnostic-key must stay private');
    };
    require('./DIAGNOSTICO-IA.cjs');
  `);

  assert.match(output, /error_category=ENOTFOUND error_name=AggregateError/);
  assert.match(output, /aggregate_errors=Error:code:ENOTFOUND\|TypeError:cause\.code:ECONNRESET/);
  assert.doesNotMatch(output, /fake-diagnostic-key|must stay private/);
});
