# Decision density (rulesets micro-slow, micro-grace, micro-queue2, micro-flow @0.1.0)

**Question:** the anti-snowball experiment pointed at decision density as the cause of the reflex snowball: on
advanced boards a piece reaches a junction about every 240 ms, so a 240 ms decision-maker is late for most of
them while a 100 ms one rarely is. Do rules that give players more time per decision shrink the human-range
reflex edge without making judgement matter less?

**Answer: yes, slower pieces do.** Doubling the time per square (120 ms to 240 ms) cuts the value of a 140 ms
faster decision-maker from 798 to 80 score-equivalent Elo on advanced boards (about 99% wins down to about 61%),
and from a clean sweep to 120 on expert boards, while better planning keeps its value. A two-junction turn queue
helps on beginner and advanced boards but not on expert ones. A grace pause at junctions makes the edge worse.
None is adopted yet: slower pieces are the leading candidate and need a speed sweep and hands-on play first
(decision 0008).

## Rules tested (all experimental, opt-in)

| Ruleset | Rule |
| --- | --- |
| `micro-slow@0.1.0` | A square takes 12 ticks (240 ms) instead of 6 (120 ms). Everything else unchanged, including the two-minute clock. |
| `micro-grace@0.1.0` | A piece reaching a junction with no usable queued turn holds there for 15 ticks (300 ms). A turn given during the hold is buffered and taken when the hold ends; with none, the hold becomes an ordinary stop. |
| `micro-queue2@0.1.0` | Turns can be queued for the next two junctions instead of one. |
| `micro-flow@0.1.0` | Grace pause and two-junction queue together. |

Canonical definitions: `docs/canonical-rules.md`. Engine: `packages/engine/src/arcade.ts` (`grace`, `queued`).
The AI decides the junction after next while sliding when the queue allows it, and does not re-decide during a
hold.

## Method

- `pnpm sim:density <seedsPerPairing> <complexity>` (`packages/sim/src/compare-rules.ts`).
- Same 13 competitors and statistics as the anti-snowball experiment: random, greedy and 3-segment planner
  judgement × 0, 100, 240 and 500 ms decision latency, plus a 240 ms planner that never decides ahead. Full round
  robin under each of five rulesets, every board seed played twice with sides swapped.
- Advanced boards: 150 seeds per pairing (117,000 games). Beginner and expert: 60 seeds (46,800 each).
- Intervals: 95% bootstrap resampling whole board seeds. Elo figures are score-equivalent (saturating at ±920
  for a clean sweep), not calibrated ratings.
- Raw tables: [advanced](decision-density-advanced.md), [beginner](decision-density-beginner.md),
  [expert](decision-density-expert.md).

## Results

Score-equivalent Elo, advanced boards (95% interval):

| Measure | Standard | Slower pieces | Grace pause | Two-turn queue | Grace + queue |
| --- | ---: | ---: | ---: | ---: | ---: |
| **140 ms faster, human-range (planner 100 vs 240 ms)** | **798 [625, 920]** | **80 [37, 128]** | **920 [678, 920]** | **292 [223, 375]** | **500 [402, 649]** |
| 100 ms faster, fast players (planner 0 vs 100 ms) | 271 | 200 | 284 | 164 | 182 |
| Better planning (planner vs greedy, both 240 ms) | 97 [49, 147] | 102 [56, 156] | 126 [75, 182] | 105 [58, 158] | 136 [90, 188] |
| 240 ms planner beats 100 ms planner | 1.0% | 38.7% | 0.0% | 15.7% | 5.3% |
| Ended by 58/64 dominance | 42% | 29% | 45% | 34% | 37% |
| Mean game length | 89 s | 106 s | 86 s | 96 s | 94 s |

The 140 ms edge across board complexities:

| Boards | Standard | Slower pieces | Grace pause | Two-turn queue | Grace + queue |
| --- | ---: | ---: | ---: | ---: | ---: |
| Beginner | 352 | 53 [−6, 114] | 708 | 76 [−12, 176] | 134 |
| Advanced | 798 | 80 | 920 | 292 | 500 |
| Expert | 920 | 120 [47, 207] | 920 | 708 | 830 |

Better planning (planner vs greedy at 240 ms) under slower pieces: 53 beginner, 102 advanced, 120 expert,
against 64, 97 and 176 under the standard rules. Cyan (southern start) scored 50.0% in every ruleset.

## Interpretation

1. **Decision density was the cause.** Halving how often junctions arrive removes almost all of the human-range
   reflex edge on every board complexity, which the territory rules in the anti-snowball experiment could not.
   A 240 ms planner now beats a 100 ms planner in about 39% of games instead of 1%.
2. **Judgement keeps its value.** Planning over greedy is about the same as before on beginner and advanced
   boards and somewhat lower on expert boards (120 vs 176, overlapping intervals). Route sense is unchanged.
3. **Speed still matters among very fast players.** 0 vs 100 ms is still worth about 200 Elo. That is a gap
   between unusually fast reactions, which is acceptable for a real-time game.
4. **The queue helps where routes are predictable.** Deciding two junctions ahead removes the edge on beginner
   boards and halves it on advanced ones, but expert boards change too much in two junctions for it to help.
5. **Grace pauses backfire.** A hold costs the full 300 ms whenever a player arrives without a turn queued,
   which punishes the slower decider more than an ordinary stop does. Combining it with the queue only partly
   offsets this.
6. **Costs of slower pieces:** fewer squares covered per game, so fewer games end by dominance (29% vs 42%) and
   games run longer (106 s vs 89 s). Whether 240 ms per square feels sluggish to people is untested.
7. Caveats: fixed-latency AIs with a simple planner that does not intercept or defend. Real people vary from
   decision to decision, which adds upsets. The result is about the ratio of decision time to junction spacing,
   so board density and piece speed are two levers on the same thing.

## What to test next (not decided)

- A speed sweep (8, 9, 10 and 12 ticks per square) to find the fastest speed that keeps the human-range edge
  small, since faster pieces are likely more fun.
- Slower pieces combined with the two-turn queue.
- Hands-on play of `micro-slow` in the prototype to judge feel.
