import { useSettings } from '../hooks/useSettings';
import type { AIProviderName, SummaryLength } from '../../types';

// ─────────────────────────────────────────────────────────────────────────────
// Provider metadata
// ─────────────────────────────────────────────────────────────────────────────

const PROVIDER_MODELS: Record<AIProviderName, string[]> = {
  groq:   ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768', 'gemma2-9b-it'],
  gemini: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro', 'gemini-3-flash-preview', 'gemini-3.1-flash-lite-preview'],
  openai: ['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'],
  claude: ['claude-haiku-4-5-20251001', 'claude-sonnet-4-6', 'claude-opus-4-6'],
  local:  ['llama3.2', 'mistral', 'gemma2', 'phi3'],
};

const PROVIDER_DEFAULT_MODEL: Record<AIProviderName, string> = {
  groq:   'llama-3.3-70b-versatile',
  gemini: 'gemini-2.5-flash',
  openai: 'gpt-4o-mini',
  claude: 'claude-haiku-4-5-20251001',
  local:  'llama3.2',
};

interface ProviderMeta {
  label: string;
  badge?: string; // e.g. "FREE"
  keyPlaceholder: string;
  keyHint: string;
}

const PROVIDER_META: Record<AIProviderName, ProviderMeta> = {
  groq: {
    label: 'Groq',
    badge: 'FREE',
    keyPlaceholder: 'gsk_...',
    keyHint: 'Free at console.groq.com — 14,400 req/day',
  },
  gemini: {
    label: 'Gemini',
    badge: 'FREE',
    keyPlaceholder: 'AIza...',
    keyHint: 'Free at aistudio.google.com — 60 req/min',
  },
  openai: {
    label: 'OpenAI',
    keyPlaceholder: 'sk-...',
    keyHint: 'Paid — get your key at platform.openai.com',
  },
  claude: {
    label: 'Claude',
    keyPlaceholder: 'sk-ant-...',
    keyHint: 'Paid — get your key at console.anthropic.com',
  },
  local: {
    label: 'Local',
    keyPlaceholder: '',
    keyHint: '',
  },
};

// Ordered so free providers appear first.
const PROVIDER_ORDER: AIProviderName[] = ['groq', 'gemini', 'openai', 'claude', 'local'];

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export function SettingsPanel() {
  const { settings, updateSettings, persistSettings, saved, loading } = useSettings();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-5 w-5 animate-spin-slow rounded-full border-2 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  const handleProviderChange = (provider: AIProviderName) => {
    updateSettings({ provider, model: PROVIDER_DEFAULT_MODEL[provider] });
  };

  const meta = PROVIDER_META[settings.provider];

  return (
    <div className="flex flex-col gap-5 px-4 py-4 animate-slide-up">

      {/* Provider selector */}
      <div>
        <p className="label">AI Provider</p>
        <div className="grid grid-cols-5 gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
          {PROVIDER_ORDER.map((p) => {
            const m = PROVIDER_META[p];
            const active = settings.provider === p;
            return (
              <button
                key={p}
                onClick={() => handleProviderChange(p)}
                className={`relative flex flex-col items-center rounded-md px-1 py-1.5 text-center transition-all ${
                  active
                    ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <span className="text-xs font-medium leading-tight">{m.label}</span>
                {m.badge && (
                  <span className="mt-0.5 rounded bg-green-100 px-1 py-px text-[9px] font-bold leading-none text-green-700">
                    {m.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* API Key — cloud providers only */}
      {settings.provider !== 'local' && (
        <div>
          <label htmlFor="api-key" className="label">
            API Key
            <span className="ml-1 font-normal text-gray-400">(stored locally)</span>
          </label>
          <input
            id="api-key"
            type="password"
            value={settings.apiKey}
            onChange={(e) => updateSettings({ apiKey: e.target.value })}
            placeholder={meta.keyPlaceholder}
            className="input-field font-mono"
            autoComplete="off"
            spellCheck={false}
          />
          <p className="mt-1 text-xs text-gray-400">{meta.keyHint}</p>
        </div>
      )}

      {/* Local endpoint */}
      {settings.provider === 'local' && (
        <div>
          <label htmlFor="local-endpoint" className="label">
            Local Endpoint
          </label>
          <input
            id="local-endpoint"
            type="url"
            value={settings.localEndpoint}
            onChange={(e) => updateSettings({ localEndpoint: e.target.value })}
            placeholder="http://localhost:11434/api/generate"
            className="input-field font-mono text-xs"
          />
          <p className="mt-1 text-xs text-gray-400">
            Ollama: <code className="font-mono">localhost:11434/api/generate</code>
            <br />
            LM Studio: <code className="font-mono">localhost:1234/v1/chat/completions</code>
          </p>
        </div>
      )}

      {/* Model */}
      <div>
        <label htmlFor="model" className="label">Model</label>
        <select
          id="model"
          value={settings.model}
          onChange={(e) => updateSettings({ model: e.target.value })}
          className="input-field"
        >
          {PROVIDER_MODELS[settings.provider].map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {/* Summary length */}
      <div>
        <p className="label">Summary Length</p>
        <div className="flex gap-2">
          {(['short', 'medium', 'long'] as SummaryLength[]).map((len) => (
            <button
              key={len}
              onClick={() => updateSettings({ summaryLength: len })}
              className={`flex-1 rounded-lg border py-2 text-xs font-medium transition-all capitalize ${
                settings.summaryLength === len
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
              }`}
            >
              {len}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-gray-400">
          {settings.summaryLength === 'short'  && 'TL;DR + 3 key points — fastest.'}
          {settings.summaryLength === 'medium' && 'TL;DR + 4–5 key points — recommended.'}
          {settings.summaryLength === 'long'   && 'Extended TL;DR + 5–6 detailed points.'}
        </p>
      </div>

      {/* Save */}
      <button onClick={persistSettings} className="btn-primary">
        {saved ? (
          <>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            Saved!
          </>
        ) : (
          'Save Settings'
        )}
      </button>
    </div>
  );
}
