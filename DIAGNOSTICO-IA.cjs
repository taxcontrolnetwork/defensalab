'use strict';

const fs = require('node:fs');
const path = require('node:path');

const apiKey = process.env.GEMINI_API_KEY || '';
delete process.env.GEMINI_API_KEY;

const baseUrl = 'https://generativelanguage.googleapis.com/v1beta';
const timeoutMs = 20_000;
const safeNetworkCodes = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'EAI_AGAIN',
  'ENOTFOUND',
  'ETIMEDOUT',
  'ERR_TLS_CERT_ALTNAME_INVALID',
  'ERR_INVALID_CHAR',
  'UND_ERR_CONNECT_TIMEOUT',
  'CERT_HAS_EXPIRED',
  'UNABLE_TO_VERIFY_LEAF_SIGNATURE'
]);

function readConfigLiteral(source, marker) {
  const markerStart = source.indexOf(marker);
  if (markerStart < 0) return '';
  const valueStart = markerStart + marker.length;
  const valueEnd = source.indexOf("'", valueStart);
  return valueEnd > valueStart ? source.slice(valueStart, valueEnd) : '';
}

function getConfig() {
  const serverSource = fs.readFileSync(path.join(__dirname, 'server.cjs'), 'utf8');
  const defaultModel = readConfigLiteral(
    serverSource,
    "const model = process.env.GEMINI_MODEL || '"
  );
  const apiRevision = readConfigLiteral(serverSource, "'Api-Revision':'");
  return {
    model:process.env.GEMINI_MODEL || defaultModel,
    apiRevision
  };
}

function errorCategory(error, signal) {
  if (hasInvalidKeyHeaderCause(error)) return 'invalid_key_header';
  if (signal.aborted || (error && error.name === 'AbortError')) return 'timeout';
  const codes = getErrorCodes(error);
  const networkCode = codes.find(code => safeNetworkCodes.has(code));
  if (networkCode) return networkCode;
  if (error && error.name === 'TypeError') return 'connection_error';
  return 'request_error';
}

function safeErrorName(name) {
  if (typeof name !== 'string' || name.length > 60 || !/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) {
    return 'Error';
  }
  return apiKey && name.includes(apiKey) ? 'Error' : name;
}

function safeTechnicalCode(code) {
  if (typeof code !== 'string' || code.length > 80 || !/^[A-Z0-9_]+$/.test(code)) return '';
  return apiKey && code.includes(apiKey) ? '' : code;
}

function getErrorCodes(error) {
  const codes = [];
  const seen = new Set();
  const visit = (current, depth = 0) => {
    if (!current || typeof current !== 'object' || seen.has(current) || depth >= 5) return;
    seen.add(current);
    const directCode = safeTechnicalCode(current.code);
    const causeCode = safeTechnicalCode(current.cause && current.cause.code);
    if (directCode) codes.push(directCode);
    if (causeCode) codes.push(causeCode);
    if (current instanceof AggregateError && Array.isArray(current.errors)) {
      for (const nested of current.errors) visit(nested, depth + 1);
    }
  };
  visit(error);
  return [...new Set(codes)];
}

function hasInvalidKeyHeaderCause(error, seen = new Set()) {
  if (!error || typeof error !== 'object' || seen.has(error)) return false;
  seen.add(error);
  if (error.cause && error.cause.message === 'invalid x-goog-api-key header') return true;
  if (hasInvalidKeyHeaderCause(error.cause, seen)) return true;
  return error instanceof AggregateError
    && Array.isArray(error.errors)
    && error.errors.some(nested => hasInvalidKeyHeaderCause(nested, seen));
}

function errorDiagnostics(error) {
  const codes = [];
  const aggregateDetails = [];
  const seen = new Set();
  const addCode = (source, value) => {
    const code = safeTechnicalCode(value);
    if (code) codes.push(`${source}:${code}`);
  };
  const visitAggregate = (current, depth = 0) => {
    if (!current || typeof current !== 'object' || seen.has(current) || depth >= 5) return;
    seen.add(current);
    if (current instanceof AggregateError && Array.isArray(current.errors)) {
      for (const nested of current.errors) {
        if (!nested || typeof nested !== 'object') continue;
        const nestedCodes = [];
        const directCode = safeTechnicalCode(nested.code);
        const causeCode = safeTechnicalCode(nested.cause && nested.cause.code);
        if (directCode) nestedCodes.push(`code:${directCode}`);
        if (causeCode) nestedCodes.push(`cause.code:${causeCode}`);
        aggregateDetails.push(`${safeErrorName(nested.name)}:${nestedCodes.join(',') || 'no_code'}`);
        visitAggregate(nested, depth + 1);
      }
    }
  };

  addCode('code', error && error.code);
  addCode('cause.code', error && error.cause && error.cause.code);
  visitAggregate(error);

  return `error_name=${safeErrorName(error && error.name)} error_codes=${codes.join(',') || 'none'} aggregate_errors=${aggregateDetails.join('|') || 'none'}`;
}

function printStage(stage, durationMs, status, category, details = '') {
  const suffix = details ? ` ${details}` : '';
  console.log(`stage=${stage} duration_ms=${durationMs} http_status=${status} error_category=${category}${suffix}`);
}

async function drainBody(response) {
  if (!response.body) return;
  const reader = response.body.getReader();
  try {
    while (true) {
      const {done} = await reader.read();
      if (done) return;
    }
  } finally {
    reader.releaseLock();
  }
}

async function runStage(stage, url, options = {}) {
  const startedAt = Date.now();
  let httpStatus = 'none';
  let category = 'none';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    if (!apiKey) {
      category = 'missing_key';
    } else {
      const response = await fetch(url, {
        ...options,
        signal:controller.signal
      });
      httpStatus = response.status;
      await drainBody(response);
      if (!response.ok) category = 'http_error';
    }
  } catch (error) {
    category = errorCategory(error, controller.signal);
    printStage(
      stage,
      Date.now() - startedAt,
      httpStatus,
      category,
      errorDiagnostics(error)
    );
    return;
  } finally {
    clearTimeout(timer);
  }

  printStage(stage, Date.now() - startedAt, httpStatus, category);
}

async function main() {
  if (!apiKey) {
    printStage('models', 0, 'none', 'missing_key');
    printStage('interactions', 0, 'none', 'missing_key');
    return;
  }

  let keyHeaders;
  try {
    keyHeaders = new Headers({'x-goog-api-key':apiKey});
  } catch {
    printStage('models', 0, 'none', 'invalid_key_header');
    printStage('interactions', 0, 'none', 'invalid_key_header');
    return;
  }

  let config;
  try {
    config = getConfig();
  } catch {
    printStage('models', 0, 'none', 'configuration_unavailable');
    printStage('interactions', 0, 'none', 'configuration_unavailable');
    return;
  }

  if (!config.model || !config.apiRevision) {
    await runStage('models', `${baseUrl}/models`, {headers:keyHeaders});
    printStage('interactions', 0, 'none', 'configuration_unavailable');
    return;
  }

  await runStage('models', `${baseUrl}/models`, {
    headers:keyHeaders
  });
  const interactionHeaders = new Headers(keyHeaders);
  interactionHeaders.set('Content-Type', 'application/json');
  interactionHeaders.set('Api-Revision', config.apiRevision);
  await runStage('interactions', `${baseUrl}/interactions`, {
    method:'POST',
    headers:interactionHeaders,
    body:JSON.stringify({
      model:config.model,
      input:'Responde únicamente: OK',
      store:false
    })
  });
}

main().catch(() => {
  printStage('diagnostico', 0, 'none', 'request_error');
  process.exitCode = 1;
});
