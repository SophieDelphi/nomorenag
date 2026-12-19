import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Params } from 'nestjs-pino';
import type { LevelWithSilent } from 'pino';
import type { AppConfig } from '../config/env';

export const REQUEST_ID_HEADER = 'x-request-id';
const PROBE_PATHS = new Set(['/healthz', '/readyz']);
const SAFE_REQUEST_ID = /^[A-Za-z0-9._-]{1,128}$/;

/**
 * Fastify's genReqId. Reuses a caller's x-request-id only if it is a plain token,
 * so logs stay free of injected junk; otherwise generates a UUID.
 */
export function requestIdFrom(req: IncomingMessage): string {
  const incoming = req.headers[REQUEST_ID_HEADER];
  return typeof incoming === 'string' && SAFE_REQUEST_ID.test(incoming) ? incoming : randomUUID();
}

/** Successful health probes are silent; failing probes are warnings, not errors. */
export function logLevelFor(
  req: IncomingMessage,
  res: ServerResponse,
  err: Error | undefined,
): LevelWithSilent {
  const isProbe = PROBE_PATHS.has((req.url ?? '').split('?')[0] ?? '');
  if (isProbe) return res.statusCode < 500 && !err ? 'silent' : 'warn';
  if (err || res.statusCode >= 500) return 'error';
  if (res.statusCode >= 400) return 'warn';
  return 'info';
}

export function buildLoggerParams(config: AppConfig): Params {
  return {
    pinoHttp: {
      level: config.LOG_LEVEL,
      // Fastify assigns req.id via requestIdFrom (see app.factory.ts); pino-http reuses it.
      customLogLevel: logLevelFor,
      redact: {
        paths: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
        censor: '[redacted]',
      },
      // Human-readable locally; JSON everywhere else (CloudWatch, CI).
      ...(config.NODE_ENV === 'development'
        ? { transport: { target: 'pino-pretty', options: { singleLine: true } } }
        : {}),
    },
  };
}
