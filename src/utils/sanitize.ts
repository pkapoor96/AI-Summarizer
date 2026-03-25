/**
 * Content sanitization utilities.
 *
 * These run on text that has ALREADY been processed by Readability, so the
 * input is plain text — not raw HTML. The purpose is to trim noise that
 * slips through (excess whitespace, null bytes, overlong repetitions) before
 * the text is handed off to an AI API.
 */

/** Average adult reading speed in words per minute (Rayner et al., 2016). */
const WORDS_PER_MINUTE = 238;

/**
 * Strips control characters, normalises whitespace, and removes
 * null/zero-width bytes that could cause token waste or model confusion.
 */
export function sanitizePlainText(raw: string): string {
  return raw
    .replace(/\0/g, '')                  // null bytes
    .replace(/[\u200B-\u200D\uFEFF]/g, '') // zero-width chars
    .replace(/\r\n?/g, '\n')             // normalise line endings
    .replace(/\t/g, ' ')                 // tabs → spaces
    .replace(/ {2,}/g, ' ')             // collapse inline spaces
    .replace(/\n{3,}/g, '\n\n')         // max 2 consecutive blank lines
    .trim();
}

/**
 * Truncates text at a word boundary without cutting mid-word.
 * Used to stay within AI context-window limits before sending content.
 */
export function truncateAtWordBoundary(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const sliced = text.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced) + ' [truncated]';
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function estimateReadingTimeMinutes(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}
