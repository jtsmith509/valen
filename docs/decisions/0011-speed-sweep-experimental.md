# 0011: Speed sweep rulesets as experiments

Date: 2026-12-09. Status: accepted (experimental rulesets only; nothing adopted).

## Context

Slower pieces cut the reflex edge (decision 0008) and Josh found them good to play, especially at the easier
levels (slower pieces are now the default against Beginner and Novice, decision 0010). Faster pieces are likely
more exciting, so the question was whether an in-between speed keeps the benefit, whether the two-turn queue
helps slower pieces, and whether a speed that rises by plateau (Josh's idea) works.

## Decision

1. Add experimental `micro-pace160/180/200@0.1.0`, `micro-slowqueue@0.1.0` and `micro-ramp@0.1.0`.
2. Add an optional ruleset field `plateauTraversalTicks` (ticks per square for each plateau). The engine and AI
   read the current speed through `traversalTicksNow`. It is part of the canonical state only when present.
3. `make-fixtures` now keeps existing pinned replays byte for byte and only adds replays for new rulesets.

## Consequences

- Results (docs/experiments/2026-12-speed-sweep.md): no gentle middle speed; slower pieces with the two-turn
  queue are the most robust option; the ramp brings the reflex race back. Defaults are unchanged.
