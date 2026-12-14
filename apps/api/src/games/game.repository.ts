import type { Game } from '@adivina/shared';

/**
 * Almacén de partidas. Cualquier implementación futura (persistente) debe
 * ofrecer escrituras atómicas condicionadas (compare-and-set) para mantener
 * la regla de máximo 2 jugadores bajo concurrencia.
 */
export abstract class GameRepository {
  abstract create(game: Game): void;
  abstract findByCode(code: string): Game | undefined;
  abstract update(game: Game): void;
  abstract delete(code: string): void;
  abstract listAll(): Game[];
}
