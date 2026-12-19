import { describe, expect, it } from 'vitest';
import { HealthResponse } from './health';

describe('HealthResponse', () => {
  it('accepts liveness and readiness shapes', () => {
    expect(HealthResponse.parse({ status: 'ok' })).toEqual({ status: 'ok' });
    expect(HealthResponse.parse({ status: 'error', checks: { database: 'error' } })).toEqual({
      status: 'error',
      checks: { database: 'error' },
    });
  });

  it('rejects unknown statuses', () => {
    expect(HealthResponse.safeParse({ status: 'degraded' }).success).toBe(false);
    expect(HealthResponse.safeParse({ status: 'ok', checks: { database: 'meh' } }).success).toBe(
      false,
    );
  });
});
