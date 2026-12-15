import { canRequestHint, visiblePrefix } from './hint.js';
import { playerByRole, rivalRole } from './transition.js';
import type { Game, PlayerRole, PlayView, PreparationView, ResultView, Side } from './types.js';
import { CHAIN_LENGTH } from './word.js';

function side(role: PlayerRole, viewer: PlayerRole): Side {
  return role === viewer ? 'me' : 'rival';
}

/** Nunca incluye la cadena del rival. */
export function buildPreparationView(game: Game, role: PlayerRole): PreparationView | null {
  if (game.status !== 'preparing') return null;
  return {
    myChain: playerByRole(game, role)?.chain ?? null,
    rivalConfirmed: Boolean(playerByRole(game, rivalRole(role))?.chain),
  };
}

/**
 * Tablero propio sobre la cadena del rival. De la palabra actual solo salen la
 * longitud y el prefijo conocido; de las siguientes, nada.
 */
export function buildPlayView(game: Game, role: PlayerRole): PlayView | null {
  if (game.status !== 'playing' && game.status !== 'finished') return null;
  const me = playerByRole(game, role);
  const rival = playerByRole(game, rivalRole(role));
  if (!me || !rival?.chain) return null;
  const { solved, hints } = me.progress;
  const word = rival.chain[solved + 1];
  const myTurn = game.turn === role;
  const canHint = myTurn && word !== undefined && canRequestHint(word, hints);
  let hintBlockedReason: PlayView['hintBlockedReason'] = null;
  if (game.status === 'playing' && !canHint) hintBlockedReason = myTurn ? 'last_letter' : 'not_your_turn';
  return {
    turn: game.turn ? side(game.turn, role) : null,
    board: {
      total: CHAIN_LENGTH,
      revealed: rival.chain.slice(0, solved + 1),
      current:
        word === undefined
          ? null
          : { number: solved + 2, length: word.length, visible: visiblePrefix(word, hints) },
    },
    mySolved: solved,
    rivalSolved: rival.progress.solved,
    history: me.history,
    canHint,
    hintBlockedReason,
  };
}

/** Las dos cadenas completas solo existen en la vista cuando hay ganador. */
export function buildResultView(game: Game, role: PlayerRole): ResultView | null {
  if (game.status !== 'finished' || !game.winner) return null;
  const myChain = playerByRole(game, role)?.chain;
  const rivalChain = playerByRole(game, rivalRole(role))?.chain;
  if (!myChain || !rivalChain) return null;
  return {
    winner: side(game.winner, role),
    myChain,
    rivalChain,
    rematch: {
      me: game.rematchRequests.includes(role),
      rival: game.rematchRequests.includes(rivalRole(role)),
    },
  };
}
