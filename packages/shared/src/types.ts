export type GameStatus = 'waiting' | 'preparing' | 'ended';
export type PlayerRole = 'creator' | 'guest';
export type EndReason = 'player_left';

export const GAME_ERROR_CODES = [
  'GAME_NOT_FOUND',
  'GAME_FULL',
  'NICKNAME_TAKEN',
  'NICKNAME_INVALID',
  'NOT_A_PLAYER',
] as const;
export type GameErrorCode = (typeof GAME_ERROR_CODES)[number];

export interface Player {
  id: string;
  nickname: string;
  role: PlayerRole;
}

export interface Game {
  code: string;
  status: GameStatus;
  players: Player[];
  endReason: EndReason | null;
  /** Rol del jugador que abandonó cuando `status` es `ended`. */
  leftRole: PlayerRole | null;
  createdAt: number;
  lastActivityAt: number;
}

export interface PlayerView {
  nickname: string;
  role: PlayerRole;
}

/** Vista pública de una partida; nunca incluye el id de los jugadores. */
export interface GameView {
  code: string;
  status: GameStatus;
  endReason: EndReason | null;
  /** Quién abandonó, desde el punto de vista de quien consulta. */
  endedBy: 'me' | 'rival' | null;
  players: PlayerView[];
  me: PlayerView;
}

export interface CreateGameRequest {
  nickname: string;
}

export interface JoinGameRequest {
  nickname: string;
}

export interface GameSessionResponse {
  playerId: string;
  game: GameView;
}

export interface GameErrorBody {
  statusCode: number;
  error: string;
  message: string;
  code: GameErrorCode;
}

export const PLAYER_ID_HEADER = 'x-player-id';
export const GAME_UPDATED_EVENT = 'game:updated';
export const MAX_PLAYERS = 2;
