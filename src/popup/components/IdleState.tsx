interface IdleStateProps {
  onSummarize: () => void;
}

export function IdleState({ onSummarize }: IdleStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 px-6 py-10 animate-fade-in">
      {/* Illustration */}
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50">
        <svg className="h-8 w-8 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
        </svg>
      </div>

      <div className="text-center">
        <h2 className="text-base font-semibold text-gray-900">Ready to summarize</h2>
        <p className="mt-1 text-sm text-gray-500">
          Navigate to any article, blog post, or documentation page, then click below.
        </p>
      </div>

      <button onClick={onSummarize} className="btn-primary w-full max-w-[200px]">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Summarize Article
      </button>

      <p className="text-center text-xs text-gray-400">
        Tip: Works best on news articles, blog posts, and documentation.
      </p>
    </div>
  );
}
