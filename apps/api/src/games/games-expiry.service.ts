import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { GamesService } from './games.service.js';

const SWEEP_INTERVAL_MS = 60_000;

/** Barrido periódico de partidas en espera que han caducado. */
@Injectable()
export class GamesExpiryService implements OnModuleInit, OnModuleDestroy {
  private timer?: NodeJS.Timeout;

  constructor(private readonly games: GamesService) {}

  onModuleInit(): void {
    this.timer = setInterval(() => this.games.sweepExpired(), SWEEP_INTERVAL_MS);
    this.timer.unref();
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
