# 0021: Strategy experiment players and a human-limits model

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
with marking comes level overall: it gains against the strongest attacker (+10 to +13 points against the raider with
marking) and loses against an equal (−6 to −16 against Intermediate). (A first run showed +6 to +9 overall; that came
from an AI bug Codex found, where strategy terms skipped fortified enemy squares, and is withdrawn.) Josh tried fortify by hand: "it has potential", but the framed squares made paths and possible moves hard to see.
So:

4. New ruleset `micro-ramp-fortify@0.1.0`: the ten timed plateaus of `micro-ramp@0.3.0` (decision 0022, merged
   meanwhile) plus fortify. Josh: "Let's make fortress mode the default after we fix the path visibility." It is the
   web app's default against every opponent; `micro-ramp@0.3.0` stays in the Rules menu as the plateaus without
   fortify. How to play mentions fortified squares. Re-run under the ten plateaus: fortify lifts the
   marking fortress by about 3 points, to −4 to −1 overall (same split by opponent), so no strategy beats the plain
   player under the default. The default rests on how fortify plays by hand, not on the simulations.
5. Fortified squares are drawn with a stronger fill and corner marks instead of an inner frame, so nothing covers
   the paths (which cross each tile at its edge midpoints) or junctions (at its centre). A breach turns the corner
   marks the breaker's colour. The exit arrows of a stopped piece are a little larger and brighter in every mode. The
human-limits model is uncalibrated; conclusions that depend on it are stated with sensitivity runs.

## Addendum (2026-12-10): fortify off by default

Josh played the fortify default and wrote: "Fortress mode does not work in practice. Turn it off in the live game."
The web default is `micro-ramp@0.3.0` again and the Rules menu no longer offers `micro-ramp-fortify@0.1.0`, which
stays registered (published rulesets are never removed) and opens from a `rules=` link. The fortified-square
drawing stays for that link and the experimental `micro-fortify`.
