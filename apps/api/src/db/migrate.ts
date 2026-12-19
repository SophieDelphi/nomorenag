import path from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { createPool } from './pool';

/** apps/api/drizzle — same relative location from src/db (tests, dev) and dist/db (built). */
export const MIGRATIONS_FOLDER = path.resolve(__dirname, '../../drizzle');

export async function runMigrations(databaseUrl: string): Promise<void> {
  const pool = createPool({ connectionString: databaseUrl, connectTimeoutMs: 10_000, max: 1 });
  try {
    await migrate(drizzle(pool), { migrationsFolder: MIGRATIONS_FOLDER });
  } finally {
    await pool.end();
  }
}
