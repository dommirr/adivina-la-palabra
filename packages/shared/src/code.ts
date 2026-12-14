export const GAME_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const GAME_CODE_LENGTH = 6;

/** Mayúsculas y sin espacios ni guiones. */
export function normalizeCode(input: string): string {
  return input.replace(/[\s-]/g, '').toUpperCase();
}

export function isValidCode(code: string): boolean {
  if (code.length !== GAME_CODE_LENGTH) return false;
  return [...code].every((char) => GAME_CODE_ALPHABET.includes(char));
}
