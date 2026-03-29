chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'translate') {
    handleTranslate(request, sender.tab?.id ?? null);
    return true;
  }
});

async function handleTranslate(request, tabId) {
  const { text, sourceLang, targetLang } = request;

  let config;
  try {
    config = await chrome.storage.sync.get(['apiKey', 'apiUrl', 'modelName']);
  } catch {
    notifyPopup({ error: '读取配置失败' });
    return;
  }

  const { apiKey, apiUrl, modelName } = config;
  if (!apiKey || !apiUrl || !modelName) {
    notifyPopup({ error: '请先在设置页面中配置 API 信息' });
    return;
  }

  const systemPrompt = buildSystemPrompt(sourceLang, targetLang);

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: text },
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      notifyPopup({ error: `API 请求错误 ${response.status}: ${body}` });
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;
        const data = trimmed.slice(5).trim();
        if (data === '[DONE]') {
          notifyPopup({ done: true });
          return;
        }
        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            notifyPopup({ chunk: content });
          }
        } catch {
          // skip malformed JSON
        }
      }
    }

    notifyPopup({ done: true });
  } catch (err) {
    notifyPopup({ error: `请求失败: ${err.message}` });
  }
}

function notifyPopup(data) {
  chrome.runtime.sendMessage({ action: 'translateResult', ...data }).catch(() => {
    // popup may be closed
  });
}

function buildSystemPrompt(sourceLang, targetLang) {
  const sourceLabel = sourceLang === 'auto' ? 'the detected language' : sourceLang;
  return (
    `You are a professional translator. Translate the following text from ${sourceLabel} to ${targetLang}. ` +
    `Rules:\n` +
    `1. Output ONLY the translated text, nothing else.\n` +
    `2. Preserve the original formatting, line breaks, and punctuation style.\n` +
    `3. Use natural, fluent expressions in the target language.\n` +
    `4. Do not add explanations, notes, or commentary.`
  );
}
