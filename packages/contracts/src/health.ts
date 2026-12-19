import { z } from 'zod';

export const CheckStatus = z.enum(['ok', 'error']);
export type CheckStatus = z.infer<typeof CheckStatus>;

/** Response body of GET /healthz (liveness) and GET /readyz (readiness). */
export const HealthResponse = z.object({
  status: CheckStatus,
  checks: z.record(z.string(), CheckStatus).optional(),
});
export type HealthResponse = z.infer<typeof HealthResponse>;
