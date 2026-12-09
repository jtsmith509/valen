# Ruleset comparison: expert boards

12,480 games (40 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro-slow@0.1.0 vs micro-slowqueue@0.1.0. Runtime 39 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies uniformly within ±40 ms of the competitor's nominal latency, so the mean is unchanged. The base is not lowered below 0, so the 0 ms competitors' latency is 0–80 ms (mean 40 ms) instead. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.3% [13.6–19.0%] | 14.7% [12.6–16.7%] | 15.8% [13.5–18.0%] | 6.0% [3.9–8.5%] |
| Greedy | 78.0% [74.6–81.1%] | 75.6% [72.9–78.3%] | 69.7% [67.0–72.5%] | 41.3% [39.4–43.1%] |
| Planner | 87.9% [84.9–90.6%] | 85.6% [82.4–88.6%] | 77.9% [74.9–81.6%] | 47.4% [46.0–48.6%] |
| Planner, 240 ms, never plans ahead | | | 33.8% [32.2–35.2%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 15.6% [13.3–18.0%] | 16.3% [14.0–18.8%] | 15.0% [12.7–17.1%] | 6.1% [4.6–7.7%] |
| Greedy | 75.4% [71.7–79.2%] | 75.4% [72.0–78.9%] | 70.6% [67.7–73.8%] | 45.6% [43.1–48.2%] |
| Planner | 82.9% [79.7–85.9%] | 82.4% [79.4–85.4%] | 79.4% [76.3–82.4%] | 52.7% [49.0–57.0%] |
| Planner, 240 ms, never plans ahead | | | 32.5% [31.0–33.8%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro-slow | micro-slowqueue |
| --- | --- | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 47.5% [32.5–62.5%], 38-0-42 | 57.5% [42.5–73.8%], 44-4-32 |
| Planner, 240 ms | Greedy, 0 ms | 46.3% [31.3–61.3%], 34-6-40 | 51.2% [36.3–67.5%], 40-2-38 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤7.2%], 0-0-80 | 13.8% [5.0–23.8%], 8-6-66 |
| Planner, 500 ms | Random routes, 0 ms | 97.5% [92.5–100.0%], 78-0-2 | 100.0% [≥92.8%], 80-0-0 |
| Planner, 240 ms | Greedy, 240 ms | 72.5% [57.5–85.0%], 56-4-20 | 71.3% [57.5–85.0%], 56-2-22 |
| Planner, 100 ms | Greedy, 100 ms | 66.3% [52.5–80.0%], 48-10-22 | 73.8% [60.0–86.3%], 56-6-18 |
| Planner, 0 ms | Planner, 100 ms | 57.5% [45.0–71.3%], 38-16-26 | 46.3% [32.5–60.0%], 28-18-34 |
| Planner, 100 ms | Planner, 240 ms | 62.5% [47.5–76.3%], 48-4-28 | 57.5% [45.0–70.0%], 36-20-24 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥92.8%], 80-0-0 | 92.5% [82.5–100.0%], 74-0-6 |
| Greedy, 100 ms | Greedy, 240 ms | 62.5% [47.5–76.3%], 48-4-28 | 53.8% [38.8–68.8%], 40-6-34 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥92.8%], 80-0-0 | 97.5% [92.5–100.0%], 78-0-2 |

## Speed vs judgement summary

| Measure | micro-slow | micro-slowqueue |
| --- | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 53 [-35, 158] | -26 [-127, 70] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 89 [-17, 203] | 53 [-35, 147] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 168 [53, 301] | 158 [53, 301] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥444] | 920 [≥444] |
| Cyan (southern start) score | 50.0% | 50.0% |
| Draws | 2.1% | 2.6% |
| Unfinished at the harness budget | 0 | 0 |
| Ended by 58/64 dominance | 40.7% | 29.6% |
| Ended before half time | 16.4% | 10.1% |
| Mean game length (s) | 98.9 | 105.9 |
| Mean winning margin (squares) | 36.2 | 32.7 |
| Win rate of the 100 ms planner against the 240 ms planner | 60.0% | 45.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 35.0% | 30.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 0.0 vs 67.1 | 0.0 vs 2.5 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 220.9 vs 121.0 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 10.0% (498 of 5000) | 11.5% (612 of 5342) |
| Decided games with a cut, lost by the side cut first | n/a | n/a |

## Paired changes against micro-slow (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slowqueue |
| --- | --- | ---: |
| Planner, 100 ms | Planner, 240 ms | −5.0 pts [−25.0, +15.0] |
| Planner, 0 ms | Planner, 100 ms | −11.3 pts [−26.3, +2.5] |
| Planner, 240 ms | Greedy, 240 ms | −1.3 pts [−22.5, +18.8] |
| Planner, 100 ms | Greedy, 100 ms | +7.5 pts [−10.0, +25.0] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] |
