# 0012: Territory-weakness rules as experiments

Date: 2026-12-09. Status: accepted (experimental rulesets only; nothing adopted).

## Context

After hands-on play Josh found an important aspect missing: aggressive expansion should create openings or
weaknesses for the opponent, a tension between grabbing territory and staying safe. Under the standard rules
squares are independent, so expansion has no structural cost.

## Decision

1. Add three families of opt-in rules behind a `territory` field on the ruleset, each in variants:
   supply lines (`micro-supply`, `-supply-delay`, `-supply-piece`), open trails (`micro-trail`, `-trail-revert`,
   `-trail-steal`) and enclosure (`micro-enclose`, `-enclose-all`), all at version 0.1.0.
2. Territory state (provisional trail, previous owners, cut timers) lives in the match state. It is mirrored,
   cloned and included in the canonical state only for rulesets that use it, so earlier rulesets' canonical states
   and pinned replays are unchanged.
3. Both players' supply and enclosure results are judged from one snapshot and applied together; trail cuts are
   judged from the positions before the tick's claims. The mirrored-fairness properties hold for every variant.
4. Shared pure helpers (`unsuppliedCells`, `enclosedCells`) serve the engine and the AI, so the AI plans with the
   same definitions the engine applies.
5. `pnpm agent` lets outside agents (Codex) play turn by turn or live with a slowed clock, for playtests of rules
   like these; agent games are deterministic replays.

## Consequences

- Simulation (docs/experiments/2026-12-territory-weakness.md): first run, open trails with a neutral loss led.
  Revised after full review 3 corrected the AI's territory forecasts: supply to home or piece is the leading
  candidate, open trails second; instant supply leaves many draws and delayed supply barely cuts the reflex edge as they stand; revert and
  steal trails need a softer loss.
- Nothing changes in the standard rules until hands-on and Codex playtests agree.
