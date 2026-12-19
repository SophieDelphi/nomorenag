import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { users } from '../src/db/schema';
import { startMigratedPostgres } from './support/postgres';

const USER_ID = '11111111-1111-4111-8111-111111111111';

/** Postgres error code, unwrapping drizzle's query error if present. */
function pgCode(error: unknown): string | undefined {
  const candidate = (error as { cause?: { code?: string }; code?: string }) ?? {};
  return candidate.cause?.code ?? candidate.code;
}

describe('users table constraints (enforced by Postgres, not just code)', () => {
  let pg: StartedPostgreSqlContainer;
  let pool: Pool;
  let db: ReturnType<typeof drizzle>;

  beforeAll(async () => {
    pg = await startMigratedPostgres();
    pool = new Pool({ connectionString: pg.getConnectionUri(), max: 2 });
    db = drizzle(pool);
  });

  afterAll(async () => {
    await pool?.end();
    await pg?.stop();
  });

  beforeEach(async () => {
    await pool.query('truncate users');
  });

  it('inserts a valid user with generated defaults', async () => {
    const [row] = await db
      .insert(users)
      .values({ id: USER_ID, email: 'dan@example.com', displayName: 'Dan' })
      .returning();
    expect(row).toMatchObject({ id: USER_ID, email: 'dan@example.com', displayName: 'Dan' });
    expect(row?.createdAt).toBeInstanceOf(Date);
  });

  it('rejects emails that differ only by case', async () => {
    await db.insert(users).values({ email: 'Dan@Example.com', displayName: 'Dan' });
    const error = await db
      .insert(users)
      .values({ email: 'dan@example.com', displayName: 'Dan again' })
      .then(() => undefined)
      .catch((e: unknown) => e);
    expect(pgCode(error)).toBe('23505'); // unique_violation
  });

  it.each([
    ['malformed email', { email: 'not-an-email', displayName: 'Dan' }],
    ['blank display name', { email: 'dan@example.com', displayName: '   ' }],
  ])('rejects %s', async (_label, values) => {
    const error = await db
      .insert(users)
      .values(values)
      .then(() => undefined)
      .catch((e: unknown) => e);
    expect(pgCode(error)).toBe('23514'); // check_violation
  });
});
