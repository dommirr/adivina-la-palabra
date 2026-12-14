import { Injectable } from '@nestjs/common';
import { Subject } from 'rxjs';

/** Canal interno: el servicio publica cambios y la pasarela los reenvía. */
@Injectable()
export class GameEvents {
  readonly updated$ = new Subject<string>();

  emitUpdated(code: string): void {
    this.updated$.next(code);
  }
}
