import { describe, expect, it } from 'vitest';
import { CREATOR_CHAIN, makeGame, unwrap } from './fixtures.test-util.js';
import { applyGuess, applyHint, confirmChain, startPlay } from './play.js';
import { finished, guess, playing } from './playing.test-util.js';

describe('confirmChain y startPlay', () => {
  it('guarda la cadena una sola vez', () => {
    const state = unwrap(confirmChain(makeGame(), 'creator', CREATOR_CHAIN));
    expect(state.players[0]?.chain).toEqual(CREATOR_CHAIN);
    expect(state.status).toBe('preparing');
    expect(confirmChain(state, 'creator', CREATOR_CHAIN)).toEqual({ ok: false, code: 'CHAIN_ALREADY_CONFIRMED' });
  });

  it('rechaza cadenas inválidas y fases incorrectas', () => {
    expect(confirmChain(makeGame(), 'creator', ['a'])).toMatchObject({ ok: false, code: 'CHAIN_INVALID' });
    expect(confirmChain(makeGame({ status: 'ended' }), 'creator', CREATOR_CHAIN)).toMatchObject({
      code: 'WRONG_PHASE',
    });
  });

  it('no empieza sin las dos cadenas', () => {
    const one = unwrap(confirmChain(makeGame(), 'creator', CREATOR_CHAIN));
    expect(startPlay(one, 'creator')).toEqual({ ok: false, code: 'WRONG_PHASE' });
    expect(playing('guest')).toMatchObject({ status: 'playing', turn: 'guest' });
  });
});

describe('applyGuess', () => {
  it('con acierto sigue el turno y con fallo pasa', () => {
    const hit = guess(playing(), 'creator', 'PLAYÁ');
    expect(hit.turn).toBe('creator');
    expect(hit.players[0]?.progress).toEqual({ solved: 1, hints: 0 });
    expect(hit.players[0]?.history.at(-1)).toEqual({ kind: 'hit', text: 'Playa', wordNumber: 2 });
    const miss = guess(hit, 'creator', 'asado');
    expect(miss.turn).toBe('guest');
    expect(miss.players[0]?.history.at(-1)).toMatchObject({ kind: 'miss', text: 'asado', wordNumber: 3 });
  });

  it('la n no vale por la ñ', () => {
    const game = playing('guest', ['mes', 'año', 'sol', 'pez', 'red']);
    expect(guess(game, 'guest', 'ano').turn).toBe('creator');
    expect(guess(game, 'guest', 'AÑO').turn).toBe('guest');
  });

  it('rechaza sin cambios: fuera de turno, jugada vieja e intento mal formado', () => {
    const game = playing();
    expect(applyGuess(game, 'guest', 'ola', game.moveCount)).toMatchObject({ code: 'NOT_YOUR_TURN' });
    expect(applyGuess(game, 'creator', 'playa', game.moveCount - 1)).toMatchObject({ code: 'STALE_MOVE' });
    expect(applyGuess(game, 'creator', 'pla', game.moveCount)).toMatchObject({ code: 'GUESS_INVALID' });
    expect(applyGuess(makeGame(), 'creator', 'playa', 0)).toMatchObject({ code: 'WRONG_PHASE' });
  });

  it('un doble envío no cuenta dos veces', () => {
    const game = playing();
    const after = guess(game, 'creator', 'playa');
    expect(applyGuess(after, 'creator', 'playa', game.moveCount)).toMatchObject({ code: 'STALE_MOVE' });
  });

  it('la cuarta palabra termina la partida', () => {
    const end = finished();
    expect(end).toMatchObject({ status: 'finished', winner: 'creator', turn: null });
    expect(applyGuess(end, 'creator', 'torre', end.moveCount)).toMatchObject({ code: 'WRONG_PHASE' });
  });
});

describe('applyHint', () => {
  it('revela la letra, la registra y cede el turno', () => {
    const game = playing();
    const state = unwrap(applyHint(game, 'creator', game.moveCount));
    expect(state.turn).toBe('guest');
    expect(state.players[0]?.progress.hints).toBe(1);
    expect(state.players[0]?.history).toEqual([{ kind: 'hint', text: 'l', wordNumber: 2 }]);
  });

  it('no revela la última letra', () => {
    const game = playing('creator', CREATOR_CHAIN, ['mes', 'ya', 'sol', 'pez', 'red']);
    expect(applyHint(game, 'creator', game.moveCount)).toEqual({ ok: false, code: 'HINT_UNAVAILABLE' });
  });

  it('las pistas dejan de aplicar al acertar', () => {
    const game = playing();
    const hinted = unwrap(applyHint(game, 'creator', game.moveCount));
    const back = guess(hinted, 'guest', 'olx');
    expect(guess(back, 'creator', 'playa').players[0]?.progress).toEqual({ solved: 1, hints: 0 });
  });
});
