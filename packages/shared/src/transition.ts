import type { ChainError, Game, GameErrorCode, Player, PlayerRole } from './types.js';

export type Transition =
  | { ok: true; state: Game }
  | { ok: false; code: GameErrorCode; details?: ChainError[] };

export function rivalRole(role: PlayerRole): PlayerRole {
  return role === 'creator' ? 'guest' : 'creator';
}

export function playerByRole(game: Game, role: PlayerRole): Player | undefined {
  return game.players.find((player) => player.role === role);
}

export function replacePlayer(game: Game, updated: Player): Player[] {
  return game.players.map((player) => (player.role === updated.role ? updated : player));
}
