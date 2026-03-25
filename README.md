# AI Article Summarizer

> A production-quality Chrome/Chromium browser extension that summarises any article using AI — with a single click.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)](https://www.typescriptlang.org/)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)](https://developer.chrome.com/docs/extensions/mv3/intro/)

---

## Features

| Feature | Details |
|---|---|
| **One-click summarisation** | Click the extension icon on any article |
| **Structured output** | TL;DR · Key points · Estimated reading time |
| **Multiple AI providers** | OpenAI · Claude · Local LLMs (Ollama, LM Studio) |
| **Summary length** | Short / Medium / Long |
| **Export options** | Copy as plain text or Markdown |
| **Summary history** | Last 50 summaries saved locally |
| **Privacy-first** | API keys stored only in `chrome.storage.local` |
| **No backend required** | All calls go directly from the extension to the AI API |

---

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [npm](https://npmjs.com/) 9+
- Google Chrome or any Chromium-based browser

### 1. Clone and install

```bash
git clone https://github.com/your-username/ai-article-summarizer.git
cd ai-article-summarizer
npm install
```

### 2. Generate icons (optional but recommended)

```bash
npm install --save-dev sharp
node scripts/generate-icons.mjs
```

If you skip this step, Chrome will use a default icon.

### 3. Build the extension

```bash
npm run build
```

This produces a `dist/` folder ready to load in Chrome.

### 4. Load in Chrome

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the `dist/` folder

The extension icon will appear in your toolbar.

### 5. Configure your API key

1. Click the extension icon
2. Click **Settings** (⚙)
3. Select your AI provider
4. Paste your API key
5. Click **Save Settings**

---

## Development

### Start dev server (watch mode)

```bash
npm run dev
```

This runs two parallel Vite watchers — one for the popup + background, one for the content script — and writes to `dist/`. Reload the extension in `chrome://extensions` after each build by clicking the refresh icon.

### Project structure

```
src/
├── background/
│   └── index.ts          # Service worker: rate limiting, API orchestration
├── content/
│   ├── index.ts          # Content script entry + injection guard
│   └── extractor.ts      # Mozilla Readability article extraction
├── popup/
│   ├── App.tsx           # Root component + view router
│   ├── index.tsx         # React entry point
│   ├── index.css         # Tailwind base + custom utilities
│   ├── hooks/
│   │   ├── useSummary.ts # Summarisation state machine
│   │   └── useSettings.ts
│   └── components/
│       ├── Header.tsx
│       ├── IdleState.tsx
│       ├── LoadingState.tsx
│       ├── SummaryView.tsx
│       ├── ErrorState.tsx
│       └── SettingsPanel.tsx
├── services/
│   └── ai/
│       ├── base.ts       # Abstract provider + prompt engineering
│       ├── openai.ts     # OpenAI implementation
│       ├── claude.ts     # Anthropic Claude implementation
│       ├── local.ts      # Ollama / LM Studio implementation
│       └── index.ts      # Provider factory
├── types/
│   └── index.ts          # Shared TypeScript types
└── utils/
    ├── sanitize.ts       # Text cleaning + truncation
    └── storage.ts        # chrome.storage wrappers
```

### Lint and type-check

```bash
npm run lint
npm run type-check
```

---

## Supported AI Providers

### OpenAI

- Get an API key at [platform.openai.com](https://platform.openai.com)
- Recommended model: `gpt-4o-mini` (fast, cheap, excellent summaries)

### Anthropic Claude

- Get an API key at [console.anthropic.com](https://console.anthropic.com)
- Recommended model: `claude-haiku-4-5-20251001` (fastest, most affordable)

### Local LLM (Ollama)

No API key needed. Install [Ollama](https://ollama.ai) and pull a model:

```bash
ollama pull llama3.2
```

Set the endpoint to `http://localhost:11434/api/generate` in settings.

### Local LLM (LM Studio)

Install [LM Studio](https://lmstudio.ai) and start the local server on port 1234.
Set the endpoint to `http://localhost:1234/v1/chat/completions`.

---

## Architecture

### Messaging flow

```
Popup                Background SW           Content Script
  │                       │                        │
  │── SUMMARIZE_REQUEST ──▶│                        │
  │                       │── EXTRACT_ARTICLE ─────▶│
  │                       │◀── ArticleContent ──────│
  │                       │                        │
  │                       │── AI API call ──────────────────▶ OpenAI / Claude
  │                       │◀──────────────── SummaryResult ──────────────────
  │                       │
  │◀── SUMMARIZE_RESPONSE ─│
```

### Why the background service worker handles API calls

The popup can be closed and re-opened without losing an in-flight API request. The background service worker persists the summary to `chrome.storage.local` before responding, so re-opening the popup can optionally show the cached result.

### Security model

- **No eval, no inline scripts** — strict CSP enforced in `manifest.json`
- **API keys** stored only in `chrome.storage.local` (encrypted by the OS keychain on most systems), never in the extension bundle or sent to any server other than the configured AI provider
- **Content extraction** uses a deep DOM clone — Readability never mutates the live page
- **Text-only payloads** — raw HTML is stripped before being sent to the AI API; no cookies, passwords, or form data are ever forwarded

---

## Adding a New AI Provider

1. Create `src/services/ai/myprovider.ts` extending `BaseAIProvider`
2. Implement `summarize(article, settings): Promise<SummaryResult>`
3. Register it in `src/services/ai/index.ts`
4. Add the provider name to `AIProviderName` in `src/types/index.ts`
5. Add its models to `PROVIDER_MODELS` in `SettingsPanel.tsx`

---

## License

[MIT](LICENSE) © 2026 Prashi Kapoor
