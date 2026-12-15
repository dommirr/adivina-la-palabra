import { createPlayer, endGame } from './lifecycle.js';
import { rivalRole, type Transition } from './transition.js';
import type { Game, PlayerRole } from './types.js';

/** Vuelve a la preparación con todo vacío; empieza quien perdió. */
function resetForRematch(game: Game): Game {
  return {
    ...game,
    status: 'preparing',
    players: game.players.map(({ id, nickname, role }) => createPlayer(id, nickname, role)),
    turn: null,
    nextStarter: game.winner ? rivalRole(game.winner) : null,
    winner: null,
    rematchRequests: [],
    moveCount: game.moveCount + 1,
  };
}

export function proposeRematch(game: Game, role: PlayerRole): Transition {
  if (game.status !== 'finished') return { ok: false, code: 'WRONG_PHASE' };
  if (game.rematchRequests.includes(role)) return { ok: true, state: game };
  const rematchRequests = [...game.rematchRequests, role];
  if (rematchRequests.length === 2) return { ok: true, state: resetForRematch(game) };
  return { ok: true, state: { ...game, rematchRequests, moveCount: game.moveCount + 1 } };
}

export function declineRematch(game: Game, role: PlayerRole): Transition {
  if (game.status !== 'finished') return { ok: false, code: 'WRONG_PHASE' };
  if (!game.rematchRequests.includes(rivalRole(role))) return { ok: false, code: 'REMATCH_UNAVAILABLE' };
  return { ok: true, state: endGame(game, 'rematch_declined', role) };
}
