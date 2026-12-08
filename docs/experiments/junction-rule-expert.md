# Junction rule experiment: expert boards

18,720 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-straight@0.1.0. Runtime 35 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.8% [32.0–35.8%] | 31.1% [28.7–33.5%] | 13.6% [12.2–15.0%] | 1.9% [1.1–2.8%] |
| Greedy | 87.5% [85.6–89.4%] | 82.8% [81.1–84.5%] | 60.4% [59.5–61.4%] | 23.5% [21.3–25.7%] |
| Planner | 93.3% [91.7–94.9%] | 86.5% [84.7–88.2%] | 64.2% [63.2–65.0%] | 29.7% [27.6–31.6%] |
| Planner, 240 ms, never plans ahead | | | 41.9% [40.0–43.8%] | |

## Score vs the field: Valen Micro, keep straight at junctions (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 38.4% [34.7–42.1%] | 36.2% [33.2–39.4%] | 32.0% [28.9–35.1%] | 12.0% [9.4–15.2%] |
| Greedy | 85.4% [82.4–88.0%] | 82.2% [79.6–84.4%] | 51.5% [48.3–54.5%] | 22.8% [19.9–25.9%] |
| Planner | 91.3% [88.1–94.0%] | 85.4% [82.4–87.8%] | 55.1% [52.6–57.3%] | 24.7% [21.5–28.1%] |
| Planner, 240 ms, never plans ahead | | | 33.0% [29.7–36.5%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-straight |
| --- | --- | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% [0.0–4.9%] | 4.2% [0.0–10.0%] |
| Planner, 240 ms | Greedy, 0 ms | 0.0% [0.0–4.9%] | 3.3% [0.0–8.3%] |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [0.0–4.9%] | 11.7% [3.3–20.0%] |
| Planner, 500 ms | Random routes, 0 ms | 45.8% [34.2–58.3%] | 30.8% [20.0–42.5%] |
| Planner, 240 ms | Greedy, 240 ms | 73.3% [61.7–83.3%] | 51.7% [40.0–63.3%] |
| Planner, 100 ms | Greedy, 100 ms | 61.7% [50.0–73.3%] | 66.7% [55.0–76.7%] |
| Planner, 0 ms | Planner, 100 ms | 76.7% [65.8–86.7%] | 74.2% [62.5–84.2%] |
| Planner, 100 ms | Planner, 240 ms | 100.0% [95.1–100.0%] | 96.7% [91.7–100.0%] |
| Planner, 240 ms | Planner, 500 ms | 100.0% [95.1–100.0%] | 92.5% [85.0–98.3%] |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% [95.1–100.0%] | 98.3% [95.0–100.0%] |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [95.1–100.0%] | 88.3% [80.0–95.0%] |

## Speed vs judgement summary

| Measure | micro | micro-straight |
| --- | ---: | ---: |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [516, 920] | 585 [417, 920] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 176 [83, 280] | 12 [-70, 95] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [516, 920] | 260 [161, 382] |
| Cyan (southern start) score | 50.0% | 50.0% |
| Draws | 1.7% | 3.6% |
| Ended by 58/64 dominance | 54.0% | 27.0% |
| Mean game length (s) | 77.5 | 101.4 |
| Mean winning margin (squares) | 40.4 | 30.7 |
| Upsets: 240 ms planner beats 100 ms planner | 0.0% | 3.3% |

