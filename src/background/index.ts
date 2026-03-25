/**
 * Background Service Worker (MV3)
 *
 * Responsibilities:
 * 1. Receive SUMMARIZE_REQUEST messages from the popup.
 * 2. Inject the content script into the active tab if not already present.
 * 3. Extract article content via the content script.
 * 4. Call the configured AI provider.
 * 5. Persist the result and return it to the popup.
 *
 * Architecture note: keeping API calls in the background worker (rather than
 * the popup) means the popup can be closed and re-opened without losing in-
 * flight requests — useful on slower connections.
 */

import { getAIProvider } from '../services/ai';
import { getSettings, saveSummary } from '../utils/storage';
import type { ExtensionMessage, ArticleContent, AppError } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Rate limiter
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Simple sliding-window rate limiter backed by an in-memory timestamp array.
 *
 * Caveat: MV3 service workers can be terminated between requests, resetting
 * this state. That's acceptable for v1 — the window is short enough that the
 * protection still fires within a single user session.
 */
class RateLimiter {
  private readonly timestamps: number[] = [];

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number
  ) {}

  /**
   * Returns true and records the request if under the rate limit.
   * Returns false without recording if the limit has been reached.
   */
  check(): boolean {
    const now = Date.now();
    // Evict timestamps outside the window.
    while (
      this.timestamps.length > 0 &&
      now - this.timestamps[0] > this.windowMs
    ) {
      this.timestamps.shift();
    }
    if (this.timestamps.length >= this.maxRequests) return false;
    this.timestamps.push(now);
    return true;
  }
}

const rateLimiter = new RateLimiter(10, 60_000); // 10 requests / minute

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Injects the content script into a tab. Safe to call even if already injected. */
async function ensureContentScript(tabId: number): Promise<void> {
  try {
    await chrome.scripting.executeScript({
      target: { tabId, allFrames: false },
      files: ['content.js'],
    });
  } catch {
    // Throws when the content script is already present or the URL is restricted
    // (e.g. chrome:// pages). Both cases are handled downstream.
  }
}

/** Sends a message to the content script and resolves with the article. */
function requestArticleExtraction(tabId: number): Promise<ArticleContent | null> {
  return new Promise((resolve) => {
    const msg: ExtensionMessage = { type: 'EXTRACT_ARTICLE_REQUEST' };
    chrome.tabs.sendMessage(tabId, msg, (response: ExtensionMessage | undefined) => {
      if (chrome.runtime.lastError) {
        console.error(
          '[Background] Content script unreachable:',
          chrome.runtime.lastError.message
        );
        resolve(null);
        return;
      }
      if (response?.type === 'EXTRACT_ARTICLE_RESPONSE') {
        resolve(response.payload);
      } else {
        resolve(null);
      }
    });
  });
}

function makeError(
  message: string,
  code: AppError['code'],
  retryable = false
): ExtensionMessage {
  return { type: 'ERROR', payload: { message, code, retryable } };
}

// ─────────────────────────────────────────────────────────────────────────────
// Main message handler
// ─────────────────────────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener(
  (
    message: ExtensionMessage,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (msg: ExtensionMessage) => void
  ) => {
    if (message.type !== 'SUMMARIZE_REQUEST') return;

    // Run the async handler and keep the message channel open.
    void handleSummarizeRequest(sendResponse);
    return true;
  }
);

async function handleSummarizeRequest(
  sendResponse: (msg: ExtensionMessage) => void
): Promise<void> {
  // ── Rate limiting ──────────────────────────────────────────────────────────
  if (!rateLimiter.check()) {
    sendResponse(
      makeError(
        'Rate limit reached. Please wait a moment before summarising again.',
        'RATE_LIMITED',
        true
      )
    );
    return;
  }

  // ── Resolve active tab ────────────────────────────────────────────────────
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    sendResponse(makeError('Could not find the active tab.', 'NO_TAB'));
    return;
  }

  // ── Inject content script ─────────────────────────────────────────────────
  await ensureContentScript(tab.id);

  // ── Extract article ───────────────────────────────────────────────────────
  const article = await requestArticleExtraction(tab.id);
  if (!article) {
    sendResponse(
      makeError(
        'No readable article found on this page. Try opening a news article, blog post, or documentation page.',
        'EXTRACTION_FAILED',
        false
      )
    );
    return;
  }

  // ── Load settings & validate ──────────────────────────────────────────────
  const settings = await getSettings();
  if (!settings.apiKey && settings.provider !== 'local') {
    sendResponse(
      makeError(
        'API key not configured. Open Settings (⚙) and add your API key.',
        'NO_API_KEY',
        false
      )
    );
    return;
  }

  // ── Call AI provider ──────────────────────────────────────────────────────
  try {
    const provider = getAIProvider(settings);
    const summary = await provider.summarize(article, settings);

    // Fire-and-forget persist — don't block the response on storage writes.
    void saveSummary(summary).catch(console.error);

    sendResponse({ type: 'SUMMARIZE_RESPONSE', payload: summary });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'An unexpected error occurred.';
    sendResponse(
      makeError(
        message,
        message.toLowerCase().includes('api') ? 'API_ERROR' : 'UNKNOWN_ERROR',
        true
      )
    );
  }
}
