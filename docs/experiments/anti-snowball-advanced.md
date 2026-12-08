# Ruleset comparison: advanced boards

117,000 games (150 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-fortify@0.1.0 vs micro-shield@0.1.0 vs micro-slowraid@0.1.0 vs micro-antisnowball@0.1.0. Runtime 206 s.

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
| Random routes | 27.6% [25.8–29.3%] | 25.7% [24.2–27.2%] | 14.2% [13.1–15.4%] | 3.0% [2.2–3.9%] |
| Greedy | 85.9% [84.5–87.2%] | 82.6% [81.4–83.9%] | 61.7% [60.8–62.6%] | 31.0% [29.6–32.5%] |
| Planner | 90.8% [89.6–92.1%] | 87.0% [85.8–88.2%] | 64.8% [63.8–65.7%] | 35.8% [34.3–37.3%] |
| Planner, 240 ms, never plans ahead | | | 40.0% [38.7–41.4%] | |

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
| Random routes | 37.4% [35.9–38.9%] | 34.4% [32.6–36.3%] | 18.1% [16.8–19.2%] | 0.7% [0.3–1.1%] |
| Greedy | 89.2% [88.0–90.3%] | 87.0% [85.9–88.1%] | 63.6% [62.6–64.6%] | 27.2% [25.7–28.8%] |
| Planner | 86.6% [85.2–87.9%] | 85.1% [83.9–86.3%] | 62.6% [61.9–63.3%] | 25.0% [23.5–26.6%] |
| Planner, 240 ms, never plans ahead | | | 33.3% [31.9–34.8%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 2.0% [0.3–4.0%] | 3.3% [0.7–6.7%] | 7.7% [4.0–12.0%] | 5.0% [2.0–8.7%] | 0.3% [0.0–1.0%] |
| Planner, 240 ms | Greedy, 0 ms | 1.7% [0.3–3.7%] | 3.0% [0.7–6.0%] | 5.3% [2.0–9.0%] | 4.7% [1.7–8.0%] | 0.7% [0.0–2.0%] |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [0.0–2.0%] | 0.0% [0.0–2.0%] | 1.3% [0.0–3.3%] | 1.3% [0.0–3.3%] | 0.0% [0.0–2.0%] |
| Planner, 500 ms | Random routes, 0 ms | 53.3% [45.7–61.0%] | 22.7% [16.0–29.3%] | 64.3% [57.0–71.7%] | 71.3% [64.0–78.0%] | 31.0% [24.0–38.7%] |
| Planner, 240 ms | Greedy, 240 ms | 63.7% [57.0–70.0%] | 54.3% [47.3–61.7%] | 61.3% [54.0–68.3%] | 67.0% [60.3–73.7%] | 45.7% [37.7–53.3%] |
| Planner, 100 ms | Greedy, 100 ms | 66.0% [59.7–72.3%] | 63.7% [56.7–70.3%] | 63.7% [56.3–70.7%] | 65.3% [58.7–71.7%] | 45.0% [37.3–52.7%] |
| Planner, 0 ms | Planner, 100 ms | 82.7% [76.7–88.0%] | 70.7% [63.3–77.7%] | 64.7% [57.3–72.0%] | 65.3% [59.0–71.3%] | 55.7% [48.0–63.0%] |
| Planner, 100 ms | Planner, 240 ms | 99.0% [97.3–100.0%] | 98.7% [96.7–100.0%] | 97.7% [95.0–99.7%] | 98.0% [95.3–100.0%] | 97.0% [94.0–99.3%] |
| Planner, 240 ms | Planner, 500 ms | 100.0% [98.0–100.0%] | 100.0% [98.0–100.0%] | 100.0% [98.0–100.0%] | 99.3% [98.0–100.0%] | 99.3% [98.0–100.0%] |
| Greedy, 100 ms | Greedy, 240 ms | 98.7% [96.7–100.0%] | 98.7% [96.7–100.0%] | 94.3% [90.3–97.7%] | 96.3% [93.3–99.0%] | 97.0% [94.7–99.0%] |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [98.0–100.0%] | 100.0% [98.0–100.0%] | 100.0% [98.0–100.0%] | 100.0% [98.0–100.0%] | 100.0% [98.0–100.0%] |

## Speed vs judgement summary

| Measure | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 271 [207, 346] | 153 [95, 217] | 105 [51, 164] | 110 [63, 158] | 40 [-14, 92] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 798 [625, 920] | 748 [585, 920] | 649 [512, 920] | 676 [524, 920] | 604 [478, 869] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 97 [49, 147] | 30 [-19, 83] | 80 [28, 134] | 123 [73, 179] | -30 [-88, 23] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 869 [676, 920] | 920 [678, 920] | 869 [676, 920] | 920 [678, 920] | 920 [678, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.6% | 1.9% | 2.3% | 3.1% | 1.9% |
| Ended by 58/64 dominance | 41.9% | 53.8% | 22.2% | 40.0% | 45.1% |
| Mean game length (s) | 89.3 | 78.4 | 104.9 | 91.9 | 88.3 |
| Mean winning margin (squares) | 37.2 | 40.2 | 32.0 | 36.5 | 36.9 |
| Upsets: 240 ms planner beats 100 ms planner | 1.0% | 1.3% | 2.3% | 2.0% | 3.0% |

