import { ArrayMaxSize, IsArray, IsString } from 'class-validator';
import type { ConfirmChainRequest } from '@adivina/shared';
import { CHAIN_LENGTH } from '@adivina/shared';

/** Solo la forma; las palabras las valida `shared`. */
export class ConfirmChainDto implements ConfirmChainRequest {
  @IsArray()
  @ArrayMaxSize(CHAIN_LENGTH)
  @IsString({ each: true })
  words!: string[];
}
