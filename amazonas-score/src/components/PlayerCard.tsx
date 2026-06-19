import { AmazonasToggle } from './AmazonasToggle';
import type { Player } from '../types/game';

type PlayerCardProps = {
  player: Player;
  rawValue: string;
  isAmazonasCaller: boolean;
  isCallerSuccessful?: boolean | null;
  roundScore?: number | null;
  onHandSumChange: (value: string) => void;
  onToggleAmazonas: () => void;
};

export function PlayerCard({
  player,
  rawValue,
  isAmazonasCaller,
  isCallerSuccessful,
  roundScore,
  onHandSumChange,
  onToggleAmazonas,
}: PlayerCardProps) {
  const containerClass = isAmazonasCaller
    ? 'rounded-3xl border-2 border-amber-400 bg-amber-50 p-4 shadow-md ring-4 ring-amber-300/25 transition-all duration-150'
    : 'rounded-3xl border border-emerald-900/10 bg-white p-4 shadow-sm transition-all duration-150';

  const inPreview = roundScore !== undefined && roundScore !== null;

  return (
    <div className={containerClass}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="truncate text-lg font-semibold text-emerald-950">
          {player.name || 'Unnamed player'}
        </span>
      </div>

      <div className="mt-3">
        <AmazonasToggle selected={isAmazonasCaller} onClick={onToggleAmazonas} />
      </div>

      <div className="mt-3">
        <input
          type="text"
          inputMode="numeric"
          pattern="-?\d*"
          value={rawValue}
          onChange={(e) => onHandSumChange(e.target.value)}
          placeholder="0"
          aria-label={`Hand sum for ${player.name || 'player'}`}
          className="h-14 w-full rounded-2xl border-2 border-emerald-900/15 bg-stone-50 px-4 text-center text-3xl font-bold text-emerald-950 outline-none transition-all duration-150 placeholder:text-emerald-900/30 focus:border-amber-500 focus:ring-4 focus:ring-amber-300/30"
        />
        <div className="mt-1 flex items-center justify-between text-xs text-emerald-900/60">
          <span>Hand sum</span>
          {inPreview ? (
            <span className="flex items-center gap-2 font-semibold text-emerald-900">
              <span>→ score {roundScore}</span>
              {isAmazonasCaller && isCallerSuccessful === true && (
                <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                  Successful
                </span>
              )}
              {isAmazonasCaller && isCallerSuccessful === false && (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                  Failed
                </span>
              )}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
