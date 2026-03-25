const STEPS = ['Extracting article…', 'Sending to AI…', 'Generating summary…'];

export function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center gap-5 px-6 py-10 animate-fade-in">
      {/* Spinner */}
      <div className="relative flex h-14 w-14 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-brand-100" />
        <div className="absolute inset-0 animate-spin-slow rounded-full border-2 border-transparent border-t-brand-600" />
        <svg className="h-5 w-5 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
        </svg>
      </div>

      <div className="text-center">
        <p className="text-sm font-medium text-gray-900">Analysing article</p>
        <p className="mt-0.5 text-xs text-gray-400">This usually takes 5–15 seconds</p>
      </div>

      {/* Progress steps */}
      <div className="flex w-full flex-col gap-1.5 rounded-lg border border-gray-100 bg-gray-50 p-3">
        {STEPS.map((step, i) => (
          <div key={step} className="flex items-center gap-2.5">
            <div className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${i === 0 ? 'animate-pulse bg-brand-500' : 'bg-gray-300'}`} />
            <span className={`text-xs ${i === 0 ? 'font-medium text-gray-700' : 'text-gray-400'}`}>{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
