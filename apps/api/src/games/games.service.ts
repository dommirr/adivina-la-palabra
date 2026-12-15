import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { EndReason, Game, GameSessionResponse, GameView, PlayerRole, Transition } from '@adivina/shared';
import {
  IDLE_STATUSES,
  applyGuess,
  applyHint,
  bothConfirmed,
  confirmChain,
  createPlayer,
  declineRematch,
  decideJoin,
  endGame,
  isIdleExpired,
  isWaitingExpired,
  normalizeCode,
  proposeRematch,
  startPlay,
  validateNickname,
} from '@adivina/shared';
import { generateGameCode } from './code-generator.js';
import { GameEvents } from './game-events.js';
import { gameError } from './game-errors.js';
import { toGameView } from './game-view.js';
import { GameRepository } from './game.repository.js';
import { PresenceService } from './presence.service.js';
import { TurnPicker } from './turn-picker.js';

const DEFAULT_WAITING_TTL_MS = 1_800_000;
const DEFAULT_GRACE_MS = 10_000;
const DEFAULT_IDLE_TTL_MS = 1_800_000;
/** Cuánto se conserva una partida terminada para que el rival vea el aviso. */
const ENDED_RETENTION_MS = 60_000;

@Injectable()
export class GamesService {
  private readonly waitingTtlMs: number;
  private readonly graceMs: number;
  private readonly idleTtlMs: number;
  private readonly graceTimers = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly repository: GameRepository,
    private readonly presence: PresenceService,
    private readonly events: GameEvents,
    private readonly turnPicker: TurnPicker,
    config: ConfigService,
  ) {
    this.waitingTtlMs = Number(config.get('GAME_WAITING_TTL_MS') ?? DEFAULT_WAITING_TTL_MS);
    this.graceMs = Number(config.get('GAME_DISCONNECT_GRACE_MS') ?? DEFAULT_GRACE_MS);
    this.idleTtlMs = Number(config.get('GAME_IDLE_TTL_MS') ?? DEFAULT_IDLE_TTL_MS);
  }

  createGame(nickname: string): GameSessionResponse {
    const validation = validateNickname(nickname);
    if (!validation.ok) throw gameError('NICKNAME_INVALID');
    const now = Date.now();
    const creator = createPlayer(randomUUID(), validation.nickname, 'creator');
    const game: Game = {
      code: generateGameCode((code) => this.repository.findByCode(code) !== undefined),
      status: 'waiting',
      players: [creator],
      endReason: null,
      leftRole: null,
      turn: null,
      winner: null,
      nextStarter: null,
      rematchRequests: [],
      moveCount: 0,
      createdAt: now,
      lastActivityAt: now,
    };
    this.repository.create(game);
    return this.session(game, creator.id);
  }

  /** Síncrono de punta a punta: leer, decidir y escribir sin `await` garantiza atomicidad. */
  joinGame(rawCode: string, nickname: string | undefined, playerId?: string): GameSessionResponse {
    const game = this.requireGame(rawCode);
    if (game.status === 'ended') throw gameError('GAME_NOT_FOUND');
    const wanted = nickname ?? '';
    const decision = decideJoin(game, wanted, playerId);
    if (decision.kind === 'rejoin' && playerId) {
      this.touchIfCreator(game, playerId);
      return this.session(game, playerId);
    }
    if (decision.kind === 'error' && decision.code === 'GAME_FULL') throw gameError('GAME_FULL');
    const validation = validateNickname(wanted);
    if (!validation.ok) throw gameError('NICKNAME_INVALID');
    if (decision.kind === 'error') throw gameError(decision.code);

    const guest = createPlayer(randomUUID(), validation.nickname, 'guest');
    game.players.push(guest);
    game.status = 'preparing';
    game.lastActivityAt = Date.now();
    this.repository.update(game);
    this.scheduleGraceForDisconnected(game);
    this.events.emitUpdated(game.code);
    return this.session(game, guest.id);
  }

  getGameFor(rawCode: string, playerId: string | undefined): GameView {
    const game = this.requireGame(rawCode);
    const view = playerId ? toGameView(game, playerId) : null;
    if (!playerId || !view) throw gameError('NOT_A_PLAYER');
    this.touchIfCreator(game, playerId);
    return view;
  }

  confirmChain(rawCode: string, playerId: string | undefined, words: string[]): GameView {
    return this.act(rawCode, playerId, (game, role) => {
      const confirmed = confirmChain(game, role, words);
      if (!confirmed.ok || !bothConfirmed(confirmed.state)) return confirmed;
      return startPlay(confirmed.state, confirmed.state.nextStarter ?? this.turnPicker.pick());
    });
  }

  guess(rawCode: string, playerId: string | undefined, guess: string, moveCount: number): GameView {
    return this.act(rawCode, playerId, (game, role) => applyGuess(game, role, guess, moveCount));
  }

  hint(rawCode: string, playerId: string | undefined, moveCount: number): GameView {
    return this.act(rawCode, playerId, (game, role) => applyHint(game, role, moveCount));
  }

  rematch(rawCode: string, playerId: string | undefined): GameView {
    return this.act(rawCode, playerId, proposeRematch);
  }

  declineRematch(rawCode: string, playerId: string | undefined): GameView {
    const view = this.act(rawCode, playerId, declineRematch);
    this.scheduleRemoval(view.code);
    return view;
  }

  /** Vista de un jugador, sin lanzar errores (uso interno de la pasarela). */
  viewFor(code: string, playerId: string): GameView | null {
    const game = this.repository.findByCode(code);
    return game ? toGameView(game, playerId) : null;
  }

  /** Comprueba que el jugador pertenece a la partida (handshake del socket). */
  verifyPlayer(rawCode: string, playerId: string): string {
    const game = this.requireGame(rawCode);
    if (!game.players.some((player) => player.id === playerId)) throw gameError('NOT_A_PLAYER');
    return game.code;
  }

  onPlayerConnected(code: string, playerId: string): void {
    this.presence.connect(code, playerId);
    this.cancelGrace(code, playerId);
    const game = this.repository.findByCode(code);
    if (game) this.touchIfCreator(game, playerId);
  }

  onPlayerDisconnected(code: string, playerId: string): void {
    const remaining = this.presence.disconnect(code, playerId);
    const game = this.repository.findByCode(code);
    if (!game) return;
    this.touchIfCreator(game, playerId);
    if (remaining === 0 && IDLE_STATUSES.includes(game.status)) this.scheduleGrace(code, playerId);
  }

  /** Termina las partidas sin actividad y elimina las caducadas; devuelve cuántas elimina. */
  sweepExpired(): number {
    let removed = 0;
    for (const game of this.repository.listAll()) {
      if (this.isIdle(game)) this.end(game, 'expired', null);
      else if (this.isExpired(game) || this.isEndedForTooLong(game)) {
        this.removeGame(game.code);
        removed += 1;
      }
    }
    return removed;
  }

  private requireGame(rawCode: string): Game {
    const code = normalizeCode(rawCode);
    const game = this.repository.findByCode(code);
    if (!game) throw gameError('GAME_NOT_FOUND');
    if (this.isExpired(game)) {
      this.removeGame(code);
      throw gameError('GAME_NOT_FOUND');
    }
    return this.isIdle(game) ? this.end(game, 'expired', null) : game;
  }

  /**
   * Aplica una regla pura y guarda el resultado. Sin `await` intermedio, dos
   * peticiones simultáneas se procesan una detrás de otra.
   */
  private act(
    rawCode: string,
    playerId: string | undefined,
    rule: (game: Game, role: PlayerRole) => Transition,
  ): GameView {
    const game = this.requireGame(rawCode);
    const player = game.players.find((candidate) => candidate.id === playerId);
    if (!player) throw gameError('NOT_A_PLAYER');
    const result = rule(game, player.role);
    if (!result.ok) throw gameError(result.code, result.details);
    if (result.state !== game) {
      this.repository.update({ ...result.state, lastActivityAt: Date.now() });
      this.events.emitUpdated(game.code);
    }
    return this.session(this.repository.findByCode(game.code) ?? result.state, player.id).game;
  }

  private isIdle(game: Game): boolean {
    return isIdleExpired(game, Date.now(), this.idleTtlMs);
  }

  private end(game: Game, reason: EndReason, leftRole: PlayerRole | null): Game {
    const ended = { ...endGame(game, reason, leftRole), lastActivityAt: Date.now() };
    this.repository.update(ended);
    game.players.forEach((player) => this.cancelGrace(game.code, player.id));
    this.scheduleRemoval(game.code);
    this.events.emitUpdated(game.code);
    return ended;
  }

  private isExpired(game: Game): boolean {
    const creator = game.players.find((player) => player.role === 'creator');
    if (creator && this.presence.isConnected(game.code, creator.id)) return false;
    return isWaitingExpired(game, Date.now(), this.waitingTtlMs);
  }

  private isEndedForTooLong(game: Game): boolean {
    return game.status === 'ended' && Date.now() - game.lastActivityAt > ENDED_RETENTION_MS;
  }

  private removeGame(code: string): void {
    const game = this.repository.findByCode(code);
    game?.players.forEach((player) => this.cancelGrace(code, player.id));
    this.cancelGrace(code, 'removal');
    this.presence.clearGame(code);
    this.repository.delete(code);
  }

  private touchIfCreator(game: Game, playerId: string): void {
    const player = game.players.find((candidate) => candidate.id === playerId);
    // Con los dos jugadores dentro solo las acciones cuentan como actividad.
    if (game.status !== 'waiting' || player?.role !== 'creator') return;
    game.lastActivityAt = Date.now();
    this.repository.update(game);
  }

  /** Al pasar a `preparing`, quien aún no tiene socket también cuenta con gracia. */
  private scheduleGraceForDisconnected(game: Game): void {
    for (const player of game.players) {
      if (!this.presence.isConnected(game.code, player.id)) this.scheduleGrace(game.code, player.id);
    }
  }

  private scheduleGrace(code: string, playerId: string): void {
    this.cancelGrace(code, playerId);
    const timer = setTimeout(() => this.endIfStillAway(code, playerId), this.graceMs);
    timer.unref();
    this.graceTimers.set(`${code}:${playerId}`, timer);
  }

  private scheduleRemoval(code: string): void {
    this.cancelGrace(code, 'removal');
    const timer = setTimeout(() => this.removeGame(code), ENDED_RETENTION_MS);
    timer.unref();
    this.graceTimers.set(`${code}:removal`, timer);
  }

  private cancelGrace(code: string, playerId: string): void {
    const key = `${code}:${playerId}`;
    const timer = this.graceTimers.get(key);
    if (timer) clearTimeout(timer);
    this.graceTimers.delete(key);
  }

  private endIfStillAway(code: string, playerId: string): void {
    this.graceTimers.delete(`${code}:${playerId}`);
    const game = this.repository.findByCode(code);
    if (!game || !IDLE_STATUSES.includes(game.status) || this.presence.isConnected(code, playerId)) return;
    this.end(game, 'player_left', game.players.find((player) => player.id === playerId)?.role ?? null);
  }

  private session(game: Game, playerId: string): GameSessionResponse {
    const game_ = toGameView(game, playerId);
    if (!game_) throw gameError('NOT_A_PLAYER');
    return { playerId, game: game_ };
  }
}
