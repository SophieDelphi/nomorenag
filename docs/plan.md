# Build plan

Rolling plan: the next two weeks day by day, the rest by week. Budget is about 11 h/week (Mon–Fri 1 h, Sat 4 h, Sun 2 h).

## Week 1 — Foundations

- [x] Monorepo, NestJS scaffold, Postgres compose, Drizzle + first migration, `/healthz` + `/readyz`, pino + OTel, Vitest + Testcontainers
- [x] ADR-0001..0003
- [x] CI workflow
- [ ] `packages/contracts`: Task, Participant, Version schemas
- [ ] Migration: `tasks`, `task_participants`, `task_versions`, `events`
- [ ] DB constraints: status CHECK, `UNIQUE(task_id, version)`, FKs, append-only trigger on `events`

## Week 2 — State machine + approvals

- [ ] Pure domain state machine with exhaustive tests; create/propose endpoints
- [ ] Approve/edit with `expected_version` (409 on mismatch); editor auto-approves; agreement detection; events written in the same transaction
- [ ] Concurrency integration test (racing approvals and edits)
- [ ] Cancel + proposal TTL / `expired`
- [ ] Outbox table written in the same transaction
- [ ] Dev auth guard (dev only); `GET /tasks/:id` with history

## Roadmap

| Week  | Theme                                                                                        |
| ----- | -------------------------------------------------------------------------------------------- |
| 3     | Intake v0: hardcoded tier templates, manual phases, proposal payload                         |
| 4     | Auth (email OTP, JWT + refresh rotation), partner pairing                                    |
| 5     | LLM layer: provider interface, fake + Meta adapter, classification, schema validation, evals |
| 6     | LLM intake: generated questions, payload assembly, phase proposal                            |
| 7     | Tick: check-in scheduling, quiet hours, time zones, outbox dispatcher                        |
| 8     | Telegram adapter                                                                             |
| 9–10  | Expo app POC (Android)                                                                       |
| 11    | Terraform + AWS                                                                              |
| 12    | Deploy, second user                                                                          |
| 13–15 | Dogfood small, medium and large tasks; reevaluate                                            |

## State machine (target)

```mermaid
stateDiagram-v2
  [*] --> draft
  draft --> proposed: submit (v1)
  proposed --> proposed: edit (v+1, approvals reset, editor auto-approves)
  proposed --> agreed: all approved current_version
  agreed --> proposed: edit after agreement
  agreed --> in_progress
  in_progress --> stalled: missed check-ins
  stalled --> in_progress
  in_progress --> blocked
  blocked --> in_progress
  in_progress --> done
  proposed --> expired: no response by TTL
  draft --> cancelled
  proposed --> cancelled
  agreed --> cancelled
  in_progress --> cancelled
```
