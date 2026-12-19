# ADR-0003: Scheduled work via an idempotent tick; side effects via a transactional outbox

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

The system has time-driven work (check-ins, proposal expiry) and side effects (chat posts, push notifications). The deployment target may scale to zero, so nothing can depend on a process staying alive.

## Decision

**Tick.** A single `tick` operation, triggerable over HTTP (authenticated) and from the CLI, does three things in turn:

1. Claims due rows with `SELECT … FOR UPDATE SKIP LOCKED LIMIT n`.
2. Processes them: sends due check-ins, expires stale proposals, dispatches the outbox.
3. Commits per batch.

Locally a cron or a dev timer calls it; in AWS, EventBridge Scheduler does. Running it twice concurrently is safe.

**Outbox.** Any state change that needs a notification writes an `outbox` row **in the same transaction**. The dispatcher (part of tick) sends the message, records the provider's message ID, and retries with backoff. Each row has an idempotency key, so a retry never double-posts.

## Consequences

- No Redis, no queue service, no always-on worker.
- Delivery latency equals the tick interval (target ≤ 1 minute), which is acceptable for this product.
- Delivery is at-least-once, so channel adapters must dedupe on the idempotency key where the provider allows it.

## Alternatives considered

- **pg-boss / BullMQ:** need a long-running worker, which conflicts with scale-to-zero.
- **SQS + Lambda:** more infrastructure; revisit if volume ever demands it.
