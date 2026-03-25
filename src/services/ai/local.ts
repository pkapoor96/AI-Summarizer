import { BaseAIProvider } from './base';
import type { ArticleContent, SummaryResult, UserSettings } from '../../types';

/**
 * Provider for locally-running LLMs via an OpenAI-compatible HTTP API.
 *
 * Tested with:
 * - Ollama  (http://localhost:11434)   — set model to e.g. "llama3.2"
 * - LM Studio (http://localhost:1234)  — set model to your loaded model name
 *
 * Ollama endpoint: POST /api/generate  (Ollama native)
 * LM Studio / any OpenAI-compat: POST /v1/chat/completions
 *
 * We detect which API to use by checking if the endpoint path ends with
 * `/generate` (Ollama) vs anything else (OpenAI-compatible).
 */
export class LocalLLMProvider extends BaseAIProvider {
  readonly name = 'Local LLM';
  readonly supportedModels = ['llama3.2', 'mistral', 'gemma2', 'phi3'] as const;

  async summarize(
    article: ArticleContent,
    settings: UserSettings
  ): Promise<SummaryResult> {
    const endpoint =
      settings.localEndpoint || 'http://localhost:11434/api/generate';
    const model = settings.model || 'llama3.2';
    const prompt = this.buildPrompt(article, settings.summaryLength);

    const isOllamaNative = endpoint.endsWith('/api/generate');

    const body = isOllamaNative
      ? JSON.stringify({ model, prompt, stream: false, format: 'json' })
      : JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
        });

    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
    } catch {
      throw new Error(
        `Cannot reach local LLM at ${endpoint}. Is the server running?`
      );
    }

    if (!response.ok) {
      throw new Error(
        `Local LLM error ${response.status}: ${response.statusText}`
      );
    }

    const data = (await response.json()) as Record<string, unknown>;
    const content =
      (data['response'] as string | undefined) ??
      ((data['choices'] as Array<{ message: { content: string } }> | undefined)?.[0]
        ?.message?.content);

    if (!content) {
      throw new Error('Local LLM returned an empty response.');
    }

    return this.parseResponse(content, article, model);
  }
}
