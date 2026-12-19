import { describe, expect, it } from 'vitest';
import { ConfigError, loadConfig } from './env';

const DB = 'postgres://user:secret-pw@localhost:5432/app';

describe('loadConfig', () => {
  it('applies defaults when only DATABASE_URL is set', () => {
    expect(loadConfig({ DATABASE_URL: DB })).toEqual({
      NODE_ENV: 'development',
      HOST: '0.0.0.0',
      PORT: 3000,
      LOG_LEVEL: 'info',
      DATABASE_URL: DB,
      DB_CONNECT_TIMEOUT_MS: 5_000,
      DB_POOL_MAX: 10,
    });
  });

  it('coerces numeric strings', () => {
    const config = loadConfig({ DATABASE_URL: DB, PORT: '8080', DB_POOL_MAX: '3' });
    expect(config.PORT).toBe(8080);
    expect(config.DB_POOL_MAX).toBe(3);
  });

  it('rejects a missing DATABASE_URL', () => {
    expect(() => loadConfig({})).toThrow(ConfigError);
    expect(() => loadConfig({})).toThrow(/DATABASE_URL/);
  });

  it('rejects a non-postgres DATABASE_URL', () => {
    expect(() => loadConfig({ DATABASE_URL: 'mysql://localhost/app' })).toThrow(/DATABASE_URL/);
  });

  it('rejects an out-of-range PORT', () => {
    expect(() => loadConfig({ DATABASE_URL: DB, PORT: '70000' })).toThrow(/PORT/);
  });

  it('never includes values in the error message', () => {
    try {
      loadConfig({ DATABASE_URL: DB, PORT: 'not-a-number' });
      expect.unreachable();
    } catch (error) {
      expect(String(error)).not.toContain('secret-pw');
      expect(String(error)).not.toContain('not-a-number');
    }
  });
});
