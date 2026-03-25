/**
 * Content Script entry point.
 *
 * Injected dynamically by the background service worker via
 * chrome.scripting.executeScript when the user requests a summary.
 *
 * Guard against double-injection (e.g., if the popup is opened while the
 * previous injection is still alive) using a window-scoped flag.
 */

import { extractArticle } from './extractor';
import type { ExtensionMessage } from '../types';

// Prevent the listener from being registered twice if the script is injected
// more than once into the same frame.
const FLAG = '__aiArticleSummarizerLoaded';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const win = window as any;
if (!win[FLAG]) {
  win[FLAG] = true;

  chrome.runtime.onMessage.addListener(
    (
      message: ExtensionMessage,
      _sender: chrome.runtime.MessageSender,
      sendResponse: (response: ExtensionMessage) => void
    ) => {
      if (message.type !== 'EXTRACT_ARTICLE_REQUEST') return;

      const article = extractArticle();

      if (!article) {
        sendResponse({
          type: 'EXTRACT_ARTICLE_RESPONSE',
          payload: null,
          error:
            'No article content found. This page may not contain a readable article.',
        });
      } else {
        sendResponse({
          type: 'EXTRACT_ARTICLE_RESPONSE',
          payload: article,
        });
      }

      // Return true to keep the message channel open for the async sendResponse.
      return true;
    }
  );
}
