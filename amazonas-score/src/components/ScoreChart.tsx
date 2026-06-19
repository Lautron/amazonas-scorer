import type { Game, Player } from '../types/game';

type ScoreChartProps = {
  game: Game;
};

const PLAYER_COLORS = ['#047857', '#d97706', '#0f766e', '#b45309', '#65a30d'];

type ChartRow = { round: number; [playerId: string]: number };

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts';
import { computeCumulativeScoreChartData } from '../utils/scoring';

function CustomTooltip({
  active,
  payload,
  label,
  players,
}: Partial<TooltipContentProps<number, string>> & { players: Player[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const lookup = new Map(players.map((p) => [p.id, p.name]));
  return (
    <div className="rounded-2xl border border-emerald-900/10 bg-white/95 p-3 shadow-lg backdrop-blur">
      <p className="mb-1 text-xs font-bold uppercase tracking-wide text-emerald-900/60">
        {label === 0 ? 'Start' : `Round ${label}`}
      </p>
      <ul className="space-y-1">
        {payload.map((entry, idx) => {
          const playerId = String(entry.dataKey ?? entry.name ?? '');
          const name = lookup.get(playerId) ?? entry.name ?? 'Unknown';
          const value = typeof entry.value === 'number' ? entry.value : 0;
          return (
            <li
              key={`${playerId}-${idx}`}
              className="flex items-center justify-between gap-4 text-sm"
            >
              <span className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ background: entry.color }}
                />
                <span className="font-semibold text-emerald-950">{name}</span>
              </span>
              <span className="font-bold text-emerald-900">{value}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ScoreChart({ game }: ScoreChartProps) {
  const chartData: ChartRow[] = computeCumulativeScoreChartData(
    game.players,
    game.rounds,
  );

  if (game.players.length === 0) {
    return null;
  }

  return (
    <div className="h-72 w-full rounded-3xl bg-white p-3 shadow-sm ring-1 ring-emerald-900/5">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 16, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="#022c2210" strokeDasharray="3 3" />
          <XAxis
            dataKey="round"
            tick={{ fill: '#022c2290', fontSize: 12, fontWeight: 600 }}
            tickLine={false}
            axisLine={{ stroke: '#022c2220' }}
          />
          <YAxis
            tick={{ fill: '#022c2290', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: '#022c2220' }}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip players={game.players} />} />
          <Legend
            wrapperStyle={{ fontSize: 12, fontWeight: 600, paddingTop: 8 }}
            formatter={(value: string) => {
              const player = game.players.find((p) => p.id === value);
              return (
                <span className="text-emerald-950">
                  {player?.name ?? 'Unknown'}
                </span>
              );
            }}
          />
          {game.players.map((player, idx) => (
            <Line
              key={player.id}
              type="monotone"
              dataKey={player.id}
              name={player.id}
              stroke={PLAYER_COLORS[idx % PLAYER_COLORS.length]}
              strokeWidth={3}
              dot={{ r: 5, strokeWidth: 2, fill: '#fff' }}
              activeDot={{ r: 7, strokeWidth: 2 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
