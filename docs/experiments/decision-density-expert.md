# Ruleset comparison: expert boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-slow@0.1.0 vs micro-grace@0.1.0 vs micro-queue2@0.1.0 vs micro-flow@0.1.0. Runtime 81 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.8% [32.0–35.8%] | 31.1% [28.7–33.5%] | 13.6% [12.2–15.0%] | 1.9% [1.1–2.8%] |
| Greedy | 87.5% [85.6–89.4%] | 82.8% [81.1–84.5%] | 60.4% [59.5–61.4%] | 23.5% [21.3–25.7%] |
| Planner | 93.3% [91.7–94.9%] | 86.5% [84.7–88.2%] | 64.2% [63.2–65.0%] | 29.7% [27.6–31.6%] |
| Planner, 240 ms, never plans ahead | | | 41.9% [40.0–43.8%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.9% [15.1–18.8%] | 16.7% [14.9–18.6%] | 14.6% [12.9–16.3%] | 4.9% [3.5–6.4%] |
| Greedy | 80.3% [78.0–82.7%] | 76.1% [73.7–78.6%] | 68.0% [66.2–69.9%] | 41.2% [39.9–42.5%] |
| Planner | 91.8% [89.8–93.8%] | 82.6% [80.6–84.4%] | 76.2% [73.5–78.8%] | 46.5% [45.3–47.5%] |
| Planner, 240 ms, never plans ahead | | | 34.4% [33.2–35.7%] | |

## Score vs the field: Junction grace pause (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 41.6% [39.0–44.2%] | 39.1% [35.8–42.2%] | 5.4% [4.4–6.5%] | 3.8% [2.7–4.9%] |
| Greedy | 89.7% [88.0–91.3%] | 80.4% [79.2–81.8%] | 53.1% [51.1–55.0%] | 24.5% [22.8–26.3%] |
| Planner | 94.4% [93.0–95.9%] | 85.3% [83.6–86.9%] | 58.0% [56.0–59.9%] | 31.6% [29.9–33.3%] |
| Planner, 240 ms, never plans ahead | | | 43.1% [40.9–45.4%] | |

## Score vs the field: Two-junction turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.2% [30.8–35.6%] | 30.1% [27.4–32.9%] | 16.9% [14.8–18.9%] | 0.8% [0.1–1.6%] |
| Greedy | 87.4% [85.0–89.7%] | 80.8% [79.2–82.6%] | 62.6% [60.5–64.9%] | 23.4% [21.0–25.8%] |
| Planner | 90.1% [88.1–92.2%] | 86.9% [85.0–89.0%] | 66.0% [64.3–68.0%] | 30.4% [28.3–32.5%] |
| Planner, 240 ms, never plans ahead | | | 41.3% [39.4–43.1%] | |

## Score vs the field: Grace pause and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 40.5% [37.4–43.8%] | 35.4% [32.4–38.4%] | 6.9% [5.8–8.1%] | 3.5% [2.6–4.7%] |
| Greedy | 88.0% [86.2–89.7%] | 81.7% [80.1–83.5%] | 56.5% [54.3–58.8%] | 26.8% [24.9–28.8%] |
| Planner | 93.1% [91.2–94.8%] | 86.3% [84.4–88.3%] | 58.1% [56.3–59.9%] | 30.3% [28.4–32.2%] |
| Planner, 240 ms, never plans ahead | | | 42.8% [40.9–44.7%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% [0.0–4.9%] | 54.2% [41.7–66.7%] | 0.0% [0.0–4.9%] | 9.2% [2.5–16.7%] | 3.3% [0.0–8.3%] |
| Planner, 240 ms | Greedy, 0 ms | 0.0% [0.0–4.9%] | 47.5% [35.8–60.0%] | 0.0% [0.0–4.9%] | 15.0% [6.7–25.0%] | 0.0% [0.0–4.9%] |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [0.0–4.9%] | 0.0% [0.0–4.9%] | 5.0% [0.0–11.7%] | 0.0% [0.0–4.9%] | 3.3% [0.0–8.3%] |
| Planner, 500 ms | Random routes, 0 ms | 45.8% [34.2–58.3%] | 98.3% [95.0–100.0%] | 40.8% [29.2–51.7%] | 43.3% [31.7–55.8%] | 30.0% [18.3–41.7%] |
| Planner, 240 ms | Greedy, 240 ms | 73.3% [61.7–83.3%] | 66.7% [55.8–77.5%] | 64.2% [53.3–74.2%] | 65.8% [55.0–76.7%] | 55.0% [42.5–66.7%] |
| Planner, 100 ms | Greedy, 100 ms | 61.7% [50.0–73.3%] | 65.0% [54.2–75.8%] | 63.3% [51.7–74.2%] | 65.0% [53.3–75.8%] | 65.8% [54.2–75.8%] |
| Planner, 0 ms | Planner, 100 ms | 76.7% [65.8–86.7%] | 75.0% [64.2–85.0%] | 82.5% [72.5–91.7%] | 60.0% [47.5–71.7%] | 70.8% [59.2–81.7%] |
| Planner, 100 ms | Planner, 240 ms | 100.0% [95.1–100.0%] | 66.7% [56.7–76.7%] | 100.0% [95.1–100.0%] | 98.3% [95.0–100.0%] | 99.2% [97.5–100.0%] |
| Planner, 240 ms | Planner, 500 ms | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% [95.1–100.0%] | 74.2% [64.2–84.2%] | 100.0% [95.1–100.0%] | 95.0% [88.3–100.0%] | 98.3% [95.0–100.0%] |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 90.8% [83.3–96.7%] | 100.0% [95.1–100.0%] | 96.7% [91.7–100.0%] |

## Speed vs judgement summary

| Measure | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 207 [114, 325] | 191 [101, 301] | 269 [168, 417] | 70 [-17, 161] | 154 [64, 260] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [516, 920] | 120 [47, 207] | 920 [516, 920] | 708 [512, 920] | 830 [636, 920] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 176 [83, 280] | 120 [41, 215] | 101 [23, 183] | 114 [35, 207] | 35 [-53, 120] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 1.7% | 2.3% | 2.1% | 1.9% | 1.9% |
| Ended by 58/64 dominance | 54.0% | 41.0% | 52.9% | 46.1% | 49.6% |
| Mean game length (s) | 77.5 | 98.3 | 77.3 | 83.9 | 81.9 |
| Mean winning margin (squares) | 40.4 | 36.1 | 39.9 | 38.2 | 39.1 |
| Upsets: 240 ms planner beats 100 ms planner | 0.0% | 33.3% | 0.0% | 1.7% | 0.8% |

