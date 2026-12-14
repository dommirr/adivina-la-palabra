import type { Game } from './types.js';

/** Una partida en espera caduca tras `ttlMs` sin actividad del creador. */
export function isWaitingExpired(
  game: Pick<Game, 'status' | 'lastActivityAt'>,
  now: number,
  ttlMs: number,
): boolean {
  return game.status === 'waiting' && now - game.lastActivityAt > ttlMs;
}
