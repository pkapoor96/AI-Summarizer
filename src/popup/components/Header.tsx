interface HeaderProps {
  onSettingsClick: () => void;
  showBack?: boolean;
  onBackClick?: () => void;
}

export function Header({ onSettingsClick, showBack, onBackClick }: HeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3">
      <div className="flex items-center gap-2.5">
        {showBack ? (
          <button
            onClick={onBackClick}
            className="btn-ghost -ml-1.5"
            aria-label="Go back"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
        ) : (
          <>
            {/* Inline SVG logo — no img src, so CSP 'self' is satisfied */}
            <svg className="h-6 w-6 flex-shrink-0" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="128" height="128" rx="24" fill="#4f46e5" />
              <path d="M28 40h72M28 56h72M28 72h48" stroke="white" strokeWidth="8" strokeLinecap="round" />
              <circle cx="96" cy="88" r="20" fill="#818cf8" />
              <path d="M89 88l5 5 9-10" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-sm font-semibold text-gray-900">AI Summarizer</span>
          </>
        )}
      </div>
      {!showBack && (
        <button
          onClick={onSettingsClick}
          className="btn-ghost"
          aria-label="Open settings"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Settings
        </button>
      )}
    </header>
  );
}
