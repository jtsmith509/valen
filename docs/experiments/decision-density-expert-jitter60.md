# Ruleset comparison: expert boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-slow@0.1.0 vs micro-grace@0.2.0 vs micro-queue2@0.1.0 vs micro-flow@0.2.0. Runtime 131 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 35.6% [33.2–37.9%] | 31.1% [28.6–33.7%] | 13.7% [11.9–15.6%] | 1.3% [0.6–2.2%] |
| Greedy | 91.9% [90.4–93.3%] | 79.0% [77.5–80.8%] | 59.1% [58.0–60.2%] | 23.6% [21.6–25.6%] |
| Planner | 96.4% [94.9–97.8%] | 82.6% [81.4–84.0%] | 64.0% [62.9–65.0%] | 29.0% [27.2–31.0%] |
| Planner, 240 ms, never plans ahead | | | 42.6% [40.6–44.4%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 17.5% [15.6–19.4%] | 18.3% [16.5–20.0%] | 13.4% [11.4–15.3%] | 4.9% [3.3–6.5%] |
| Greedy | 81.2% [79.0–83.3%] | 80.6% [78.6–82.6%] | 66.0% [64.0–68.2%] | 41.4% [39.7–42.9%] |
| Planner | 88.4% [86.1–90.6%] | 86.6% [84.4–88.9%] | 72.2% [69.7–74.8%] | 46.2% [45.0–47.3%] |
| Planner, 240 ms, never plans ahead | | | 33.5% [32.2–35.0%] | |

## Score vs the field: Junction grace pause (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 47.0% [44.1–49.9%] | 15.7% [13.8–17.4%] | 7.4% [6.2–8.7%] | 5.8% [4.3–7.4%] |
| Greedy | 94.0% [93.1–94.9%] | 75.1% [73.8–76.3%] | 56.0% [54.4–57.7%] | 30.3% [28.5–32.2%] |
| Planner | 97.6% [96.7–98.6%] | 80.8% [79.9–81.8%] | 59.9% [58.3–61.4%] | 32.6% [31.0–34.2%] |
| Planner, 240 ms, never plans ahead | | | 47.6% [45.8–49.6%] | |

## Score vs the field: Two-junction turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 38.1% [35.3–40.8%] | 32.0% [29.3–34.7%] | 14.2% [12.3–16.1%] | 1.0% [0.4–1.7%] |
| Greedy | 85.8% [83.6–88.1%] | 82.8% [81.0–84.7%] | 60.0% [58.5–61.8%] | 22.5% [20.1–25.0%] |
| Planner | 89.7% [87.9–91.5%] | 88.6% [86.8–90.5%] | 66.3% [64.8–67.8%] | 28.9% [26.9–30.8%] |
| Planner, 240 ms, never plans ahead | | | 40.0% [38.1–42.0%] | |

## Score vs the field: Grace pause and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 45.7% [42.9–48.5%] | 33.1% [30.2–35.8%] | 9.0% [7.6–10.3%] | 2.4% [1.4–3.4%] |
| Greedy | 90.3% [88.5–92.2%] | 79.9% [78.5–81.3%] | 55.6% [53.2–58.1%] | 25.7% [23.9–27.6%] |
| Planner | 93.4% [91.9–94.9%] | 85.8% [84.4–87.1%] | 58.3% [56.7–59.9%] | 28.8% [26.9–30.8%] |
| Planner, 240 ms, never plans ahead | | | 42.2% [40.1–44.1%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% [≤4.9%], 0-0-120 | 30.8% [20.0–42.5%], 34-6-80 | 0.0% [≤4.9%], 0-0-120 | 8.3% [1.7–16.7%], 10-0-110 | 0.0% [≤4.9%], 0-0-120 |
| Planner, 240 ms | Greedy, 0 ms | 0.0% [≤4.9%], 0-0-120 | 26.7% [16.7–39.2%], 30-4-86 | 0.0% [≤4.9%], 0-0-120 | 8.3% [1.7–16.7%], 10-0-110 | 0.8% [0.0–2.5%], 0-2-118 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 2.5% [0.0–6.7%], 2-2-116 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 |
| Planner, 500 ms | Random routes, 0 ms | 28.3% [18.3–40.0%], 34-0-86 | 90.8% [83.3–97.5%], 108-2-10 | 28.3% [18.3–40.0%], 30-8-82 | 29.2% [18.3–40.8%], 30-10-80 | 24.2% [14.2–35.8%], 28-2-90 |
| Planner, 240 ms | Greedy, 240 ms | 79.2% [68.3–88.3%], 94-2-24 | 70.0% [58.3–80.8%], 82-4-34 | 67.5% [55.0–79.2%], 76-10-34 | 80.0% [70.0–89.2%], 94-4-22 | 64.2% [51.7–75.0%], 74-6-40 |
| Planner, 100 ms | Greedy, 100 ms | 72.5% [60.8–83.3%], 86-2-32 | 63.3% [50.8–74.2%], 72-8-40 | 79.2% [68.3–88.3%], 94-2-24 | 61.7% [49.2–73.3%], 72-4-44 | 73.3% [61.7–84.2%], 86-4-30 |
| Planner, 0 ms | Planner, 100 ms | 93.3% [85.0–98.3%], 112-0-8 | 53.3% [41.7–64.2%], 52-24-44 | 100.0% [≥95.1%], 120-0-0 | 55.0% [44.2–65.8%], 56-20-44 | 82.5% [74.2–90.0%], 92-14-14 |
| Planner, 100 ms | Planner, 240 ms | 100.0% [≥95.1%], 120-0-0 | 74.2% [63.3–84.2%], 88-2-30 | 100.0% [≥95.1%], 120-0-0 | 99.2% [97.5–100.0%], 118-2-0 | 100.0% [≥95.1%], 120-0-0 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% [≥95.1%], 120-0-0 | 83.3% [74.2–91.7%], 98-4-18 | 99.2% [97.5–100.0%], 118-2-0 | 95.0% [88.3–100.0%], 114-0-6 | 98.3% [95.0–100.0%], 118-0-2 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 89.2% [80.8–95.8%], 106-2-12 | 100.0% [≥95.1%], 120-0-0 | 96.7% [91.7–100.0%], 116-0-4 |

## Speed vs judgement summary

| Measure | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 458 [301, 708] | 23 [-58, 101] | 920 [≥516] | 35 [-41, 114] | 269 [183, 382] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [≥516] | 183 [95, 290] | 920 [≥516] | 830 [636, 920] | 920 [≥516] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 232 [134, 352] | 147 [58, 250] | 127 [35, 232] | 241 [147, 366] | 101 [12, 191] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 0.7% | 1.7% | 1.5% | 1.3% | 1.3% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 54.5% | 41.9% | 54.8% | 49.0% | 50.9% |
| Mean game length (s) | 78.2 | 98.0 | 80.7 | 82.7 | 81.6 |
| Mean winning margin (squares) | 41.2 | 36.4 | 41.6 | 39.2 | 40.0 |
| Win rate of the 100 ms planner against the 240 ms planner | 100.0% | 73.3% | 100.0% | 98.3% | 100.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.0% | 25.0% | 0.0% | 0.0% | 0.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 117.0 vs 149.7 | 0.0 vs 105.0 | 91.6 vs 128.5 | 19.5 vs 146.1 | 12.5 vs 69.2 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 167.3 vs 22.2 | 114.8 vs 19.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −25.8 pts [−36.7, −15.8] | +0.0 pts [+0.0, +0.0] | −0.8 pts [−2.5, +0.0] | +0.0 pts [+0.0, +0.0] |
| Planner, 0 ms | Planner, 100 ms | −40.0 pts [−50.8, −29.2] | +6.7 pts [+1.7, +13.3] | −38.3 pts [−50.0, −25.8] | −10.8 pts [−20.0, −1.7] |
| Planner, 240 ms | Greedy, 240 ms | −9.2 pts [−23.3, +5.0] | −11.7 pts [−25.8, +2.5] | +0.8 pts [−11.7, +14.2] | −15.0 pts [−30.8, +1.7] |
| Planner, 100 ms | Greedy, 100 ms | −9.2 pts [−24.2, +5.8] | +6.7 pts [−7.5, +20.0] | −10.8 pts [−27.5, +5.0] | +0.8 pts [−15.0, +15.8] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |

