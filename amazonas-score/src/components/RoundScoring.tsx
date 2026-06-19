import { useMemo, useState } from 'react';
import { ArrowRight, Flag, Trophy, X } from 'lucide-react';
import type { Game, RoundInput, RoundScore } from '../types/game';
import { computeRoundScore } from '../utils/scoring';
import { PlayerCard } from './PlayerCard';

type RoundScoringProps = {
  game: Game;
  onSetHandSum: (playerId: string, value: number | null) => void;
  onToggleAmazonas: (playerId: string) => void;
  onNextRound: () => void;
  onFinishGame: () => void;
  onAbandonGame: () => void;
};

const NUMERIC_RE = /^-?\d+$/;

function parseRawValue(raw: string): number | null | undefined {
  if (raw === '' || raw === '-') return null;
  if (!NUMERIC_RE.test(raw)) return undefined;
  const parsed = parseInt(raw, 10);
  if (Number.isNaN(parsed)) return undefined;
  return parsed;
}

export function RoundScoring({
  game,
  onSetHandSum,
  onToggleAmazonas,
  onNextRound,
  onFinishGame,
  onAbandonGame,
}: RoundScoringProps) {
  const isLastRound = game.rounds.length === 4;
  const roundNumber = game.rounds.length + 1;

  const [rawValues, setRawValues] = useState<Record<string, string>>({});

  const handSums: Record<string, number | null> = {};
  for (const input of game.currentRoundInputs) {
    const raw = rawValues[input.playerId];
    if (raw !== undefined) {
      const parsed = parseRawValue(raw);
      handSums[input.playerId] = parsed === undefined ? null : parsed;
    } else {
      handSums[input.playerId] = input.handSum;
    }
  }

  const inputsForScoring: RoundInput[] = game.players.map((p) => ({
    playerId: p.id,
    handSum: handSums[p.id] ?? null,
  }));

  const allValid = game.players.every(
    (p) => (handSums[p.id] ?? null) !== null,
  );
  const callerSet = game.currentCallerId !== null;
  const canSubmit = allValid && callerSet;

  const previewScores: RoundScore[] | null = useMemo(() => {
    if (!canSubmit || game.currentCallerId === null) return null;
    return computeRoundScore(inputsForScoring, game.currentCallerId);
  }, [canSubmit, game.currentCallerId, inputsForScoring]);

  const previewById = new Map<string, RoundScore>();
  if (previewScores) {
    for (const s of previewScores) previewById.set(s.playerId, s);
  }

  const cumulative: Record<string, number> = {};
  for (const p of game.players) cumulative[p.id] = 0;
  for (const round of game.rounds) {
    for (const s of round.scores) {
      cumulative[s.playerId] = (cumulative[s.playerId] ?? 0) + s.score;
    }
  }

  function handleHandSumChange(playerId: string, value: string) {
    setRawValues((prev) => ({ ...prev, [playerId]: value }));
    const parsed = parseRawValue(value);
    onSetHandSum(playerId, parsed === undefined ? null : parsed);
  }

  function handleAbandon() {
    if (window.confirm('Abandon this game? Your progress will be lost.')) {
      onAbandonGame();
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="mb-3 flex items-center gap-2">
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
            {isLastRound ? 'Final round' : `Round ${roundNumber} of 5`}
          </p>
          <h1 className="text-2xl font-black tracking-tight text-emerald-950">
            {isLastRound ? 'Round 5 · Final' : `Round ${roundNumber} of 5`}
          </h1>
        </div>
        <button
          type="button"
          onClick={handleAbandon}
          className="inline-flex h-10 items-center gap-1 rounded-xl px-3 text-xs font-bold uppercase tracking-wide text-rose-700 transition-all duration-150 active:scale-95 hover:bg-rose-50"
        >
          <X className="h-4 w-4" strokeWidth={2.5} />
          Abandon
        </button>
      </header>

      <div className="mb-3 flex flex-wrap gap-2">
        {game.players.map((p) => (
          <div
            key={p.id}
            className="flex min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white px-3 py-1.5 text-xs shadow-sm"
          >
            <span className="truncate font-semibold text-emerald-950">
              {p.name || 'Unnamed'}
            </span>
            <span className="rounded-full bg-emerald-900 px-2 py-0.5 text-[10px] font-black text-amber-400">
              {cumulative[p.id] ?? 0}
            </span>
          </div>
        ))}
      </div>

      <p className="mb-3 text-sm font-medium text-emerald-900/70">
        Add up each player&apos;s cards, then mark who said Amazonas.
      </p>

      <ul className="space-y-3">
        {game.players.map((player) => {
          const raw = rawValues[player.id] ?? (handSums[player.id] !== null && handSums[player.id] !== undefined ? String(handSums[player.id]) : '');
          const preview = previewById.get(player.id);
          return (
            <li key={player.id}>
              <PlayerCard
                player={player}
                rawValue={raw}
                isAmazonasCaller={game.currentCallerId === player.id}
                isCallerSuccessful={
                  preview ? preview.successfulAmazonas : null
                }
                roundScore={preview ? preview.score : null}
                onHandSumChange={(value) => handleHandSumChange(player.id, value)}
                onToggleAmazonas={() => onToggleAmazonas(player.id)}
              />
            </li>
          );
        })}
      </ul>

      <div className="sticky bottom-0 -mx-4 mt-6 bg-stone-50/95 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        {!allValid ? (
          <p
            role="status"
            className="mb-2 rounded-xl bg-stone-200/70 px-3 py-2 text-center text-sm font-semibold text-emerald-900/70"
          >
            Enter a number for every player.
          </p>
        ) : !callerSet ? (
          <p
            role="status"
            className="mb-2 rounded-xl bg-amber-100 px-3 py-2 text-center text-sm font-semibold text-amber-900"
          >
            Mark the player who said Amazonas.
          </p>
        ) : previewScores ? (
          <div className="mb-2 rounded-2xl border border-emerald-900/10 bg-white p-3 text-xs shadow-sm">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-emerald-900/60">
              Live preview
            </p>
            <ul className="space-y-1">
              {previewScores.map((s) => {
                const player = game.players.find((p) => p.id === s.playerId);
                return (
                  <li
                    key={s.playerId}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="font-semibold text-emerald-950">
                      {player?.name ?? 'Unknown'}
                    </span>
                    <span className="flex items-center gap-2 text-emerald-900/80">
                      <span>hand {s.handSum}</span>
                      <span className="rounded-full bg-emerald-900 px-2 py-0.5 text-[10px] font-black text-amber-400">
                        {s.score}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        <button
          type="button"
          disabled={!canSubmit}
          onClick={isLastRound ? onFinishGame : onNextRound}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-900 px-5 text-base font-bold text-amber-400 shadow-md transition-all duration-150 active:scale-95 enabled:hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-900/30 disabled:text-emerald-900/40 disabled:shadow-none"
        >
          {isLastRound ? (
            <>
              <Trophy className="h-5 w-5" strokeWidth={2.5} />
              Finish Game
            </>
          ) : (
            <>
              <Flag className="h-5 w-5" strokeWidth={2.5} />
              Save Round &amp; Continue
              <ArrowRight className="h-5 w-5" strokeWidth={2.5} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
