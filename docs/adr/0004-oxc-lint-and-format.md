# ADR-0004: oxlint and oxfmt instead of ESLint and Prettier

- **Status:** Accepted
- **Date:** 2026-12-20

## Context

Lint and format run on every commit (lefthook pre-commit) and in CI. ESLint with typescript-eslint's type-checked rules and Prettier were the slowest part of the commit loop, and typescript-eslint pinned the repo to TypeScript `<6.1` (ADR-0001).

## Decision

- **Lint:** oxlint (`.oxlintrc.json`) with type-aware rules through `oxlint-tsgolint`.
  - Rule set mirrors what ESLint had: the `correctness` category (≈ `@eslint/js` recommended), typescript-eslint's `recommendedTypeChecked` rules by name, `no-unused-vars` with `^_` args ignored, and `react/rules-of-hooks` + `react/exhaustive-deps` for `apps/mobile`.
  - Type-aware rules are off for `*.mjs`, `*.mts` and `*.config.ts`, as `disableTypeChecked` did before.
  - `consistent-type-imports` stays off (Nest DI needs runtime imports; oxlint doesn't enable it by default).
- **Format:** oxfmt (`.oxfmtrc.json`), migrated from the Prettier config with `oxfmt --migrate=prettier`. Same options (single quotes, trailing commas, width 100) and the same ignores. It reformatted nothing in the existing code.
- `pnpm lint`, `pnpm format` and `pnpm format:check` keep their names, so CI and `pnpm verify` are unchanged.

## Consequences

- The whole repo lints (type-aware) in under a second and format-checks in about 0.1 s.
- The TypeScript 6.0 pin no longer has a linter reason; upgrading to TS 7 is now a separate decision.
- oxlint has no plugin ecosystem on ESLint's scale. If a rule we need is missing, we either live without it or run ESLint for that rule alone.
- oxfmt is pre-1.0; formatting may shift between minor versions. The version is pinned in the lockfile and upgrades come in their own PR.
- Suppression comments: `oxlint-disable` (oxlint also honors `eslint-disable`). The CLAUDE.md rule against unexplained suppressions applies to both.

## Alternatives considered

- **Biome:** one tool for both. Not chosen because oxlint can enable typescript-eslint's type-checked rules by their original names (including `no-floating-promises` and the `no-unsafe-*` family), so the rule set carried over one-for-one.
- **Keep ESLint, swap only Prettier:** keeps the slow half and the TypeScript pin.
