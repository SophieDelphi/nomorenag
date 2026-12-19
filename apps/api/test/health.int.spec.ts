import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { HealthResponse } from '@nomorenag/contracts';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.factory';
import { startMigratedPostgres, testConfig } from './support/postgres';

describe('health endpoints', () => {
  let pg: StartedPostgreSqlContainer | undefined;
  let app: NestFastifyApplication | undefined;

  beforeAll(async () => {
    pg = await startMigratedPostgres();
    app = await createApp(testConfig({ DATABASE_URL: pg.getConnectionUri() }));
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app?.close();
    await pg?.stop();
  });

  it('GET /healthz is ok and echoes a request ID', async () => {
    const res = await app!.inject({ method: 'GET', url: '/healthz' });
    expect(res.statusCode).toBe(200);
    expect(HealthResponse.parse(res.json())).toEqual({ status: 'ok' });
    expect(res.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('GET /readyz is ok when the database is reachable', async () => {
    const res = await app!.inject({ method: 'GET', url: '/readyz' });
    expect(res.statusCode).toBe(200);
    expect(HealthResponse.parse(res.json())).toEqual({
      status: 'ok',
      checks: { database: 'ok' },
    });
  });

  // Keep last: stops the database for the rest of this file.
  it('GET /readyz is 503 but /healthz stays 200 when the database is down', async () => {
    await pg!.stop();
    pg = undefined;

    const ready = await app!.inject({ method: 'GET', url: '/readyz' });
    expect(ready.statusCode).toBe(503);
    expect(HealthResponse.parse(ready.json())).toEqual({
      status: 'error',
      checks: { database: 'error' },
    });

    const live = await app!.inject({ method: 'GET', url: '/healthz' });
    expect(live.statusCode).toBe(200);
  });
});
