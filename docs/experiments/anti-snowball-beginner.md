# Ruleset comparison: beginner boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-fortify@0.1.0 vs micro-shield@0.1.0 vs micro-slowraid@0.1.0 vs micro-antisnowball@0.1.0. Runtime 91 s.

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
| Random routes | 21.0% [18.8–23.1%] | 21.1% [18.9–23.2%] | 15.6% [13.5–17.8%] | 5.4% [3.8–7.2%] |
| Greedy | 85.6% [83.5–87.8%] | 81.7% [79.6–83.8%] | 65.4% [63.3–67.6%] | 37.9% [35.6–40.6%] |
| Planner | 87.0% [83.6–90.0%] | 83.8% [81.5–85.9%] | 67.5% [65.5–69.5%] | 41.7% [39.7–43.8%] |
| Planner, 240 ms, never plans ahead | | | 36.3% [34.4–38.1%] | |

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
| Random routes | 27.4% [25.1–29.7%] | 27.1% [24.2–29.9%] | 17.3% [15.3–19.4%] | 2.8% [1.8–4.0%] |
| Greedy | 88.3% [86.0–90.5%] | 86.2% [84.4–87.9%] | 71.0% [69.1–73.1%] | 37.5% [35.0–40.0%] |
| Planner | 82.8% [80.0–85.6%] | 80.6% [78.5–82.7%] | 64.6% [63.0–66.3%] | 34.2% [31.9–36.6%] |
| Planner, 240 ms, never plans ahead | | | 30.0% [27.9–32.0%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 15.0% [7.5–24.2%] | 14.2% [6.7–23.3%] | 20.0% [11.7–30.0%] | 12.5% [5.0–21.7%] | 10.0% [3.3–17.5%] |
| Planner, 240 ms | Greedy, 0 ms | 10.0% [3.3–18.3%] | 16.7% [8.3–25.0%] | 15.8% [7.5–25.8%] | 14.2% [6.7–23.3%] | 4.2% [0.0–10.0%] |
| Planner, 500 ms | Greedy, 240 ms | 3.3% [0.0–8.3%] | 0.0% [0.0–4.9%] | 5.0% [0.0–11.7%] | 0.0% [0.0–4.9%] | 0.0% [0.0–4.9%] |
| Planner, 500 ms | Random routes, 0 ms | 86.7% [77.5–94.2%] | 40.8% [29.2–52.5%] | 80.8% [70.8–90.0%] | 83.3% [73.3–91.7%] | 68.3% [56.7–79.2%] |
| Planner, 240 ms | Greedy, 240 ms | 59.2% [50.0–68.3%] | 50.8% [40.0–62.5%] | 52.5% [41.7–63.3%] | 60.0% [50.8–69.2%] | 34.2% [24.2–45.8%] |
| Planner, 100 ms | Greedy, 100 ms | 56.7% [47.5–65.8%] | 70.8% [60.8–80.0%] | 55.8% [44.2–65.8%] | 55.0% [45.8–64.2%] | 40.8% [30.0–52.5%] |
| Planner, 0 ms | Planner, 100 ms | 85.8% [76.7–93.3%] | 65.8% [54.2–76.7%] | 57.5% [45.0–69.2%] | 78.3% [70.0–85.8%] | 56.7% [44.2–69.2%] |
| Planner, 100 ms | Planner, 240 ms | 88.3% [80.0–95.0%] | 88.3% [80.8–95.0%] | 82.5% [71.7–90.8%] | 89.2% [80.8–95.8%] | 86.7% [78.3–95.0%] |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%] | 100.0% [95.1–100.0%] | 98.3% [95.0–100.0%] | 100.0% [95.1–100.0%] | 98.3% [95.0–100.0%] |
| Greedy, 100 ms | Greedy, 240 ms | 87.5% [78.3–95.0%] | 90.0% [82.5–96.7%] | 82.5% [72.5–90.8%] | 90.8% [83.3–97.5%] | 88.3% [80.0–95.8%] |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [95.1–100.0%] | 99.2% [97.5–100.0%] | 100.0% [95.1–100.0%] | 98.3% [95.0–100.0%] | 100.0% [95.1–100.0%] |

## Speed vs judgement summary

| Measure | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 313 [207, 458] | 114 [29, 207] | 53 [-35, 140] | 223 [147, 313] | 47 [-41, 140] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 352 [241, 512] | 352 [250, 512] | 269 [161, 398] | 366 [250, 545] | 325 [223, 512] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 64 [0, 134] | 6 [-70, 89] | 17 [-58, 95] | 70 [6, 140] | -114 [-199, -29] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 830 [636, 920] | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 3.5% | 2.4% | 2.9% | 4.4% | 2.2% |
| Ended by 58/64 dominance | 27.1% | 44.3% | 18.2% | 25.1% | 35.0% |
| Mean game length (s) | 102.0 | 89.0 | 108.1 | 104.2 | 98.7 |
| Mean winning margin (squares) | 33.1 | 36.5 | 28.9 | 32.0 | 33.2 |
| Upsets: 240 ms planner beats 100 ms planner | 11.7% | 11.7% | 17.5% | 10.8% | 13.3% |

