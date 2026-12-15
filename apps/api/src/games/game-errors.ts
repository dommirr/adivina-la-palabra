import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import type { ChainError, GameErrorCode } from '@adivina/shared';

const MESSAGES: Record<GameErrorCode, string> = {
  GAME_NOT_FOUND: 'La partida no existe.',
  GAME_FULL: 'La partida ya está completa.',
  NICKNAME_TAKEN: 'Ese apodo ya está en uso en la partida.',
  NICKNAME_INVALID: 'El apodo debe tener entre 2 y 20 caracteres.',
  NOT_A_PLAYER: 'No perteneces a esta partida.',
  CHAIN_INVALID: 'Alguna palabra de la cadena no es válida.',
  CHAIN_ALREADY_CONFIRMED: 'Ya confirmaste tus palabras.',
  WRONG_PHASE: 'La partida no está en esa fase.',
  NOT_YOUR_TURN: 'No es tu turno.',
  STALE_MOVE: 'La jugada ya no está vigente.',
  GUESS_INVALID: 'El intento no es válido.',
  HINT_UNAVAILABLE: 'No se puede revelar la última letra.',
  REMATCH_UNAVAILABLE: 'No hay ninguna revancha que rechazar.',
};

/** Excepción nativa de Nest con el cuerpo `{ statusCode, error, message, code }`. */
export function gameError(code: GameErrorCode, details?: ChainError[]): HttpException {
  const body = { message: MESSAGES[code], code, ...(details ? { details } : {}) };
  switch (code) {
    case 'GAME_NOT_FOUND':
      return new NotFoundException({ statusCode: 404, error: 'Not Found', ...body });
    case 'NICKNAME_INVALID':
    case 'CHAIN_INVALID':
    case 'GUESS_INVALID':
      return new BadRequestException({ statusCode: 400, error: 'Bad Request', ...body });
    case 'NOT_A_PLAYER':
      return new ForbiddenException({ statusCode: 403, error: 'Forbidden', ...body });
    default:
      return new ConflictException({ statusCode: 409, error: 'Conflict', ...body });
  }
}
