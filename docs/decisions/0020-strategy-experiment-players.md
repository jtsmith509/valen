# 0020: Strategy experiment players and a human-limits model

Date: 2026-12-09. Status: accepted (experiment tooling only; no gameplay change).

## Context

Josh proposed four strategies for skilled play (architectural scaffolding, counter-trap, cognitive flooding,
fortress lock) and asked to test them; he then asked whether board shape decides which works. Several of the ideas
rely on human limits (processing bandwidth, misclicks, stamina) that the AI's fixed decision latency does not have.

## Decision

1. `@valen/ai` gains two optional profile fields, both off by default and unused by every menu opponent:
   `strategy` (`StrategyTerms`: compactness while slow, decision cost while fast, counter weighting, flooding,
   repairs only, compactness at every speed, and `situational` terms that switch by score for controlled
   compression) and `human` (`HumanLimits`: extra latency from decision rate, fatigue and attention, plus
   load-dependent misclicks). Existing profiles play exactly as before (golden digests in `styles.test.ts`).
2. `STRATEGY_PROFILES` (control plus the four strategies, two fortress versions) and the `HUMAN_LIMITS` preset are
   exported for experiments only, like `STYLE_PROFILES`. They are not offered as opponents.
3. The sim harness takes a per-match time limit, records the final plateau and the human-model load, and can run
   selected pairings (`playPairings`). `pnpm sim:strategies` runs the experiment.

## Consequences

Result (docs/experiments/2026-12-advanced-strategies.md): no strategy beats the control on any board style under
the default rules. Under fortify combined with the ramp (simulation only, not a registered ruleset), the fortress
with marking does (+6 to +9 points). Making that playable would need a new registered ruleset (Josh's call). The
human-limits model is uncalibrated; conclusions that depend on it are stated with sensitivity runs.
