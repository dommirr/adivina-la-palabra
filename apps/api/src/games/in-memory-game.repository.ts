import { Injectable } from '@nestjs/common';
import type { Game } from '@adivina/shared';
import { GameRepository } from './game.repository.js';

@Injectable()
export class InMemoryGameRepository extends GameRepository {
  private readonly games = new Map<string, Game>();

  create(game: Game): void {
    this.games.set(game.code, game);
  }

  findByCode(code: string): Game | undefined {
    return this.games.get(code);
  }

  update(game: Game): void {
    this.games.set(game.code, game);
  }

  delete(code: string): void {
    this.games.delete(code);
  }

  listAll(): Game[] {
    return [...this.games.values()];
  }
}
