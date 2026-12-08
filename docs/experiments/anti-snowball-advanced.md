# Ruleset comparison: advanced boards

117,000 games (150 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-fortify@0.1.0 vs micro-shield@0.1.0 vs micro-slowraid@0.1.0 vs micro-antisnowball@0.1.0. Runtime 231 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.2% [26.5–29.8%] | 25.2% [23.5–26.8%] | 14.8% [13.5–16.0%] | 2.9% [2.2–3.8%] |
| Greedy | 88.4% [87.2–89.8%] | 80.7% [79.8–81.7%] | 61.3% [60.6–62.1%] | 31.5% [29.9–33.1%] |
| Planner | 94.1% [93.0–95.1%] | 85.3% [84.1–86.4%] | 63.9% [63.2–64.7%] | 35.5% [34.1–37.0%] |
| Planner, 240 ms, never plans ahead | | | 38.2% [36.8–39.5%] | |

## Score vs the field: Fortified squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 38.0% [36.4–39.6%] | 37.6% [36.0–39.2%] | 19.3% [17.9–20.7%] | 0.9% [0.5–1.4%] |
| Greedy | 87.3% [86.1–88.4%] | 82.4% [81.4–83.5%] | 61.6% [60.6–62.7%] | 21.0% [19.6–22.4%] |
| Planner | 92.3% [91.3–93.3%] | 86.4% [85.3–87.6%] | 62.9% [62.2–63.7%] | 21.3% [20.1–22.6%] |
| Planner, 240 ms, never plans ahead | | | 38.9% [37.6–40.2%] | |

## Score vs the field: Fresh-claim shield (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 26.6% [25.2–28.0%] | 24.6% [23.0–26.3%] | 14.6% [13.4–15.8%] | 3.0% [2.2–3.9%] |
| Greedy | 86.4% [85.0–87.7%] | 81.1% [79.9–82.2%] | 61.4% [60.5–62.3%] | 31.7% [30.3–33.1%] |
| Planner | 92.4% [91.2–93.5%] | 85.4% [84.3–86.6%] | 66.2% [65.4–67.0%] | 36.3% [34.9–37.8%] |
| Planner, 240 ms, never plans ahead | | | 40.3% [39.1–41.6%] | |

## Score vs the field: Slower on enemy ground (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 25.0% [23.4–26.5%] | 23.6% [21.9–25.2%] | 13.8% [12.7–14.9%] | 3.3% [2.5–4.0%] |
| Greedy | 86.9% [85.5–88.2%] | 82.3% [81.2–83.5%] | 61.5% [60.8–62.2%] | 35.7% [34.4–37.2%] |
| Planner | 91.7% [90.6–92.8%] | 87.3% [86.1–88.4%] | 64.9% [64.2–65.8%] | 40.6% [39.2–41.8%] |
| Planner, 240 ms, never plans ahead | | | 33.6% [32.3–35.1%] | |

## Score vs the field: All anti-snowball rules (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 36.6% [35.1–38.2%] | 35.1% [33.4–36.7%] | 18.4% [17.1–19.6%] | 0.7% [0.3–1.1%] |
| Greedy | 87.0% [85.9–88.2%] | 84.7% [83.6–85.8%] | 63.3% [62.5–64.1%] | 27.1% [25.4–28.9%] |
| Planner | 88.8% [87.7–89.9%] | 87.0% [85.7–88.3%] | 63.2% [62.4–64.2%] | 24.4% [22.8–26.0%] |
| Planner, 240 ms, never plans ahead | | | 33.6% [32.2–35.0%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 2.0% [0.3–4.0%] | 3.3% [0.7–6.7%] | 6.7% [3.3–11.0%] | 5.0% [2.0–8.7%] | 4.0% [1.3–7.3%] |
| Planner, 240 ms | Greedy, 0 ms | 1.7% [0.3–3.7%] | 3.0% [0.7–6.0%] | 8.0% [4.0–12.3%] | 4.7% [1.7–8.0%] | 5.3% [2.0–9.3%] |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [0.0–2.0%] | 0.0% [0.0–2.0%] | 1.7% [0.0–4.0%] | 1.3% [0.0–3.3%] | 0.0% [0.0–2.0%] |
| Planner, 500 ms | Random routes, 0 ms | 53.3% [45.7–61.0%] | 22.7% [16.0–29.3%] | 65.7% [58.3–73.0%] | 71.3% [64.0–78.0%] | 37.0% [29.7–44.7%] |
| Planner, 240 ms | Greedy, 240 ms | 63.7% [57.0–70.0%] | 54.3% [47.3–61.7%] | 70.7% [64.7–76.7%] | 67.0% [60.3–73.7%] | 49.0% [41.3–56.3%] |
| Planner, 100 ms | Greedy, 100 ms | 66.0% [59.7–72.3%] | 63.7% [56.7–70.3%] | 61.0% [54.3–67.7%] | 65.3% [58.7–71.7%] | 60.0% [52.7–67.3%] |
| Planner, 0 ms | Planner, 100 ms | 82.7% [76.7–88.0%] | 70.7% [63.3–77.7%] | 78.0% [71.3–84.0%] | 65.3% [59.0–71.3%] | 59.0% [51.7–66.7%] |
| Planner, 100 ms | Planner, 240 ms | 99.0% [97.3–100.0%] | 98.7% [96.7–100.0%] | 95.7% [92.0–98.7%] | 98.0% [95.3–100.0%] | 98.0% [95.3–100.0%] |
| Planner, 240 ms | Planner, 500 ms | 100.0% [98.0–100.0%] | 100.0% [98.0–100.0%] | 100.0% [98.0–100.0%] | 99.3% [98.0–100.0%] | 100.0% [98.0–100.0%] |
| Greedy, 100 ms | Greedy, 240 ms | 98.7% [96.7–100.0%] | 98.7% [96.7–100.0%] | 95.0% [91.3–98.0%] | 96.3% [93.3–99.0%] | 98.7% [97.0–100.0%] |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [98.0–100.0%] | 100.0% [98.0–100.0%] | 100.0% [98.0–100.0%] | 100.0% [98.0–100.0%] | 99.7% [99.0–100.0%] |

## Speed vs judgement summary

| Measure | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 271 [207, 346] | 153 [95, 217] | 220 [158, 288] | 110 [63, 158] | 63 [12, 120] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 798 [625, 920] | 748 [585, 920] | 538 [424, 748] | 676 [524, 920] | 676 [524, 920] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 97 [49, 147] | 30 [-19, 83] | 153 [105, 207] | 123 [73, 179] | -7 [-61, 44] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 869 [676, 920] | 920 [678, 920] | 708 [552, 920] | 920 [678, 920] | 920 [678, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.6% | 1.9% | 2.6% | 3.1% | 1.6% |
| Ended by 58/64 dominance | 41.9% | 53.8% | 22.1% | 40.0% | 47.6% |
| Mean game length (s) | 89.3 | 78.4 | 104.9 | 91.9 | 86.6 |
| Mean winning margin (squares) | 37.2 | 40.2 | 31.9 | 36.5 | 37.8 |
| Upsets: 240 ms planner beats 100 ms planner | 1.0% | 1.3% | 4.3% | 2.0% | 2.0% |

