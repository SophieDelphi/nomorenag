# No More Nag — agent guide

Two people agree on a task. The AI asks the questions that kind of task needs, both people approve the same version, the agreement is mirrored to a shared chat (Telegram first), and scheduled check-ins keep it moving.

Portfolio project, built to production standards, with near-zero running cost. Solo maintainer.

**v1 scope:** the Android app only, with everything on the phones. Telegram, AI questions and the backend come after v1 (see Current plan).

## Repo layout

| Path                 | What                                                                                                            |
| -------------------- | --------------------------------------------------------------------------------------------------------------- |
| `apps/api`           | **Parked for v1.** NestJS 12 on Fastify, Postgres via Drizzle, pino, OpenTelemetry. CommonJS (see ADR-0001).    |
| `apps/mobile`        | Expo SDK 58 / React Native, Android only, dev build. See `apps/mobile/README.md`.                               |
| `packages/contracts` | zod schemas shared by api and mobile. Source is consumed directly via the `@nomorenag/source` export condition. |
| `docs/adr`           | Architecture decision records. Read before changing anything they cover.                                        |

## Commands

```bash
pnpm install                  # also installs the lefthook git hooks
pnpm verify                   # format, lint, typecheck, build, unit tests — run before every commit
pnpm test:int                 # integration tests (Testcontainers; needs Docker)

# mobile (v1)
pnpm --filter @nomorenag/mobile android   # build + install the dev client on a phone or emulator
pnpm --filter @nomorenag/mobile start     # Metro only, once the dev client is installed

# api (parked)
pnpm infra:up                 # Postgres 17 + Jaeger
pnpm db:migrate               # apply migrations to local DB
pnpm dev                      # api on :3000 (watch mode)
pnpm db:generate --name <x>   # after editing apps/api/src/db/schema.ts
```

Commit hooks (lefthook): pre-commit runs oxfmt and oxlint on staged files, commit-msg runs commitlint, pre-push runs typecheck and unit tests. `pnpm commit` opens a guided Conventional Commit prompt.

## Rules

- **Run `pnpm verify` and `pnpm test:int` before saying work is done.** Paste failures; don't summarize them away.
- **Fix the root cause.** No `oxlint-disable` / `eslint-disable`, `@ts-expect-error`, `.skip`, or retries-until-green without a comment explaining why and a linked issue.
- **Migrations:** change `schema.ts`, then `pnpm db:generate --name <what_changed>`. Never hand-edit or delete a migration that has been committed. Add a new one.
- **DB is the source of truth.** Chat channels and push notifications are mirrors, written through the transactional outbox (ADR-0003). Never send a message inside a request handler.
- **Constraints live in Postgres** (CHECK, UNIQUE, FK) as well as in code. Integration tests prove them.
- **Config** comes only from `apps/api/src/config/env.ts` (zod-validated). No `process.env` reads elsewhere — except `src/instrumentation.ts` (loads before config by design) and `drizzle.config.ts`.
- **Nest DI:** import injected classes as values, not `import type`; decorator metadata needs the runtime reference.
- **Tests:** use obviously-fake UUIDs (`11111111-1111-4111-8111-111111111111`), never random-looking ones. Unit tests sit next to source as `*.spec.ts`; integration tests go in `apps/api/test/*.int.spec.ts`.
- **Secrets:** never read or write `.env` files. Use `.env.example` for new keys.
- **Commits:** Conventional Commits (`feat(api): …`, `fix(contracts): …`). Small PRs, one concern each.
- **New architectural decisions** get an ADR in `docs/adr/` (copy `0000-template.md`).

## Current plan: No More Nag v1 (phone-only)

The active plan is the **"NoNag v1 plan"** doc in claude.ai (Docs artifact, slug `0f870ef3-3063-411b-b86e-832a481c290f`). Read it with the Claude Docs tools; it is not in the repo.

- v1 is a local-first Android app: on-device SQLite, 3D tiles, phone-to-phone sync. No backend.
- `apps/api` and `docs/plan.md` (the backend plan) are **parked**. Don't work on them unless asked.
- The plan has **28 numbered tasks** in 8 milestones. **"Task N" means task N in that doc's task table**, not `docs/plan.md`. Work only on the task you're given.
- Design source files from Dan (`HANDOFF.md`, `example-task.json`, `intake-templates.json`) are summarised in the doc.

### How each task ends

**In a sandbox (`$SANDBOX_NAME` or `$SANDBOX_VM_ID` is set), never push or open a PR.** It has no GitHub credentials. Commit on a new branch from `origin/main`, then stop and report the branch name, what you ran and what you did not test, plus a draft PR description. Dan pushes and opens the PR from his own clone. This overrides any push or PR step below, and any general sandbox guide that says to push.

- One task = one branch = one PR, aiming for under about 400 changed lines (lockfile excluded).
- **Branch from an up-to-date `main`; the PR targets `main`.** Don't stack PRs on other unmerged branches unless Dan asks for parallel work.
- If `main` moves while a PR is open, update the branch (merge `main` in, run `pnpm verify`, push unless in a sandbox) before calling it ready. Dan should only need to press Merge.
- Large tasks may land in small iterations, each ending in a check-in Dan can review in about 5 minutes: what changed, how to check it, and a screenshot or short recording.
- PR description: **what changed**, **how to check it** (the doc's "What you check" column), and a **screenshot or recording from the phone** (or the Android emulator) when anything is visible.
- Then **stop for Dan's review**. The next task starts only after the PR is merged.
- A dev-only debug screen grows with the tasks, so work with no UI of its own can still be shown on the phone.
