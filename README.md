# AI 翻译助手

基于大语言模型的 Chrome 浏览器多语言翻译插件。

## 功能特性

- 🌍 **多语言互译** — 支持中文、英文、日语、韩语、法语、德语、西班牙语、俄语、葡萄牙语、阿拉伯语之间的相互翻译
- 🤖 **AI 驱动** — 借助大语言模型提供自然流畅的高质量翻译
- ⚡ **流式输出** — 实时打字机效果，无需等待全部生成完毕
- 🔄 **自动检测** — 自动识别输入文本的语言，一键翻译
- ⇄ **语言互换** — 快速交换源语言和目标语言，同时交换文本内容
- ⌨️ **快捷键** — 支持 `Ctrl+Enter` / `Cmd+Enter` 快速翻译
- 🔧 **多模型支持** — 内置 OpenAI、DeepSeek、Claude、Gemini、Groq、月之暗面、智谱、通义千问等预设

## 项目结构

```
chrome-translate-plugin/
├── manifest.json          # Chrome 扩展清单 (MV3)
├── background.js          # Service Worker，处理 API 请求与流式响应
├── popup/
│   ├── popup.html         # 翻译弹窗页面
│   ├── popup.css          # 弹窗样式
│   └── popup.js           # 弹窗交互逻辑
├── options/
│   ├── options.html       # 设置页面
│   ├── options.css        # 设置页样式
│   └── options.js         # 设置页逻辑（预设模型、API 配置）
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## 安装使用

### 1. 下载项目

```bash
git clone https://github.com/your-username/chrome-translate-plugin.git
```

### 2. 加载扩展

1. 打开 Chrome 浏览器，访问 `chrome://extensions/`
2. 开启右上角 **开发者模式**
3. 点击 **加载已解压的扩展程序**
4. 选择 `chrome-translate-plugin` 目录

### 3. 配置 API

1. 点击工具栏上的插件图标，再点击右上角 ⚙️ 进入设置页
2. 选择预设模型（如 OpenAI、DeepSeek 等），或自定义填写 API 地址
3. 填入 API 密钥和模型名称，点击 **保存**

### 4. 开始翻译

点击工具栏图标，输入文本，选择目标语言，点击 **翻译** 即可。

## 支持的模型

| 预设 | API 地址 | 默认模型 |
|------|---------|---------|
| OpenAI | `api.openai.com` | gpt-4o-mini |
| DeepSeek | `api.deepseek.com` | deepseek-chat |
| Anthropic (Claude) | `api.anthropic.com` | claude-3-5-sonnet |
| Google Gemini | `generativelanguage.googleapis.com` | gemini-2.0-flash |
| Groq | `api.groq.com` | llama-3.1-70b |
| 月之暗面 | `api.moonshot.cn` | moonshot-v1-8k |
| 智谱 | `open.bigmodel.cn` | glm-4-flash |
| 通义千问 | `dashscope.aliyuncs.com` | qwen-turbo |

> 也支持任何兼容 OpenAI Chat Completions API 格式的自定义模型服务。

## 隐私说明

- 所有 API 密钥仅存储在浏览器本地（`chrome.storage.sync`），不会上传至任何第三方服务器
- 翻译请求直接发送至您配置的模型 API，插件不经过任何中间服务器

## 技术栈

- Chrome Extension Manifest V3
- 原生 HTML / CSS / JavaScript（无外部依赖）
- Streaming SSE（Server-Sent Events）流式响应

## License

MIT

---

Powered by [凯盛软件](https://kaishengit.com)
