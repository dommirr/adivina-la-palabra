import { canRequestHint, checkGuessShape } from './hint.js';
import { playerByRole, replacePlayer, rivalRole, type Transition } from './transition.js';
import type { Game, Player, PlayerRole } from './types.js';
import { HIDDEN_WORDS, validateChain, wordsEqual } from './word.js';

export function confirmChain(game: Game, role: PlayerRole, words: readonly string[]): Transition {
  const player = playerByRole(game, role);
  if (!player) return { ok: false, code: 'NOT_A_PLAYER' };
  if (player.chain) return { ok: false, code: 'CHAIN_ALREADY_CONFIRMED' };
  if (game.status !== 'preparing') return { ok: false, code: 'WRONG_PHASE' };
  const validation = validateChain(words);
  if (!validation.ok) return { ok: false, code: 'CHAIN_INVALID', details: validation.errors };
  const players = replacePlayer(game, { ...player, chain: validation.words });
  return { ok: true, state: { ...game, players, moveCount: game.moveCount + 1 } };
}

export function bothConfirmed(game: Game): boolean {
  return game.players.length === 2 && game.players.every((player) => player.chain !== null);
}

export function startPlay(game: Game, firstRole: PlayerRole): Transition {
  if (game.status !== 'preparing' || !bothConfirmed(game)) return { ok: false, code: 'WRONG_PHASE' };
  return { ok: true, state: { ...game, status: 'playing', turn: firstRole } };
}

interface Turn {
  player: Player;
  /** Palabra del rival que toca adivinar. */
  word: string;
}

/** Comprobaciones comunes, en orden: fase, turno y jugada vigente. */
function readTurn(game: Game, role: PlayerRole, moveCount: number): Turn | Extract<Transition, { ok: false }> {
  if (game.status !== 'playing') return { ok: false, code: 'WRONG_PHASE' };
  if (game.turn !== role) return { ok: false, code: 'NOT_YOUR_TURN' };
  if (game.moveCount !== moveCount) return { ok: false, code: 'STALE_MOVE' };
  const player = playerByRole(game, role);
  const word = player && playerByRole(game, rivalRole(role))?.chain?.[player.progress.solved + 1];
  if (!player || !word) return { ok: false, code: 'WRONG_PHASE' };
  return { player, word };
}

export function applyGuess(game: Game, role: PlayerRole, guess: string, moveCount: number): Transition {
  const turn = readTurn(game, role, moveCount);
  if ('ok' in turn) return turn;
  const { player, word } = turn;
  const { solved, hints } = player.progress;
  if (!checkGuessShape(word, hints, guess)) return { ok: false, code: 'GUESS_INVALID' };
  const hit = wordsEqual(word, guess);
  const entry = {
    kind: hit ? ('hit' as const) : ('miss' as const),
    text: hit ? word : guess.trim().normalize('NFC'),
    wordNumber: solved + 2,
  };
  const updated: Player = {
    ...player,
    progress: hit ? { solved: solved + 1, hints: 0 } : player.progress,
    history: [...player.history, entry],
  };
  const next = { ...game, players: replacePlayer(game, updated), moveCount: game.moveCount + 1 };
  if (!hit) return { ok: true, state: { ...next, turn: rivalRole(role) } };
  if (updated.progress.solved < HIDDEN_WORDS) return { ok: true, state: next };
  return { ok: true, state: { ...next, status: 'finished', winner: role, turn: null } };
}

/** Revela la siguiente letra y cede el turno. */
export function applyHint(game: Game, role: PlayerRole, moveCount: number): Transition {
  const turn = readTurn(game, role, moveCount);
  if ('ok' in turn) return turn;
  const { player, word } = turn;
  const { solved, hints } = player.progress;
  if (!canRequestHint(word, hints)) return { ok: false, code: 'HINT_UNAVAILABLE' };
  const entry = { kind: 'hint' as const, text: word.charAt(1 + hints), wordNumber: solved + 2 };
  const updated: Player = {
    ...player,
    progress: { solved, hints: hints + 1 },
    history: [...player.history, entry],
  };
  return {
    ok: true,
    state: {
      ...game,
      players: replacePlayer(game, updated),
      turn: rivalRole(role),
      moveCount: game.moveCount + 1,
    },
  };
}
