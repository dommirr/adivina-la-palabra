import { createPlayer } from './lifecycle.js';
import type { Transition } from './transition.js';
import type { Game } from './types.js';

export const CREATOR_CHAIN = ['mar', 'ola', 'surf', 'tabla', 'madera'];
export const GUEST_CHAIN = ['sol', 'Playa', 'arena', 'castillo', 'torre'];

export function makeGame(overrides: Partial<Game> = {}): Game {
  return {
    code: 'ABCD23',
    status: 'preparing',
    players: [createPlayer('p1', 'Ana', 'creator'), createPlayer('p2', 'Luis', 'guest')],
    endReason: null,
    leftRole: null,
    turn: null,
    winner: null,
    nextStarter: null,
    rematchRequests: [],
    moveCount: 0,
    createdAt: 0,
    lastActivityAt: 0,
    ...overrides,
  };
}

export function unwrap(result: Transition): Game {
  if (!result.ok) throw new Error(result.code);
  return result.state;
}
