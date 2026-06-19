import { Leaf } from 'lucide-react';
import { useGameReducer } from './hooks/useGameReducer';
import { HomeView } from './components/HomeView';
import { PlayerSetup } from './components/PlayerSetup';
import { RoundScoring } from './components/RoundScoring';
import { GameResults } from './components/GameResults';
import { HistoryView } from './components/HistoryView';

function App() {
  const [state, dispatch] = useGameReducer();

  const hasInProgressGame =
    state.currentGame !== null && state.currentGame.status !== 'complete';

  const viewingHistoryGame =
    state.viewingHistoryGameId !== null
      ? state.history.find((h) => h.id === state.viewingHistoryGameId)?.game ?? null
      : null;
  const resultsGame = viewingHistoryGame ?? state.currentGame;

  return (
    <div className="min-h-dvh bg-stone-50 text-emerald-950">
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))]">
        <div className="mb-4 flex items-center gap-2">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-900 text-amber-400 shadow-sm">
            <Leaf className="h-4 w-4" strokeWidth={2.5} />
          </div>
          <span className="text-base font-black tracking-tight text-emerald-950">
            Amazonas
          </span>
        </div>

        {state.view === 'home' && (
          <HomeView
            hasInProgressGame={hasInProgressGame}
            onStartSetup={() => dispatch({ type: 'START_SETUP' })}
            onResumeGame={() => dispatch({ type: 'RESUME_GAME' })}
            onViewHistory={() => dispatch({ type: 'VIEW_HISTORY' })}
          />
        )}

        {state.view === 'setup' && state.currentGame && (
          <PlayerSetup
            game={state.currentGame}
            onAddPlayer={() => dispatch({ type: 'ADD_PLAYER' })}
            onRemovePlayer={(playerId) =>
              dispatch({ type: 'REMOVE_PLAYER', payload: { playerId } })
            }
            onUpdatePlayerName={(playerId, name) =>
              dispatch({ type: 'UPDATE_PLAYER_NAME', payload: { playerId, name } })
            }
            onStartGame={() => dispatch({ type: 'START_GAME' })}
            onGoHome={() => dispatch({ type: 'GO_HOME' })}
          />
        )}

        {state.view === 'round' && state.currentGame && (
          <RoundScoring
            key={state.currentGame.rounds.length}
            game={state.currentGame}
            onSetHandSum={(playerId, value) =>
              dispatch({ type: 'SET_HAND_SUM', payload: { playerId, value } })
            }
            onToggleAmazonas={(playerId) =>
              dispatch({ type: 'TOGGLE_AMAZONAS', payload: { playerId } })
            }
            onNextRound={() => dispatch({ type: 'NEXT_ROUND' })}
            onFinishGame={() => dispatch({ type: 'FINISH_GAME' })}
            onAbandonGame={() => dispatch({ type: 'ABANDON_GAME' })}
          />
        )}

        {state.view === 'results' && resultsGame && (
          <GameResults
            game={resultsGame}
            onNewGame={() => dispatch({ type: 'START_SETUP' })}
            onViewHistory={() => dispatch({ type: 'VIEW_HISTORY' })}
            onGoHome={() => dispatch({ type: 'GO_HOME' })}
          />
        )}

        {state.view === 'history' && (
          <HistoryView
            history={state.history}
            onLoadGame={(gameId) =>
              dispatch({ type: 'LOAD_FROM_HISTORY', payload: { gameId } })
            }
            onResetHistory={() => dispatch({ type: 'RESET_HISTORY' })}
            onNewGame={() => dispatch({ type: 'START_SETUP' })}
            onGoHome={() => dispatch({ type: 'GO_HOME' })}
          />
        )}
      </main>
    </div>
  );
}

export default App;
