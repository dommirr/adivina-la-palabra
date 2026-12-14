import { describe, expect, it } from 'vitest';
import { decideJoin } from './join.js';
import { isWaitingExpired } from './lifecycle.js';
import type { Player } from './types.js';

const creator: Player = { id: 'p1', nickname: 'Ana', role: 'creator' };
const guest: Player = { id: 'p2', nickname: 'Luis', role: 'guest' };

describe('decideJoin', () => {
  it('permite unirse cuando hay lugar', () => {
    expect(decideJoin({ players: [creator] }, 'Luis')).toEqual({ kind: 'join' });
  });

  it('devuelve rejoin si el jugador ya pertenece', () => {
    expect(decideJoin({ players: [creator, guest] }, 'Otro', 'p2')).toEqual({ kind: 'rejoin' });
  });

  it('rechaza si la partida está completa', () => {
    expect(decideJoin({ players: [creator, guest] }, 'Pepe', 'x')).toEqual({
      kind: 'error',
      code: 'GAME_FULL',
    });
  });

  it('rechaza el apodo del creador sin distinguir mayúsculas ni tildes', () => {
    expect(decideJoin({ players: [creator] }, 'ANA')).toEqual({ kind: 'error', code: 'NICKNAME_TAKEN' });
    expect(decideJoin({ players: [creator] }, 'Aná')).toEqual({ kind: 'error', code: 'NICKNAME_TAKEN' });
  });

  it('rejoin tiene prioridad sobre partida completa', () => {
    expect(decideJoin({ players: [creator, guest] }, 'Ana', 'p1')).toEqual({ kind: 'rejoin' });
  });
});

describe('isWaitingExpired', () => {
  const ttl = 1000;
  it('caduca solo en espera y pasado el plazo', () => {
    expect(isWaitingExpired({ status: 'waiting', lastActivityAt: 0 }, 1001, ttl)).toBe(true);
    expect(isWaitingExpired({ status: 'waiting', lastActivityAt: 0 }, 1000, ttl)).toBe(false);
    expect(isWaitingExpired({ status: 'preparing', lastActivityAt: 0 }, 99999, ttl)).toBe(false);
  });
});
