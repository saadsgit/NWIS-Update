type Source = {
  citation?: number;
  title: string;
  url: string;
  type?: string;
};

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
};

type StreamEvent = {
  type: 'text' | 'sources' | 'done' | 'error';
  content?: string;
  full_text?: string;
  sources?: Source[];
};

const STORAGE_KEY = 'nwis-chat-history-v1';
const WELCOME =
  'Hello. I can help with admissions, programmes, school dates, facilities, student support, and contact information.';

function loadHistory(): ChatMessage[] {
  try {
    const value = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(value)) return [];
    return value
      .filter(
        (message): message is ChatMessage =>
          message &&
          (message.role === 'user' || message.role === 'assistant') &&
          typeof message.content === 'string',
      )
      .slice(-8);
  } catch {
    return [];
  }
}

function saveHistory(history: ChatMessage[]) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-8)));
  } catch {
    // Chat remains usable when storage is unavailable.
  }
}

function safeSourceUrl(value: string): URL | null {
  try {
    const parsed = new URL(value, window.location.href);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed : null;
  } catch {
    return null;
  }
}

/** Render the assistant's small, safe Markdown subset without accepting HTML. */
function appendInlineFormatting(target: HTMLElement, value: string) {
  const boldPattern = /\*\*([^*\n]+)\*\*/g;
  let cursor = 0;
  for (const match of value.matchAll(boldPattern)) {
    const index = match.index ?? 0;
    if (index > cursor) target.append(document.createTextNode(value.slice(cursor, index)));
    const strong = document.createElement('strong');
    strong.textContent = match[1];
    target.append(strong);
    cursor = index + match[0].length;
  }
  if (cursor < value.length) target.append(document.createTextNode(value.slice(cursor)));
}

function tableCells(line: string): string[] {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
}

function isTableDivider(line: string): boolean {
  const cells = tableCells(line);
  return cells.length > 1 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function renderAnswer(target: HTMLElement, value: string) {
  target.replaceChildren();
  const lines = value.replace(/\r/g, '').split('\n');

  for (let index = 0; index < lines.length; ) {
    const line = lines[index].trim();
    if (!line) {
      index += 1;
      continue;
    }

    if (line.includes('|') && index + 1 < lines.length && isTableDivider(lines[index + 1])) {
      const wrapper = document.createElement('div');
      wrapper.className = 'nwis-chat__table-wrap';
      const table = document.createElement('table');
      const head = document.createElement('thead');
      const headingRow = document.createElement('tr');
      for (const cell of tableCells(lines[index])) {
        const heading = document.createElement('th');
        appendInlineFormatting(heading, cell);
        headingRow.append(heading);
      }
      head.append(headingRow);
      table.append(head);
      index += 2;

      const body = document.createElement('tbody');
      while (index < lines.length && lines[index].trim().includes('|')) {
        const row = document.createElement('tr');
        for (const cell of tableCells(lines[index])) {
          const data = document.createElement('td');
          appendInlineFormatting(data, cell);
          row.append(data);
        }
        body.append(row);
        index += 1;
      }
      table.append(body);
      wrapper.append(table);
      target.append(wrapper);
      continue;
    }

    const listMatch = line.match(/^([-*]|\d+\.)\s+(.+)$/);
    if (listMatch) {
      const ordered = /\d+\./.test(listMatch[1]);
      const list = document.createElement(ordered ? 'ol' : 'ul');
      while (index < lines.length) {
        const itemMatch = lines[index].trim().match(/^([-*]|\d+\.)\s+(.+)$/);
        if (!itemMatch || /\d+\./.test(itemMatch[1]) !== ordered) break;
        const item = document.createElement('li');
        appendInlineFormatting(item, itemMatch[2]);
        list.append(item);
        index += 1;
      }
      target.append(list);
      continue;
    }

    const paragraphLines = [line];
    index += 1;
    while (index < lines.length && lines[index].trim()) {
      const next = lines[index].trim();
      if (/^([-*]|\d+\.)\s+/.test(next)) break;
      if (next.includes('|') && index + 1 < lines.length && isTableDivider(lines[index + 1])) break;
      paragraphLines.push(next);
      index += 1;
    }
    const paragraph = document.createElement('p');
    appendInlineFormatting(paragraph, paragraphLines.join(' '));
    target.append(paragraph);
  }
}

function sourcesCitedBy(answer: string, sources: Source[]): Source[] {
  const citations = new Set(Array.from(answer.matchAll(/\[(\d+)\]/g), (match) => Number(match[1])));
  if (!citations.size) return sources.slice(0, 3);
  return sources.filter((source) => source.citation && citations.has(source.citation));
}

export function initChat(signal: AbortSignal): () => void {
  const widget = document.querySelector<HTMLElement>('[data-chat-widget]');
  if (!widget) return () => {};

  const launcher = widget.querySelector<HTMLButtonElement>('[data-chat-open]');
  const panel = widget.querySelector<HTMLElement>('[data-chat-panel]');
  const closeButton = widget.querySelector<HTMLButtonElement>('[data-chat-close]');
  const clearButton = widget.querySelector<HTMLButtonElement>('[data-chat-clear]');
  const messagesElement = widget.querySelector<HTMLElement>('[data-chat-messages]');
  const suggestions = widget.querySelector<HTMLElement>('[data-chat-suggestions]');
  const form = widget.querySelector<HTMLFormElement>('[data-chat-form]');
  const input = widget.querySelector<HTMLTextAreaElement>('[data-chat-input]');
  const sendButton = widget.querySelector<HTMLButtonElement>('[data-chat-send]');
  const status = widget.querySelector<HTMLElement>('[data-chat-status]');
  if (!launcher || !panel || !closeButton || !clearButton || !messagesElement || !form || !input || !sendButton || !status) {
    return () => {};
  }

  const apiBase = widget.dataset.apiBase?.replace(/\/+$/, '') || '';
  let history = loadHistory();
  let busy = false;
  let activeRequest: AbortController | null = null;
  let activeTtsRequest: AbortController | null = null;
  let activeAudio: HTMLAudioElement | null = null;
  let activeAudioUrl: string | null = null;

  const setStatus = (message: string) => {
    status.textContent = message;
  };

  const stopAudio = () => {
    activeTtsRequest?.abort();
    activeTtsRequest = null;
    activeAudio?.pause();
    activeAudio = null;
    if (activeAudioUrl) URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
    messagesElement.querySelectorAll<HTMLButtonElement>('[data-chat-listen]').forEach((button) => {
      button.textContent = 'Listen';
      button.disabled = false;
    });
  };

  const addSources = (container: HTMLElement, sources: Source[]) => {
    const validSources = sources
      .map((source) => ({ source, url: safeSourceUrl(source.url) }))
      .filter((entry): entry is { source: Source; url: URL } => Boolean(entry.url));
    if (!validSources.length) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'nwis-chat__sources';
    const label = document.createElement('strong');
    label.textContent = 'Sources';
    const list = document.createElement('ul');
    for (const { source, url } of validSources) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = url.toString();
      link.textContent = source.citation ? `[${source.citation}] ${source.title}` : source.title;
      link.target = '_blank';
      link.rel = 'noopener';
      item.append(link);
      list.append(item);
    }
    wrapper.append(label, list);
    container.append(wrapper);
  };

  const addListenButton = (container: HTMLElement, text: string) => {
    if (!apiBase || !text.trim()) return;
    const actions = document.createElement('div');
    actions.className = 'nwis-chat__actions';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'nwis-chat__listen';
    button.dataset.chatListen = '';
    button.textContent = 'Listen';
    button.setAttribute('aria-label', 'Listen to this answer');

    button.addEventListener(
      'click',
      async () => {
        if (activeAudio && !activeAudio.paused && button.textContent === 'Stop') {
          stopAudio();
          return;
        }
        stopAudio();
        button.disabled = true;
        button.textContent = 'Preparing audio…';
        setStatus('Preparing spoken answer with Fish Audio.');
        const speechRequest = new AbortController();
        activeTtsRequest = speechRequest;
        const abortSpeech = () => speechRequest.abort();
        signal.addEventListener('abort', abortSpeech, { once: true });
        try {
          const response = await fetch(`${apiBase}/api/tts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text }),
            signal: speechRequest.signal,
          });
          if (!response.ok) throw new Error('Speech request failed');
          const blob = await response.blob();
          if (activeTtsRequest === speechRequest) activeTtsRequest = null;
          activeAudioUrl = URL.createObjectURL(blob);
          activeAudio = new Audio(activeAudioUrl);
          activeAudio.addEventListener('ended', stopAudio, { once: true });
          activeAudio.addEventListener('error', stopAudio, { once: true });
          button.disabled = false;
          button.textContent = 'Stop';
          await activeAudio.play();
          setStatus('Playing spoken answer.');
        } catch (error) {
          if (!(error instanceof DOMException && error.name === 'AbortError')) {
            setStatus('Speech is unavailable right now. The written answer remains available.');
          }
          stopAudio();
        } finally {
          signal.removeEventListener('abort', abortSpeech);
        }
      },
      { signal },
    );
    actions.append(button);
    container.append(actions);
  };

  const createMessage = (message: ChatMessage, pending = false): { article: HTMLElement; text: HTMLDivElement } => {
    const article = document.createElement('article');
    article.className = `nwis-chat__message nwis-chat__message--${message.role}`;
    if (pending) article.setAttribute('aria-busy', 'true');

    const speaker = document.createElement('span');
    speaker.className = 'nwis-chat__speaker';
    speaker.textContent = message.role === 'user' ? 'You' : 'NWIS Assistant';
    const text = document.createElement('div');
    text.className = 'nwis-chat__answer';
    if (message.role === 'assistant') renderAnswer(text, message.content);
    else text.textContent = message.content;
    article.append(speaker, text);

    if (!pending && message.role === 'assistant') {
      if (message.sources?.length) addSources(article, message.sources);
      addListenButton(article, message.content);
    }
    messagesElement.append(article);
    messagesElement.scrollTop = messagesElement.scrollHeight;
    return { article, text };
  };

  const renderHistory = () => {
    messagesElement.replaceChildren();
    if (!history.length) {
      createMessage({ role: 'assistant', content: WELCOME });
      if (suggestions) suggestions.hidden = false;
      return;
    }
    for (const message of history) createMessage(message);
    if (suggestions) suggestions.hidden = true;
  };

  const setBusy = (value: boolean) => {
    busy = value;
    input.disabled = value;
    sendButton.disabled = value;
  };

  const readError = async (response: Response): Promise<string> => {
    try {
      const payload = await response.json();
      if (typeof payload.error === 'string') return payload.error;
    } catch {
      // Use the generic message below.
    }
    return 'The chat service is unavailable right now.';
  };

  const ask = async (question: string) => {
    if (busy || !question.trim()) return;
    if (!apiBase) {
      setStatus('The chat service is not connected yet. Please use the Contact page to reach NWIS.');
      return;
    }

    setBusy(true);
    setStatus('Searching published NWIS information…');
    if (suggestions) suggestions.hidden = true;
    history.push({ role: 'user', content: question.trim() });
    history = history.slice(-8);
    saveHistory(history);
    createMessage(history[history.length - 1]);
    const pending = createMessage({ role: 'assistant', content: '' }, true);
    let answer = '';
    let sourcesForAnswer: Source[] = [];
    let streamError = '';
    activeRequest = new AbortController();
    const abortRequest = () => activeRequest?.abort();
    signal.addEventListener('abort', abortRequest, { once: true });

    try {
      const response = await fetch(`${apiBase}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history.map(({ role, content }) => ({ role, content })).slice(-8),
        }),
        signal: activeRequest.signal,
      });
      if (!response.ok) throw new Error(await readError(response));
      if (!response.body) throw new Error('The browser could not read the response stream.');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      const handleBlock = (block: string) => {
        const dataLine = block
          .split('\n')
          .find((line) => line.startsWith('data:'))
          ?.slice(5)
          .trim();
        if (!dataLine) return;
        const event = JSON.parse(dataLine) as StreamEvent;
        if (event.type === 'text' && typeof event.content === 'string') {
          answer += event.content;
          renderAnswer(pending.text, answer);
          messagesElement.scrollTop = messagesElement.scrollHeight;
        } else if (event.type === 'sources' && Array.isArray(event.sources)) {
          sourcesForAnswer = event.sources;
        } else if (event.type === 'done' && typeof event.full_text === 'string') {
          answer = event.full_text || answer;
          renderAnswer(pending.text, answer);
        } else if (event.type === 'error') {
          streamError = event.content || 'The chat service could not answer just now.';
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() || '';
        for (const block of blocks) handleBlock(block.trim());
        if (done) break;
      }
      if (buffer.trim()) handleBlock(buffer.trim());
      if (streamError) throw new Error(streamError);
      if (!answer.trim()) throw new Error('The chat service returned an empty answer.');

      pending.article.removeAttribute('aria-busy');
      const citedSources = sourcesCitedBy(answer, sourcesForAnswer);
      if (citedSources.length) addSources(pending.article, citedSources);
      addListenButton(pending.article, answer);
      history.push({ role: 'assistant', content: answer, sources: citedSources });
      history = history.slice(-8);
      saveHistory(history);
      setStatus('Answer complete.');
    } catch (error) {
      const aborted = error instanceof DOMException && error.name === 'AbortError';
      if (!aborted) {
        const message = error instanceof Error ? error.message : 'The chat service is unavailable right now.';
        pending.text.textContent = message;
        pending.article.removeAttribute('aria-busy');
        setStatus(message);
      } else {
        pending.article.remove();
      }
    } finally {
      signal.removeEventListener('abort', abortRequest);
      activeRequest = null;
      setBusy(false);
      input.focus();
    }
  };

  const open = () => {
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    input.focus();
  };

  const close = () => {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  };

  launcher.addEventListener('click', open, { signal });
  closeButton.addEventListener('click', close, { signal });
  clearButton.addEventListener(
    'click',
    () => {
      activeRequest?.abort();
      stopAudio();
      history = [];
      saveHistory(history);
      renderHistory();
      setStatus('Conversation cleared.');
      input.focus();
    },
    { signal },
  );

  form.addEventListener(
    'submit',
    (event) => {
      event.preventDefault();
      const question = input.value.trim();
      if (!question) return;
      input.value = '';
      input.style.height = '';
      void ask(question);
    },
    { signal },
  );

  input.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
      }
    },
    { signal },
  );
  input.addEventListener(
    'input',
    () => {
      input.style.height = 'auto';
      input.style.height = `${Math.min(input.scrollHeight, 112)}px`;
    },
    { signal },
  );

  suggestions?.addEventListener(
    'click',
    (event) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-chat-suggestion]');
      if (!button?.dataset.chatSuggestion) return;
      input.value = button.dataset.chatSuggestion;
      form.requestSubmit();
    },
    { signal },
  );

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && !panel.hidden) close();
    },
    { signal },
  );

  renderHistory();

  return () => {
    activeRequest?.abort();
    stopAudio();
  };
}
