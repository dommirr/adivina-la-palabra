export type GameStatus = 'waiting' | 'preparing' | 'playing' | 'finished' | 'ended';
export type PlayerRole = 'creator' | 'guest';
export type EndReason = 'player_left' | 'expired' | 'rematch_declined';

export const GAME_ERROR_CODES = [
  'GAME_NOT_FOUND',
  'GAME_FULL',
  'NICKNAME_TAKEN',
  'NICKNAME_INVALID',
  'NOT_A_PLAYER',
  'CHAIN_INVALID',
  'CHAIN_ALREADY_CONFIRMED',
  'WRONG_PHASE',
  'NOT_YOUR_TURN',
  'STALE_MOVE',
  'GUESS_INVALID',
  'HINT_UNAVAILABLE',
  'REMATCH_UNAVAILABLE',
] as const;
export type GameErrorCode = (typeof GAME_ERROR_CODES)[number];

export type WordInvalidReason = 'empty' | 'too_short' | 'too_long' | 'invalid_chars';
export type ChainErrorReason = WordInvalidReason | 'duplicate';

export interface ChainError {
  index: number;
  reason: ChainErrorReason;
}

export interface GuessProgress {
  /** Palabras ocultas adivinadas (0 a 4). La actual es `rivalChain[solved + 1]`. */
  solved: number;
  /** Letras extra reveladas en la palabra actual, además de la inicial. */
  hints: number;
}

export type HistoryKind = 'hit' | 'miss' | 'hint';

export interface HistoryEntry {
  kind: HistoryKind;
  /** Palabra intentada (`hit`/`miss`) o letra revelada (`hint`). */
  text: string;
  /** Posición (2 a 5) de la palabra del rival a la que se refiere. */
  wordNumber: number;
}

export interface Player {
  id: string;
  nickname: string;
  role: PlayerRole;
  /** `null` hasta confirmar; inmutable después. */
  chain: string[] | null;
  /** Avance sobre la cadena del rival. */
  progress: GuessProgress;
  history: HistoryEntry[];
}

export interface Game {
  code: string;
  status: GameStatus;
  players: Player[];
  endReason: EndReason | null;
  /** Rol de quien abandonó o rechazó la revancha cuando `status` es `ended`. */
  leftRole: PlayerRole | null;
  turn: PlayerRole | null;
  winner: PlayerRole | null;
  /** Quién empieza la próxima partida (perdedor); `null` = sorteo. */
  nextStarter: PlayerRole | null;
  rematchRequests: PlayerRole[];
  /** Sube en cada acción de juego; detecta envíos repetidos. */
  moveCount: number;
  createdAt: number;
  lastActivityAt: number;
}

export interface PlayerView {
  nickname: string;
  role: PlayerRole;
}

export type Side = 'me' | 'rival';

export interface PreparationView {
  myChain: string[] | null;
  rivalConfirmed: boolean;
}

export interface BoardView {
  total: number;
  revealed: string[];
  current: { number: number; length: number; visible: string } | null;
}

export interface PlayView {
  turn: Side | null;
  board: BoardView;
  mySolved: number;
  rivalSolved: number;
  history: HistoryEntry[];
  canHint: boolean;
  hintBlockedReason: 'last_letter' | 'not_your_turn' | null;
}

export interface ResultView {
  winner: Side;
  myChain: string[];
  rivalChain: string[];
  rematch: { me: boolean; rival: boolean };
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
  moveCount: number;
  preparation: PreparationView | null;
  play: PlayView | null;
  result: ResultView | null;
}

export interface ConfirmChainRequest {
  words: string[];
}

export interface GuessRequest {
  guess: string;
  moveCount: number;
}

export interface MoveRequest {
  moveCount: number;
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
  details?: ChainError[];
}

export const PLAYER_ID_HEADER = 'x-player-id';
export const GAME_UPDATED_EVENT = 'game:updated';
export const MAX_PLAYERS = 2;
