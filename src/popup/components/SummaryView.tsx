import { useState } from 'react';
import type { SummaryResult } from '../../types';

interface SummaryViewProps {
  summary: SummaryResult;
  onReset: () => void;
}

export function SummaryView({ summary, onReset }: SummaryViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = formatSummaryAsText(summary);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportMarkdown = async () => {
    const md = formatSummaryAsMarkdown(summary);
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const readingLabel =
    summary.readingTimeMinutes === 1
      ? '1 min read'
      : `${summary.readingTimeMinutes} min read`;

  return (
    <div className="flex flex-col gap-0 animate-slide-up">
      {/* Article meta */}
      <div className="border-b border-gray-100 px-4 py-3">
        <h2
          className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900"
          title={summary.title}
        >
          {summary.title}
        </h2>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <Badge icon="clock">{readingLabel}</Badge>
          <Badge icon="sparkle">{summary.provider}</Badge>
          <Badge icon="chip">{summary.model}</Badge>
        </div>
      </div>

      {/* TL;DR */}
      <div className="border-b border-gray-100 bg-brand-50 px-4 py-3">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-brand-600">
          TL;DR
        </p>
        <p className="text-sm leading-relaxed text-gray-800">{summary.tldr}</p>
      </div>

      {/* Key points */}
      <div className="px-4 py-3">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Key Points
        </p>
        <ul className="flex flex-col gap-2">
          {summary.keyPoints.map((point, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-snug text-gray-700">
              <span className="mt-0.5 flex h-4.5 w-4.5 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                {i + 1}
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between border-t border-gray-100 px-4 py-2.5">
        <div className="flex gap-1.5">
          <button onClick={handleCopy} className="btn-ghost" title="Copy plain text">
            {copied ? (
              <>
                <svg className="h-3.5 w-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy
              </>
            )}
          </button>

          <button onClick={handleExportMarkdown} className="btn-ghost" title="Copy as Markdown">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 7.5h-.75A2.25 2.25 0 004.5 9.75v7.5a2.25 2.25 0 002.25 2.25h7.5a2.25 2.25 0 002.25-2.25v-7.5a2.25 2.25 0 00-2.25-2.25h-.75m0-3l-3-3m0 0l-3 3m3-3v11.25m6-2.25h.75a2.25 2.25 0 012.25 2.25v7.5a2.25 2.25 0 01-2.25 2.25h-7.5a2.25 2.25 0 01-2.25-2.25v-.75" />
            </svg>
            Markdown
          </button>
        </div>

        <button onClick={onReset} className="btn-ghost text-gray-400">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          New
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

type BadgeIcon = 'clock' | 'sparkle' | 'chip';

function Badge({ icon, children }: { icon: BadgeIcon; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
      <BadgeIconSvg type={icon} />
      {children}
    </span>
  );
}

function BadgeIconSvg({ type }: { type: BadgeIcon }) {
  const cls = 'h-3 w-3';
  if (type === 'clock') {
    return (
      <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  }
  if (type === 'sparkle') {
    return (
      <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
      </svg>
    );
  }
  return (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 002.25-2.25V6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 6.75v10.5a2.25 2.25 0 002.25 2.25zm.75-12h9v9h-9v-9z" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Formatters (export for testing)
// ─────────────────────────────────────────────────────────────────────────────

export function formatSummaryAsText(s: SummaryResult): string {
  return [
    `${s.title}`,
    `${s.url}`,
    '',
    'TL;DR',
    s.tldr,
    '',
    'Key Points',
    ...s.keyPoints.map((p, i) => `${i + 1}. ${p}`),
    '',
    `Reading time: ${s.readingTimeMinutes} min | Provider: ${s.provider} (${s.model})`,
  ].join('\n');
}

export function formatSummaryAsMarkdown(s: SummaryResult): string {
  return [
    `# ${s.title}`,
    '',
    `> **Source:** [${s.url}](${s.url})`,
    '',
    '## TL;DR',
    '',
    s.tldr,
    '',
    '## Key Points',
    '',
    ...s.keyPoints.map((p) => `- ${p}`),
    '',
    `---`,
    `*Reading time: ${s.readingTimeMinutes} min · Summarised by ${s.provider} (${s.model})*`,
  ].join('\n');
}
