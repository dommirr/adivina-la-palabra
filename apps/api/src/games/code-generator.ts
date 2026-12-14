import { randomInt } from 'node:crypto';
import { GAME_CODE_ALPHABET, GAME_CODE_LENGTH } from '@adivina/shared';

/** Genera un código legible y único; reintenta si ya existe. */
export function generateGameCode(exists: (code: string) => boolean): string {
  for (;;) {
    let code = '';
    for (let i = 0; i < GAME_CODE_LENGTH; i += 1) {
      code += GAME_CODE_ALPHABET[randomInt(GAME_CODE_ALPHABET.length)];
    }
    if (!exists(code)) return code;
  }
}
