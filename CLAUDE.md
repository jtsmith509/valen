# CLAUDE.md

Valen is an original competitive territorial strategy game. Full design intent: `docs/game-design.md`.
Implemented rules (authoritative over the spec where they differ): `docs/canonical-rules.md`.
Workflow rules: `docs/development-workflow.md`. Current progress: `docs/implementation-status.md`.

## Commands

- `pnpm install` — install (pnpm 10, Node 22+)
- `pnpm dev` — run the web app (Vite) at http://localhost:5173
- `pnpm test` — Vitest (engine, generator, AI, replay, property tests)
- `pnpm typecheck` / `pnpm lint` (Biome) / `pnpm build`
- `pnpm check` — everything CI runs; run it before every commit

## Layout

- `packages/engine` — deterministic rules: board model, generator, Arcade/Micro simulation, rulesets, replay.
  No DOM, no rendering, no `Math.random`, no wall-clock time. Use `createRng(seed)`.
- `packages/ai` — opponent AI. Must only emit the same `Command`s a human can.
- `packages/rating` — rating math, titles, records (pure). Practice ratings vs the AI live in `apps/web/src/rating`.
- `packages/sim` — designer simulation harness (Node, worker threads). Experiments write to `docs/experiments/`.
- `apps/web` — React + Canvas 2D client. Renders authoritative state; never implements rules.

## Rules for changes

- Engine changes need tests. Keep the mirrored-fairness and invariant property tests passing.
- Never mutate a published ruleset version in `packages/engine/src/rules.ts`; add a new version.
- Gameplay-affecting experiments go behind a flag or a new ruleset version.
- Record notable design/architecture choices in `docs/decisions/` and update `docs/implementation-status.md`,
  `docs/known-issues.md` and `CHANGELOG.md` with each milestone.
- Branding lives in `apps/web/src/brand.ts`; visual tokens in `apps/web/src/theme.ts`.
- Every PR: green CI, then comment `@codex review`, address findings, then ask Josh to approve the merge;
  merge it yourself only after his yes.
- Feature branches and PRs for milestones; never force-push `main`; no license file; no public deploys other than the approved dev site (`docs/deployment.md`);
  no references to the project's original creative inspiration.
