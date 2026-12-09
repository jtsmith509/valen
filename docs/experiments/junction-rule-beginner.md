# Ruleset comparison: beginner boards

28,080 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-straight@0.1.0 vs micro-slow@0.1.0. Runtime 100 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.4% [18.3–22.6%] | 21.9% [19.7–24.2%] | 16.5% [14.6–18.5%] | 5.4% [4.0–6.9%] |
| Greedy | 89.7% [87.7–91.5%] | 78.6% [76.5–80.7%] | 63.7% [61.9–65.6%] | 38.3% [36.2–40.5%] |
| Planner | 92.0% [90.1–93.8%] | 81.7% [80.1–83.5%] | 66.9% [64.8–69.1%] | 41.2% [39.2–43.2%] |
| Planner, 240 ms, never plans ahead | | | 33.6% [31.4–35.9%] | |

## Score vs the field: Valen Micro, keep straight at junctions (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 29.2% [25.6–33.1%] | 28.5% [25.0–31.9%] | 20.6% [17.8–23.1%] | 11.7% [9.8–13.8%] |
| Greedy | 89.0% [86.9–91.0%] | 78.1% [75.6–80.6%] | 54.9% [51.5–58.3%] | 28.6% [26.0–31.3%] |
| Planner | 91.9% [89.6–94.0%] | 80.8% [78.6–82.9%] | 53.8% [51.0–56.5%] | 28.1% [25.7–30.7%] |
| Planner, 240 ms, never plans ahead | | | 54.9% [51.7–57.8%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.0% [12.0–15.8%] | 13.3% [11.7–14.9%] | 12.8% [10.8–14.7%] | 11.8% [9.8–13.7%] |
| Greedy | 84.3% [81.2–87.4%] | 71.7% [69.4–74.2%] | 68.4% [65.8–71.0%] | 47.3% [45.1–49.8%] |
| Planner | 89.7% [87.2–92.2%] | 75.6% [73.8–77.4%] | 72.8% [70.1–75.6%] | 50.8% [48.3–53.5%] |
| Planner, 240 ms, never plans ahead | | | 37.6% [35.3–40.7%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-straight | micro-slow |
| --- | --- | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 15.8% [8.3–25.0%], 12-14-94 | 6.7% [1.7–13.3%], 6-4-110 | 49.2% [38.3–59.2%], 38-42-40 |
| Planner, 240 ms | Greedy, 0 ms | 8.3% [2.5–15.8%], 8-4-108 | 8.3% [2.5–15.0%], 8-4-108 | 30.8% [20.0–42.5%], 34-6-80 |
| Planner, 500 ms | Greedy, 240 ms | 4.2% [0.0–9.2%], 4-2-114 | 11.7% [4.2–20.0%], 12-4-104 | 13.3% [5.0–21.7%], 16-0-104 |
| Planner, 500 ms | Random routes, 0 ms | 83.3% [74.2–91.7%], 98-4-18 | 54.2% [42.5–66.7%], 62-6-52 | 99.2% [97.5–100.0%], 118-2-0 |
| Planner, 240 ms | Greedy, 240 ms | 59.2% [49.2–68.3%], 46-50-24 | 48.3% [39.2–56.7%], 30-56-34 | 59.2% [50.0–68.3%], 46-50-24 |
| Planner, 100 ms | Greedy, 100 ms | 60.8% [50.8–70.0%], 48-50-22 | 60.0% [50.8–69.2%], 46-52-22 | 60.0% [50.8–69.2%], 46-52-22 |
| Planner, 0 ms | Planner, 100 ms | 86.7% [77.5–94.2%], 102-4-14 | 87.5% [79.2–95.0%], 102-6-12 | 85.0% [75.8–92.5%], 98-8-14 |
| Planner, 100 ms | Planner, 240 ms | 86.7% [78.3–95.0%], 104-0-16 | 94.2% [87.5–99.2%], 112-2-6 | 56.7% [48.3–65.0%], 34-68-18 |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%], 118-0-2 | 90.8% [83.3–96.7%], 106-6-8 | 86.7% [78.3–95.0%], 104-0-16 |
| Greedy, 100 ms | Greedy, 240 ms | 87.5% [78.3–95.0%], 104-2-14 | 89.2% [80.8–96.7%], 106-2-12 | 53.3% [45.0–62.5%], 34-60-26 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥95.1%], 120-0-0 | 51.7% [45.8–57.5%], 14-96-10 | 98.3% [95.0–100.0%], 118-0-2 |

## Speed vs judgement summary

| Measure | micro | micro-straight | micro-slow |
| --- | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 325 [215, 483] | 338 [232, 512] | 301 [199, 436] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 325 [223, 512] | 483 [338, 830] | 47 [-12, 108] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 64 [-6, 134] | -12 [-76, 47] | 64 [0, 134] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 830 [636, 920] | 436 [313, 636] | 920 [≥516] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% |
| Draws | 3.6% | 6.4% | 5.6% |
| Unfinished at the harness budget | 0 | 0 | 0 |
| Ended by 58/64 dominance | 24.9% | 12.3% | 17.4% |
| Mean game length (s) | 103.6 | 112.7 | 112.2 |
| Mean winning margin (squares) | 32.2 | 24.8 | 27.0 |
| Win rate of the 100 ms planner against the 240 ms planner | 86.7% | 93.3% | 28.3% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 13.3% | 5.0% | 15.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 3.3 vs 79.8 | 0.9 vs 24.5 | 0.0 vs 21.3 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-straight | micro-slow |
| --- | --- | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | +7.5 pts [−1.7, +17.5] | −30.0 pts [−40.0, −20.0] |
| Planner, 0 ms | Planner, 100 ms | +0.8 pts [−2.5, +5.0] | −1.7 pts [−6.7, +2.5] |
| Planner, 240 ms | Greedy, 240 ms | −10.8 pts [−22.5, +0.8] | +0.0 pts [−9.2, +9.2] |
| Planner, 100 ms | Greedy, 100 ms | −0.8 pts [−6.7, +5.0] | −0.8 pts [−2.5, +0.0] |
| Greedy, 240 ms | Random routes, 240 ms | −6.7 pts [−14.2, −0.8] | +0.8 pts [+0.0, +2.5] |

