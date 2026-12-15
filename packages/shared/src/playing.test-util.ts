import { CREATOR_CHAIN, GUEST_CHAIN, makeGame, unwrap } from './fixtures.test-util.js';
import { applyGuess, confirmChain, startPlay } from './play.js';
import type { Game, PlayerRole } from './types.js';

export function playing(first: PlayerRole = 'creator', creator = CREATOR_CHAIN, guest = GUEST_CHAIN): Game {
  const one = unwrap(confirmChain(makeGame(), 'creator', creator));
  return unwrap(startPlay(unwrap(confirmChain(one, 'guest', guest)), first));
}

export function guess(game: Game, role: PlayerRole, word: string): Game {
  return unwrap(applyGuess(game, role, word, game.moveCount));
}

/** El creador adivina las 4 palabras del invitado. */
export function finished(): Game {
  return ['playa', 'arena', 'castillo', 'torre'].reduce((game, word) => guess(game, 'creator', word), playing());
}
