# Decision density (rulesets micro-slow, micro-grace, micro-queue2, micro-flow)

**Question:** the anti-snowball experiment pointed at decision density as the cause of the reflex snowball: on
advanced boards a piece reaches a junction about every 240 ms, so a 240 ms decision-maker is late for most of
them while a 100 ms one rarely is. Do rules that give players more time per decision shrink the human-range
reflex edge without making judgement matter less?

**Answer (revised after full review 2): slower pieces shrink it under every timing model tested, but how much
depends on how the simulated players' reaction times are modelled.** With fixed reaction times, halving piece
speed (120 → 240 ms per square) takes a 100 ms planner's record against an otherwise identical 240 ms planner
from 296–2–2 to 132–98–70 on advanced boards (score share 99% → 60%; win rate 99% → 44%). When each decision's
latency varies by up to 60 ms, as a person's does, the same change only takes it from 99% to 87% of games won
(score-equivalent 869 → 352), and with up to 120 ms of variation from 100% to 90%. Planning keeps its value
under slower pieces in every condition. The two-turn queue helps on beginner and advanced boards only. The grace
pause makes the edge larger. Slower pieces stay the leading candidate, but these bots cannot settle the size of
the effect: it needs human play (decision 0008, revised).

## Revision after full review 2 (re-run 2026-12-08)

Full review 2 (`docs/reviews/2026-12-full-review-2.md`, findings H2, H3, M3) found that a stop command could cut
the grace hold short (fixed in `micro-grace@0.2.0` and `micro-flow@0.2.0`, decision 0009), that the headline
quoted score share as a win rate, and that the result was sensitive to fixed bot latencies. Everything below was
re-run with the fixed grace rule, win/draw/loss counts, paired per-seed effects, counts of missed decisions
(stops at a junction for want of a turn; stops caused by a collision are excluded, after a Codex review finding
on PR 8 — that correction lowered the counts slightly and changed no other figure) and queue use, and with 0, 60 and 120 ms of per-decision latency jitter.
The standard-rules and slower-pieces columns with fixed latencies reproduce the first run exactly (the AI fixes
in this review do not change play under those rules), so the first run's fixed-latency numbers stand; the grace
and flow columns are new. The 120 ms jitter run covers advanced boards only.

## Rules tested (all experimental, opt-in)

| Ruleset | Rule |
| --- | --- |
| `micro-slow@0.1.0` | A square takes 12 ticks (240 ms) instead of 6 (120 ms). Everything else unchanged, including the two-minute clock. |
| `micro-grace@0.2.0` | A piece reaching a junction with no usable queued turn holds there for 15 ticks (300 ms). A turn given during the hold is buffered and taken when the hold ends; stop withdraws it but does not end the hold; with no turn, the hold becomes an ordinary stop. |
| `micro-queue2@0.1.0` | Turns can be queued for the next two junctions instead of one. |
| `micro-flow@0.2.0` | Grace pause and two-junction queue together. |

Canonical definitions: `docs/canonical-rules.md`. Engine: `packages/engine/src/arcade.ts` (`grace`, `queued`).
The AI decides the junction after next while sliding when the queue allows it, and does not re-decide during a
hold.

## Method

- `pnpm sim:density <seedsPerPairing> <complexity> [--jitter=ms]` (`packages/sim/src/compare-rules.ts`).
- 13 competitors: random, greedy and 3-segment planner judgement × 0, 100, 240 and 500 ms decision latency, plus a
  240 ms planner that never decides ahead. Each decision lands its latency after the junction becomes the next
  one ahead. Under a two-turn queue the second turn is decided after the first is sent (one decision at a time),
  so the queue result is for that policy. With `--jitter=ms` every decision gets an extra 0..ms, uniformly.
- Full round robin under each ruleset; every board seed played twice with sides swapped. Advanced boards: 150
  seeds per pairing (117,000 games per run); beginner and expert: 60 (46,800).
- Scores are score shares (win 1, draw ½); win/draw/loss counts sit beside them. Intervals: 95% bootstrap over
  board seeds; a clean sweep gets the exact one-sided seed-level bound instead. Elo figures are a readable
  transform of a score share (saturating at ±920), not calibrated ratings. Paired effects compare the same
  pairing on the same seeds under two rulesets.
- Raw tables, fixed latency: [advanced](decision-density-advanced.md), [beginner](decision-density-beginner.md),
  [expert](decision-density-expert.md). With 0–60 ms jitter: [advanced](decision-density-advanced-jitter60.md),
  [beginner](decision-density-beginner-jitter60.md), [expert](decision-density-expert-jitter60.md). With
  0–120 ms jitter: [advanced](decision-density-advanced-jitter120.md).

## Results

The 140 ms edge (planner 100 ms vs planner 240 ms), advanced boards. Record is wins–draws–losses for the faster
planner over 300 games; Elo is score-equivalent with its 95% interval.

| Latency model | Standard | Slower pieces | Grace pause | Two-turn queue | Grace + queue |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fixed | 296–2–2, 798 [625, 920] | 132–98–70, 73 [28, 120] | 300–0–0, 920 [≥678] | 246–6–48, 275 [207, 357] | 282–4–14, 500 [402, 676] |
| 0–60 ms jitter | 298–0–2, 869 | 260–10–30, 352 [275, 449] | 290–4–6, 625 | 252–14–34, 320 | 278–10–12, 489 |
| 0–120 ms jitter | 300–0–0, 920 | 270–4–26, 395 [315, 512] | 296–0–4, 748 | 274–6–20, 432 | 282–12–6, 552 |

Paired change in the faster planner's score share against the standard rules, same seeds (advanced):

| Latency model | Slower pieces | Grace pause | Two-turn queue | Grace + queue |
| --- | ---: | ---: | ---: | ---: |
| Fixed | −38.7 pts [−44.7, −32.0] | +1.0 [+0.0, +2.7] | −16.0 [−22.3, −10.0] | −4.3 [−8.3, −0.7] |
| 0–60 ms jitter | −11.0 [−16.0, −6.3] | −2.0 [−4.3, −0.3] | −13.0 [−18.3, −8.0] | −5.0 [−8.3, −2.0] |
| 0–120 ms jitter | −9.3 [−14.0, −5.0] | −1.3 [−3.3, +0.0] | −7.7 [−12.0, −4.0] | −4.0 [−7.0, −1.7] |

The 140 ms edge by board complexity (score-equivalent Elo, fixed latency / 0–60 ms jitter):

| Boards | Standard | Slower pieces | Grace pause | Two-turn queue | Grace + queue |
| --- | ---: | ---: | ---: | ---: | ---: |
| Beginner | 325 / 585 | 47 / 313 | 830 / 708 | 89 / 120 | 134 / 199 |
| Advanced | 798 / 869 | 73 / 352 | 920 / 625 | 275 / 320 | 500 / 489 |
| Expert | 920 / 920 | 147 / 183 | 920 / 920 | 708 / 830 | 636 / 920 |

Better planning (planner vs greedy, both 240 ms): the paired change from slower pieces is small and its
interval includes zero on every board and latency model (advanced: +1.7 [−6.7, +10.7] fixed, −3.3 [−11.7, +5.0]
with 60 ms jitter). Missed decisions per game for the 240 ms planner on advanced boards, fixed latency: 149
(standard), 60 (slower pieces), 64 (grace), 67 (queue), 35 (grace + queue); the 100 ms planner misses 0–5.6.
(Collision stops are not counted as missed decisions; an earlier count included them, see below.)
Cyan (southern start) scored 50.0% in every run.

## Interpretation

1. **Slower pieces reduce the reflex edge in every condition, but the near-parity seen with fixed latencies
   does not survive variable latencies.** With fixed latencies the 240 ms planner wins 23% of games against the
   100 ms planner (44% the other way, a third drawn). With 60–120 ms of variation the faster player still wins
   87–90%. The reduction is real and consistent across boards, but its size is a property of the bot model as
   much as of the rule, so it is not a balance fix by itself.
2. **Decision density is part of the cause, not established as the whole cause.** Slower pieces cut the slow
   planner's missed decisions by more than half, which fits the hypothesis, but with jitter the edge stays large
   while missed decisions barely change, so something else (for example small timing losses at every decision
   rather than outright stops) carries much of the edge for these bots.
3. **Judgement keeps its value.** No ruleset changes planning value by an amount these seeds can detect.
4. **The two-turn queue helps where routes are predictable** (beginner and advanced boards) and is the most
   robust to jitter on advanced boards. The faster planner fills the second slot about three times as often as
   the slower one.
5. **Grace pauses do not help, and with fixed latency they backfire.** With fixed latencies the grace pause raises
   the faster planner's score (+1.0 pts [+0.0, +2.7]); with 0–60 ms jitter it lowers it slightly (−2.0
   [−4.3, −0.3]) and with 0–120 ms jitter the change includes zero. Either way the edge stays far above the
   slower-pieces result (corrected after full review 3, which flagged the earlier "with or without jitter").
6. **Costs of slower pieces:** fewer games end by dominance (28% vs 41%) and games run longer (106 s vs 90 s).
7. These are bots with one simple planner and a uniform latency model. They cannot say how people will feel the
   difference; hands-on play can.

## Hands-on feedback

- 2026-12-09, Josh, after playing the prototype: every ruleset is fun, but play still feels a little
  "button mash-y". He asked for anchored swipe controls (added in PR 8).
- 2026-12-09, Josh: slower pieces (`micro-slow`) feel good, especially at the easier difficulties.
  Proposed next step, pending his decision: make slower pieces the default against the easier AI opponents,
  with the Rules menu still offering the standard speed. Defaults are unchanged until he approves.

## What to test next (not decided)

- Human play of `micro-queue2` and of slower pieces combined with it, judged on feel as well as fairness.
- A speed sweep (8, 9, 10 and 12 ticks per square) to find the fastest speed that keeps the human-range edge
  small, since faster pieces are likely more fun.
- Slower pieces combined with the two-turn queue.
