import { ArrowLeft, ChevronRight, Leaf, Play } from 'lucide-react';
import type { GameHistoryEntry } from '../types/game';
import { computePlayerResults } from '../utils/scoring';

type HistoryViewProps = {
  history: GameHistoryEntry[];
  onLoadGame: (gameId: string) => void;
  onResetHistory: () => void;
  onNewGame: () => void;
  onGoHome: () => void;
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).trimEnd() + '…';
}

export function HistoryView({
  history,
  onLoadGame,
  onResetHistory,
  onNewGame,
  onGoHome,
}: HistoryViewProps) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Back to home"
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-900/10 bg-white text-emerald-950 shadow-sm transition-all duration-150 active:scale-95 hover:bg-stone-50"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2.5} />
        </button>
        <h1 className="text-2xl font-black tracking-tight text-emerald-950">
          Game History
        </h1>
      </header>

      {history.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[2rem] bg-emerald-950 p-8 text-center text-stone-50 shadow-xl">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-emerald-950 shadow-md">
            <Leaf className="h-7 w-7" strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-black tracking-tight">
            No completed games yet
          </h2>
          <p className="mt-1 text-sm text-stone-200/80">
            Finish a 5-round game to see it here.
          </p>
          <button
            type="button"
            onClick={onNewGame}
            className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 text-base font-bold text-emerald-950 shadow-md transition-all duration-150 active:scale-95 hover:bg-amber-300"
          >
            <Play className="h-5 w-5" strokeWidth={2.5} />
            Start New Game
          </button>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {history.map((entry) => {
              const results = computePlayerResults(entry.game);
              const winners = results.filter((r) => r.isWinner);
              const winnerName =
                winners.length > 1
                  ? `Tie: ${winners.map((w) => w.name).join(', ')}`
                  : winners[0]?.name ?? 'Unknown';
              const winningTotal = winners[0]?.total ?? 0;
              const names = entry.game.players
                .map((p) => p.name.trim())
                .filter(Boolean)
                .join(', ');
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => onLoadGame(entry.id)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-emerald-900/10 bg-white p-4 text-left shadow-sm transition-all duration-150 active:scale-[0.98] hover:bg-stone-50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900/60">
                        {formatDate(entry.completedAt)}
                      </p>
                      <p className="mt-0.5 truncate text-base font-bold text-emerald-950">
                        {winnerName}
                        <span className="ml-2 rounded-full bg-emerald-900 px-2 py-0.5 text-[10px] font-black text-amber-400">
                          {winningTotal}
                        </span>
                      </p>
                      <p className="mt-1 truncate text-xs font-medium text-emerald-900/60">
                        {entry.game.players.length} players ·{' '}
                        {truncate(names, 60)}
                      </p>
                    </div>
                    <ChevronRight
                      className="h-5 w-5 shrink-0 text-emerald-900/40"
                      strokeWidth={2.5}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear all completed games from history?')) {
                onResetHistory();
              }
            }}
            className="mt-6 self-center rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wide text-rose-700 transition-all duration-150 active:scale-95 hover:bg-rose-50"
          >
            Clear history
          </button>
        </>
      )}
    </div>
  );
}
