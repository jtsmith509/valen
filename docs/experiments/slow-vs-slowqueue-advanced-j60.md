# Ruleset comparison: advanced boards

31,200 games (100 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro-slow@0.1.0 vs micro-slowqueue@0.1.0. Runtime 98 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.0% [14.3–17.7%] | 15.8% [14.2–17.2%] | 14.3% [13.0–15.7%] | 6.9% [5.8–8.1%] |
| Greedy | 82.2% [80.2–84.2%] | 79.8% [78.2–81.4%] | 66.1% [64.3–67.9%] | 43.5% [42.5–44.7%] |
| Planner | 86.8% [85.0–88.5%] | 86.0% [84.3–87.7%] | 71.7% [69.8–73.5%] | 47.0% [45.8–48.2%] |
| Planner, 240 ms, never plans ahead | | | 34.0% [33.0–35.0%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.0% [14.5–17.4%] | 12.6% [11.1–14.0%] | 14.8% [13.5–16.1%] | 9.8% [8.3–11.4%] |
| Greedy | 74.4% [71.8–77.0%] | 74.2% [72.3–76.2%] | 70.4% [67.8–73.0%] | 48.6% [46.5–50.7%] |
| Planner | 81.9% [79.5–84.2%] | 79.5% [77.3–81.6%] | 77.4% [75.0–79.8%] | 56.8% [54.4–59.4%] |
| Planner, 240 ms, never plans ahead | | | 33.7% [32.7–35.0%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro-slow | micro-slowqueue |
| --- | --- | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 30.5% [22.0–39.5%], 58-6-136 | 54.0% [45.0–62.5%], 94-28-78 |
| Planner, 240 ms | Greedy, 0 ms | 35.0% [26.0–44.0%], 66-8-126 | 58.5% [49.0–67.5%], 110-14-76 |
| Planner, 500 ms | Greedy, 240 ms | 4.5% [1.0–9.0%], 8-2-190 | 23.0% [15.0–31.0%], 46-0-154 |
| Planner, 500 ms | Random routes, 0 ms | 96.0% [92.0–99.0%], 192-0-8 | 97.0% [93.5–99.5%], 192-4-4 |
| Planner, 240 ms | Greedy, 240 ms | 66.5% [58.5–75.0%], 118-30-52 | 58.0% [48.5–66.5%], 106-20-74 |
| Planner, 100 ms | Greedy, 100 ms | 62.0% [54.0–70.5%], 100-48-52 | 59.0% [50.5–67.0%], 102-32-66 |
| Planner, 0 ms | Planner, 100 ms | 50.5% [42.5–58.0%], 64-74-62 | 53.0% [45.0–60.5%], 68-76-56 |
| Planner, 100 ms | Planner, 240 ms | 86.5% [79.5–92.5%], 168-10-22 | 58.5% [49.5–67.0%], 98-38-64 |
| Planner, 240 ms | Planner, 500 ms | 97.0% [94.0–100.0%], 194-0-6 | 88.0% [81.5–94.0%], 174-4-22 |
| Greedy, 100 ms | Greedy, 240 ms | 82.0% [74.0–89.0%], 164-0-36 | 57.0% [48.0–66.5%], 96-36-68 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 99.0% [97.0–100.0%], 198-0-2 | 100.0% [≥97.0%], 200-0-0 |

## Speed vs judgement summary

| Measure | micro-slow | micro-slowqueue |
| --- | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 3 [-53, 56] | 21 [-35, 74] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 323 [235, 436] | 60 [-3, 123] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 119 [60, 191] | 56 [-10, 119] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥607] | 920 [≥607] |
| Cyan (southern start) score | 50.0% | 50.0% |
| Draws | 3.1% | 4.0% |
| Unfinished at the harness budget | 0 | 0 |
| Ended by 58/64 dominance | 30.7% | 20.7% |
| Ended before half time | 11.1% | 7.2% |
| Mean game length (s) | 105.3 | 110.2 |
| Mean winning margin (squares) | 33.3 | 28.6 |
| Win rate of the 100 ms planner against the 240 ms planner | 84.0% | 49.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 11.0% | 32.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 0.0 vs 57.2 | 0.0 vs 1.9 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 169.4 vs 106.3 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 9.4% (1240 of 13168) | 10.9% (1484 of 13584) |
| Decided games with a cut, lost by the side cut first | n/a | n/a |

## Paired changes against micro-slow (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slowqueue |
| --- | --- | ---: |
| Planner, 100 ms | Planner, 240 ms | −28.0 pts [−39.0, −17.0] |
| Planner, 0 ms | Planner, 100 ms | +2.5 pts [−6.5, +11.5] |
| Planner, 240 ms | Greedy, 240 ms | −8.5 pts [−21.0, +4.5] |
| Planner, 100 ms | Greedy, 100 ms | −3.0 pts [−14.5, +8.5] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] |
