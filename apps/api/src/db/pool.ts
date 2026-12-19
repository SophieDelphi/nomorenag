import { Pool } from 'pg';

export interface PoolOptions {
  connectionString: string;
  connectTimeoutMs: number;
  max: number;
  onError?: (error: Error) => void;
}

export function createPool({
  connectionString,
  connectTimeoutMs,
  max,
  onError,
}: PoolOptions): Pool {
  const pool = new Pool({
    connectionString,
    max,
    connectionTimeoutMillis: connectTimeoutMs,
    idleTimeoutMillis: 30_000,
    application_name: 'nomorenag-api',
  });
  // An idle client losing its connection (DB restart, failover, Aurora pause) emits 'error'
  // on the pool. Without a listener Node treats it as unhandled and kills the process.
  pool.on('error', (error) => onError?.(error));
  return pool;
}
