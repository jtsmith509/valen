# Ruleset comparison: expert boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-fortify@0.1.0 vs micro-shield@0.1.0 vs micro-slowraid@0.1.0 vs micro-antisnowball@0.1.0. Runtime 83 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.8% [32.0–35.8%] | 31.1% [28.7–33.5%] | 13.6% [12.2–15.0%] | 1.9% [1.1–2.8%] |
| Greedy | 87.5% [85.6–89.4%] | 82.8% [81.1–84.5%] | 60.4% [59.5–61.4%] | 23.5% [21.3–25.7%] |
| Planner | 93.3% [91.7–94.9%] | 86.5% [84.7–88.2%] | 64.2% [63.2–65.0%] | 29.7% [27.6–31.6%] |
| Planner, 240 ms, never plans ahead | | | 41.9% [40.0–43.8%] | |

## Score vs the field: Fortified squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 42.7% [40.7–44.7%] | 42.9% [40.5–45.3%] | 19.0% [17.0–20.8%] | 0.1% [0.0–0.2%] |
| Greedy | 86.6% [84.9–88.3%] | 81.5% [79.9–83.1%] | 59.6% [58.0–61.0%] | 18.4% [16.7–20.1%] |
| Planner | 94.1% [92.8–95.4%] | 87.6% [85.9–89.4%] | 61.7% [60.4–62.8%] | 16.8% [15.3–18.4%] |
| Planner, 240 ms, never plans ahead | | | 39.0% [37.5–40.6%] | |

## Score vs the field: Fresh-claim shield (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 31.3% [29.2–33.3%] | 28.7% [26.2–31.3%] | 11.7% [10.0–13.2%] | 1.9% [1.1–2.9%] |
| Greedy | 86.2% [84.4–87.9%] | 81.7% [80.1–83.5%] | 59.4% [58.3–60.6%] | 26.5% [24.4–28.6%] |
| Planner | 94.2% [92.5–95.7%] | 87.4% [85.6–89.2%] | 64.8% [63.8–65.7%] | 31.4% [29.2–33.5%] |
| Planner, 240 ms, never plans ahead | | | 44.9% [43.4–46.4%] | |

## Score vs the field: Slower on enemy ground (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.1% [25.7–30.4%] | 29.9% [27.4–32.3%] | 12.6% [10.9–14.2%] | 2.0% [1.2–2.9%] |
| Greedy | 86.1% [84.3–88.0%] | 83.1% [81.6–84.7%] | 60.7% [59.8–61.7%] | 29.9% [27.6–32.3%] |
| Planner | 92.4% [90.8–94.0%] | 88.3% [86.3–90.3%] | 64.2% [63.3–65.0%] | 36.1% [33.8–38.4%] |
| Planner, 240 ms, never plans ahead | | | 36.6% [34.5–38.7%] | |

## Score vs the field: All anti-snowball rules (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 41.2% [39.2–43.2%] | 39.4% [37.1–41.6%] | 17.4% [15.7–19.0%] | 0.2% [0.0–0.6%] |
| Greedy | 88.8% [86.9–90.8%] | 84.3% [82.4–86.1%] | 61.7% [60.6–62.9%] | 21.5% [19.4–23.8%] |
| Planner | 90.2% [88.5–91.9%] | 86.5% [84.7–88.5%] | 62.5% [61.5–63.5%] | 19.4% [17.6–21.3%] |
| Planner, 240 ms, never plans ahead | | | 36.9% [35.3–38.5%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% [0.0–4.9%] | 0.0% [0.0–4.9%] | 2.5% [0.0–6.7%] | 0.0% [0.0–4.9%] | 1.7% [0.0–5.0%] |
| Planner, 240 ms | Greedy, 0 ms | 0.0% [0.0–4.9%] | 0.0% [0.0–4.9%] | 1.7% [0.0–5.0%] | 0.0% [0.0–4.9%] | 0.0% [0.0–4.9%] |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [0.0–4.9%] | 0.0% [0.0–4.9%] | 0.0% [0.0–4.9%] | 0.0% [0.0–4.9%] | 0.0% [0.0–4.9%] |
| Planner, 500 ms | Random routes, 0 ms | 45.8% [34.2–58.3%] | 1.7% [0.0–5.0%] | 46.7% [35.0–59.2%] | 60.8% [48.3–72.5%] | 10.8% [4.2–19.2%] |
| Planner, 240 ms | Greedy, 240 ms | 73.3% [61.7–83.3%] | 58.3% [45.8–70.0%] | 75.0% [64.2–84.2%] | 70.0% [59.2–80.0%] | 51.7% [39.2–64.2%] |
| Planner, 100 ms | Greedy, 100 ms | 61.7% [50.0–73.3%] | 70.8% [60.0–80.8%] | 68.3% [56.7–78.3%] | 62.5% [51.7–73.3%] | 56.7% [44.2–69.2%] |
| Planner, 0 ms | Planner, 100 ms | 76.7% [65.8–86.7%] | 70.0% [58.3–81.7%] | 74.2% [63.3–85.0%] | 63.3% [51.7–75.0%] | 61.7% [50.0–73.3%] |
| Planner, 100 ms | Planner, 240 ms | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] |
| Planner, 240 ms | Planner, 500 ms | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% [95.1–100.0%] | 98.3% [95.0–100.0%] | 98.3% [95.0–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] |

## Speed vs judgement summary

| Measure | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 207 [114, 325] | 147 [58, 260] | 183 [95, 301] | 95 [12, 191] | 83 [0, 176] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 176 [83, 280] | 58 [-29, 147] | 191 [101, 290] | 147 [64, 241] | 12 [-76, 101] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] | 920 [516, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 1.7% | 1.2% | 1.9% | 1.9% | 1.4% |
| Ended by 58/64 dominance | 54.0% | 59.7% | 30.0% | 52.3% | 55.9% |
| Mean game length (s) | 77.5 | 70.7 | 98.2 | 80.7 | 77.8 |
| Mean winning margin (squares) | 40.4 | 42.7 | 35.5 | 39.7 | 40.6 |
| Upsets: 240 ms planner beats 100 ms planner | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |

