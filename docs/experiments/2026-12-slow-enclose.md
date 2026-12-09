# Slower pieces with enclosure of neutral squares (2026-12-09)

## Question

Josh's hands-on verdicts so far: slower pieces (240 ms per square) feel good; enclosure of neutral squares is
better than enclosure of any squares; open trails and supply lines are not fun. So, building on what is fun: does
adding neutral enclosure to slower pieces keep the benefits of slower pieces (a small reflex edge, planning still
counts), and does the two-turn queue still matter?

## Rules tested

| Ruleset | Rule |
| --- | --- |
| `micro@0.1.0` | Standard (120 ms per square) |
| `micro-enclose@0.1.0` | Standard + enclosure of up to 12 neutral squares |
| `micro-slow@0.1.0` | Slower pieces (240 ms per square) |
| `micro-slow-enclose@0.1.0` | **New.** Slower pieces + neutral enclosure |
| `micro-slowqueue@0.1.0` | Slower pieces + two-turn queue |
| `micro-slowqueue-enclose@0.1.0` | **New.** Slower pieces + two-turn queue + neutral enclosure |

## Method

`pnpm sim:compare <seeds> <complexity> --rules=… --jitter=60`: the usual round robin (planners at 0, 100, 240 and
500 ms, greedy and random players, sides swapped), with each decision's latency varying by an extra 0–60 ms, as a
person's does. 40 seeds per pairing on advanced boards, 30 on beginner and expert. Raw tables:
[advanced](slow-enclose-advanced.md), [beginner](slow-enclose-beginner.md), [expert](slow-enclose-expert.md).

## Results

Score-equivalent Elo. "Reflex edge" is the 100 ms planner against the 240 ms planner; "judgement" is planner
against greedy, both 240 ms. Beginner / advanced / expert boards.

| Ruleset | Reflex edge | Judgement | Ended before half time | Comebacks | Enclosed squares per game |
| --- | --- | --- | --- | --- | --- |
| standard | 585 / 920 / 920 | −23 / 80 / 325 | 18% / 32% / 42% | 10% / 11% / 13% | – |
| enclose | 512 / 920 / 920 | 35 / 137 / 147 | 22% / 38% / 48% | 10% / 13% / 16% | 21 / 24 / 24 |
| slow | 223 / 269 / 260 | 70 / 108 / 223 | 7% / 12% / 18% | 9% / 9% / 11% | – |
| slow-enclose | 191 / 512 / 417 | 83 / 191 / 223 | 12% / 21% / 31% | 8% / 11% / 13% | 21 / 24 / 24 |
| slowqueue | 108 / 70 / 12 | 58 / 61 / 83 | 4% / 8% / 12% | 13% / 11% / 12% | – |
| slowqueue-enclose | 70 / 70 / 35 | 108 / 61 / 223 | 8% / 13% / 20% | 14% / 12% / 15% | 21 / 23 / 23 |

The faster planner's win rate against the slower one (advanced boards): slow 82.5%, slow-enclose 95%,
slowqueue 60%, slowqueue-enclose 60%. Paired against the standard rules on advanced boards, slow-enclose cuts the
faster planner's score by only 5.0 points [−12.5, 0.0], slowqueue-enclose by 40.0 [−53.8, −27.5].

## Interpretation

1. **Enclosure adds a goal without changing the pace of the game much.** About 21–24 squares a game change hands
   by enclosure on every board type, the same with or without slower pieces.
2. **Without the queue, enclosure brings part of the reflex race back.** On advanced and expert boards the edge
   rises from about 260 to 410–510 Elo and more games end early (21% and 31% before half time against 12% and
   18%). Enclosures reward being first to close a loop, which favours the faster player.
3. **With the queue, it does not.** Slower pieces + two-turn queue + neutral enclosure keeps the reflex edge as low
   as the queue alone (70 / 70 / 35) and keeps judgement at least as meaningful (108 / 61 / 223), with slightly
   more comebacks. It is the strongest combined candidate so far.
4. As before, these are bots with simple heuristics at 30–40 seeds; how it feels is for hands-on play to decide.

## Next (not decided)

- Hands-on play of `micro-slowqueue-enclose` against `micro-slow-enclose` (both near the top of the Rules menu).
- If it plays well: consider it as the default against the easier opponents, then all opponents (decision 0010
  currently makes `micro-slow` the default against Beginner and Novice).
