# Ruleset comparison: beginner boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-fortify@0.1.0 vs micro-shield@0.1.0 vs micro-slowraid@0.1.0 vs micro-antisnowball@0.1.0. Runtime 165 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.4% [18.3–22.6%] | 21.9% [19.7–24.2%] | 16.5% [14.6–18.5%] | 5.4% [4.0–6.9%] |
| Greedy | 89.7% [87.7–91.5%] | 78.6% [76.5–80.7%] | 63.7% [61.9–65.6%] | 38.3% [36.2–40.5%] |
| Planner | 92.0% [90.1–93.8%] | 81.7% [80.1–83.5%] | 66.9% [64.8–69.1%] | 41.2% [39.2–43.2%] |
| Planner, 240 ms, never plans ahead | | | 33.6% [31.4–35.9%] | |

## Score vs the field: Fortified squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.8% [26.5–31.2%] | 30.2% [27.4–32.8%] | 19.9% [17.8–22.0%] | 1.8% [0.9–2.9%] |
| Greedy | 87.4% [85.8–89.2%] | 79.9% [78.0–81.9%] | 67.6% [65.6–69.9%] | 29.8% [26.7–33.0%] |
| Planner | 89.7% [87.6–91.7%] | 82.0% [79.4–84.6%] | 66.1% [64.4–67.8%] | 30.1% [27.6–32.6%] |
| Planner, 240 ms, never plans ahead | | | 36.6% [34.7–38.5%] | |

## Score vs the field: Fresh-claim shield (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.5% [18.3–22.6%] | 18.9% [16.8–20.9%] | 15.3% [13.2–17.4%] | 5.8% [4.4–7.5%] |
| Greedy | 86.0% [83.3–88.7%] | 78.3% [76.2–80.4%] | 64.8% [63.1–66.5%] | 38.9% [36.9–41.0%] |
| Planner | 91.2% [89.0–93.2%] | 82.6% [80.8–84.5%] | 66.8% [64.8–69.0%] | 42.4% [40.1–44.7%] |
| Planner, 240 ms, never plans ahead | | | 38.5% [36.6–40.6%] | |

## Score vs the field: Slower on enemy ground (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 18.7% [16.5–20.8%] | 18.0% [15.7–20.3%] | 15.2% [13.2–17.3%] | 6.5% [5.1–8.1%] |
| Greedy | 87.5% [85.2–89.6%] | 81.4% [79.6–83.2%] | 63.9% [62.5–65.4%] | 41.1% [39.8–42.4%] |
| Planner | 90.2% [88.3–92.0%] | 83.7% [82.1–85.4%] | 67.1% [65.1–69.2%] | 42.9% [41.5–44.4%] |
| Planner, 240 ms, never plans ahead | | | 33.8% [32.2–35.6%] | |

## Score vs the field: All anti-snowball rules (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 25.3% [22.4–28.1%] | 25.5% [22.8–28.1%] | 17.5% [15.3–19.8%] | 2.9% [1.8–4.1%] |
| Greedy | 85.9% [83.8–87.8%] | 84.6% [82.6–86.5%] | 69.3% [66.9–71.8%] | 35.5% [32.7–38.2%] |
| Planner | 82.6% [80.6–84.6%] | 83.0% [80.6–85.3%] | 67.7% [65.6–69.7%] | 36.3% [33.8–38.5%] |
| Planner, 240 ms, never plans ahead | | | 34.0% [31.6–36.3%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 15.8% [8.3–25.0%], 12-14-94 | 11.7% [5.0–20.0%], 14-0-106 | 19.2% [10.8–29.2%], 18-10-92 | 14.2% [6.7–23.3%], 16-2-102 | 16.7% [8.3–26.7%], 20-0-100 |
| Planner, 240 ms | Greedy, 0 ms | 8.3% [2.5–15.8%], 8-4-108 | 11.7% [5.0–20.0%], 12-4-104 | 13.3% [5.8–22.5%], 14-4-102 | 15.8% [7.5–25.0%], 18-2-100 | 10.8% [4.2–19.2%], 10-6-104 |
| Planner, 500 ms | Greedy, 240 ms | 4.2% [0.0–9.2%], 4-2-114 | 0.0% [≤4.9%], 0-0-120 | 9.2% [3.3–16.7%], 10-2-108 | 0.0% [≤4.9%], 0-0-120 | 0.8% [0.0–2.5%], 0-2-118 |
| Planner, 500 ms | Random routes, 0 ms | 83.3% [74.2–91.7%], 98-4-18 | 60.0% [47.5–71.7%], 68-8-44 | 85.0% [76.7–93.3%], 100-4-16 | 82.5% [72.5–91.7%], 98-2-20 | 70.0% [58.3–80.8%], 80-8-32 |
| Planner, 240 ms | Greedy, 240 ms | 59.2% [49.2–68.3%], 46-50-24 | 50.8% [40.0–62.5%], 44-34-42 | 62.5% [52.5–71.7%], 52-46-22 | 61.7% [52.5–70.8%], 48-52-20 | 52.5% [40.8–65.0%], 56-14-50 |
| Planner, 100 ms | Greedy, 100 ms | 60.8% [50.8–70.0%], 48-50-22 | 62.5% [52.5–71.7%], 58-34-28 | 55.8% [45.8–65.8%], 46-42-32 | 55.8% [46.7–65.0%], 40-54-26 | 49.2% [37.5–60.8%], 50-18-52 |
| Planner, 0 ms | Planner, 100 ms | 86.7% [77.5–94.2%], 102-4-14 | 68.3% [55.8–80.0%], 80-4-36 | 79.2% [68.3–88.3%], 92-6-22 | 80.0% [72.5–87.5%], 80-32-8 | 47.5% [35.8–60.0%], 54-6-60 |
| Planner, 100 ms | Planner, 240 ms | 86.7% [78.3–95.0%], 104-0-16 | 88.3% [80.0–95.0%], 104-4-12 | 91.7% [85.0–98.3%], 110-0-10 | 89.2% [80.8–96.7%], 106-2-12 | 80.8% [70.8–89.2%], 94-6-20 |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%], 118-0-2 | 100.0% [≥95.1%], 120-0-0 | 96.7% [91.7–100.0%], 116-0-4 | 98.3% [95.0–100.0%], 118-0-2 | 95.0% [88.3–100.0%], 114-0-6 |
| Greedy, 100 ms | Greedy, 240 ms | 87.5% [78.3–95.0%], 104-2-14 | 81.7% [71.7–90.0%], 96-4-20 | 82.5% [72.5–90.8%], 98-2-20 | 90.8% [83.3–97.5%], 108-2-10 | 85.0% [75.0–93.3%], 102-0-18 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥95.1%], 120-0-0 | 98.3% [95.0–100.0%], 118-0-2 | 98.3% [95.0–100.0%], 118-0-2 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 325 [215, 483] | 134 [41, 241] | 232 [134, 352] | 241 [168, 338] | -17 [-101, 70] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 325 [223, 512] | 352 [241, 512] | 417 [301, 708] | 366 [250, 585] | 250 [154, 366] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 64 [-6, 134] | 6 [-70, 89] | 89 [17, 161] | 83 [17, 154] | 17 [-64, 108] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 830 [636, 920] | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 3.6% | 2.8% | 3.4% | 4.6% | 2.3% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 24.9% | 41.6% | 16.2% | 23.4% | 35.2% |
| Mean game length (s) | 103.6 | 91.3 | 110.0 | 105.6 | 98.8 |
| Mean winning margin (squares) | 32.2 | 35.1 | 28.3 | 31.2 | 33.1 |
| Win rate of the 100 ms planner against the 240 ms planner | 86.7% | 86.7% | 91.7% | 88.3% | 78.3% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 13.3% | 10.0% | 8.3% | 10.0% | 16.7% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 5.2 vs 82.2 | 10.4 vs 115.1 | 6.6 vs 90.9 | 1.6 vs 28.7 | 8.0 vs 65.7 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | +1.7 pts [−10.0, +13.3] | +5.0 pts [−3.3, +15.0] | +2.5 pts [−7.5, +11.7] | −5.8 pts [−20.0, +6.7] |
| Planner, 0 ms | Planner, 100 ms | −18.3 pts [−31.7, −4.2] | −7.5 pts [−15.0, −1.7] | −6.7 pts [−15.8, +3.3] | −39.2 pts [−53.3, −22.5] |
| Planner, 240 ms | Greedy, 240 ms | −8.3 pts [−22.5, +5.8] | +3.3 pts [−6.7, +12.5] | +2.5 pts [−10.0, +15.8] | −6.7 pts [−22.5, +9.2] |
| Planner, 100 ms | Greedy, 100 ms | +1.7 pts [−11.7, +15.0] | −5.0 pts [−14.2, +4.2] | −5.0 pts [−15.8, +5.8] | −11.7 pts [−27.5, +4.2] |
| Greedy, 240 ms | Random routes, 240 ms | +0.8 pts [+0.0, +2.5] | +0.8 pts [+0.0, +2.5] | +0.8 pts [+0.0, +2.5] | +0.8 pts [+0.0, +2.5] |

