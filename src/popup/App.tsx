import { useState } from 'react';
import { Header } from './components/Header';
import { IdleState } from './components/IdleState';
import { LoadingState } from './components/LoadingState';
import { SummaryView } from './components/SummaryView';
import { ErrorState } from './components/ErrorState';
import { SettingsPanel } from './components/SettingsPanel';
import { useSummary } from './hooks/useSummary';

type View = 'main' | 'settings';

/**
 * Root component — acts as the shell and view router.
 *
 * We keep routing logic here (not in a Router library) since the popup only
 * has two screens. A full router would add ~15 KB for no benefit.
 */
export default function App() {
  const [view, setView] = useState<View>('main');
  const { state, summarize, reset } = useSummary();

  const handleSettingsOpen = () => setView('settings');
  const handleSettingsClose = () => setView('main');

  return (
    <div className="flex min-h-[200px] flex-col bg-white">
      <Header
        onSettingsClick={handleSettingsOpen}
        showBack={view === 'settings'}
        onBackClick={handleSettingsClose}
      />

      <main className="flex-1">
        {view === 'settings' ? (
          <SettingsPanel />
        ) : (
          <>
            {state.status === 'idle' && (
              <IdleState onSummarize={summarize} />
            )}

            {state.status === 'loading' && <LoadingState />}

            {state.status === 'success' && (
              <SummaryView summary={state.data} onReset={reset} />
            )}

            {state.status === 'error' && (
              <ErrorState
                error={state.error}
                onRetry={summarize}
                onSettings={handleSettingsOpen}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
