(function (root) {
  'use strict';

  const MAX_MESSAGE_CHARS = 2000;
  const MAX_ASSISTANT_CONTEXT_CHARS = 1500;
  const MAX_ASSISTANT_HISTORY_CHARS = 8000;

  function shortenAssistantContext(content) {
    const marker = '\n[Respuesta anterior abreviada]\n';
    if (content.length <= MAX_ASSISTANT_CONTEXT_CHARS) return content;
    const available = MAX_ASSISTANT_CONTEXT_CHARS - marker.length;
    const prefixLength = Math.ceil(available * 0.75);
    return `${content.slice(0, prefixLength)}${marker}${content.slice(-(available - prefixLength))}`;
  }

  function prepareHistory(messages) {
    return messages.map(message => message.role === 'assistant'
      ? {...message, content:shortenAssistantContext(message.content)}
      : message);
  }

  const api = Object.freeze({
    MAX_MESSAGE_CHARS,
    MAX_ASSISTANT_CONTEXT_CHARS,
    MAX_ASSISTANT_HISTORY_CHARS,
    prepareHistory
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DefensaAssistantContext = api;
})(globalThis);
