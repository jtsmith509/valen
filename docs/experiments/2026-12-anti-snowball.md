# Anti-snowball rules (rulesets micro-fortify, micro-shield, micro-slowraid, micro-antisnowball @0.1.0)

**Question:** the earlier experiments found that any consistent speed edge snowballs into a near-certain win
between equally skilled players, because territory can be retaken just by running over it. Do rules that make
held territory harder to take back reduce that, without making judgement matter less?

**Answer: no.** Each rule trims some speed edges, but none changes the result that matters for people: between
equal judgement, a player who turns decisions into movement 140 ms faster (100 ms vs 240 ms) still wins about
96–99% of games on advanced boards and every game on expert boards. Shields come closest on advanced boards and
also make planning worth a little more, but they make the edge larger on beginner boards. Fortify and the
combined ruleset make better planning worth less. None is recommended as the fix; they stay experimental and
selectable in the prototype for hands-on feel.

These results were produced after the Milestone 1 review fixes (one AI decision-latency model, and intervals
from a bootstrap over board seeds), so they supersede the unreported first pass.

## Revision after full review 2 (re-run 2026-12-08)

Full review 2 (finding M2) found that the planner mispriced these mechanics: it ignored raid delays when timing
its arrival, judged fortification at the current tick rather than on arrival, and treated a first breach as a
capture so a second pass in the same plan was worth nothing. Full review 3 (finding M5) then found its arrival
forecast one tick late at the shield and fortify thresholds. With all of those fixed (the raw tables linked under
Method are from the re-run after review 3), advanced boards, score-equivalent Elo:

| Measure | Standard | Fortify | Shield | Slower raids | All three |
| --- | ---: | ---: | ---: | ---: | ---: |
| 140 ms faster (planner 100 vs 240 ms) | 798 [625, 920] | 649 [512, 920] | 585 [458, 869] | 748 [585, 920] | 585 [468, 798] |
| Faster planner's win rate | 98.7% | 97.3% | 96.7% | 98.7% | 96.0% |
| Better planning (planner vs greedy, 240 ms) | 95 [47, 144] | 7 [−42, 56] | 139 [90, 191] | 126 [75, 179] | 5 [−49, 61] |
| Paired change in planning value vs standard (pts) | | −12.3 [−22.0, −2.7] | +5.7 [−2.0, +14.0] | +4.0 [−4.7, +13.0] | −12.7 [−22.3, −2.3] |

Beginner boards: the 140 ms edge is 325 standard, 382 / 290 / 366 / 436 under fortify / shield / slower raids /
all three; expert boards: a clean sweep under every ruleset except shield (708).

**Conclusion unchanged:** no territory rule removes the human-range edge, and with the planner pricing them
correctly, fortify and the combined ruleset make planning worth less; after the review-3 fix both drops are
outside their paired intervals (before it, fortify alone was inconclusive). The first-run figures below are kept
for the record.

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
| 100 ms faster, fast players (planner 0 vs 100 ms) | 271 [207, 346] | 153 [95, 217] | 220 [158, 288] | 110 [63, 158] | 63 [12, 120] |
| **140 ms faster, human-range (planner 100 vs 240 ms)** | **798 [625, 920]** | **748 [585, 920]** | **538 [424, 748]** | **676 [524, 920]** | **676 [524, 920]** |
| Better planning (planner vs greedy, both 240 ms) | 97 [49, 147] | 30 [−19, 83] | 153 [105, 207] | 123 [73, 179] | −7 [−61, 44] |
| Route sense (greedy vs random, both 240 ms) | 869 | 920 | 708 | 920 | 920 |
| 240 ms planner beats 100 ms planner | 1.0% | 1.3% | 4.3% | 2.0% | 2.0% |
| Ended by 58/64 dominance | 42% | 54% | 22% | 40% | 48% |
| Mean game length | 89 s | 78 s | 105 s | 92 s | 87 s |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |

Beginner and expert boards: the 140 ms edge is a clean sweep (920) under every ruleset on expert boards. On
beginner boards it is smaller everywhere (long corridors mean fewer decisions): 352 standard, 352 fortify, 483
shield, 366 slower raids, 232 combined. Better planning under the combined ruleset is 6 (beginner) and 12
(expert) against 64 and 176 under the standard rules.

(The shield and combined columns were re-run after Codex found that the AI judged shield expiry without its
own decision latency, which made slow competitors skip squares they could have taken.)

## Interpretation

1. **The rules trim edges but do not remove the main one.** Between fast players (0 vs 100 ms) they cut the
   edge from about 270 to 60–220 Elo. Between a 100 ms and a 240 ms player the best case (shields, advanced
   boards) still leaves 538 Elo, about 96% wins, and shields make it worse on beginner boards.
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
