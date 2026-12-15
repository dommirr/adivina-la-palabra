import { Module } from '@nestjs/common';
import { GameEvents } from './game-events.js';
import { GameRepository } from './game.repository.js';
import { GamesController } from './games.controller.js';
import { GamesExpiryService } from './games-expiry.service.js';
import { GamesGateway } from './games.gateway.js';
import { GamesService } from './games.service.js';
import { InMemoryGameRepository } from './in-memory-game.repository.js';
import { PresenceService } from './presence.service.js';
import { TurnPicker } from './turn-picker.js';

@Module({
  controllers: [GamesController],
  providers: [
    GamesService,
    GamesGateway,
    GamesExpiryService,
    GameEvents,
    PresenceService,
    TurnPicker,
    { provide: GameRepository, useClass: InMemoryGameRepository },
  ],
})
export class GamesModule {}
