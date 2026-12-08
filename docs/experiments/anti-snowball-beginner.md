# Ruleset comparison: beginner boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-fortify@0.1.0 vs micro-shield@0.1.0 vs micro-slowraid@0.1.0 vs micro-antisnowball@0.1.0. Runtime 96 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 19.5% [17.6–21.5%] | 21.6% [19.4–23.8%] | 16.6% [14.8–18.5%] | 4.9% [3.5–6.3%] |
| Greedy | 89.9% [88.0–91.8%] | 78.5% [76.5–80.4%] | 63.1% [61.4–64.9%] | 39.1% [37.0–41.2%] |
| Planner | 93.0% [91.2–94.7%] | 81.6% [80.0–83.2%] | 66.5% [64.5–68.7%] | 41.6% [39.7–43.4%] |
| Planner, 240 ms, never plans ahead | | | 34.0% [31.9–36.2%] | |

## Score vs the field: Fortified squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 30.8% [28.0–33.6%] | 29.4% [26.7–32.0%] | 18.1% [16.2–20.2%] | 1.4% [0.6–2.3%] |
| Greedy | 84.0% [81.7–86.3%] | 82.3% [80.4–84.2%] | 65.8% [64.0–67.6%] | 31.0% [28.5–33.5%] |
| Planner | 89.5% [87.7–91.3%] | 85.4% [83.5–87.2%] | 65.8% [64.0–67.5%] | 28.5% [26.1–30.7%] |
| Planner, 240 ms, never plans ahead | | | 38.1% [35.8–40.2%] | |

## Score vs the field: Fresh-claim shield (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.8% [18.6–23.0%] | 20.1% [18.0–22.1%] | 15.1% [13.1–17.2%] | 5.1% [3.6–6.8%] |
| Greedy | 87.1% [84.5–89.7%] | 77.7% [75.6–79.9%] | 64.1% [62.2–66.0%] | 38.9% [36.8–41.0%] |
| Planner | 91.9% [89.8–93.8%] | 82.3% [80.7–84.0%] | 66.6% [64.5–68.7%] | 42.6% [40.2–45.1%] |
| Planner, 240 ms, never plans ahead | | | 37.8% [35.9–39.9%] | |

## Score vs the field: Slower on enemy ground (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 17.4% [15.3–19.4%] | 18.5% [16.5–20.5%] | 15.1% [13.1–17.2%] | 5.9% [4.3–7.8%] |
| Greedy | 88.1% [85.9–90.1%] | 81.1% [79.3–82.9%] | 64.0% [62.6–65.6%] | 41.9% [40.6–43.2%] |
| Planner | 90.4% [88.5–92.2%] | 83.7% [81.9–85.5%] | 66.5% [64.5–68.8%] | 43.6% [42.1–45.2%] |
| Planner, 240 ms, never plans ahead | | | 33.8% [32.3–35.3%] | |

## Score vs the field: All anti-snowball rules (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 27.4% [24.9–29.9%] | 26.7% [23.8–29.5%] | 16.0% [14.2–18.0%] | 2.9% [1.9–4.0%] |
| Greedy | 86.5% [84.4–88.5%] | 84.4% [82.6–86.5%] | 68.3% [66.4–70.3%] | 37.4% [34.9–40.0%] |
| Planner | 85.4% [83.0–87.6%] | 81.3% [79.0–83.5%] | 67.8% [66.0–69.6%] | 34.1% [31.5–36.7%] |
| Planner, 240 ms, never plans ahead | | | 31.7% [29.2–34.0%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 15.0% [7.5–24.2%] | 14.2% [6.7–23.3%] | 18.3% [10.0–28.3%] | 12.5% [5.0–21.7%] | 16.7% [8.3–25.0%] |
| Planner, 240 ms | Greedy, 0 ms | 10.0% [3.3–18.3%] | 16.7% [8.3–25.0%] | 12.5% [5.0–20.8%] | 14.2% [6.7–23.3%] | 15.0% [6.7–25.0%] |
| Planner, 500 ms | Greedy, 240 ms | 3.3% [0.0–8.3%] | 0.0% [0.0–4.9%] | 10.8% [4.2–19.2%] | 0.0% [0.0–4.9%] | 0.0% [0.0–4.9%] |
| Planner, 500 ms | Random routes, 0 ms | 86.7% [77.5–94.2%] | 40.8% [29.2–52.5%] | 85.0% [75.8–93.3%] | 83.3% [73.3–91.7%] | 69.2% [57.5–80.0%] |
| Planner, 240 ms | Greedy, 240 ms | 59.2% [50.0–68.3%] | 50.8% [40.0–62.5%] | 63.3% [54.2–72.5%] | 60.0% [50.8–69.2%] | 50.8% [39.2–63.3%] |
| Planner, 100 ms | Greedy, 100 ms | 56.7% [47.5–65.8%] | 70.8% [60.8–80.0%] | 59.2% [49.2–69.2%] | 55.0% [45.8–64.2%] | 45.8% [33.3–57.5%] |
| Planner, 0 ms | Planner, 100 ms | 85.8% [76.7–93.3%] | 65.8% [54.2–76.7%] | 81.7% [71.7–90.0%] | 78.3% [70.0–85.8%] | 60.8% [49.2–72.5%] |
| Planner, 100 ms | Planner, 240 ms | 88.3% [80.0–95.0%] | 88.3% [80.8–95.0%] | 94.2% [88.3–99.2%] | 89.2% [80.8–95.8%] | 79.2% [69.2–89.2%] |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%] | 100.0% [95.1–100.0%] | 96.7% [91.7–100.0%] | 100.0% [95.1–100.0%] | 99.2% [97.5–100.0%] |
| Greedy, 100 ms | Greedy, 240 ms | 87.5% [78.3–95.0%] | 90.0% [82.5–96.7%] | 80.8% [70.8–90.0%] | 90.8% [83.3–97.5%] | 83.3% [73.3–92.5%] |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [95.1–100.0%] | 99.2% [97.5–100.0%] | 98.3% [95.0–100.0%] | 98.3% [95.0–100.0%] | 100.0% [95.1–100.0%] |

## Speed vs judgement summary

| Measure | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 313 [207, 458] | 114 [29, 207] | 260 [161, 382] | 223 [147, 313] | 76 [-6, 168] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 352 [241, 512] | 352 [250, 512] | 483 [352, 830] | 366 [250, 545] | 232 [140, 366] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 64 [0, 134] | 6 [-70, 89] | 95 [29, 168] | 70 [6, 140] | 6 [-76, 95] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 830 [636, 920] | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 3.5% | 2.4% | 3.6% | 4.4% | 2.1% |
| Ended by 58/64 dominance | 27.1% | 44.3% | 18.4% | 25.1% | 38.1% |
| Mean game length (s) | 102.0 | 89.0 | 108.0 | 104.2 | 96.6 |
| Mean winning margin (squares) | 33.1 | 36.5 | 29.1 | 32.0 | 34.1 |
| Upsets: 240 ms planner beats 100 ms planner | 11.7% | 11.7% | 5.8% | 10.8% | 20.8% |

