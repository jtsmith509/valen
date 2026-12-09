# Speed sweep: in-between speeds, slower pieces with a two-turn queue, and a speed ramp (2026-12-09)

## Question

Slower pieces (240 ms per square) cut the reflex edge in the decision-density experiment, and Josh found them good
to play, especially at the easier levels. Is there a faster speed that keeps most of that benefit, since faster
pieces are likely more exciting? Does adding the two-turn queue to slower pieces help? And does Josh's idea, pieces
that speed up as the plateau rises, keep the calm start without bringing the reflex race back at the end?

## Rulesets (experimental; decision 0011)

| Ruleset | Time per square |
| --- | --- |
| `micro@0.1.0` | 120 ms (standard) |
| `micro-pace160@0.1.0` | 160 ms |
| `micro-pace180@0.1.0` | 180 ms |
| `micro-pace200@0.1.0` | 200 ms |
| `micro-slow@0.1.0` | 240 ms |
| `micro-slowqueue@0.1.0` | 240 ms, turns can be queued two junctions ahead |
| `micro-ramp@0.1.0` | 240 ms in plateaus I–II, then 220, 200, 180, 160 ms from plateau VI (40, 100, 200, 400, 800 combined traversals) |

## Method

`pnpm sim:pace <seeds> <complexity> [--jitter=ms]`, the same round robin as the earlier experiments. Advanced
boards: 100 seeds per pairing, with fixed bot latencies and with 60 ms of per-decision jitter. Beginner and expert
boards: 40 seeds, fixed latencies. Raw tables: [advanced](speed-sweep-advanced.md),
[advanced, 60 ms jitter](speed-sweep-advanced-jitter60.md), [beginner](speed-sweep-beginner.md),
[expert](speed-sweep-expert.md).

## Results

The reflex edge is the 100 ms planner against the 240 ms planner: score-equivalent Elo, and in brackets the
faster planner's win rate (as in the raw tables).

| Ruleset | Advanced | Advanced, jitter 60 | Beginner | Expert |
| --- | --- | --- | --- | --- |
| standard (120 ms) | 727 (98%) | 798 (99%) | 436 (93%) | 920 (100%) |
| 160 ms | 512 (95%) | 531 (95%) | 338 (88%) | 920 (100%) |
| 180 ms | 512 (95%) | 463 (91%) | 285 (83%) | 920 (100%) |
| 200 ms | 354 (88%) | 363 (88%) | 285 (83%) | 564 (95%) |
| 240 ms (slow) | 67 (44%) | 323 (84%) | 35 (23%) | 191 (65%) |
| **240 ms + two-turn queue** | **45 (36%)** | **60 (49%)** | **0 (23%)** | **−17 (35%)** |
| speed ramp | 494 (94%) | 478 (94%) | 338 (88%) | 920 (100%) |

Planning value (planner against greedy, both 240 ms) stays in the same range at every speed (advanced boards:
85, 96, 89, 38, 111, 85, 104 Elo in the order above; paired changes against the standard rules all include zero).
Games get longer as pieces slow: 90 s on average under the standard rules, 106 s at 240 ms, 111 s with the queue
(advanced boards), and fewer end by dominance (42% → 28% → 19%).

## Interpretation

1. **There is no gentle middle.** 160–200 ms per square barely dent the edge: the faster planner still wins 83–100%
   of games. The edge collapses only at 240 ms, where a square takes about as long as the slower bot's reaction.
   For bots the threshold is "square time at least the slower player's reaction time"; for people that suggests
   something near 240 ms, but where exactly is a hands-on question.
2. **Slower pieces with the two-turn queue are the most robust option found so far, within the tested bots and
   boards.** With fixed latencies the queue adds little to slower pieces; it matters once latencies vary. The
   follow-up below compares the two directly: the queue reduces the edge on advanced boards with either jitter
   model and on beginner boards with centered jitter, but it does not remove it everywhere (the faster planner
   still wins 60% on beginner boards with 0–60 ms jitter).
3. **The speed ramp brings the reflex race back.** Most of a game is played in the faster plateaus, so the ramp
   behaves like the 160–200 ms rules. A ramp would have to stay at or below about 240 ms per square to keep the
   benefit, which leaves little room to speed up.
4. Bots cannot say which speed feels best. The trade is excitement against fairness between players of different
   reaction speeds.

## Follow-up after full review 3: slower pieces with and without the queue

Full review 3 pointed out that the jitter model (an extra 0–60 ms per decision) also raises both bots' mean latency
toward the 240 ms square time, and that only advanced boards had been tested with jitter. This follow-up compares
`micro-slowqueue` directly against `micro-slow` (paired, same seeds), adds **centered** jitter (±40 ms around each
bot's nominal latency, so means are unchanged; `--centered`; the exception is the 0 ms bots, whose base cannot drop
below 0, so their latency is 0–80 ms with a 40 ms mean and their rows in the ±40 ms raw tables are not matched-mean;
the 100 ms and 240 ms bots compared below are unaffected), and covers beginner and expert boards. 100 seeds on
advanced boards, 40 on beginner and expert. Raw tables: [advanced, 0–60 ms](slow-vs-slowqueue-advanced-j60.md),
[advanced, ±40 ms](slow-vs-slowqueue-advanced-c80.md), [beginner, 0–60 ms](slow-vs-slowqueue-beginner-j60.md),
[beginner, ±40 ms](slow-vs-slowqueue-beginner-c80.md), [expert, ±40 ms](slow-vs-slowqueue-expert-c80.md).

Faster planner (100 ms) against the slower one (240 ms): win rate under slow / slow + queue, and the paired change
in its score share from adding the queue.

| Board, latency model | Slow | Slow + queue | Paired change from the queue |
| --- | ---: | ---: | --- |
| Advanced, 0–60 ms jitter | 84% | 49% | −28.0 pts [−39.0, −17.0] |
| Advanced, ±40 ms (same mean) | 74% | 47% | −18.5 pts [−28.5, −9.0] |
| Beginner, 0–60 ms jitter | 75% | 60% | −8.8 pts [−22.5, +6.3] |
| Beginner, ±40 ms (same mean) | 75% | 38% | −26.3 pts [−38.8, −12.5] |
| Expert, ±40 ms (same mean) | 60% | 45% | −5.0 pts [−25.0, +15.0] |

Planning value (planner against greedy, both 240 ms) does not change significantly with the queue in any of these
runs (paired changes from −8.5 to +5.0 points, all intervals include zero).

So the queue's benefit is real on advanced boards and survives matched-mean jitter, but its size depends on the
board and the latency model, and on beginner boards with the original jitter model the change is not
significant. "Removes the reflex edge" was too broad; "reduces it, most clearly on advanced boards" is what the
runs support.

## Next (not decided)

- Hands-on play of `micro-slowqueue` against `micro-slow` (both in the Rules menu).
- If slower pieces become the default for every opponent, the two-turn queue looks worth including.
- Open trails (`docs/experiments/2026-12-territory-weakness.md`) combined with slower pieces and the queue.
