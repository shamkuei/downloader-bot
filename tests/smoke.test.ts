import { describe, it, expect } from 'vitest';

/**
 * Pipeline smoke test: confirms Vitest + esbuild resolve and run TS from
 * `tests/`. Real tests land in later milestones (token, link-validation, …).
 */
describe('vitest pipeline', () => {
  it('runs typescript tests', () => {
    expect(1 + 1).toBe(2);
  });

  it('supports async', async () => {
    const value = await Promise.resolve('ok');
    expect(value).toBe('ok');
  });
});
