# Ruleset comparison: expert boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-fortify@0.1.0 vs micro-shield@0.1.0 vs micro-slowraid@0.1.0 vs micro-antisnowball@0.1.0. Runtime 125 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.7% [31.7–35.7%] | 32.4% [29.7–34.8%] | 14.2% [12.6–15.6%] | 1.7% [1.0–2.6%] |
| Greedy | 87.2% [85.2–89.2%] | 83.1% [81.4–84.7%] | 60.2% [59.2–61.3%] | 23.1% [20.9–25.3%] |
| Planner | 93.0% [91.4–94.7%] | 86.7% [84.9–88.4%] | 64.4% [63.3–65.3%] | 29.2% [27.0–31.3%] |
| Planner, 240 ms, never plans ahead | | | 41.4% [39.4–43.3%] | |

## Score vs the field: Fortified squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 44.1% [41.7–46.4%] | 41.8% [39.3–44.4%] | 18.5% [16.9–20.2%] | 0.0% [≤4.9%] |
| Greedy | 88.3% [86.5–90.0%] | 84.7% [82.9–86.4%] | 59.0% [57.6–60.3%] | 18.2% [16.5–19.9%] |
| Planner | 92.2% [90.6–93.8%] | 84.9% [83.3–86.5%] | 62.3% [60.8–63.6%] | 18.3% [16.7–19.8%] |
| Planner, 240 ms, never plans ahead | | | 37.8% [36.7–39.1%] | |

## Score vs the field: Fresh-claim shield (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 31.2% [28.9–33.4%] | 29.0% [26.5–31.5%] | 12.2% [10.6–13.8%] | 1.9% [1.0–2.8%] |
| Greedy | 85.8% [84.2–87.5%] | 82.1% [80.4–83.9%] | 59.7% [58.5–60.8%] | 26.0% [23.9–28.2%] |
| Planner | 94.2% [92.8–95.6%] | 87.4% [85.4–89.2%] | 64.5% [63.5–65.5%] | 31.5% [29.4–33.7%] |
| Planner, 240 ms, never plans ahead | | | 44.6% [43.1–46.0%] | |

## Score vs the field: Slower on enemy ground (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.3% [25.8–30.8%] | 29.5% [26.9–32.1%] | 13.2% [11.5–15.0%] | 2.2% [1.3–3.0%] |
| Greedy | 85.2% [83.6–86.9%] | 83.6% [81.9–85.5%] | 61.0% [60.0–61.9%] | 29.6% [27.4–31.8%] |
| Planner | 92.8% [91.3–94.3%] | 88.4% [86.5–90.4%] | 63.7% [62.7–64.7%] | 35.6% [33.1–37.8%] |
| Planner, 240 ms, never plans ahead | | | 37.0% [34.9–39.1%] | |

## Score vs the field: All anti-snowball rules (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 40.3% [38.2–42.5%] | 42.0% [40.1–43.8%] | 17.0% [15.3–18.9%] | 0.1% [0.0–0.4%] |
| Greedy | 89.9% [88.1–91.7%] | 85.2% [83.5–87.0%] | 61.9% [60.7–63.1%] | 20.0% [18.0–22.0%] |
| Planner | 88.5% [86.5–90.6%] | 86.0% [84.4–87.6%] | 62.4% [61.3–63.5%] | 20.1% [18.3–21.7%] |
| Planner, 240 ms, never plans ahead | | | 36.3% [34.9–37.7%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 2.5% [0.0–6.7%], 2-2-116 | 0.0% [≤4.9%], 0-0-120 | 1.7% [0.0–5.0%], 2-0-118 |
| Planner, 240 ms | Greedy, 0 ms | 1.7% [0.0–5.0%], 2-0-118 | 0.0% [≤4.9%], 0-0-120 | 1.7% [0.0–5.0%], 2-0-118 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 |
| Planner, 500 ms | Random routes, 0 ms | 42.5% [30.8–55.0%], 48-6-66 | 11.7% [5.0–20.0%], 12-4-104 | 46.7% [34.2–60.0%], 54-4-62 | 60.0% [48.3–71.7%], 68-8-44 | 13.3% [5.0–23.3%], 16-0-104 |
| Planner, 240 ms | Greedy, 240 ms | 74.2% [63.3–84.2%], 84-10-26 | 64.2% [52.5–76.7%], 76-2-42 | 72.5% [61.7–82.5%], 80-14-26 | 66.7% [55.8–77.5%], 72-16-32 | 52.5% [40.0–64.2%], 60-6-54 |
| Planner, 100 ms | Greedy, 100 ms | 64.2% [52.5–75.0%], 66-22-32 | 51.7% [40.0–63.3%], 54-16-50 | 63.3% [51.7–73.3%], 66-20-34 | 64.2% [53.3–75.8%], 68-18-34 | 47.5% [35.0–59.2%], 52-10-58 |
| Planner, 0 ms | Planner, 100 ms | 77.5% [66.7–87.5%], 92-2-26 | 77.5% [67.5–86.7%], 90-6-24 | 73.3% [62.5–84.2%], 84-8-28 | 69.2% [57.5–80.0%], 76-14-30 | 48.3% [36.7–60.8%], 52-12-56 |
| Planner, 100 ms | Planner, 240 ms | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 98.3% [95.0–100.0%], 118-0-2 | 100.0% [≥95.1%], 120-0-0 | 99.2% [97.5–100.0%], 118-2-0 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 215 [120, 338] | 215 [127, 325] | 176 [89, 290] | 140 [53, 241] | -12 [-95, 76] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 183 [95, 290] | 101 [17, 207] | 168 [83, 269] | 120 [41, 215] | 17 [-70, 101] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 1.7% | 1.2% | 2.0% | 1.8% | 1.6% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 53.3% | 59.4% | 29.7% | 51.7% | 55.3% |
| Mean game length (s) | 78.5 | 71.4 | 98.6 | 81.4 | 78.7 |
| Mean winning margin (squares) | 40.1 | 42.5 | 35.2 | 39.5 | 40.3 |
| Win rate of the 100 ms planner against the 240 ms planner | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 10.9 vs 180.9 | 30.8 vs 157.8 | 15.3 vs 279.0 | 10.2 vs 108.9 | 14.0 vs 170.0 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |
| Planner, 0 ms | Planner, 100 ms | +0.0 pts [−15.0, +14.2] | −4.2 pts [−16.7, +8.3] | −8.3 pts [−20.8, +5.0] | −29.2 pts [−45.0, −12.5] |
| Planner, 240 ms | Greedy, 240 ms | −10.0 pts [−26.7, +7.5] | −1.7 pts [−13.3, +9.2] | −7.5 pts [−21.7, +6.7] | −21.7 pts [−38.3, −6.7] |
| Planner, 100 ms | Greedy, 100 ms | −12.5 pts [−27.5, +3.3] | −0.8 pts [−15.0, +12.5] | +0.0 pts [−13.3, +13.3] | −16.7 pts [−34.2, +0.8] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |

