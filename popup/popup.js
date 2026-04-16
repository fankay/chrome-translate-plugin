const $ = (sel) => document.querySelector(sel);

const sourceLang = $('#sourceLang');
const targetLang = $('#targetLang');
const sourceText = $('#sourceText');
const resultText = $('#resultText');
const translateBtn = $('#translateBtn');
const swapBtn = $('#swapLangs');
const clearBtn = $('#clearBtn');
const copyBtn = $('#copyBtn');
const charCount = $('#charCount');
const errorMsg = $('#errorMsg');
const openOptions = $('#openOptions');

let isTranslating = false;

// Restore last used language pair
chrome.storage.sync.get(['lastSourceLang', 'lastTargetLang'], (data) => {
  if (data.lastSourceLang) sourceLang.value = data.lastSourceLang;
  if (data.lastTargetLang) targetLang.value = data.lastTargetLang;
});

// Character count
sourceText.addEventListener('input', () => {
  charCount.textContent = sourceText.value.length;
});

// Clear
clearBtn.addEventListener('click', () => {
  sourceText.value = '';
  resultText.textContent = '';
  charCount.textContent = '0';
  hideError();
});

// Copy result
copyBtn.addEventListener('click', async () => {
  const text = resultText.textContent;
  if (!text) return;
  await navigator.clipboard.writeText(text);
  copyBtn.textContent = '✓ 已复制';
  setTimeout(() => {
    copyBtn.textContent = '📋 复制';
  }, 1500);
});

// Swap languages
swapBtn.addEventListener('click', () => {
  if (sourceLang.value === 'auto') return;
  const tmp = sourceLang.value;
  sourceLang.value = targetLang.value;
  targetLang.value = tmp;
  saveLangPreference();

  // Also swap text content if there's a result
  const currentResult = resultText.textContent;
  if (currentResult) {
    sourceText.value = currentResult;
    resultText.textContent = '';
    charCount.textContent = sourceText.value.length;
  }
});

// Save language preference on change
sourceLang.addEventListener('change', saveLangPreference);
targetLang.addEventListener('change', saveLangPreference);

function saveLangPreference() {
  chrome.storage.sync.set({
    lastSourceLang: sourceLang.value,
    lastTargetLang: targetLang.value,
  });
}

// Open options page
openOptions.addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

// Translate
translateBtn.addEventListener('click', () => {
  startTranslation();
});

// Ctrl+Enter to translate
sourceText.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    startTranslation();
  }
});

function startTranslation() {
  const text = sourceText.value.trim();
  if (!text || isTranslating) return;

  hideError();
  resultText.textContent = '';
  setLoading(true);

  chrome.runtime.sendMessage({
    action: 'translate',
    text,
    sourceLang: sourceLang.value,
    targetLang: targetLang.value,
  }).catch(() => {
    showError('无法连接到后台服务，请重试');
    setLoading(false);
  });
}

// Listen for streaming results from background
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action !== 'translateResult') return;

  if (msg.error) {
    showError(msg.error);
    setLoading(false);
    return;
  }

  if (msg.chunk) {
    resultText.textContent += msg.chunk;
  }

  if (msg.done) {
    setLoading(false);
  }
});

function setLoading(loading) {
  isTranslating = loading;
  translateBtn.disabled = loading;
  translateBtn.textContent = loading ? '翻译中...' : '翻译';
  document.body.classList.toggle('loading', loading);
}

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.hidden = false;
}

function hideError() {
  errorMsg.textContent = '';
  errorMsg.hidden = true;
}
