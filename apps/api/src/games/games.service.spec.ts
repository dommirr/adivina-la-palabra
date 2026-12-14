import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfigService } from '@nestjs/config';
import { GameEvents } from './game-events.js';
import { GamesService } from './games.service.js';
import { InMemoryGameRepository } from './in-memory-game.repository.js';
import { PresenceService } from './presence.service.js';

const TTL = 1000;
const GRACE = 200;

function setup() {
  const repository = new InMemoryGameRepository();
  const presence = new PresenceService();
  const events = new GameEvents();
  const config = new ConfigService({
    GAME_WAITING_TTL_MS: String(TTL),
    GAME_DISCONNECT_GRACE_MS: String(GRACE),
  });
  const updates: string[] = [];
  events.updated$.subscribe((code) => updates.push(code));
  return { service: new GamesService(repository, presence, events, config), presence, updates };
}

function errorCode(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return (error as { getResponse(): { code: string } }).getResponse().code;
  }
  return undefined;
}

describe('GamesService', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  describe('createGame', () => {
    it('crea una partida en espera con el creador', () => {
      const { service } = setup();
      const { playerId, game } = service.createGame('  Ana ');
      expect(playerId).toMatch(/^[0-9a-f-]{36}$/);
      expect(game.code).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
      expect(game.status).toBe('waiting');
      expect(game.me).toEqual({ nickname: 'Ana', role: 'creator' });
      expect(game.players).toEqual([{ nickname: 'Ana', role: 'creator' }]);
    });

    it('rechaza un apodo inválido', () => {
      const { service } = setup();
      expect(errorCode(() => service.createGame('a'))).toBe('NICKNAME_INVALID');
      expect(errorCode(() => service.createGame(''))).toBe('NICKNAME_INVALID');
    });

    it('genera códigos distintos', () => {
      const { service } = setup();
      const codes = new Set(Array.from({ length: 50 }, () => service.createGame('Ana').game.code));
      expect(codes.size).toBe(50);
    });
  });

  describe('joinGame', () => {
    it('pasa a preparación y avisa del cambio', () => {
      const { service, updates } = setup();
      const { game } = service.createGame('Ana');
      const joined = service.joinGame(game.code.toLowerCase(), 'Luis');
      expect(joined.game.status).toBe('preparing');
      expect(joined.game.me).toEqual({ nickname: 'Luis', role: 'guest' });
      expect(joined.game.players).toHaveLength(2);
      expect(updates).toEqual([game.code]);
    });

    it('acepta el código con espacios y guiones', () => {
      const { service } = setup();
      const { game } = service.createGame('Ana');
      const spaced = `${game.code.slice(0, 3)}-${game.code.slice(3)} `.toLowerCase();
      expect(service.joinGame(spaced, 'Luis').game.status).toBe('preparing');
    });

    it('devuelve la sesión existente si ya pertenece (rejoin)', () => {
      const { service } = setup();
      const creator = service.createGame('Ana');
      const again = service.joinGame(creator.game.code, undefined, creator.playerId);
      expect(again.playerId).toBe(creator.playerId);
      expect(again.game.status).toBe('waiting');
      expect(again.game.players).toHaveLength(1);
    });

    it('rechaza partida inexistente, completa y apodo repetido', () => {
      const { service } = setup();
      const { game } = service.createGame('Ana');
      expect(errorCode(() => service.joinGame('ZZZZZZ', 'Luis'))).toBe('GAME_NOT_FOUND');
      expect(errorCode(() => service.joinGame(game.code, 'ÁNA'))).toBe('NICKNAME_TAKEN');
      expect(errorCode(() => service.joinGame(game.code, 'x'))).toBe('NICKNAME_INVALID');
      service.joinGame(game.code, 'Luis');
      expect(errorCode(() => service.joinGame(game.code, 'Pepe'))).toBe('GAME_FULL');
      expect(errorCode(() => service.joinGame(game.code, ''))).toBe('GAME_FULL');
    });

    it('acepta solo a uno cuando dos intentan ocupar el último lugar', async () => {
      const { service } = setup();
      const { game, playerId } = service.createGame('Ana');
      const attempts = ['Luis', 'Pepe'].map((nickname) =>
        Promise.resolve().then(() => service.joinGame(game.code, nickname)),
      );
      const results = await Promise.allSettled(attempts);
      expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
      expect(service.getGameFor(game.code, playerId).players).toHaveLength(2);
    });
  });

  describe('getGameFor', () => {
    it('exige un jugador de la partida', () => {
      const { service } = setup();
      const { game, playerId } = service.createGame('Ana');
      expect(service.getGameFor(game.code, playerId).me.nickname).toBe('Ana');
      expect(errorCode(() => service.getGameFor(game.code, 'otro'))).toBe('NOT_A_PLAYER');
      expect(errorCode(() => service.getGameFor(game.code, undefined))).toBe('NOT_A_PLAYER');
    });
  });

  describe('caducidad en espera', () => {
    it('caduca tras el plazo sin actividad del creador', () => {
      const { service } = setup();
      const { game } = service.createGame('Ana');
      vi.advanceTimersByTime(TTL + 1);
      expect(errorCode(() => service.joinGame(game.code, 'Luis'))).toBe('GAME_NOT_FOUND');
    });

    it('no caduca mientras el creador esté conectado', () => {
      const { service, presence } = setup();
      const { game, playerId } = service.createGame('Ana');
      service.onPlayerConnected(game.code, playerId);
      vi.advanceTimersByTime(TTL * 5);
      expect(service.sweepExpired()).toBe(0);
      expect(presence.isConnected(game.code, playerId)).toBe(true);
      expect(service.joinGame(game.code, 'Luis').game.status).toBe('preparing');
    });

    it('el barrido elimina las partidas caducadas', () => {
      const { service } = setup();
      service.createGame('Ana');
      vi.advanceTimersByTime(TTL + 1);
      expect(service.sweepExpired()).toBe(1);
    });
  });

  describe('abandono en preparación', () => {
    function preparing() {
      const ctx = setup();
      const creator = ctx.service.createGame('Ana');
      const guest = ctx.service.joinGame(creator.game.code, 'Luis');
      const code = creator.game.code;
      ctx.service.onPlayerConnected(code, creator.playerId);
      ctx.service.onPlayerConnected(code, guest.playerId);
      ctx.updates.length = 0;
      return { ...ctx, code, creator, guest };
    }

    it('una recarga dentro de la gracia no termina la partida', () => {
      const { service, code, guest, creator } = preparing();
      service.onPlayerDisconnected(code, guest.playerId);
      vi.advanceTimersByTime(GRACE - 1);
      service.onPlayerConnected(code, guest.playerId);
      vi.advanceTimersByTime(GRACE * 5);
      expect(service.getGameFor(code, creator.playerId).status).toBe('preparing');
    });

    it('vencida la gracia la partida termina y se avisa al rival', () => {
      const { service, code, guest, creator, updates } = preparing();
      service.onPlayerDisconnected(code, guest.playerId);
      vi.advanceTimersByTime(GRACE + 1);
      const view = service.getGameFor(code, creator.playerId);
      expect(view.status).toBe('ended');
      expect(view.endReason).toBe('player_left');
      expect(updates).toEqual([code]);
    });

    it('si el invitado nunca abre el socket, la gracia también aplica (el creador ya se fue)', () => {
      const ctx = setup();
      const creator = ctx.service.createGame('Ana');
      const guest = ctx.service.joinGame(creator.game.code, 'Luis');
      vi.advanceTimersByTime(GRACE + 1);
      const view = ctx.service.getGameFor(creator.game.code, guest.playerId);
      expect(view.status).toBe('ended');
    });

    it('indica quién abandonó y no deja volver a entrar a una partida terminada', () => {
      const { service, code, guest, creator } = preparing();
      service.onPlayerDisconnected(code, guest.playerId);
      vi.advanceTimersByTime(GRACE + 1);
      expect(service.getGameFor(code, creator.playerId).endedBy).toBe('rival');
      expect(service.getGameFor(code, guest.playerId).endedBy).toBe('me');
      expect(errorCode(() => service.joinGame(code, undefined, guest.playerId))).toBe('GAME_NOT_FOUND');
    });

    it('la partida terminada se elimina pasado el tiempo de retención', () => {
      const { service, code, guest, creator } = preparing();
      service.onPlayerDisconnected(code, guest.playerId);
      vi.advanceTimersByTime(GRACE + 1);
      vi.advanceTimersByTime(61_000);
      expect(errorCode(() => service.getGameFor(code, creator.playerId))).toBe('GAME_NOT_FOUND');
    });

    it('con dos sockets del mismo jugador, cerrar uno no programa la gracia', () => {
      const { service, code, guest, creator } = preparing();
      service.onPlayerConnected(code, guest.playerId);
      service.onPlayerDisconnected(code, guest.playerId);
      vi.advanceTimersByTime(GRACE * 5);
      expect(service.getGameFor(code, creator.playerId).status).toBe('preparing');
      service.onPlayerDisconnected(code, guest.playerId);
      vi.advanceTimersByTime(GRACE + 1);
      expect(service.getGameFor(code, creator.playerId).status).toBe('ended');
    });

    it('en espera una desconexión no termina la partida', () => {
      const { service, presence } = setup();
      const { game, playerId } = service.createGame('Ana');
      service.onPlayerConnected(game.code, playerId);
      service.onPlayerDisconnected(game.code, playerId);
      vi.advanceTimersByTime(GRACE * 5);
      expect(presence.isConnected(game.code, playerId)).toBe(false);
      expect(service.getGameFor(game.code, playerId).status).toBe('waiting');
    });
  });
});
