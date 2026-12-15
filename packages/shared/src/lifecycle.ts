import type { EndReason, Game, GameStatus, Player, PlayerRole } from './types.js';

/** Una partida en espera caduca tras `ttlMs` sin actividad del creador. */
export function isWaitingExpired(
  game: Pick<Game, 'status' | 'lastActivityAt'>,
  now: number,
  ttlMs: number,
): boolean {
  return game.status === 'waiting' && now - game.lastActivityAt > ttlMs;
}

/** Fuera de la espera, la partida caduca tras `ttlMs` sin acciones de los jugadores. */
export function isIdleExpired(
  game: Pick<Game, 'status' | 'lastActivityAt'>,
  now: number,
  ttlMs: number,
): boolean {
  return IDLE_STATUSES.includes(game.status) && now - game.lastActivityAt > ttlMs;
}

/** Fases en las que ya hay dos jugadores y la partida sigue abierta. */
export const IDLE_STATUSES: readonly GameStatus[] = ['preparing', 'playing', 'finished'];

export function createPlayer(id: string, nickname: string, role: PlayerRole): Player {
  return { id, nickname, role, chain: null, progress: { solved: 0, hints: 0 }, history: [] };
}

/** Termina sin ganador. */
export function endGame(game: Game, reason: EndReason, leftRole: PlayerRole | null): Game {
  return {
    ...game,
    status: 'ended',
    endReason: reason,
    leftRole,
    turn: null,
    winner: null,
    rematchRequests: [],
  };
}
