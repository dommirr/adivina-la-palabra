import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import type { GameErrorCode } from '@adivina/shared';

const MESSAGES: Record<GameErrorCode, string> = {
  GAME_NOT_FOUND: 'La partida no existe.',
  GAME_FULL: 'La partida ya está completa.',
  NICKNAME_TAKEN: 'Ese apodo ya está en uso en la partida.',
  NICKNAME_INVALID: 'El apodo debe tener entre 2 y 20 caracteres.',
  NOT_A_PLAYER: 'No perteneces a esta partida.',
};

/** Excepción nativa de Nest con el cuerpo `{ statusCode, error, message, code }`. */
export function gameError(code: GameErrorCode): HttpException {
  const message = MESSAGES[code];
  switch (code) {
    case 'GAME_NOT_FOUND':
      return new NotFoundException({ statusCode: 404, error: 'Not Found', message, code });
    case 'GAME_FULL':
    case 'NICKNAME_TAKEN':
      return new ConflictException({ statusCode: 409, error: 'Conflict', message, code });
    case 'NICKNAME_INVALID':
      return new BadRequestException({ statusCode: 400, error: 'Bad Request', message, code });
    case 'NOT_A_PLAYER':
      return new ForbiddenException({ statusCode: 403, error: 'Forbidden', message, code });
  }
}
