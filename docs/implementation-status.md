# Implementation status

Last updated: 2026-12-08 (Milestone 1).

## Implemented and tested

| Area | Where | Tests |
| --- | --- | --- |
| Seeded RNG, direction masks, board model, BFS/bridge analysis, validation | `packages/engine/src/{rng,directions,board}.ts` | `generator.test.ts` |
| Procedural board generator: symmetric, connected, braided, 3 complexity levels, retries deterministic | `packages/engine/src/generator.ts` | property test over 300 random seeds |
| Ruleset registry (`micro@0.1.0`) | `packages/engine/src/rules.ts` | |
| Arcade one-panel simulation: commands, assisted sliding, input buffer, reversal, collisions, territory, scoring model A, dominance, timer, resignation | `packages/engine/src/arcade.ts` | `arcade.test.ts` incl. mirrored-fairness and invariant property tests |
| Deterministic replay recording, re-simulation, verification, seek to tick | `packages/engine/src/replay.ts` | `replay.test.ts` |
| AI opponent, 5 difficulty levels (beginner → expert), segment look-ahead planning, collision memory | `packages/ai/src/index.ts` | `ai.test.ts` (legality, strength ordering, determinism) |
| Web client: canvas renderer with interpolation, claim ripples, keyboard/swipe/on-screen controls, HUD, dominance meter, countdown, pause, rematch, new board, difficulty and board selectors, reduced effects, shareable seed URLs | `apps/web` | manual + scripted browser check (not yet in CI) |
| Simulation harness: paired seeds, swapped sides, parallel workers, score/CI/Elo summaries; skill-vs-speed experiment | `packages/sim` | `harness.test.ts` |
| CI: install, typecheck, lint, tests, build | `.github/workflows/ci.yml` | |

Test count: 49 passing (`pnpm test`).

Experiments: see `docs/experiments/` (skill vs speed; junction rule).

Experimental rulesets: `micro-straight@0.1.0` (opt-in in the web prototype).

## Measured AI ladder (16 games per pairing, paired seeds, swapped sides)

Win share of the row profile: novice beats beginner 100%; intermediate beats novice 100%;
advanced beats intermediate 84%; expert beats advanced 78%. Mirror matches are 50% by construction.

## Not implemented yet

Everything from Milestone 2 onward (see `docs/roadmap.md`), including: three panels, gateways, multiple pieces,
deployment, capture, scoring model B, Standard ruleset, audio, tutorials, accounts, networking, ratings,
competitions, organizations, hardware adapters, 3D/spatial rendering.

## Playtesting questions for Milestone 1

1. Is one-piece, one-panel Arcade fun for a full two minutes? When does it get boring?
2. Does stopping at junctions feel like meaningful decisions or like friction? Is queueing turns intuitive?
3. Is 120 ms per square the right speed? Too twitchy or too slow?
4. Can territory be defended at all, or is it pure racing? Does chasing the opponent's trail dominate?
5. Which board complexity feels best? Do beginner boards read clearly?
6. Which AI level is a fair match for a new player? For you after ten games?
7. Is the 58/64 dominance win ever reachable against a competent opponent? Should it be?
