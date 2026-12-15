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

describe('partida completa', () => {
  const CHAINS = {
    a: ['mar', 'ola', 'surf', 'tabla', 'madera'],
    b: ['sol', 'playa', 'arena', 'castillo', 'torre'],
  };

  async function twoPlayers() {
    const a = await createGame('Ana');
    const code = a.game.code;
    const res = await api().post(`/api/games/${code}/join`).send({ nickname: 'Luis' }).expect(200);
    const b = res.body as GameSessionResponse;
    const socketA = connect(code, a.playerId);
    const socketB = connect(code, b.playerId);
    const seenByA: GameView[] = [];
    socketA.on(GAME_UPDATED_EVENT, (view: GameView) => seenByA.push(view));
    await Promise.all([nextUpdate(socketA, () => true), nextUpdate(socketB, () => true)]);
    return { code, a: a.playerId, b: b.playerId, socketA, socketB, seenByA };
  }

  const url = (code: string, path: string) => `/api/games/${code}${path}`;

  async function getView(code: string, playerId: string): Promise<GameView> {
    const res = await api().get(url(code, '')).set('X-Player-Id', playerId).expect(200);
    return res.body as GameView;
  }

  async function act(code: string, path: string, playerId: string, body: object = {}): Promise<GameView> {
    const method = path === '/chain' ? 'put' : 'post';
    const res = await api()[method](url(code, path)).set('X-Player-Id', playerId).send(body).expect(200);
    return res.body as GameView;
  }

  const reveals = (payload: unknown, chain: string[], from: number) =>
    chain.slice(from).some((word) => JSON.stringify(payload).toLowerCase().includes(`"${word}"`));

  it('cadenas, turnos, pista, final, revancha y recargas sin filtrar la cadena del rival', async () => {
    const { code, a, b, socketA, socketB, seenByA } = await twoPlayers();

    const bad = await api().put(url(code, '/chain')).set('X-Player-Id', a).send({ words: ['mar', 'mar'] }).expect(400);
    expect((bad.body as GameErrorBody).code).toBe('CHAIN_INVALID');
    expect((bad.body as GameErrorBody).details).toContainEqual({ index: 1, reason: 'duplicate' });

    const confirmedB = await act(code, '/chain', b, { words: CHAINS.b });
    expect(confirmedB.preparation?.myChain).toEqual(CHAINS.b);
    const waitingA = await getView(code, a);
    expect(waitingA.preparation).toEqual({ myChain: null, rivalConfirmed: true });
    expect(reveals(waitingA, CHAINS.b, 0)).toBe(false);

    const started = nextUpdate(socketB, (view) => view.status === 'playing');
    await act(code, '/chain', a, { words: CHAINS.a });
    await started;

    // Quien empieza es al azar: si es B, falla y cede el turno.
    let view = await getView(code, a);
    if (view.play?.turn === 'rival') {
      await act(code, '/guess', b, { guess: 'oxx', moveCount: view.moveCount });
      view = await getView(code, a);
    }
    expect(view.play?.board.revealed).toEqual(['sol']);
    expect(reveals(view, CHAINS.b, 1)).toBe(false);

    const stale = await api().post(url(code, '/guess')).set('X-Player-Id', a)
      .send({ guess: 'playa', moveCount: view.moveCount - 1 }).expect(409);
    expect((stale.body as GameErrorBody).code).toBe('STALE_MOVE');
    const turn = await api().post(url(code, '/guess')).set('X-Player-Id', b)
      .send({ guess: 'ola', moveCount: view.moveCount }).expect(409);
    expect((turn.body as GameErrorBody).code).toBe('NOT_YOUR_TURN');
    const shape = await api().post(url(code, '/guess')).set('X-Player-Id', a)
      .send({ guess: 'xx', moveCount: view.moveCount }).expect(400);
    expect((shape.body as GameErrorBody).code).toBe('GUESS_INVALID');

    view = await act(code, '/guess', a, { guess: 'PLAYÁ', moveCount: view.moveCount });
    expect(view.play).toMatchObject({ turn: 'me', mySolved: 1 });
    expect(reveals(view, CHAINS.b, 2)).toBe(false);
    view = await act(code, '/hint', a, { moveCount: view.moveCount });
    expect(view.play?.board.current?.visible).toBe('ar');

    const beforeReload = await getView(code, a);
    socketA.close();
    const reloaded = connect(code, a);
    expect(await nextUpdate(reloaded, () => true)).toEqual(beforeReload);

    const rival = await act(code, '/hint', b, { moveCount: view.moveCount });
    // El historial es solo el propio: el acierto de A no aparece en el de B.
    expect(rival.play?.history.some((entry) => entry.kind === 'hit')).toBe(false);
    expect(reveals(seenByA, CHAINS.b, 2)).toBe(false);

    view = await getView(code, a);
    for (const guess of ['arena', 'castillo', 'torre']) {
      view = await act(code, '/guess', a, { guess, moveCount: view.moveCount });
    }
    expect(view.status).toBe('finished');
    expect(view.result).toMatchObject({ winner: 'me', rivalChain: CHAINS.b, myChain: CHAINS.a });
    expect((await getView(code, b)).result).toMatchObject({ winner: 'rival', rivalChain: CHAINS.a });

    await act(code, '/rematch', a);
    const again = await act(code, '/rematch', b);
    expect(again).toMatchObject({ status: 'preparing', result: null, play: null });
    expect(again.preparation).toEqual({ myChain: null, rivalConfirmed: false });
  });

  it('rechazar la revancha avisa al rival', async () => {
    const { code, a, b, socketB } = await twoPlayers();
    await act(code, '/chain', a, { words: CHAINS.a });
    await act(code, '/chain', b, { words: CHAINS.b });
    let view = await getView(code, a);
    if (view.play?.turn === 'rival') {
      await act(code, '/hint', b, { moveCount: view.moveCount });
      view = await getView(code, a);
    }
    for (const guess of CHAINS.b.slice(1)) {
      view = await act(code, '/guess', a, { guess, moveCount: view.moveCount });
    }
    const early = await api().post(url(code, '/rematch/decline')).set('X-Player-Id', b).expect(409);
    expect((early.body as GameErrorBody).code).toBe('REMATCH_UNAVAILABLE');
    await act(code, '/rematch', b);
    const declined = nextUpdate(socketB, (update) => update.status === 'ended');
    await act(code, '/rematch/decline', a);
    expect(await declined).toMatchObject({ endReason: 'rematch_declined', endedBy: 'rival' });
  });
});

