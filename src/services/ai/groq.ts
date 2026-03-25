import { BaseAIProvider } from './base';
import type { ArticleContent, SummaryResult, UserSettings } from '../../types';

/**
 * Groq provider — free tier: 14,400 requests/day, 30 req/min.
 * API is OpenAI-compatible so the request shape is identical.
 * Get a free key at: https://console.groq.com
 */
interface GroqResponse {
  choices: Array<{ message: { content: string | null } }>;
  error?: { message: string };
}

export class GroqProvider extends BaseAIProvider {
  readonly name = 'Groq';
  readonly supportedModels = [
    'llama-3.3-70b-versatile', // Best quality on free tier
    'llama-3.1-8b-instant',    // Fastest
    'mixtral-8x7b-32768',      // Good context window
    'gemma2-9b-it',
  ] as const;

  async summarize(
    article: ArticleContent,
    settings: UserSettings
  ): Promise<SummaryResult> {
    const model = settings.model || 'llama-3.3-70b-versatile';
    const prompt = this.buildPrompt(article, settings.summaryLength);

    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
          max_tokens: 1024,
          // Groq supports JSON mode — same flag as OpenAI.
          response_format: { type: 'json_object' },
        }),
      }
    );

    const data = (await response.json()) as GroqResponse;

    if (!response.ok) {
      throw new Error(
        `Groq API error ${response.status}: ${data.error?.message ?? response.statusText}`
      );
    }

    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('Groq returned an empty response.');

    return this.parseResponse(content, article, model);
  }
}
