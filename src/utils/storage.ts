import type { UserSettings, SummaryResult } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Defaults
// ─────────────────────────────────────────────────────────────────────────────

export const DEFAULT_SETTINGS: UserSettings = {
  provider: 'openai',
  apiKey: '',
  model: 'gpt-4o-mini',
  summaryLength: 'medium',
  localEndpoint: 'http://localhost:11434/api/generate',
};

const STORAGE_KEYS = {
  SETTINGS: 'settings',
  SUMMARIES: 'summaries',
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// Settings
// ─────────────────────────────────────────────────────────────────────────────

export async function getSettings(): Promise<UserSettings> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
  // Merge with defaults so newly-added fields always have a value.
  return { ...DEFAULT_SETTINGS, ...result[STORAGE_KEYS.SETTINGS] };
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: settings });
}

// ─────────────────────────────────────────────────────────────────────────────
// Summary history
// ─────────────────────────────────────────────────────────────────────────────

const MAX_SAVED_SUMMARIES = 50;

export async function getSavedSummaries(): Promise<SummaryResult[]> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.SUMMARIES);
  return (result[STORAGE_KEYS.SUMMARIES] as SummaryResult[]) ?? [];
}

/**
 * Persists a summary. Deduplicates by URL (most recent wins) and caps the
 * history at MAX_SAVED_SUMMARIES to avoid unbounded storage growth.
 */
export async function saveSummary(summary: SummaryResult): Promise<void> {
  const existing = await getSavedSummaries();
  const deduped = existing.filter((s) => s.url !== summary.url);
  const updated = [summary, ...deduped].slice(0, MAX_SAVED_SUMMARIES);
  await chrome.storage.local.set({ [STORAGE_KEYS.SUMMARIES]: updated });
}
