import type { IncomingMessage, ServerResponse } from 'node:http';
import { describe, expect, it } from 'vitest';
import { logLevelFor, requestIdFrom } from './logger.options';

const req = (headers: Record<string, string> = {}, url = '/'): IncomingMessage =>
  ({ headers, url }) as IncomingMessage;
const res = (statusCode: number): ServerResponse => ({ statusCode }) as ServerResponse;

describe('requestIdFrom', () => {
  it('reuses a well-formed caller request ID', () => {
    const id = '11111111-1111-4111-8111-111111111111';
    expect(requestIdFrom(req({ 'x-request-id': id }))).toBe(id);
  });

  it('replaces a malformed caller request ID', () => {
    const id = requestIdFrom(req({ 'x-request-id': 'bad id\ninjected: yes' }));
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('generates an ID when none is sent', () => {
    expect(requestIdFrom(req())).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe('logLevelFor', () => {
  it('silences successful probes, including with a query string', () => {
    expect(logLevelFor(req({}, '/healthz'), res(200), undefined)).toBe('silent');
    expect(logLevelFor(req({}, '/readyz?x=1'), res(200), undefined)).toBe('silent');
  });

  it('warns on failing probes', () => {
    expect(logLevelFor(req({}, '/readyz'), res(503), undefined)).toBe('warn');
  });

  it('maps other responses by status', () => {
    expect(logLevelFor(req({}, '/tasks'), res(200), undefined)).toBe('info');
    expect(logLevelFor(req({}, '/tasks'), res(404), undefined)).toBe('warn');
    expect(logLevelFor(req({}, '/tasks'), res(500), undefined)).toBe('error');
    expect(logLevelFor(req({}, '/tasks'), res(200), new Error('boom'))).toBe('error');
  });
});
