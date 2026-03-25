import { BaseAIProvider } from './base';
import type { ArticleContent, SummaryResult, UserSettings } from '../../types';

interface OpenAIChatResponse {
  choices: Array<{
    message: { content: string | null };
    finish_reason: string;
  }>;
  error?: { message: string; type: string; code: string };
}

export class OpenAIProvider extends BaseAIProvider {
  readonly name = 'OpenAI';
  readonly supportedModels = [
    'gpt-4o-mini',
    'gpt-4o',
    'gpt-4-turbo',
    'gpt-3.5-turbo',
  ] as const;

  async summarize(
    article: ArticleContent,
    settings: UserSettings
  ): Promise<SummaryResult> {
    const model = settings.model || 'gpt-4o-mini';
    const prompt = this.buildPrompt(article, settings.summaryLength);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2, // Low temperature → more consistent, structured output.
        max_tokens: 1024,
        // Instruct the model to return valid JSON — reduces parsing failures.
        response_format: { type: 'json_object' },
      }),
    });

    const data = (await response.json()) as OpenAIChatResponse;

    if (!response.ok) {
      throw new Error(
        `OpenAI API error ${response.status}: ${data.error?.message ?? response.statusText}`
      );
    }

    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('OpenAI returned an empty response.');
    }

    return this.parseResponse(content, article, model);
  }
}
