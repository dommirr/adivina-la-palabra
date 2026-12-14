import { Injectable } from '@nestjs/common';

/** Cuenta los sockets conectados por jugador. */
@Injectable()
export class PresenceService {
  private readonly counts = new Map<string, number>();

  private key(code: string, playerId: string): string {
    return `${code}:${playerId}`;
  }

  connect(code: string, playerId: string): void {
    const key = this.key(code, playerId);
    this.counts.set(key, (this.counts.get(key) ?? 0) + 1);
  }

  /** Devuelve los sockets que le quedan al jugador. */
  disconnect(code: string, playerId: string): number {
    const key = this.key(code, playerId);
    const remaining = Math.max(0, (this.counts.get(key) ?? 0) - 1);
    if (remaining === 0) this.counts.delete(key);
    else this.counts.set(key, remaining);
    return remaining;
  }

  isConnected(code: string, playerId: string): boolean {
    return (this.counts.get(this.key(code, playerId)) ?? 0) > 0;
  }

  clearGame(code: string): void {
    for (const key of this.counts.keys()) {
      if (key.startsWith(`${code}:`)) this.counts.delete(key);
    }
  }
}
