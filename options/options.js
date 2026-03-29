const PRESETS = {
  openai: {
    apiUrl: 'https://api.openai.com/v1/chat/completions',
    modelName: 'gpt-4o-mini',
  },
  deepseek: {
    apiUrl: 'https://api.deepseek.com/v1/chat/completions',
    modelName: 'deepseek-chat',
  },
  anthropic: {
    apiUrl: 'https://api.anthropic.com/v1/messages',
    modelName: 'claude-3-5-sonnet-20241022',
  },
  gemini: {
    apiUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    modelName: 'gemini-2.0-flash',
  },
  groq: {
    apiUrl: 'https://api.groq.com/openai/v1/chat/completions',
    modelName: 'llama-3.1-70b-versatile',
  },
  moonshot: {
    apiUrl: 'https://api.moonshot.cn/v1/chat/completions',
    modelName: 'moonshot-v1-8k',
  },
  zhipu: {
    apiUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    modelName: 'glm-4-flash',
  },
  qwen: {
    apiUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    modelName: 'qwen-turbo',
  },
};

const preset = document.getElementById('preset');
const apiUrl = document.getElementById('apiUrl');
const modelName = document.getElementById('modelName');
const apiKey = document.getElementById('apiKey');
const toggleKey = document.getElementById('toggleKey');
const saveBtn = document.getElementById('saveBtn');
const saveStatus = document.getElementById('saveStatus');

// Load saved settings
chrome.storage.sync.get(['apiUrl', 'modelName', 'apiKey', 'preset'], (data) => {
  if (data.apiUrl) apiUrl.value = data.apiUrl;
  if (data.modelName) modelName.value = data.modelName;
  if (data.apiKey) apiKey.value = data.apiKey;
  if (data.preset) preset.value = data.preset;
});

// Preset selection
preset.addEventListener('change', () => {
  const selected = PRESETS[preset.value];
  if (selected) {
    apiUrl.value = selected.apiUrl;
    modelName.value = selected.modelName;
  }
});

// Toggle API key visibility
toggleKey.addEventListener('click', () => {
  const isPassword = apiKey.type === 'password';
  apiKey.type = isPassword ? 'text' : 'password';
  toggleKey.textContent = isPassword ? '🙈' : '👁';
});

// Save
saveBtn.addEventListener('click', () => {
  const data = {
    apiUrl: apiUrl.value.trim(),
    modelName: modelName.value.trim(),
    apiKey: apiKey.value.trim(),
    preset: preset.value,
  };

  if (!data.apiUrl || !data.modelName || !data.apiKey) {
    saveStatus.textContent = '⚠ 请填写所有字段';
    saveStatus.style.color = '#cf1322';
    return;
  }

  chrome.storage.sync.set(data, () => {
    saveStatus.textContent = '✓ 已保存';
    saveStatus.style.color = '#52c41a';
    setTimeout(() => {
      saveStatus.textContent = '';
    }, 2000);
  });
});
