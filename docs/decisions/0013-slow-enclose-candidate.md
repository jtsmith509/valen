# 0013: Slower pieces with neutral enclosure as the next candidate

Date: 2026-12-09. Status: accepted (experimental rulesets only; defaults unchanged).

## Context

Hands-on play (Josh, 2026-12-09): slower pieces feel good; enclosure of neutral squares is better than enclosure
of any squares; open trails and supply lines (decision 0012) are not fun, even though the bots showed they reduce
the reflex edge. Josh chose to build on what is fun rather than pursue those rules further.

## Decision

1. Add `micro-slow-enclose@0.1.0` (240 ms per square + enclosure of up to 12 neutral squares) and
   `micro-slowqueue-enclose@0.1.0` (the same with the two-turn queue). Both are experimental and opt-in, listed
   right after the standard rules in the Rules menu.
2. Defaults do not change until hands-on play agrees.

## Consequences

- Simulation (docs/experiments/2026-12-slow-enclose.md): with the queue the combination keeps the reflex edge as
  low as slower pieces with the queue alone and keeps planning value; without the queue, enclosure brings part of
  the reflex race back on advanced and expert boards. `micro-slowqueue-enclose` is the leading candidate.
- The territory-weakness rules of decision 0012 stay available as experiments but are no longer being pursued.
