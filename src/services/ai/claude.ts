import { BaseAIProvider } from './base';
import type { ArticleContent, SummaryResult, UserSettings } from '../../types';

interface AnthropicResponse {
  content: Array<{ type: string; text: string }>;
  error?: { type: string; message: string };
}

export class ClaudeProvider extends BaseAIProvider {
  readonly name = 'Claude';
  readonly supportedModels = [
    'claude-haiku-4-5-20251001',
    'claude-sonnet-4-6',
    'claude-opus-4-6',
  ] as const;

  async summarize(
    article: ArticleContent,
    settings: UserSettings
  ): Promise<SummaryResult> {
    const model = settings.model || 'claude-haiku-4-5-20251001';
    const prompt = this.buildPrompt(article, settings.summaryLength);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': settings.apiKey,
        // Pin the API version so behaviour doesn't change under us.
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data = (await response.json()) as AnthropicResponse;

    if (!response.ok) {
      throw new Error(
        `Claude API error ${response.status}: ${data.error?.message ?? response.statusText}`
      );
    }

    const content = data.content?.find((c) => c.type === 'text')?.text;
    if (!content) {
      throw new Error('Claude returned an empty response.');
    }

    return this.parseResponse(content, article, model);
  }
}
