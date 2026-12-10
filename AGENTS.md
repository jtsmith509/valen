# AGENTS.md

Instructions for any coding agent (Codex, Claude Code, others) working in this repository.

## Start here

1. `docs/implementation-status.md` — what exists today and what is next.
2. `docs/canonical-rules.md` — the rules as implemented. If code and this file disagree, that is a bug.
3. `docs/game-design.md` — the full product specification (long; design intent, not current state).
4. `docs/known-issues.md` and `docs/decisions/` — open problems and why things are the way they are.
5. `docs/development-workflow.md` — branching, CI, reporting and IP rules.

## Setup and verification

```sh
pnpm install
pnpm check   # typecheck + lint + tests + build (same as CI)
pnpm dev     # play locally
pnpm sim:skill 100 advanced   # skill-vs-speed simulation
pnpm sim:junction 100 advanced --slow   # junction-rule comparison
pnpm sim:antisnowball 100 advanced     # anti-snowball rules comparison
pnpm sim:density 150 advanced          # decision-density rules comparison
pnpm sim:styles 40 hubs --chase       # attack and defence styles (decision 0014)
```

## Architecture in one paragraph

A pnpm TypeScript monorepo. `@valen/engine` is a pure, deterministic fixed-timestep simulation (20 ms ticks)
with a seeded RNG, serializable state and replayable input logs. `@valen/ai` produces normalized commands
under the same constraints as humans. `@valen/coach` (reach map, option forecasts, lessons) builds on both. `apps/web` is a Vite + React client that drives the simulation,
renders it on a 2D canvas and maps keyboard, swipe and on-screen controls to engine commands. There is no
server yet; multiplayer is Milestone 6.

## Conventions

- TypeScript strict mode, Biome formatting (2 spaces, 120 columns). Run `pnpm lint:fix`.
- Engine code: no DOM, no `Math.random`, no `Date.now`. Illegal commands are ignored without mutating state.
- Both players' commands for a tick are applied before movement is resolved from a shared snapshot.
  Never introduce processing-order advantages. The mirrored-fairness property tests guard this: two
  independent command schedules (moves, stops, resignations) are played, then replayed with the players
  swapped and the panel rotated 180 degrees, and every state field must mirror on every tick, including
  full-length matches and collision-heavy panels. An AI-level mirror test does the same for the opponent AI.
- Add a test for every rule change. Keep property tests fast (avoid `expect` inside hot loops).
- Every PR is reviewed by Codex (`@codex review`) before the owner approves a merge. Reviewers: focus on
  rule correctness, determinism, fairness between players, and test coverage.
- Full milestone-level reviews use the standard prompt in `docs/reviews/codex-review-prompt.md`; each review
  and its response is saved in `docs/reviews/`.
- Small, descriptive commits on feature branches. Update docs and `CHANGELOG.md` with behaviour changes.
- Do not add a license, deploy publicly (except the approved dev site, `docs/deployment.md`), commit secrets, or add third-party assets. The one approved exception is the Barlow Semi Condensed
  SemiBold font (SIL Open Font License, via `@fontsource`), approved by Josh on 2026-12-10 (decision 0023).

## Playing the game

To play Valen turn by turn (playtests, rules feedback), see `docs/agents/play-valen.md` (`pnpm agent`).
