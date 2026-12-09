# Ruleset comparison: beginner boards

12,480 games (40 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro-slow@0.1.0 vs micro-slowqueue@0.1.0. Runtime 45 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies uniformly within ±40 ms of the competitor's nominal latency, so the mean is unchanged. The base is not lowered below 0, so the 0 ms competitors' latency is 0–80 ms (mean 40 ms) instead. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.5% [12.2–16.9%] | 11.9% [10.0–13.5%] | 14.1% [11.6–16.7%] | 11.5% [9.1–14.1%] |
| Greedy | 81.8% [78.5–85.0%] | 77.7% [74.6–80.7%] | 67.8% [64.8–70.5%] | 47.5% [45.0–50.2%] |
| Planner | 86.3% [83.1–88.9%] | 82.2% [79.2–85.2%] | 68.6% [64.9–72.3%] | 49.6% [47.2–52.5%] |
| Planner, 240 ms, never plans ahead | | | 36.7% [34.0–40.8%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.6% [14.1–19.0%] | 12.6% [10.5–14.8%] | 14.2% [11.9–16.5%] | 11.9% [9.9–14.0%] |
| Greedy | 72.2% [68.2–76.1%] | 69.6% [66.1–73.0%] | 64.4% [60.6–68.3%] | 55.5% [51.7–59.6%] |
| Planner | 77.3% [73.6–80.9%] | 74.5% [70.5–78.3%] | 72.4% [68.9–75.9%] | 65.3% [59.7–70.9%] |
| Planner, 240 ms, never plans ahead | | | 43.6% [38.5–49.5%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro-slow | micro-slowqueue |
| --- | --- | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 42.5% [30.0–56.3%], 26-16-38 | 63.7% [51.2–76.3%], 42-18-20 |
| Planner, 240 ms | Greedy, 0 ms | 32.5% [20.0–47.5%], 22-8-50 | 57.5% [43.8–71.3%], 38-16-26 |
| Planner, 500 ms | Greedy, 240 ms | 7.5% [1.3–15.0%], 4-4-72 | 40.0% [26.3–53.8%], 28-8-44 |
| Planner, 500 ms | Random routes, 0 ms | 97.5% [92.5–100.0%], 78-0-2 | 93.8% [85.0–100.0%], 74-2-4 |
| Planner, 240 ms | Greedy, 240 ms | 58.8% [45.0–71.3%], 38-18-24 | 63.7% [50.0–77.5%], 48-6-26 |
| Planner, 100 ms | Greedy, 100 ms | 62.5% [51.2–75.0%], 34-32-14 | 55.0% [42.5–67.5%], 32-24-24 |
| Planner, 0 ms | Planner, 100 ms | 63.7% [55.0–72.5%], 26-50-4 | 57.5% [46.3–68.8%], 28-36-16 |
| Planner, 100 ms | Planner, 240 ms | 85.0% [76.3–92.5%], 60-16-4 | 58.8% [47.5–70.0%], 30-34-16 |
| Planner, 240 ms | Planner, 500 ms | 88.8% [78.8–97.5%], 70-2-8 | 70.0% [56.3–82.5%], 52-8-20 |
| Greedy, 100 ms | Greedy, 240 ms | 80.0% [68.8–90.0%], 58-12-10 | 68.8% [58.8–78.8%], 38-34-8 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 95.0% [87.5–100.0%], 76-0-4 | 78.8% [66.3–90.0%], 62-2-16 |

## Speed vs judgement summary

| Measure | micro-slow | micro-slowqueue |
| --- | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 98 [35, 168] | 53 [-26, 137] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 301 [203, 436] | 61 [-17, 147] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 61 [-35, 158] | 98 [0, 215] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥444] | 636 [436, 920] |
| Cyan (southern start) score | 50.0% | 50.0% |
| Draws | 6.1% | 7.8% |
| Unfinished at the harness budget | 0 | 0 |
| Ended by 58/64 dominance | 19.3% | 14.0% |
| Ended before half time | 7.0% | 3.9% |
| Mean game length (s) | 110.9 | 114.1 |
| Mean winning margin (squares) | 27.1 | 23.4 |
| Win rate of the 100 ms planner against the 240 ms planner | 75.0% | 37.5% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 5.0% | 20.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 0.0 vs 12.6 | 0.0 vs 0.4 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 116.8 vs 98.9 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 8.4% (444 of 5276) | 11.3% (606 of 5370) |
| Decided games with a cut, lost by the side cut first | n/a | n/a |

## Paired changes against micro-slow (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slowqueue |
| --- | --- | ---: |
| Planner, 100 ms | Planner, 240 ms | −26.3 pts [−38.8, −12.5] |
| Planner, 0 ms | Planner, 100 ms | −6.3 pts [−16.3, +2.5] |
| Planner, 240 ms | Greedy, 240 ms | +5.0 pts [−16.3, +26.3] |
| Planner, 100 ms | Greedy, 100 ms | −7.5 pts [−22.5, +7.5] |
| Greedy, 240 ms | Random routes, 240 ms | −2.5 pts [−7.5, +0.0] |
