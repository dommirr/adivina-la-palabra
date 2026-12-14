import { normalizeNickname } from './nickname.js';
import type { Game, GameErrorCode } from './types.js';
import { MAX_PLAYERS } from './types.js';

export type JoinDecision =
  | { kind: 'rejoin' }
  | { kind: 'join' }
  | { kind: 'error'; code: Extract<GameErrorCode, 'GAME_FULL' | 'NICKNAME_TAKEN'> };

type JoinableGame = Pick<Game, 'players'>;

/** Regla pura de unión: pertenece, hay lugar y el apodo no está repetido. */
export function decideJoin(game: JoinableGame, nickname: string, playerId?: string): JoinDecision {
  if (playerId && game.players.some((player) => player.id === playerId)) {
    return { kind: 'rejoin' };
  }
  if (game.players.length >= MAX_PLAYERS) {
    return { kind: 'error', code: 'GAME_FULL' };
  }
  const wanted = normalizeNickname(nickname);
  if (game.players.some((player) => normalizeNickname(player.nickname) === wanted)) {
    return { kind: 'error', code: 'NICKNAME_TAKEN' };
  }
  return { kind: 'join' };
}
