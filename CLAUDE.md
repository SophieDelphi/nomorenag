# No More Nag — agent guide

Two people agree on a task. The AI asks the questions that kind of task needs, both people approve the same version, the agreement is mirrored to a shared chat (Telegram first), and scheduled check-ins keep it moving.

Portfolio project, built to production standards, with near-zero running cost. Solo maintainer.

## Repo layout

| Path                 | What                                                                                                            |
| -------------------- | --------------------------------------------------------------------------------------------------------------- |
| `apps/api`           | NestJS 12 on Fastify, Postgres via Drizzle, pino, OpenTelemetry. CommonJS (see ADR-0001).                       |
| `apps/mobile`        | Expo / React Native (not started)                                                                               |
| `packages/contracts` | zod schemas shared by api and mobile. Source is consumed directly via the `@nomorenag/source` export condition. |
| `docs/adr`           | Architecture decision records. Read before changing anything they cover.                                        |

## Commands

```bash
pnpm install
pnpm infra:up                 # Postgres 17 + Jaeger
pnpm db:migrate               # apply migrations to local DB
pnpm dev                      # api on :3000 (watch mode)
pnpm verify                   # format, lint, typecheck, build, unit tests — run before every commit
pnpm test:int                 # integration tests (Testcontainers; needs Docker)
pnpm db:generate --name <x>   # after editing apps/api/src/db/schema.ts
```

## Rules

- **Run `pnpm verify` and `pnpm test:int` before saying work is done.** Paste failures; don't summarize them away.
- **Fix the root cause.** No `eslint-disable`, `@ts-expect-error`, `.skip`, or retries-until-green without a comment explaining why and a linked issue.
- **Migrations:** change `schema.ts`, then `pnpm db:generate --name <what_changed>`. Never hand-edit or delete a migration that has been committed. Add a new one.
- **DB is the source of truth.** Chat channels and push notifications are mirrors, written through the transactional outbox (ADR-0003). Never send a message inside a request handler.
- **Constraints live in Postgres** (CHECK, UNIQUE, FK) as well as in code. Integration tests prove them.
- **Config** comes only from `apps/api/src/config/env.ts` (zod-validated). No `process.env` reads elsewhere — except `src/instrumentation.ts` (loads before config by design) and `drizzle.config.ts`.
- **Nest DI:** import injected classes as values, not `import type`; decorator metadata needs the runtime reference.
- **Tests:** use obviously-fake UUIDs (`11111111-1111-4111-8111-111111111111`), never random-looking ones. Unit tests sit next to source as `*.spec.ts`; integration tests go in `apps/api/test/*.int.spec.ts`.
- **Secrets:** never read or write `.env` files. Use `.env.example` for new keys.
- **Commits:** Conventional Commits (`feat(api): …`, `fix(contracts): …`). Small PRs, one concern each.
- **New architectural decisions** get an ADR in `docs/adr/` (copy `0000-template.md`).

## Current plan

Week-by-week plan: see `docs/plan.md`. Work only on the current week's items unless asked.
