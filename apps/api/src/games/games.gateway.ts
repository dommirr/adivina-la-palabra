import { HttpException, Injectable, OnModuleDestroy } from '@nestjs/common';
import type { Subscription } from 'rxjs';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { GAME_UPDATED_EVENT } from '@adivina/shared';
import { GameEvents } from './game-events.js';
import { GamesService } from './games.service.js';

interface SocketIdentity {
  code: string;
  playerId: string;
}

function readIdentity(auth: unknown): { code: string; playerId: string } | null {
  if (typeof auth !== 'object' || auth === null) return null;
  const { code, playerId } = auth as Record<string, unknown>;
  if (typeof code !== 'string' || typeof playerId !== 'string') return null;
  return { code, playerId };
}

function errorCode(error: unknown): string {
  if (error instanceof HttpException) {
    const body = error.getResponse();
    if (typeof body === 'object' && body !== null && 'code' in body) return String(body.code);
  }
  return 'NOT_A_PLAYER';
}

const room = (code: string): string => `game:${code}`;

@Injectable()
@WebSocketGateway()
export class GamesGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect, OnModuleDestroy
{
  @WebSocketServer() private server!: Server;
  private subscription?: Subscription;

  constructor(
    private readonly games: GamesService,
    private readonly events: GameEvents,
  ) {}

  afterInit(server: Server): void {
    server.use((socket, next) => {
      const identity = readIdentity(socket.handshake.auth);
      if (!identity) return next(new Error('NOT_A_PLAYER'));
      try {
        const code = this.games.verifyPlayer(identity.code, identity.playerId);
        socket.data = { code, playerId: identity.playerId } satisfies SocketIdentity;
        next();
      } catch (error) {
        next(new Error(errorCode(error)));
      }
    });
    this.subscription = this.events.updated$.subscribe((code) => void this.broadcast(code));
  }

  onModuleDestroy(): void {
    this.subscription?.unsubscribe();
  }

  handleConnection(client: Socket): void {
    const { code, playerId } = client.data as SocketIdentity;
    void client.join(room(code));
    this.games.onPlayerConnected(code, playerId);
    this.sendTo(client);
  }

  handleDisconnect(client: Socket): void {
    const identity = client.data as Partial<SocketIdentity>;
    if (identity.code && identity.playerId) {
      this.games.onPlayerDisconnected(identity.code, identity.playerId);
    }
  }

  private sendTo(client: Pick<Socket, 'data' | 'emit'>): void {
    const { code, playerId } = client.data as SocketIdentity;
    const view = this.games.viewFor(code, playerId);
    if (view) client.emit(GAME_UPDATED_EVENT, view);
  }

  private async broadcast(code: string): Promise<void> {
    try {
      const sockets = await this.server.in(room(code)).fetchSockets();
      sockets.forEach((socket) => this.sendTo(socket));
    } catch {
      // Si falla el envío, el cliente se resincroniza al reconectar.
    }
  }
}
