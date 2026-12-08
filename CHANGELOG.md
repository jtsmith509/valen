# Changelog

## Unreleased

- Experimental ruleset `micro-straight@0.1.0` (keep straight at junctions) behind a `junctionDefault` rules
  field and a "Junctions" selector in the web prototype. Rulesets now carry a feature maturity.
- AI profiles gained `anticipationTicks` (reaction delay on queued turns). Existing profiles are unchanged (0).
- `pnpm sim:junction` experiment and a reusable worker-thread round robin (`packages/sim/src/round-robin.ts`).

- `@valen/sim`: designer simulation harness (paired seeds, swapped sides, worker threads) and the
  skill-vs-speed experiment (`pnpm sim:skill`). Results in `docs/experiments/`.

## 0.1.0 — Milestone 0 and 1 (2026-12-08)

- Monorepo (pnpm, TypeScript strict, Vite, React, Vitest, fast-check, Biome) and CI.
- Master specification, canonical rules, roadmap, status, known issues, decision records, agent instructions.
- `@valen/engine`: seeded symmetric board generator with validation; deterministic one-panel Arcade
  simulation (assisted sliding, buffered turns, simultaneous collision resolution, territory, scoring model A,
  sustained dominance, timer, resignation); replay recording and verification.
- `@valen/ai`: five difficulty levels that obey the same movement rules as players.
- `apps/web`: playable one-panel match against the AI with keyboard, swipe and on-screen controls.
