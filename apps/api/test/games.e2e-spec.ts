import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { io, type Socket } from 'socket.io-client';
import type { GameErrorBody, GameSessionResponse, GameView } from '@adivina/shared';
import { GAME_UPDATED_EVENT } from '@adivina/shared';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';

let app: INestApplication;
let baseUrl: string;
const sockets: Socket[] = [];

beforeAll(async () => {
  process.env.GAME_DISCONNECT_GRACE_MS = '300';
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication();
  configureApp(app);
  await app.listen(0);
  baseUrl = await app.getUrl();
});

afterAll(async () => {
  sockets.forEach((socket) => socket.close());
  await app.close();
});

const api = () => request(baseUrl);
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function createGame(nickname = 'Ana'): Promise<GameSessionResponse> {
  const res = await api().post('/api/games').send({ nickname }).expect(201);
  return res.body as GameSessionResponse;
}

function connect(code: string, playerId: string): Socket {
  const socket = io(baseUrl, { auth: { code, playerId }, reconnection: false });
  sockets.push(socket);
  return socket;
}

function nextUpdate(socket: Socket, predicate: (view: GameView) => boolean): Promise<GameView> {
  return new Promise((resolve) => {
    socket.on(GAME_UPDATED_EVENT, (view: GameView) => {
      if (predicate(view)) resolve(view);
    });
  });
}

describe('REST', () => {
  it('POST /games crea la partida', async () => {
    const { playerId, game } = await createGame();
    expect(playerId).toBeTruthy();
    expect(game.status).toBe('waiting');
    expect(JSON.stringify(game)).not.toContain(playerId);
  });

  it('POST /games con apodo inválido → 400 NICKNAME_INVALID', async () => {
    for (const body of [{ nickname: 'a' }, {}, { nickname: 5 }]) {
      const res = await api().post('/api/games').send(body).expect(400);
      expect((res.body as GameErrorBody).code).toBe('NICKNAME_INVALID');
    }
  });

  it('join: 200, 404, 409 completa y 409 apodo repetido', async () => {
    const { game } = await createGame('Ana');
    const missing = await api().post('/api/games/ZZZZZZ/join').send({ nickname: 'Luis' }).expect(404);
    expect((missing.body as GameErrorBody).code).toBe('GAME_NOT_FOUND');
    const taken = await api().post(`/api/games/${game.code}/join`).send({ nickname: 'ana' }).expect(409);
    expect((taken.body as GameErrorBody).code).toBe('NICKNAME_TAKEN');
    const ok = await api().post(`/api/games/${game.code.toLowerCase()}/join`).send({ nickname: 'Luis' }).expect(200);
    expect((ok.body as GameSessionResponse).game.status).toBe('preparing');
    const full = await api().post(`/api/games/${game.code}/join`).send({ nickname: 'Pepe' }).expect(409);
    expect((full.body as GameErrorBody).code).toBe('GAME_FULL');
  });

  it('GET /games/:code exige X-Player-Id de la partida', async () => {
    const { game, playerId } = await createGame();
    await api().get(`/api/games/${game.code}`).set('X-Player-Id', playerId).expect(200);
    const res = await api().get(`/api/games/${game.code}`).set('X-Player-Id', 'otro').expect(403);
    expect((res.body as GameErrorBody).code).toBe('NOT_A_PLAYER');
    await api().get('/api/games/ZZZZZZ').set('X-Player-Id', playerId).expect(404);
  });
});

describe('Socket.IO', () => {
  it('rechaza el handshake de quien no pertenece', async () => {
    const { game } = await createGame();
    const socket = connect(game.code, 'intruso');
    const error = await new Promise<Error>((resolve) => socket.on('connect_error', resolve));
    expect(error.message).toBe('NOT_A_PLAYER');
  });

  it('el creador ve al rival en menos de 2 s sin recargar', async () => {
    const { game, playerId } = await createGame('Ana');
    const creator = connect(game.code, playerId);
    await nextUpdate(creator, (view) => view.status === 'waiting');
    const pending = nextUpdate(creator, (view) => view.status === 'preparing');
    const started = Date.now();
    await api().post(`/api/games/${game.code}/join`).send({ nickname: 'Luis' }).expect(200);
    const view = await pending;
    expect(Date.now() - started).toBeLessThan(2000);
    expect(view.players.map((player) => player.nickname)).toEqual(['Ana', 'Luis']);
    expect(view.me.role).toBe('creator');
  });

  it('abandono: el rival recibe la partida terminada tras la gracia; una recarga no', async () => {
    const { game, playerId } = await createGame('Ana');
    const creator = connect(game.code, playerId);
    await nextUpdate(creator, (view) => view.status === 'waiting');
    const guestSession = (
      await api().post(`/api/games/${game.code}/join`).send({ nickname: 'Luis' }).expect(200)
    ).body as GameSessionResponse;
    const guest = connect(game.code, guestSession.playerId);
    await nextUpdate(guest, (view) => view.status === 'preparing');

    guest.close();
    await sleep(100);
    const reconnected = connect(game.code, guestSession.playerId);
    await nextUpdate(reconnected, (view) => view.status === 'preparing');
    await sleep(500);
    const still = await api().get(`/api/games/${game.code}`).set('X-Player-Id', playerId).expect(200);
    expect((still.body as GameView).status).toBe('preparing');

    const ended = nextUpdate(creator, (view) => view.status === 'ended');
    reconnected.close();
    const view = await ended;
    expect(view.endReason).toBe('player_left');
  });
});
