// ─────────────────────────────────────────────────────────────────────────────
// Domain types
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Extracted article content from the DOM.
 * All HTML has been stripped; this contains only plain text safe to send to an
 * AI API without leaking markup or embedded scripts.
 */
export interface ArticleContent {
  title: string;
  /** Plain-text body, stripped of all HTML. Max ~8k chars before being sent. */
  content: string;
  excerpt?: string;
  byline?: string | null;
  url: string;
  wordCount: number;
  /** Estimated reading time in minutes based on 238 wpm average. */
  readingTimeMinutes: number;
}

/** Structured summary returned by the AI service layer. */
export interface SummaryResult {
  tldr: string;
  keyPoints: string[];
  /** Propagated from the source ArticleContent, not recomputed by the AI. */
  readingTimeMinutes: number;
  provider: string;
  model: string;
  timestamp: number;
  url: string;
  title: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Settings
// ─────────────────────────────────────────────────────────────────────────────

export type AIProviderName = 'openai' | 'claude' | 'groq' | 'gemini' | 'local';
export type SummaryLength = 'short' | 'medium' | 'long';

export interface UserSettings {
  provider: AIProviderName;
  /** Stored in chrome.storage.local — never bundled in extension source. */
  apiKey: string;
  model: string;
  summaryLength: SummaryLength;
  /** Only used when provider === 'local'. Defaults to Ollama's endpoint. */
  localEndpoint: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Messaging protocol (popup ↔ background ↔ content script)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Discriminated union of all messages exchanged between extension contexts.
 * Using a union + exhaustive type guards keeps message handling typesafe and
 * makes adding new message types a compiler-enforced checklist.
 */
export type ExtensionMessage =
  | { type: 'EXTRACT_ARTICLE_REQUEST' }
  | {
      type: 'EXTRACT_ARTICLE_RESPONSE';
      payload: ArticleContent | null;
      error?: string;
    }
  | { type: 'SUMMARIZE_REQUEST' }
  | { type: 'SUMMARIZE_RESPONSE'; payload: SummaryResult }
  | { type: 'ERROR'; payload: AppError };

// ─────────────────────────────────────────────────────────────────────────────
// Error types
// ─────────────────────────────────────────────────────────────────────────────

export type ErrorCode =
  | 'NO_TAB'
  | 'INJECTION_FAILED'
  | 'EXTRACTION_FAILED'
  | 'NO_API_KEY'
  | 'RATE_LIMITED'
  | 'API_ERROR'
  | 'PARSE_ERROR'
  | 'UNKNOWN_ERROR';

export interface AppError {
  message: string;
  code: ErrorCode;
  /** If true, the UI should offer a "Try Again" button. */
  retryable: boolean;
}
