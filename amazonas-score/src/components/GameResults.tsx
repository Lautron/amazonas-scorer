import { ArrowLeft, Home, History, Play, Trophy } from 'lucide-react';
import type { Game } from '../types/game';
import { computePlayerResults } from '../utils/scoring';
import { ScoreChart } from './ScoreChart';
import { ScoreTable } from './ScoreTable';

type GameResultsProps = {
  game: Game;
  onNewGame: () => void;
  onViewHistory: () => void;
  onGoHome: () => void;
};

export function GameResults({
  game,
  onNewGame,
  onViewHistory,
  onGoHome,
}: GameResultsProps) {
  const results = computePlayerResults(game);
  const winners = results.filter((r) => r.isWinner);
  const winnerNames = winners.map((w) => w.name).join(', ');
  const isTie = winners.length > 1;
  const winningTotal = winners[0]?.total ?? 0;

  return (
    <div className="flex flex-1 flex-col">
      <div className="rounded-[2rem] bg-gradient-to-br from-amber-300 to-yellow-500 p-6 text-emerald-950 shadow-xl">
        <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-950 text-amber-400 shadow-md">
          <Trophy className="h-7 w-7" strokeWidth={2.5} />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-900/70">
          {isTie ? 'Winners' : 'Winner'}
        </p>
        <h1 className="mt-1 text-3xl font-black leading-tight tracking-tight">
          {isTie ? `Tie: ${winnerNames}` : winnerNames}
        </h1>
        <p className="mt-3 inline-flex items-baseline gap-1.5 rounded-full bg-emerald-950/15 px-3 py-1 text-sm font-semibold text-emerald-950">
          <span className="text-3xl font-black">{winningTotal}</span>
          <span className="text-xs font-semibold uppercase tracking-wide">
            total points
          </span>
        </p>
        {isTie ? (
          <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-emerald-900/70">
            Tied after Amazonas tiebreaker
          </p>
        ) : null}
      </div>

      <section className="mt-6">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-emerald-900/60">
          Final ranking
        </h2>
        <ul className="space-y-2">
          {results.map((r) => (
            <li
              key={r.playerId}
              className={
                'flex items-center gap-3 rounded-2xl border p-3 shadow-sm ' +
                (r.isWinner
                  ? 'border-amber-400 bg-amber-50'
                  : 'border-emerald-900/10 bg-white')
              }
            >
              <span
                className={
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ' +
                  (r.isWinner
                    ? 'bg-amber-400 text-emerald-950'
                    : 'bg-emerald-900 text-amber-400')
                }
              >
                #{r.rank}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold text-emerald-950">
                  {r.name}
                </p>
                <p className="text-xs font-semibold text-emerald-900/60">
                  {r.successfulAmazonasCalls} successful{' '}
                  {r.successfulAmazonasCalls === 1 ? 'Amazonas' : 'Amazonas calls'}
                </p>
              </div>
              <span className="rounded-full bg-emerald-900 px-3 py-1 text-sm font-black text-amber-400">
                {r.total}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-emerald-900/60">
          Round by round
        </h2>
        <ScoreTable game={game} />
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-emerald-900/60">
          Score journey
        </h2>
        <ScoreChart game={game} />
      </section>

      <div className="mt-6 space-y-2">
        <button
          type="button"
          onClick={onNewGame}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-900 px-5 text-base font-bold text-amber-400 shadow-md transition-all duration-150 active:scale-95 hover:bg-emerald-800"
        >
          <Play className="h-5 w-5" strokeWidth={2.5} />
          New Game
        </button>
        <button
          type="button"
          onClick={onViewHistory}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-emerald-900/15 bg-white px-5 text-base font-bold text-emerald-950 shadow-sm transition-all duration-150 active:scale-95 hover:bg-stone-50"
        >
          <History className="h-5 w-5" strokeWidth={2.5} />
          View History
        </button>
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold text-emerald-900/70 transition-all duration-150 active:scale-95 hover:bg-stone-200/60"
        >
          <Home className="h-4 w-4" strokeWidth={2.5} />
          Home
        </button>
      </div>

      <button
        type="button"
        onClick={onGoHome}
        aria-label="Back to home"
        className="mt-3 inline-flex h-10 items-center gap-1 self-start rounded-xl px-3 text-xs font-bold uppercase tracking-wide text-emerald-900/60 transition-all duration-150 active:scale-95 hover:bg-stone-200/60"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
        Back
      </button>
    </div>
  );
}
