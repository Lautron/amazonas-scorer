import { ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react';
import type { Game } from '../types/game';

type PlayerSetupProps = {
  game: Game;
  onAddPlayer: () => void;
  onRemovePlayer: (playerId: string) => void;
  onUpdatePlayerName: (playerId: string, name: string) => void;
  onStartGame: () => void;
  onGoHome: () => void;
};

function validateNames(game: Game): string | null {
  const trimmed = game.players.map((p) => p.name.trim());
  if (trimmed.some((n) => n.length === 0)) {
    return 'Please enter a name for every player.';
  }
  const seen = new Set<string>();
  for (const name of trimmed) {
    const key = name.toLowerCase();
    if (seen.has(key)) {
      return 'Player names must be unique.';
    }
    seen.add(key);
  }
  return null;
}

export function PlayerSetup({
  game,
  onAddPlayer,
  onRemovePlayer,
  onUpdatePlayerName,
  onStartGame,
  onGoHome,
}: PlayerSetupProps) {
  const error = validateNames(game);
  const canStart = error === null;
  const canAdd = game.players.length < 5;
  const canRemove = game.players.length > 2;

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
        <div className="flex-1">
          <h1 className="text-2xl font-black tracking-tight text-emerald-950">
            Who is playing?
          </h1>
          <p className="text-sm font-medium text-emerald-900/60">
            Add 2 to 5 players.
          </p>
        </div>
      </header>

      <ul className="space-y-3">
        {game.players.map((player, idx) => (
          <li
            key={player.id}
            className="flex items-center gap-2 rounded-2xl border border-emerald-900/10 bg-white p-2 shadow-sm"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-900 text-base font-black text-amber-400">
              {idx + 1}
            </span>
            <input
              type="text"
              value={player.name}
              onChange={(e) => onUpdatePlayerName(player.id, e.target.value)}
              placeholder={`Player ${idx + 1} name`}
              aria-label={`Name for player ${idx + 1}`}
              maxLength={20}
              className="h-12 min-w-0 flex-1 rounded-xl border-2 border-transparent bg-stone-50 px-3 text-base font-semibold text-emerald-950 outline-none transition-all duration-150 placeholder:text-emerald-900/30 focus:border-amber-500 focus:bg-white"
            />
            {canRemove ? (
              <button
                type="button"
                onClick={() => onRemovePlayer(player.id)}
                aria-label={`Remove ${player.name || `player ${idx + 1}`}`}
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-900/10 bg-stone-50 text-emerald-950 transition-all duration-150 active:scale-95 hover:bg-rose-50 hover:text-rose-700"
              >
                <Minus className="h-5 w-5" strokeWidth={2.5} />
              </button>
            ) : (
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center" />
            )}
          </li>
        ))}
      </ul>

      {canAdd ? (
        <button
          type="button"
          onClick={onAddPlayer}
          className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-900/20 bg-white/50 px-4 text-sm font-bold text-emerald-900 transition-all duration-150 active:scale-95 hover:border-emerald-900/40 hover:bg-white"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Add player
        </button>
      ) : (
        <p className="mt-3 text-center text-xs font-semibold uppercase tracking-widest text-emerald-900/40">
          Maximum 5 players
        </p>
      )}

      <div className="sticky bottom-0 -mx-4 mt-6 bg-stone-50/95 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        {error ? (
          <p
            role="alert"
            className="mb-2 rounded-xl bg-rose-100 px-3 py-2 text-center text-sm font-semibold text-rose-800"
          >
            {error}
          </p>
        ) : null}
        <button
          type="button"
          disabled={!canStart}
          onClick={onStartGame}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-900 px-5 text-base font-bold text-amber-400 shadow-md transition-all duration-150 active:scale-95 enabled:hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-900/30 disabled:text-emerald-900/40 disabled:shadow-none"
        >
          Start Game
          <ArrowRight className="h-5 w-5" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
