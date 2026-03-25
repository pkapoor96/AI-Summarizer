import type { AppError } from '../../types';

interface ErrorStateProps {
  error: AppError;
  onRetry: () => void;
  onSettings: () => void;
}

export function ErrorState({ error, onRetry, onSettings }: ErrorStateProps) {
  const isConfigError = error.code === 'NO_API_KEY';

  return (
    <div className="flex flex-col items-center gap-4 px-6 py-8 animate-fade-in">
      {/* Icon */}
      <div className={`flex h-12 w-12 items-center justify-center rounded-full ${isConfigError ? 'bg-amber-50' : 'bg-red-50'}`}>
        {isConfigError ? (
          <svg className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
          </svg>
        ) : (
          <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        )}
      </div>

      {/* Message */}
      <div className="text-center">
        <h3 className="text-sm font-semibold text-gray-900">
          {isConfigError ? 'API key required' : 'Something went wrong'}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-gray-500">{error.message}</p>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {isConfigError ? (
          <button onClick={onSettings} className="btn-primary">
            Open Settings
          </button>
        ) : (
          <>
            {error.retryable && (
              <button onClick={onRetry} className="btn-primary">
                Try Again
              </button>
            )}
            <button onClick={onSettings} className="btn-secondary">
              Settings
            </button>
          </>
        )}
      </div>

      {/* Error code badge */}
      <span className="rounded bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-400">
        {error.code}
      </span>
    </div>
  );
}
