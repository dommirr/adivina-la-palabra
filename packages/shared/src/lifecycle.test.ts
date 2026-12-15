import { describe, expect, it } from 'vitest';
import { isIdleExpired } from './lifecycle.js';

describe('isIdleExpired', () => {
  it.each(['preparing', 'playing', 'finished'] as const)('caduca en %s pasado el plazo', (status) => {
    expect(isIdleExpired({ status, lastActivityAt: 0 }, 1001, 1000)).toBe(true);
    expect(isIdleExpired({ status, lastActivityAt: 0 }, 1000, 1000)).toBe(false);
  });

  it.each(['waiting', 'ended'] as const)('no aplica en %s', (status) => {
    expect(isIdleExpired({ status, lastActivityAt: 0 }, 99999, 1000)).toBe(false);
  });
});
