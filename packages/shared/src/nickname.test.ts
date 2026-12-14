import { describe, expect, it } from 'vitest';
import { normalizeNickname, validateNickname } from './nickname.js';

describe('validateNickname', () => {
  it('acepta entre 2 y 20 caracteres visibles', () => {
    expect(validateNickname('Ana')).toEqual({ ok: true, nickname: 'Ana' });
    expect(validateNickname('ab').ok).toBe(true);
    expect(validateNickname('a'.repeat(20)).ok).toBe(true);
  });

  it('recorta espacios antes de validar', () => {
    expect(validateNickname('  Ana  ')).toEqual({ ok: true, nickname: 'Ana' });
    expect(validateNickname(' a ')).toEqual({ ok: false, reason: 'too_short' });
  });

  it('rechaza vacío, 1 carácter y más de 20', () => {
    expect(validateNickname('')).toEqual({ ok: false, reason: 'too_short' });
    expect(validateNickname('a')).toEqual({ ok: false, reason: 'too_short' });
    expect(validateNickname('a'.repeat(21))).toEqual({ ok: false, reason: 'too_long' });
  });

  it('cuenta emojis y caracteres combinados como uno solo', () => {
    expect(validateNickname('👨‍👩‍👧').ok).toBe(false);
    expect(validateNickname('👨‍👩‍👧👍').ok).toBe(true);
    expect(validateNickname('ée').ok).toBe(true);
    expect(validateNickname('😀'.repeat(20)).ok).toBe(true);
    expect(validateNickname('😀'.repeat(21)).ok).toBe(false);
  });

  it('rechaza caracteres invisibles que simularían un apodo vacío o largo', () => {
    expect(validateNickname('\u200b\u200b')).toEqual({ ok: false, reason: 'invalid_chars' });
    expect(validateNickname('An\u202ea')).toEqual({ ok: false, reason: 'invalid_chars' });
    expect(validateNickname('\u3164\u3164')).toEqual({ ok: false, reason: 'invalid_chars' });
  });

  it('rechaza caracteres de control', () => {
    expect(validateNickname('An\u0000a')).toEqual({ ok: false, reason: 'invalid_chars' });
    expect(validateNickname('An\na')).toEqual({ ok: false, reason: 'invalid_chars' });
  });
});

describe('normalizeNickname', () => {
  it('ignora mayúsculas, tildes y espacios en los extremos', () => {
    expect(normalizeNickname('  ÁNA ')).toBe('ana');
    expect(normalizeNickname('Ana')).toBe(normalizeNickname('ána'));
  });
});
