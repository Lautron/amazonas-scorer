export type View = 'home' | 'setup' | 'round' | 'results' | 'history';

export type Player = {
  id: string;
  name: string;
};

export type RoundInput = {
  playerId: string;
  handSum: number | null;
};

export type RoundScore = {
  playerId: string;
  handSum: number;
  score: number;
  saidAmazonas: boolean;
  successfulAmazonas: boolean;
};

export type Round = {
  roundNumber: number;
  callerId: string;
  scores: RoundScore[];
};

export type GameStatus = 'setup' | 'active' | 'complete';

export type Game = {
  id: string;
  createdAt: string;
  completedAt?: string;
  status: GameStatus;
  players: Player[];
  rounds: Round[];
  currentRoundInputs: RoundInput[];
  currentCallerId: string | null;
};

export type GameHistoryEntry = {
  id: string;
  completedAt: string;
  game: Game;
};

export type AppState = {
  view: View;
  currentGame: Game | null;
  history: GameHistoryEntry[];
  hydrated: boolean;
  viewingHistoryGameId: string | null;
};

export type StoredAmazonasStateV1 = {
  version: 1;
  currentGame: Game | null;
  history: GameHistoryEntry[];
};

export type GameAction =
  | { type: 'HYDRATE'; payload: { currentGame: Game | null; history: GameHistoryEntry[] } }
  | { type: 'START_SETUP' }
  | { type: 'ADD_PLAYER' }
  | { type: 'REMOVE_PLAYER'; payload: { playerId: string } }
  | { type: 'UPDATE_PLAYER_NAME'; payload: { playerId: string; name: string } }
  | { type: 'START_GAME' }
  | { type: 'SET_HAND_SUM'; payload: { playerId: string; value: number | null } }
  | { type: 'TOGGLE_AMAZONAS'; payload: { playerId: string } }
  | { type: 'NEXT_ROUND' }
  | { type: 'FINISH_GAME' }
  | { type: 'GO_HOME' }
  | { type: 'VIEW_HISTORY' }
  | { type: 'LOAD_FROM_HISTORY'; payload: { gameId: string } }
  | { type: 'RESET_HISTORY' }
  | { type: 'RESUME_GAME' }
  | { type: 'ABANDON_GAME' };
