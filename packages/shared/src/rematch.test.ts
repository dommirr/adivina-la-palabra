import { describe, expect, it } from 'vitest';
import { unwrap } from './fixtures.test-util.js';
import { finished, playing } from './playing.test-util.js';
import { declineRematch, proposeRematch } from './rematch.js';

describe('revancha', () => {
  it('con las dos propuestas reinicia y empieza quien perdió', () => {
    const one = unwrap(proposeRematch(finished(), 'creator'));
    expect(one.rematchRequests).toEqual(['creator']);
    expect(unwrap(proposeRematch(one, 'creator'))).toBe(one);
    const state = unwrap(proposeRematch(one, 'guest'));
    expect(state).toMatchObject({ status: 'preparing', winner: null, turn: null, nextStarter: 'guest' });
    expect(state.rematchRequests).toEqual([]);
    expect(state.moveCount).toBeGreaterThan(one.moveCount);
    for (const player of state.players) {
      expect(player).toMatchObject({ chain: null, history: [], progress: { solved: 0, hints: 0 } });
    }
  });

  it('solo se rechaza una propuesta del rival', () => {
    const one = unwrap(proposeRematch(finished(), 'creator'));
    expect(declineRematch(one, 'creator')).toMatchObject({ code: 'REMATCH_UNAVAILABLE' });
    expect(unwrap(declineRematch(one, 'guest'))).toMatchObject({
      status: 'ended',
      endReason: 'rematch_declined',
      leftRole: 'guest',
      winner: null,
    });
  });

  it('fuera de la pantalla final no aplica', () => {
    expect(proposeRematch(playing(), 'creator')).toMatchObject({ code: 'WRONG_PHASE' });
    expect(declineRematch(playing(), 'creator')).toMatchObject({ code: 'WRONG_PHASE' });
  });
});
