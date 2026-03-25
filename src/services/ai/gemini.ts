import { BaseAIProvider } from './base';
import type { ArticleContent, SummaryResult, UserSettings } from '../../types';

/**
 * Google Gemini provider — free tier: 60 req/min, 1,500 req/day.
 * Get a free key at: https://aistudio.google.com/app/apikey
 *
 * Gemini uses its own API shape (not OpenAI-compatible), so we have a
 * dedicated implementation. We use the generateContent endpoint which
 * supports JSON-constrained output via responseMimeType.
 */
interface GeminiResponse {
  candidates?: Array<{
    content: { parts: Array<{ text: string }> };
    finishReason?: string;
  }>;
  error?: { message: string; status: string };
}

export class GeminiProvider extends BaseAIProvider {
  readonly name = 'Gemini';
  readonly supportedModels = [
    'gemini-2.5-flash',              // Recommended — stable free model with best balance
    'gemini-2.5-flash-lite',         // Fastest / lowest cost free model
    'gemini-2.5-pro',                // Most capable free model (higher reasoning)
    'gemini-3-flash-preview',        // Next-gen preview (free)
    'gemini-3.1-flash-lite-preview', // Next-gen lite preview (free)
  ] as const;

  async summarize(
    article: ArticleContent,
    settings: UserSettings
  ): Promise<SummaryResult> {
    const model = settings.model || 'gemini-2.5-flash';
    const prompt = this.buildPrompt(article, settings.summaryLength);

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${settings.apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1024,
          // Force JSON output — eliminates the markdown fence edge case.
          responseMimeType: 'application/json',
        },
      }),
    });

    const data = (await response.json()) as GeminiResponse;

    if (!response.ok) {
      throw new Error(this.formatError(response.status, data.error?.message));
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Gemini returned an empty response.');

    return this.parseResponse(text, article, model);
  }

  private formatError(status: number, apiMessage?: string): string {
    if (status === 429) {
      // "limit: 0" means the key came from Google Cloud Console, not AI Studio.
      if (apiMessage?.includes('limit: 0')) {
        return (
          'Gemini free tier is not enabled for this API key.\n' +
          'Your key was likely created in Google Cloud Console. ' +
          'Get a free key instead from aistudio.google.com/app/apikey'
        );
      }
      return 'Gemini rate limit hit. Free tier allows 15 req/min — wait a moment and try again.';
    }
    if (status === 404) {
      return 'Model not found or not supported. Try switching to gemini-2.5-flash in Settings.';
    }
    if (status === 400) {
      return `Gemini rejected the request (400). Try switching to gemini-2.5-flash in Settings.`;
    }
    if (status === 403) {
      return 'Gemini API key is invalid or the Generative Language API is not enabled for this project.';
    }
    return `Gemini API error ${status}: ${apiMessage ?? 'unknown error'}`;
  }
}
