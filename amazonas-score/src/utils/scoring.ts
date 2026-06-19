import type { Game, Player, Round, RoundInput, RoundScore } from '../types/game';

export function computeRoundScore(
  inputs: RoundInput[],
  callerId: string,
): RoundScore[] {
  const numericInputs = inputs.filter(
    (i): i is { playerId: string; handSum: number } => i.handSum !== null,
  );

  const lowestHandSum = Math.min(...numericInputs.map((i) => i.handSum));
  const tiedLowestCount = numericInputs.filter(
    (i) => i.handSum === lowestHandSum,
  ).length;

  const callerInput = inputs.find((i) => i.playerId === callerId);
  const callerIsSoleLowest =
    callerInput !== undefined &&
    callerInput.handSum !== null &&
    callerInput.handSum === lowestHandSum &&
    tiedLowestCount === 1;
  const callerTiedForLowest =
    callerInput !== undefined &&
    callerInput.handSum !== null &&
    callerInput.handSum === lowestHandSum &&
    tiedLowestCount > 1;

  return inputs.map((input) => {
    const handSum = input.handSum;
    if (handSum === null) {
      return {
        playerId: input.playerId,
        handSum: 0,
        score: 0,
        saidAmazonas: false,
        successfulAmazonas: false,
      };
    }

    const isCaller = input.playerId === callerId;

    if (isCaller) {
      if (callerIsSoleLowest) {
        return {
          playerId: input.playerId,
          handSum,
          score: Math.min(-5, handSum),
          saidAmazonas: true,
          successfulAmazonas: true,
        };
      }
      if (callerTiedForLowest) {
        return {
          playerId: input.playerId,
          handSum,
          score: handSum,
          saidAmazonas: true,
          successfulAmazonas: false,
        };
      }
      return {
        playerId: input.playerId,
        handSum,
        score: Math.max(5, handSum),
        saidAmazonas: true,
        successfulAmazonas: false,
      };
    }

    return {
      playerId: input.playerId,
      handSum,
      score: handSum,
      saidAmazonas: false,
      successfulAmazonas: false,
    };
  });
}

export function computeCumulativeScoreChartData(
  players: Player[],
  rounds: Round[],
): Array<{ round: number; [playerId: string]: number }> {
  const base: { round: number; [playerId: string]: number } = { round: 0 };
  for (const p of players) {
    base[p.id] = 0;
  }

  const points: Array<{ round: number; [playerId: string]: number }> = [base];
  const totals: Record<string, number> = {};
  for (const p of players) {
    totals[p.id] = 0;
  }

  rounds.forEach((round) => {
    for (const s of round.scores) {
      totals[s.playerId] = (totals[s.playerId] ?? 0) + s.score;
    }
    const point: { round: number; [playerId: string]: number } = {
      round: round.roundNumber,
    };
    for (const p of players) {
      point[p.id] = totals[p.id] ?? 0;
    }
    points.push(point);
  });

  return points;
}

export type PlayerResult = {
  playerId: string;
  name: string;
  total: number;
  successfulAmazonasCalls: number;
  rank: number;
  isWinner: boolean;
};

export function computePlayerResults(game: Game): PlayerResult[] {
  const totals = new Map<string, { total: number; success: number }>();
  for (const p of game.players) {
    totals.set(p.id, { total: 0, success: 0 });
  }
  for (const round of game.rounds) {
    for (const s of round.scores) {
      const entry = totals.get(s.playerId);
      if (!entry) continue;
      entry.total += s.score;
      if (s.successfulAmazonas) entry.success += 1;
    }
  }

  const sorted = [...game.players]
    .map((p) => {
      const t = totals.get(p.id) ?? { total: 0, success: 0 };
      return {
        playerId: p.id,
        name: p.name,
        total: t.total,
        successfulAmazonasCalls: t.success,
        rank: 0,
        isWinner: false,
      };
    })
    .sort((a, b) => {
      if (a.total !== b.total) return a.total - b.total;
      if (a.successfulAmazonasCalls !== b.successfulAmazonasCalls) {
        return b.successfulAmazonasCalls - a.successfulAmazonasCalls;
      }
      return a.name.localeCompare(b.name);
    });

  if (sorted.length === 0) return [];

  const best = sorted[0];
  const winnerTotal = best.total;
  const winnerSuccess = best.successfulAmazonasCalls;
  const winners = sorted.filter(
    (r) =>
      r.total === winnerTotal && r.successfulAmazonasCalls === winnerSuccess,
  );

  let rank = 1;
  const ranked: PlayerResult[] = sorted.map((r, idx) => {
    if (idx > 0) {
      const prev = sorted[idx - 1];
      if (
        r.total !== prev.total ||
        r.successfulAmazonasCalls !== prev.successfulAmazonasCalls
      ) {
        rank = idx + 1;
      }
    }
    return { ...r, rank, isWinner: winners.some((w) => w.playerId === r.playerId) };
  });

  return ranked;
}
