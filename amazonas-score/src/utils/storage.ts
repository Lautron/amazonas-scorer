import type { Game, GameHistoryEntry, StoredAmazonasStateV1 } from '../types/game';

export const STORAGE_KEY = 'amazonas-storage-v1';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isPlayer(value: unknown): boolean {
  if (!isObject(value)) return false;
  return isString(value.id) && isString(value.name);
}

function isRoundInput(value: unknown): boolean {
  if (!isObject(value)) return false;
  if (!isString(value.playerId)) return false;
  return value.handSum === null || typeof value.handSum === 'number';
}

function isRoundScore(value: unknown): boolean {
  if (!isObject(value)) return false;
  return (
    isString(value.playerId) &&
    typeof value.handSum === 'number' &&
    typeof value.score === 'number' &&
    typeof value.saidAmazonas === 'boolean' &&
    typeof value.successfulAmazonas === 'boolean'
  );
}

function isRound(value: unknown): boolean {
  if (!isObject(value)) return false;
  if (typeof value.roundNumber !== 'number') return false;
  if (!isString(value.callerId)) return false;
  if (!Array.isArray(value.scores)) return false;
  return value.scores.every(isRoundScore);
}

function isGame(value: unknown): value is Game {
  if (!isObject(value)) return false;
  if (!isString(value.id)) return false;
  if (!isString(value.createdAt)) return false;
  if (value.completedAt !== undefined && !isString(value.completedAt)) return false;
  if (value.status !== 'setup' && value.status !== 'active' && value.status !== 'complete') {
    return false;
  }
  if (!Array.isArray(value.players)) return false;
  if (!value.players.every(isPlayer)) return false;
  if (!Array.isArray(value.rounds)) return false;
  if (!value.rounds.every(isRound)) return false;
  if (!Array.isArray(value.currentRoundInputs)) return false;
  if (!value.currentRoundInputs.every(isRoundInput)) return false;
  if (value.currentCallerId !== null && !isString(value.currentCallerId)) return false;
  return true;
}

function isGameHistoryEntry(value: unknown): value is GameHistoryEntry {
  if (!isObject(value)) return false;
  if (!isString(value.id)) return false;
  if (!isString(value.completedAt)) return false;
  if (Number.isNaN(new Date(value.completedAt).getTime())) return false;
  return isGame(value.game);
}

const EMPTY_STATE: StoredAmazonasStateV1 = {
  version: 1,
  currentGame: null,
  history: [],
};

export function loadStoredState(): StoredAmazonasStateV1 {
  if (typeof window === 'undefined') return { ...EMPTY_STATE };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { ...EMPTY_STATE };
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) return { ...EMPTY_STATE };
    if (parsed.version !== 1) return { ...EMPTY_STATE };

    const currentGame = parsed.currentGame === null
      ? null
      : isGame(parsed.currentGame) ? parsed.currentGame : null;

    const history = Array.isArray(parsed.history)
      ? parsed.history.filter(isGameHistoryEntry)
      : [];

    return { version: 1, currentGame, history };
  } catch {
    return { ...EMPTY_STATE };
  }
}

export function saveStoredState(state: StoredAmazonasStateV1): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore quota or privacy errors */
  }
}
