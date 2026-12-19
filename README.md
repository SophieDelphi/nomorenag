# No More Nag

Two people agree on a task without negotiating how to do it. An AI asks the questions that _this kind_ of task needs: a grocery run gets one question, building a shed gets a kickoff. Both people approve the same version, the agreement is mirrored to a shared chat, and check-ins keep it moving over days or weeks.

> Status: early development. Portfolio project; see [`docs/plan.md`](docs/plan.md).

## Architecture

```mermaid
flowchart LR
  M[Expo app] -->|HTTPS| API[NestJS API]
  TG[Telegram] -->|webhook| API
  SCH[Scheduler] -->|tick| API
  API --> PG[(Postgres)]
  API -->|LlmProvider| LLM[Model API]
  API -->|outbox| TG
  API -->|outbox| PUSH[Expo Push]
```

Decisions are recorded in [`docs/adr`](docs/adr).

## Quick start

Prerequisites: [mise](https://mise.jdx.dev) and a Docker-compatible runtime (OrbStack, colima, Docker Desktop).

```bash
mise install                      # node 24 + pnpm, as pinned in mise.toml
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm infra:up                     # Postgres 17 + Jaeger
pnpm db:migrate
pnpm dev                          # http://localhost:3000/healthz
```

- Traces: http://localhost:16686 (service `nomorenag-api`)
- Readiness (checks the DB): http://localhost:3000/readyz

## Checks

```bash
pnpm verify      # format, lint, typecheck, build, unit tests
pnpm test:int    # integration tests against a throwaway Postgres (Testcontainers)
```

## Layout

```
apps/api            NestJS API (Fastify, Drizzle, pino, OpenTelemetry)
apps/mobile         Expo app (planned)
packages/contracts  zod schemas shared by api and mobile
docs/adr            architecture decision records
```
