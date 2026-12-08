# Anti-snowball rules (rulesets micro-fortify, micro-shield, micro-slowraid, micro-antisnowball @0.1.0)

**Question:** the earlier experiments found that any consistent speed edge snowballs into a near-certain win
between equally skilled players, because territory can be retaken just by running over it. Do rules that make
held territory harder to take back reduce that, without making judgement matter less?

**Answer: no.** All three rules, alone or combined, shrink the value of a small (100 ms) edge between already
fast players, but none changes the result that matters for people: between equal judgement, a player who turns
decisions into movement 140 ms faster (100 ms vs 240 ms) still wins about 97–99% of games on advanced boards.
Fortify and the combined ruleset also make better planning worth less. None of these rules is recommended as
the fix; they stay experimental and selectable in the prototype for hands-on feel.

These results were produced after the Milestone 1 review fixes (one AI decision-latency model, and intervals
from a bootstrap over board seeds), so they supersede the unreported first pass.

## Rules tested (all experimental, opt-in)

| Ruleset | Rule |
| --- | --- |
| `micro-fortify@0.1.0` | A square held for 2 s (100 ticks) becomes fortified. The first enemy pass only breaches it; a second pass takes it. The owner repairs a breach by passing over it. |
| `micro-shield@0.1.0` | A freshly claimed square cannot be retaken for 1.5 s (75 ticks). |
| `micro-slowraid@0.1.0` | Entering a square the opponent owns takes 2 extra ticks (160 ms instead of 120 ms). |
| `micro-antisnowball@0.1.0` | All three together. |

Canonical definitions: `docs/canonical-rules.md`. Engine: `packages/engine/src/arcade.ts` (`claimSquare`,
`ticksToEnter`, `squareStatus`). The AI values squares by these states (`squareValue`).

## Method

- `pnpm sim:antisnowball <seedsPerPairing> <complexity>` (`packages/sim/src/compare-rules.ts`).
- 13 competitors: random, greedy and 3-segment planner judgement × 0, 100, 240 and 500 ms decision latency,
  plus a 240 ms planner that never decides ahead. Every competitor starts deciding the next junction when it
  becomes the next one ahead, and the decision lands after its latency, moving or stopped.
- Full round robin under each of the five rulesets; every board seed played twice with sides swapped.
- Advanced boards: 150 seeds per pairing (117,000 games). Beginner and expert: 60 seeds (46,800 each).
- Intervals: 95% bootstrap resampling whole board seeds. Elo figures are score-equivalent (a readable transform
  of a head-to-head score, saturating at ±920 for a clean sweep), not calibrated ratings.
- Raw tables: [advanced](anti-snowball-advanced.md), [beginner](anti-snowball-beginner.md),
  [expert](anti-snowball-expert.md).

## Results (advanced boards, 300 games per head-to-head)

| Score-equivalent Elo (95% interval) | Standard | Fortify | Shield | Slower raids | All three |
| --- | ---: | ---: | ---: | ---: | ---: |
| 100 ms faster, fast players (planner 0 vs 100 ms) | 271 [207, 346] | 153 [95, 217] | 105 [51, 164] | 110 [63, 158] | 40 [−14, 92] |
| **140 ms faster, human-range (planner 100 vs 240 ms)** | **798 [625, 920]** | **748 [585, 920]** | **649 [512, 920]** | **676 [524, 920]** | **604 [478, 869]** |
| Better planning (planner vs greedy, both 240 ms) | 97 [49, 147] | 30 [−19, 83] | 80 [28, 134] | 123 [73, 179] | −30 [−88, 23] |
| Route sense (greedy vs random, both 240 ms) | 869 | 920 | 869 | 920 | 920 |
| 240 ms planner beats 100 ms planner | 1.0% | 1.3% | 2.3% | 2.0% | 3.0% |
| Ended by 58/64 dominance | 42% | 54% | 22% | 40% | 45% |
| Mean game length | 89 s | 78 s | 105 s | 92 s | 88 s |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |

Beginner and expert boards agree. The 140 ms edge is worth 325–366 Elo on beginner boards under every ruleset
(it is smaller there because long corridors mean fewer decisions) and is a clean sweep (920) under every
ruleset on expert boards. Better planning falls to about −114 and −120 Elo under the combined ruleset.

## Interpretation

1. **The rules work on the edges they were aimed at, not on the main problem.** Between fast players (0 vs 100
   ms) they cut the edge from about 270 to 40–150 Elo. Between a 100 ms and a 240 ms player they barely move it.
2. **The structural cause looks like decision density.** On advanced boards a piece reaches a junction about
   every two squares (about 240 ms). A 240 ms decision-maker is therefore late for most junctions and stops at
   them, while a 100 ms one rarely is. That is a movement-speed gap, and the territory rules cannot offset a
   piece that simply covers more ground. The beginner-board numbers (fewer junctions, smaller edge) and the
   earlier slow-pieces variant point the same way.
3. **Fortify and the combined rules flatten judgement.** Planning gains less when territory is sticky, because
   the planner's main advantage (choosing better squares to take) is discounted. That is the opposite of
   what we want.
4. Caveats: these are AIs with fixed latencies and a simple planner that does not intercept or defend (known
   issues, review findings 08/09). Real people vary from decision to decision, which adds upsets.

## What to test next (not decided)

- **Decision density:** fewer junctions per second, by slower pieces or fewer, longer corridors, so a
  human-speed decision usually lands before the junction.
- **Decision grace at junctions:** a piece with no queued turn pauses a fixed window for both players before
  stopping, so a 100–240 ms difference no longer turns directly into ground covered.
- **Turn queues deeper than one junction**, so planning ahead can substitute for reaction speed.
- Human playtests of the experimental rulesets in the prototype (Rules selector).
