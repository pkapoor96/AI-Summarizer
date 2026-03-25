import { OpenAIProvider } from './openai';
import { ClaudeProvider } from './claude';
import { GroqProvider } from './groq';
import { GeminiProvider } from './gemini';
import { LocalLLMProvider } from './local';
import type { AIProvider } from './base';
import type { AIProviderName, UserSettings } from '../../types';

/**
 * Provider registry — instantiated once and reused across calls.
 *
 * Design decision: singletons are fine here because providers are stateless
 * (all state lives in UserSettings passed per-call). If a provider ever needed
 * per-instance configuration, switch to a factory function.
 */
const PROVIDERS: Record<AIProviderName, AIProvider> = {
  openai: new OpenAIProvider(),
  claude: new ClaudeProvider(),
  groq: new GroqProvider(),
  gemini: new GeminiProvider(),
  local: new LocalLLMProvider(),
};

export function getAIProvider(settings: UserSettings): AIProvider {
  const provider = PROVIDERS[settings.provider];
  if (!provider) {
    throw new Error(
      `Unknown AI provider "${settings.provider}". Valid options: ${Object.keys(PROVIDERS).join(', ')}`
    );
  }
  return provider;
}

export { OpenAIProvider, ClaudeProvider, GroqProvider, GeminiProvider, LocalLLMProvider };
export type { AIProvider };
