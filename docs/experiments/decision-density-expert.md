# Ruleset comparison: expert boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-slow@0.1.0 vs micro-grace@0.2.0 vs micro-queue2@0.1.0 vs micro-flow@0.2.0. Runtime 137 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.7% [31.7–35.7%] | 32.4% [29.7–34.8%] | 14.2% [12.6–15.6%] | 1.7% [1.0–2.6%] |
| Greedy | 87.2% [85.2–89.2%] | 83.1% [81.4–84.7%] | 60.2% [59.2–61.3%] | 23.1% [20.9–25.3%] |
| Planner | 93.0% [91.4–94.7%] | 86.7% [84.9–88.4%] | 64.4% [63.3–65.3%] | 29.2% [27.0–31.3%] |
| Planner, 240 ms, never plans ahead | | | 41.4% [39.4–43.3%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 17.6% [15.8–19.5%] | 17.2% [15.4–19.1%] | 13.8% [12.3–15.5%] | 4.8% [3.5–6.2%] |
| Greedy | 80.3% [77.8–82.7%] | 75.1% [72.7–77.4%] | 68.6% [66.7–70.6%] | 41.2% [39.9–42.6%] |
| Planner | 92.5% [90.5–94.4%] | 82.8% [80.8–84.9%] | 75.4% [72.8–78.1%] | 46.7% [45.6–47.7%] |
| Planner, 240 ms, never plans ahead | | | 34.0% [33.0–35.0%] | |

## Score vs the field: Junction grace pause (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 41.6% [38.5–44.8%] | 38.6% [35.6–41.5%] | 8.5% [7.2–9.7%] | 2.7% [1.7–3.8%] |
| Greedy | 89.0% [87.2–90.8%] | 81.2% [79.6–82.9%] | 52.5% [50.6–54.4%] | 25.8% [23.8–27.8%] |
| Planner | 94.2% [92.8–95.6%] | 85.6% [83.9–87.2%] | 58.4% [56.6–60.1%] | 29.9% [27.8–31.9%] |
| Planner, 240 ms, never plans ahead | | | 42.1% [39.6–44.5%] | |

## Score vs the field: Two-junction turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.6% [31.2–36.1%] | 30.6% [28.0–33.2%] | 16.0% [14.0–18.1%] | 1.0% [0.3–1.9%] |
| Greedy | 86.5% [83.9–88.8%] | 80.6% [79.0–82.2%] | 61.9% [59.9–64.1%] | 23.1% [20.8–25.5%] |
| Planner | 90.3% [88.5–92.3%] | 86.9% [85.0–89.0%] | 67.1% [65.0–69.2%] | 30.7% [28.6–32.8%] |
| Planner, 240 ms, never plans ahead | | | 41.6% [39.7–43.5%] | |

## Score vs the field: Grace pause and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 41.6% [38.4–44.7%] | 37.4% [34.5–40.4%] | 7.8% [6.8–8.6%] | 1.7% [0.9–2.6%] |
| Greedy | 86.7% [84.9–88.5%] | 83.3% [81.6–85.0%] | 56.4% [53.8–58.8%] | 27.2% [25.1–29.4%] |
| Planner | 91.5% [89.7–93.3%] | 87.2% [85.0–89.4%] | 58.5% [56.5–60.6%] | 31.2% [29.0–33.4%] |
| Planner, 240 ms, never plans ahead | | | 39.4% [37.3–41.6%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% [≤4.9%], 0-0-120 | 51.7% [38.3–63.3%], 58-8-54 | 0.0% [≤4.9%], 0-0-120 | 12.5% [5.0–20.8%], 14-2-104 | 3.3% [0.0–8.3%], 4-0-116 |
| Planner, 240 ms | Greedy, 0 ms | 1.7% [0.0–5.0%], 2-0-118 | 48.3% [35.8–60.8%], 52-12-56 | 0.0% [≤4.9%], 0-0-120 | 16.7% [8.3–26.7%], 20-0-100 | 1.7% [0.0–5.0%], 2-0-118 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 1.7% [0.0–5.0%], 2-0-118 |
| Planner, 500 ms | Random routes, 0 ms | 42.5% [30.8–55.0%], 48-6-66 | 96.7% [91.7–100.0%], 116-0-4 | 30.0% [18.3–41.7%], 36-0-84 | 47.5% [35.8–60.0%], 54-6-60 | 40.0% [28.3–52.5%], 44-8-68 |
| Planner, 240 ms | Greedy, 240 ms | 74.2% [63.3–84.2%], 84-10-26 | 63.3% [51.7–74.2%], 66-20-34 | 65.0% [53.3–76.7%], 70-16-34 | 72.5% [62.5–82.5%], 78-18-24 | 55.8% [43.3–68.3%], 62-10-48 |
| Planner, 100 ms | Greedy, 100 ms | 64.2% [52.5–75.0%], 66-22-32 | 67.5% [55.8–78.3%], 72-18-30 | 69.2% [58.3–80.0%], 76-14-30 | 65.8% [55.0–75.8%], 72-14-34 | 60.8% [49.2–72.5%], 64-18-38 |
| Planner, 0 ms | Planner, 100 ms | 77.5% [66.7–87.5%], 92-2-26 | 75.8% [65.0–85.8%], 88-6-26 | 82.5% [72.5–91.7%], 98-2-20 | 61.7% [49.2–73.3%], 72-4-44 | 70.0% [58.3–80.8%], 80-8-32 |
| Planner, 100 ms | Planner, 240 ms | 100.0% [≥95.1%], 120-0-0 | 70.0% [60.0–80.0%], 72-24-24 | 100.0% [≥95.1%], 120-0-0 | 98.3% [95.0–100.0%], 118-0-2 | 97.5% [93.3–100.0%], 116-2-2 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% [≥95.1%], 120-0-0 | 68.3% [57.5–79.2%], 74-16-30 | 100.0% [≥95.1%], 120-0-0 | 95.0% [88.3–100.0%], 114-0-6 | 98.3% [95.0–100.0%], 118-0-2 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 92.5% [85.8–98.3%], 110-2-8 | 100.0% [≥95.1%], 120-0-0 | 98.3% [95.0–100.0%], 118-0-2 |

## Speed vs judgement summary

| Measure | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 215 [120, 338] | 199 [108, 313] | 269 [168, 417] | 83 [-6, 176] | 147 [58, 250] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [≥516] | 147 [70, 241] | 920 [≥516] | 708 [512, 920] | 636 [458, 920] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 183 [95, 290] | 95 [12, 183] | 108 [23, 207] | 168 [89, 269] | 41 [-47, 134] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 1.7% | 2.3% | 1.7% | 1.8% | 1.8% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 53.3% | 39.4% | 52.6% | 45.3% | 47.9% |
| Mean game length (s) | 78.5 | 99.4 | 77.6 | 84.7 | 82.7 |
| Mean winning margin (squares) | 40.1 | 35.7 | 39.5 | 37.9 | 38.6 |
| Win rate of the 100 ms planner against the 240 ms planner | 100.0% | 60.0% | 100.0% | 98.3% | 96.7% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.0% | 20.0% | 0.0% | 1.7% | 1.7% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 10.9 vs 180.9 | 1.4 vs 106.3 | 5.5 vs 54.8 | 12.7 vs 153.6 | 5.3 vs 47.1 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 223.7 vs 43.7 | 143.0 vs 35.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −30.0 pts [−40.0, −20.8] | +0.0 pts [+0.0, +0.0] | −1.7 pts [−5.0, +0.0] | −2.5 pts [−6.7, +0.0] |
| Planner, 0 ms | Planner, 100 ms | −1.7 pts [−10.8, +8.3] | +5.0 pts [−5.8, +15.8] | −15.8 pts [−29.2, −1.7] | −7.5 pts [−20.0, +5.8] |
| Planner, 240 ms | Greedy, 240 ms | −10.8 pts [−23.3, +1.7] | −9.2 pts [−23.3, +5.8] | −1.7 pts [−16.7, +13.3] | −18.3 pts [−32.5, −3.3] |
| Planner, 100 ms | Greedy, 100 ms | +3.3 pts [−6.7, +13.3] | +5.0 pts [−5.8, +15.8] | +1.7 pts [−13.3, +16.7] | −3.3 pts [−19.2, +12.5] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |

