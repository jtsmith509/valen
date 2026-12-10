# Ruleset comparison: beginner boards

14,040 games (30 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-ramp@0.2.0 vs micro-ramp@0.3.0. Runtime 56 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 21.8% [18.6–25.0%] | 20.3% [16.9–23.8%] | 14.3% [11.9–16.7%] | 6.0% [4.0–8.3%] |
| Greedy | 89.4% [86.5–92.2%] | 81.9% [79.9–84.2%] | 63.3% [61.7–65.1%] | 40.0% [36.7–43.1%] |
| Planner | 92.5% [90.3–94.6%] | 83.3% [81.0–85.8%] | 63.5% [61.5–65.4%] | 39.9% [36.8–42.9%] |
| Planner, 240 ms, never plans ahead | | | 33.8% [31.0–36.7%] | |

## Score vs the field: Valen Micro, slow start speeding up to standard

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 19.4% [16.3–22.6%] | 25.1% [21.5–28.7%] | 14.6% [12.1–17.2%] | 5.1% [3.3–6.8%] |
| Greedy | 87.2% [84.6–89.6%] | 78.8% [76.7–81.0%] | 62.9% [60.0–66.0%] | 38.1% [34.6–41.5%] |
| Planner | 92.9% [90.0–95.7%] | 82.9% [80.1–85.8%] | 65.7% [63.1–68.3%] | 42.9% [40.3–45.4%] |
| Planner, 240 ms, never plans ahead | | | 34.3% [31.7–37.1%] | |

## Score vs the field: Valen Micro, ten timed plateaus

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 41.1% [37.1–45.1%] | 31.5% [28.2–35.0%] | 13.8% [10.7–16.8%] | 2.4% [1.1–3.8%] |
| Greedy | 91.3% [88.9–93.3%] | 79.3% [77.1–81.7%] | 59.3% [57.2–61.5%] | 27.9% [24.3–31.5%] |
| Planner | 95.4% [93.5–97.2%] | 82.1% [80.3–83.9%] | 61.1% [59.2–63.1%] | 30.4% [26.9–33.9%] |
| Planner, 240 ms, never plans ahead | | | 34.4% [31.3–37.6%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-ramp | micro-ramp |
| --- | --- | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 1.7% [0.0–5.0%], 0-2-58 | 13.3% [3.3–26.7%], 8-0-52 | 6.7% [0.0–16.7%], 4-0-56 |
| Planner, 240 ms | Greedy, 0 ms | 8.3% [0.0–18.3%], 4-2-54 | 16.7% [3.3–30.0%], 10-0-50 | 6.7% [0.0–16.7%], 4-0-56 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤9.5%], 0-0-60 | 6.7% [0.0–16.7%], 4-0-56 | 0.0% [≤9.5%], 0-0-60 |
| Planner, 500 ms | Random routes, 0 ms | 78.3% [63.3–91.7%], 46-2-12 | 93.3% [83.3–100.0%], 56-0-4 | 23.3% [10.0–40.0%], 14-0-46 |
| Planner, 240 ms | Greedy, 240 ms | 46.7% [31.7–61.7%], 22-12-26 | 58.3% [41.7–73.3%], 30-10-20 | 48.3% [31.7–63.3%], 22-14-24 |
| Planner, 100 ms | Greedy, 100 ms | 60.0% [45.0–73.3%], 26-20-14 | 73.3% [60.0–85.0%], 36-16-8 | 61.7% [45.0–76.7%], 32-10-18 |
| Planner, 0 ms | Planner, 100 ms | 80.0% [66.7–91.7%], 44-8-8 | 83.3% [70.0–95.0%], 46-8-6 | 93.3% [85.0–100.0%], 54-4-2 |
| Planner, 100 ms | Planner, 240 ms | 96.7% [90.0–100.0%], 58-0-2 | 93.3% [83.3–100.0%], 56-0-4 | 100.0% [≥90.5%], 60-0-0 |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%], 58-2-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 95.0% [86.7–100.0%], 56-2-2 | 93.3% [83.3–100.0%], 56-0-4 | 96.7% [90.0–100.0%], 58-0-2 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-ramp | micro-ramp |
| --- | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 241 [120, 417] | 280 [147, 512] | 458 [301, 920] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 585 [382, 920] | 458 [280, 920] | 920 [≥392] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | -23 [-134, 83] | 58 [-58, 176] | -12 [-134, 95] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥392] | 920 [≥392] | 585 [382, 920] |
| Blue (southern start) score | 50.0% | 50.0% | 50.0% |
| Draws | 2.4% | 2.6% | 2.0% |
| Unfinished at the harness budget | 0 | 0 | 0 |
| Ended by 58/64 dominance | 28.5% | 26.6% | 27.8% |
| Ended before half time | 17.1% | 11.8% | 6.9% |
| Mean game length (s) | 101.7 | 106.0 | 108.8 |
| Mean winning margin (squares) | 33.4 | 32.7 | 35.9 |
| Win rate of the 100 ms planner against the 240 ms planner | 96.7% | 93.3% | 100.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 3.3% | 6.7% | 0.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 31.8 vs 73.5 | 24.9 vs 62.6 | 38.9 vs 67.8 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 10.0% (368 of 3698) | 10.3% (406 of 3928) | 14.9% (602 of 4032) |
| Decided games with a cut, lost by the side cut first | n/a | n/a | n/a |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-ramp | micro-ramp |
| --- | --- | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −3.3 pts [−16.7, +6.7] | +3.3 pts [+0.0, +10.0] |
| Planner, 0 ms | Planner, 100 ms | +3.3 pts [−10.0, +16.7] | +13.3 pts [−1.7, +28.3] |
| Planner, 240 ms | Greedy, 240 ms | +11.7 pts [−1.7, +25.0] | +1.7 pts [−13.3, +16.7] |
| Planner, 100 ms | Greedy, 100 ms | +13.3 pts [−1.7, +28.3] | +1.7 pts [−15.0, +18.3] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | −3.3 pts [−10.0, +0.0] |
