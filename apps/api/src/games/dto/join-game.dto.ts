import { IsOptional, IsString, Validate } from 'class-validator';
import type { JoinGameRequest } from '@adivina/shared';
import { IsNicknameConstraint } from './create-game.dto.js';

/** El apodo se exige al unirse; quien ya pertenece a la partida puede omitirlo. */
export class JoinGameDto implements Partial<JoinGameRequest> {
  @IsOptional()
  @IsString()
  @Validate(IsNicknameConstraint)
  nickname?: string;
}
