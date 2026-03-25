import { Readability } from '@mozilla/readability';
import {
  sanitizePlainText,
  countWords,
  estimateReadingTimeMinutes,
} from '../utils/sanitize';
import type { ArticleContent } from '../types';

/**
 * Extracts the main readable content from the current page using Mozilla
 * Readability — the same algorithm that powers Firefox Reader View.
 *
 * We clone the document before passing it to Readability so the algorithm's
 * internal DOM mutations never affect the live page (important for SPAs).
 *
 * Returns null when:
 * - Readability cannot identify a main article (e.g., dashboards, login pages)
 * - The extracted text is too short to be meaningful (< 100 chars)
 */
export function extractArticle(): ArticleContent | null {
  try {
    // Deep-clone to prevent Readability from mutating the live DOM.
    const documentClone = document.cloneNode(true) as Document;

    const reader = new Readability(documentClone, {
      // Keep serialised HTML in article.content for potential future use.
      keepClasses: false,
    });

    const article = reader.parse();

    if (!article?.textContent) {
      return null;
    }

    const cleaned = sanitizePlainText(article.textContent);

    // Reject pages where Readability couldn't find meaningful content.
    if (cleaned.length < 100) {
      return null;
    }

    const wordCount = countWords(cleaned);

    return {
      title: sanitizePlainText(article.title || document.title),
      content: cleaned,
      excerpt: article.excerpt ? sanitizePlainText(article.excerpt) : undefined,
      byline: article.byline ?? null,
      url: window.location.href,
      wordCount,
      readingTimeMinutes: estimateReadingTimeMinutes(wordCount),
    };
  } catch (err) {
    // Log locally — this error never reaches the user's console.
    console.error('[AI Article Summarizer] Extraction error:', err);
    return null;
  }
}
