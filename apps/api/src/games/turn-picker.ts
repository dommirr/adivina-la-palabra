import { randomInt } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { PlayerRole } from '@adivina/shared';

/** Azar del sorteo inicial, aislado para poder fijarlo en las pruebas. */
@Injectable()
export class TurnPicker {
  pick(): PlayerRole {
    return randomInt(2) === 0 ? 'creator' : 'guest';
  }
}
