import { History, Leaf, Play, RotateCcw } from 'lucide-react';

type HomeViewProps = {
  hasInProgressGame: boolean;
  onStartSetup: () => void;
  onResumeGame: () => void;
  onViewHistory: () => void;
};

export function HomeView({
  hasInProgressGame,
  onStartSetup,
  onResumeGame,
  onViewHistory,
}: HomeViewProps) {
  return (
    <div className="flex flex-1 flex-col items-stretch justify-center gap-6">
      <div className="rounded-[2rem] bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950 p-6 text-stone-50 shadow-xl">
        <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-emerald-950 shadow-md">
          <Leaf className="h-7 w-7" strokeWidth={2.5} />
        </div>
        <h1 className="text-3xl font-black leading-tight tracking-tight">Amazonas</h1>
        <p className="mt-2 text-sm font-medium text-stone-200/90">
          Score five rounds. Lowest total wins.
        </p>
      </div>

      <div className="space-y-3">
        {hasInProgressGame ? (
          <button
            type="button"
            onClick={onResumeGame}
            className="flex w-full min-h-14 items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 text-base font-bold text-emerald-950 shadow-md transition-all duration-150 active:scale-95 hover:bg-amber-300"
          >
            <RotateCcw className="h-5 w-5" strokeWidth={2.5} />
            Resume Game
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartSetup}
            className="flex w-full min-h-14 items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 text-base font-bold text-emerald-950 shadow-md transition-all duration-150 active:scale-95 hover:bg-amber-300"
          >
            <Play className="h-5 w-5" strokeWidth={2.5} />
            Start New Game
          </button>
        )}

        <button
          type="button"
          onClick={onViewHistory}
          className="flex w-full min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-emerald-900/15 bg-white px-5 text-base font-bold text-emerald-950 shadow-sm transition-all duration-150 active:scale-95 hover:bg-stone-50"
        >
          <History className="h-5 w-5" strokeWidth={2.5} />
          View History
        </button>
      </div>

      <p className="mt-4 text-center text-xs font-semibold uppercase tracking-widest text-emerald-900/40">
        Built for Amazonas
      </p>
    </div>
  );
}
