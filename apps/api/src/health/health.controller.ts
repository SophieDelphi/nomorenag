import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import type { HealthResponse } from '@nomorenag/contracts';
import { Pool } from 'pg';
import { DB_POOL } from '../db/database.module';

@Controller()
export class HealthController {
  constructor(@Inject(DB_POOL) private readonly pool: Pool) {}

  /** Liveness: the process is up. Never touches dependencies, so a DB outage doesn't trigger restarts. */
  @Get('healthz')
  liveness(): HealthResponse {
    return { status: 'ok' };
  }

  /** Readiness: the process can serve traffic. */
  @Get('readyz')
  async readiness(): Promise<HealthResponse> {
    try {
      await this.pool.query('select 1');
      return { status: 'ok', checks: { database: 'ok' } };
    } catch {
      const body: HealthResponse = { status: 'error', checks: { database: 'error' } };
      throw new ServiceUnavailableException(body);
    }
  }
}
