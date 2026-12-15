import { describe, expect, it } from 'vitest';
import { CREATOR_CHAIN, makeGame, unwrap } from './fixtures.test-util.js';
import { applyHint, confirmChain } from './play.js';
import { finished, guess, playing } from './playing.test-util.js';
import { buildPlayView, buildPreparationView, buildResultView } from './views.js';

describe('buildPreparationView', () => {
  it('no incluye la cadena del rival', () => {
    const state = unwrap(confirmChain(makeGame(), 'creator', CREATOR_CHAIN));
    expect(buildPreparationView(state, 'guest')).toEqual({ myChain: null, rivalConfirmed: true });
    expect(buildPreparationView(state, 'creator')).toEqual({ myChain: CREATOR_CHAIN, rivalConfirmed: false });
  });
});

describe('buildPlayView', () => {
  it('solo expone la primera palabra, la inicial y la longitud', () => {
    const view = buildPlayView(playing(), 'creator');
    expect(view?.board).toEqual({
      total: 5,
      revealed: ['sol'],
      current: { number: 2, length: 5, visible: 'P' },
    });
    const json = JSON.stringify(view).toLowerCase();
    for (const hidden of ['playa', 'arena', 'castillo', 'torre']) expect(json).not.toContain(hidden);
  });

  it('no muestra al rival las pistas ni el historial ajenos', () => {
    const game = playing();
    const hinted = unwrap(applyHint(game, 'creator', game.moveCount));
    expect(buildPlayView(hinted, 'creator')?.board.current?.visible).toBe('Pl');
    const rival = buildPlayView(hinted, 'guest');
    expect(rival?.history).toEqual([]);
    expect(rival?.board.current?.visible).toBe('o');
  });

  it('explica por qué no hay pista y cuenta el avance del rival', () => {
    const state = guess(playing(), 'creator', 'playa');
    expect(buildPlayView(state, 'creator')).toMatchObject({ turn: 'me', canHint: true, hintBlockedReason: null });
    expect(buildPlayView(state, 'guest')).toMatchObject({
      turn: 'rival',
      canHint: false,
      hintBlockedReason: 'not_your_turn',
      mySolved: 0,
      rivalSolved: 1,
    });
    const short = playing('creator', CREATOR_CHAIN, ['mes', 'ya', 'sol', 'pez', 'red']);
    expect(buildPlayView(short, 'creator')?.hintBlockedReason).toBe('last_letter');
  });
});

describe('buildResultView', () => {
  it('solo existe con ganador y trae las dos cadenas', () => {
    expect(buildResultView(playing(), 'creator')).toBeNull();
    const view = buildResultView(finished(), 'guest');
    expect(view).toMatchObject({ winner: 'rival', myChain: expect.any(Array), rivalChain: CREATOR_CHAIN });
    expect(buildPlayView(finished(), 'creator')?.board.current).toBeNull();
  });
});
