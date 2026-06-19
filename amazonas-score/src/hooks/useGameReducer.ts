import { useEffect, useReducer } from 'react';
import { nanoid } from 'nanoid';
import type { AppState, Game, GameAction, Player, Round, RoundInput } from '../types/game';
import { computeRoundScore } from '../utils/scoring';
import { loadStoredState, saveStoredState } from '../utils/storage';

export const initialState: AppState = {
  view: 'home',
  currentGame: null,
  history: [],
  hydrated: false,
  viewingHistoryGameId: null,
};

function createBlankInputs(players: Player[]): RoundInput[] {
  return players.map((p) => ({ playerId: p.id, handSum: null }));
}

function blankPlayer(): Player {
  return { id: nanoid(8), name: '' };
}

function gameReducer(state: AppState, action: GameAction): AppState {
  switch (action.type) {
    case 'HYDRATE': {
      return {
        ...state,
        hydrated: true,
        currentGame: action.payload.currentGame,
        history: action.payload.history,
        viewingHistoryGameId: null,
      };
    }
    case 'START_SETUP': {
      const players: Player[] = [blankPlayer(), blankPlayer()];
      const game: Game = {
        id: nanoid(10),
        createdAt: new Date().toISOString(),
        status: 'setup',
        players,
        rounds: [],
        currentRoundInputs: createBlankInputs(players),
        currentCallerId: null,
      };
      return {
        ...state,
        currentGame: game,
        view: 'setup',
        viewingHistoryGameId: null,
      };
    }
    case 'ADD_PLAYER': {
      if (!state.currentGame) return state;
      if (state.currentGame.players.length >= 5) return state;
      const newPlayer = blankPlayer();
      const players = [...state.currentGame.players, newPlayer];
      return {
        ...state,
        currentGame: {
          ...state.currentGame,
          players,
          currentRoundInputs: createBlankInputs(players),
        },
      };
    }
    case 'REMOVE_PLAYER': {
      if (!state.currentGame) return state;
      if (state.currentGame.players.length <= 2) return state;
      const players = state.currentGame.players.filter(
        (p) => p.id !== action.payload.playerId,
      );
      const currentRoundInputs = state.currentGame.currentRoundInputs.filter(
        (i) => i.playerId !== action.payload.playerId,
      );
      const currentCallerId =
        state.currentGame.currentCallerId === action.payload.playerId
          ? null
          : state.currentGame.currentCallerId;
      return {
        ...state,
        currentGame: {
          ...state.currentGame,
          players,
          currentRoundInputs,
          currentCallerId,
        },
      };
    }
    case 'UPDATE_PLAYER_NAME': {
      if (!state.currentGame) return state;
      const players = state.currentGame.players.map((p) =>
        p.id === action.payload.playerId ? { ...p, name: action.payload.name } : p,
      );
      return {
        ...state,
        currentGame: { ...state.currentGame, players },
      };
    }
    case 'START_GAME': {
      if (!state.currentGame) return state;
      const players = state.currentGame.players.map((p) => ({
        ...p,
        name: p.name.trim(),
      }));
      return {
        ...state,
        currentGame: {
          ...state.currentGame,
          players,
          status: 'active',
          currentRoundInputs: createBlankInputs(players),
          currentCallerId: null,
        },
        view: 'round',
        viewingHistoryGameId: null,
      };
    }
    case 'SET_HAND_SUM': {
      if (!state.currentGame) return state;
      const currentRoundInputs = state.currentGame.currentRoundInputs.map(
        (i) =>
          i.playerId === action.payload.playerId
            ? { ...i, handSum: action.payload.value }
            : i,
      );
      return {
        ...state,
        currentGame: { ...state.currentGame, currentRoundInputs },
      };
    }
    case 'TOGGLE_AMAZONAS': {
      if (!state.currentGame) return state;
      const isSame = state.currentGame.currentCallerId === action.payload.playerId;
      return {
        ...state,
        currentGame: {
          ...state.currentGame,
          currentCallerId: isSame ? null : action.payload.playerId,
        },
      };
    }
    case 'NEXT_ROUND': {
      if (!state.currentGame) return state;
      if (state.currentGame.rounds.length >= 4) return state;
      if (state.currentGame.currentCallerId === null) return state;
      const allValid = state.currentGame.currentRoundInputs.every(
        (i) => i.handSum !== null,
      );
      if (!allValid) return state;

      const roundNumber = state.currentGame.rounds.length + 1;
      const callerId = state.currentGame.currentCallerId;
      const scores = computeRoundScore(
        state.currentGame.currentRoundInputs,
        callerId,
      );
      const newRound: Round = { roundNumber, callerId, scores };

      return {
        ...state,
        currentGame: {
          ...state.currentGame,
          rounds: [...state.currentGame.rounds, newRound],
          currentRoundInputs: createBlankInputs(state.currentGame.players),
          currentCallerId: null,
        },
        view: 'round',
        viewingHistoryGameId: null,
      };
    }
    case 'FINISH_GAME': {
      if (!state.currentGame) return state;
      if (state.currentGame.rounds.length !== 4) return state;
      if (state.currentGame.currentCallerId === null) return state;
      const allValid = state.currentGame.currentRoundInputs.every(
        (i) => i.handSum !== null,
      );
      if (!allValid) return state;

      const roundNumber = 5;
      const callerId = state.currentGame.currentCallerId;
      const scores = computeRoundScore(
        state.currentGame.currentRoundInputs,
        callerId,
      );
      const newRound: Round = { roundNumber, callerId, scores };

      const completedAt = new Date().toISOString();
      const completedGame: Game = {
        ...state.currentGame,
        rounds: [...state.currentGame.rounds, newRound],
        status: 'complete',
        completedAt,
        currentRoundInputs: createBlankInputs(state.currentGame.players),
        currentCallerId: null,
      };

      const newHistory = [
        { id: nanoid(10), completedAt, game: completedGame },
        ...state.history,
      ];

      return {
        ...state,
        currentGame: completedGame,
        history: newHistory,
        view: 'results',
        viewingHistoryGameId: null,
      };
    }
    case 'GO_HOME': {
      return { ...state, view: 'home', viewingHistoryGameId: null };
    }
    case 'VIEW_HISTORY': {
      return { ...state, view: 'history', viewingHistoryGameId: null };
    }
    case 'LOAD_FROM_HISTORY': {
      const entry = state.history.find((h) => h.id === action.payload.gameId);
      if (!entry) return state;
      return {
        ...state,
        viewingHistoryGameId: action.payload.gameId,
        view: 'results',
      };
    }
    case 'RESET_HISTORY': {
      return { ...state, history: [], viewingHistoryGameId: null };
    }
    case 'RESUME_GAME': {
      if (!state.currentGame) return state;
      if (state.currentGame.status === 'complete') return state;
      return { ...state, view: 'round', viewingHistoryGameId: null };
    }
    case 'ABANDON_GAME': {
      return { ...state, currentGame: null, view: 'home', viewingHistoryGameId: null };
    }
    default: {
      return state;
    }
  }
}

export function useGameReducer(): [AppState, React.Dispatch<GameAction>] {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  useEffect(() => {
    const stored = loadStoredState();
    dispatch({
      type: 'HYDRATE',
      payload: { currentGame: stored.currentGame, history: stored.history },
    });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    saveStoredState({
      version: 1,
      currentGame: state.currentGame,
      history: state.history,
    });
  }, [state.currentGame, state.history, state.hydrated]);

  return [state, dispatch];
}
