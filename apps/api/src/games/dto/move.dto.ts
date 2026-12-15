import { IsInt, Min } from 'class-validator';
import type { MoveRequest } from '@adivina/shared';

export class MoveDto implements MoveRequest {
  @IsInt()
  @Min(0)
  moveCount!: number;
}
