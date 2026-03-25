import { useState, useCallback } from 'react';
import type { SummaryResult, AppError } from '../../types';

// ─────────────────────────────────────────────────────────────────────────────
// State machine
// ─────────────────────────────────────────────────────────────────────────────

type SummaryState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: SummaryResult }
  | { status: 'error'; error: AppError };

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Manages the complete summarisation lifecycle:
 * idle → loading → success | error
 *
 * Communication with the background service worker is done via
 * chrome.runtime.sendMessage. The hook is intentionally unaware of the AI
 * provider — that's entirely the background's concern.
 */
export function useSummary() {
  const [state, setState] = useState<SummaryState>({ status: 'idle' });

  const summarize = useCallback(async () => {
    setState({ status: 'loading' });

    try {
      const response = await chrome.runtime.sendMessage({
        type: 'SUMMARIZE_REQUEST',
      });

      if (!response) {
        setState({
          status: 'error',
          error: {
            message: 'No response from extension background. Try reloading the extension.',
            code: 'UNKNOWN_ERROR',
            retryable: true,
          },
        });
        return;
      }

      if (response.type === 'SUMMARIZE_RESPONSE') {
        setState({ status: 'success', data: response.payload });
      } else if (response.type === 'ERROR') {
        setState({ status: 'error', error: response.payload });
      } else {
        setState({
          status: 'error',
          error: {
            message: 'Unexpected response from background.',
            code: 'UNKNOWN_ERROR',
            retryable: true,
          },
        });
      }
    } catch (err) {
      setState({
        status: 'error',
        error: {
          message:
            err instanceof Error
              ? err.message
              : 'Failed to communicate with extension.',
          code: 'UNKNOWN_ERROR',
          retryable: true,
        },
      });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle' });
  }, []);

  return { state, summarize, reset } as const;
}
