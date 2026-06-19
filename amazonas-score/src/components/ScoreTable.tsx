import { Check, X } from 'lucide-react';
import type { Game } from '../types/game';

type ScoreTableProps = {
  game: Game;
};

export function ScoreTable({ game }: ScoreTableProps) {
  const playerLookup = new Map(game.players.map((p) => [p.id, p.name]));

  return (
    <div className="space-y-3">
      {game.rounds.map((round) => {
        const callerName = playerLookup.get(round.callerId) ?? 'Unknown';
        return (
          <div
            key={round.roundNumber}
            className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-base font-bold text-emerald-950">
                Round {round.roundNumber}
              </h3>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-900">
                Amazonas: {callerName}
              </span>
            </div>
            <ul className="divide-y divide-emerald-900/5">
              {round.scores.map((s) => {
                const isCaller = s.playerId === round.callerId;
                return (
                  <li
                    key={s.playerId}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span className="flex items-center gap-2 font-semibold text-emerald-950">
                      {playerLookup.get(s.playerId) ?? 'Unknown'}
                      {isCaller && s.successfulAmazonas && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                          <Check className="h-3 w-3" /> Success
                        </span>
                      )}
                      {isCaller && !s.successfulAmazonas && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-800">
                          <X className="h-3 w-3" /> Failed
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-3 text-emerald-900/70">
                      <span>hand {s.handSum}</span>
                      <span className="rounded-full bg-emerald-900/5 px-2 py-0.5 text-xs font-bold text-emerald-900">
                        {s.score}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
