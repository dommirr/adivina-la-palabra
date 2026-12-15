import { IsString, MaxLength } from 'class-validator';
import type { GuessRequest } from '@adivina/shared';
import { WORD_MAX_LENGTH } from '@adivina/shared';
import { MoveDto } from './move.dto.js';

export class GuessDto extends MoveDto implements GuessRequest {
  @IsString()
  @MaxLength(WORD_MAX_LENGTH * 2)
  guess!: string;
}
