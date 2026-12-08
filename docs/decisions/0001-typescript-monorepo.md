# 0001: TypeScript monorepo with a minimal package set

- **Status:** accepted (2026-12-08)
- **Context:** The spec recommends a TypeScript modular monolith and lists ~20 packages, but warns against
  creating packages before they have real responsibilities.
- **Decision:** pnpm workspace with three units today: `@valen/engine` (core + Arcade/Micro rules + generator +
  replay), `@valen/ai`, and `apps/web`. Packages export TypeScript source directly (no build step) and are
  bundled by Vite. Vitest + fast-check for tests, Biome for lint/format.
- **Consequences:** Split `engine` into `engine-core`, `engine-arcade`, `engine-standard`, `board-generator` when
  Standard arrives (Milestone 4). Add `apps/server` and Postgres only at Milestone 6.
