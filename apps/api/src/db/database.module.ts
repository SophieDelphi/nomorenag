import { Global, Inject, Injectable, Logger, Module, OnApplicationShutdown } from '@nestjs/common';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';
import { createPool } from './pool';
import * as schema from './schema';

export const DB_POOL = Symbol('DB_POOL');
export const DB = Symbol('DB');
export type Database = NodePgDatabase<typeof schema>;

@Injectable()
class PoolLifecycle implements OnApplicationShutdown {
  constructor(@Inject(DB_POOL) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}

@Global()
@Module({
  providers: [
    {
      provide: DB_POOL,
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig): Pool => {
        const logger = new Logger('DatabasePool');
        return createPool({
          connectionString: config.DATABASE_URL,
          connectTimeoutMs: config.DB_CONNECT_TIMEOUT_MS,
          max: config.DB_POOL_MAX,
          onError: (error) => logger.error({ err: error }, 'idle database client error'),
        });
      },
    },
    {
      provide: DB,
      inject: [DB_POOL],
      useFactory: (pool: Pool): Database => drizzle(pool, { schema }),
    },
    PoolLifecycle,
  ],
  exports: [DB_POOL, DB],
})
export class DatabaseModule {}
