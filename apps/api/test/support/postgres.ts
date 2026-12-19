import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { AppConfig } from '../../src/config/env';
import { runMigrations } from '../../src/db/migrate';

/** Same major version as docker-compose.yml and the planned RDS/Aurora engine. */
export const POSTGRES_IMAGE = 'postgres:17-alpine';

export async function startMigratedPostgres(): Promise<StartedPostgreSqlContainer> {
  const container = await new PostgreSqlContainer(POSTGRES_IMAGE).start();
  await runMigrations(container.getConnectionUri());
  return container;
}

export function testConfig(
  overrides: Partial<AppConfig> & Pick<AppConfig, 'DATABASE_URL'>,
): AppConfig {
  return {
    NODE_ENV: 'test',
    HOST: '127.0.0.1',
    PORT: 0,
    LOG_LEVEL: 'silent',
    DB_CONNECT_TIMEOUT_MS: 2_000,
    DB_POOL_MAX: 2,
    ...overrides,
  };
}
