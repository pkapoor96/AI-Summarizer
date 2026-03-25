import { truncateAtWordBoundary } from '../../utils/sanitize';
import type { ArticleContent, SummaryResult, UserSettings, SummaryLength } from '../../types';

// ─────────────────────────────────────────────────────────────────────────────
// Provider contract
// ─────────────────────────────────────────────────────────────────────────────

export interface AIProvider {
  readonly name: string;
  readonly supportedModels: readonly string[];
  summarize(article: ArticleContent, settings: UserSettings): Promise<SummaryResult>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Base implementation with shared prompt engineering + response parsing
// ─────────────────────────────────────────────────────────────────────────────

/**
 * AbstractBase for all AI providers.
 *
 * Centralises prompt construction and response parsing so individual provider
 * implementations only need to handle the HTTP transport layer. This makes
 * adding new providers a matter of writing ~30 lines of fetch code.
 *
 * Prompt design choices:
 * - We request structured JSON output so parsing is deterministic.
 * - We strip raw HTML before sending — never forward DOM to external APIs.
 * - Content is truncated to ~8000 chars (~2000 tokens) to control cost and
 *   respect context limits of cheaper models.
 */
export abstract class BaseAIProvider implements AIProvider {
  abstract readonly name: string;
  abstract readonly supportedModels: readonly string[];

  abstract summarize(
    article: ArticleContent,
    settings: UserSettings
  ): Promise<SummaryResult>;

  protected buildPrompt(
    article: ArticleContent,
    length: SummaryLength
  ): string {
    const lengthGuide: Record<SummaryLength, string> = {
      short: '- TL;DR: exactly 1 crisp sentence.\n- keyPoints: exactly 3 bullet points.',
      medium:
        '- TL;DR: 1–2 sentences.\n- keyPoints: 4–5 bullet points, each ≤ 20 words.',
      long: '- TL;DR: 2–3 sentences capturing the core argument.\n- keyPoints: 5–6 detailed bullet points.',
    };

    // Hard limit: keep token cost predictable regardless of page length.
    const truncated = truncateAtWordBoundary(article.content, 8_000);

    return `You are an expert article summarizer. Read the article below and return a JSON summary.

ARTICLE TITLE: ${article.title}

ARTICLE TEXT:
${truncated}

INSTRUCTIONS:
${lengthGuide[length]}
- Write in plain, neutral English.
- Do NOT include markdown in field values.
- Respond with ONLY a valid JSON object — no prose before or after.

JSON FORMAT:
{
  "tldr": "<one-line summary>",
  "keyPoints": [
    "<point 1>",
    "<point 2>",
    "<point 3>"
  ]
}`;
  }

  /**
   * Parses the raw text content returned by the provider into a SummaryResult.
   * Handles models that wrap JSON in markdown code fences (e.g. ```json ... ```).
   */
  protected parseResponse(
    raw: string,
    article: ArticleContent,
    model: string
  ): SummaryResult {
    // Strip markdown code fences some models insert despite instructions.
    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```\s*$/, '')
      .trim();

    let parsed: { tldr: string; keyPoints: string[] };
    try {
      parsed = JSON.parse(cleaned) as typeof parsed;
    } catch {
      throw new Error(
        `AI returned invalid JSON. Raw response: ${raw.slice(0, 200)}`
      );
    }

    if (
      typeof parsed.tldr !== 'string' ||
      !Array.isArray(parsed.keyPoints) ||
      parsed.keyPoints.length === 0
    ) {
      throw new Error('AI response is missing required fields (tldr, keyPoints).');
    }

    return {
      tldr: parsed.tldr.trim(),
      keyPoints: parsed.keyPoints.map((p) => String(p).trim()).filter(Boolean),
      readingTimeMinutes: article.readingTimeMinutes,
      provider: this.name,
      model,
      timestamp: Date.now(),
      url: article.url,
      title: article.title,
    };
  }
}
