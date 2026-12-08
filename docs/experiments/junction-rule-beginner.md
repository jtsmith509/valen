# Junction rule experiment: beginner boards

18,720 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-straight@0.1.0. Runtime 41 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 19.5% [17.6–21.5%] | 21.6% [19.4–23.8%] | 16.6% [14.8–18.5%] | 4.9% [3.5–6.3%] |
| Greedy | 89.9% [88.0–91.8%] | 78.5% [76.5–80.4%] | 63.1% [61.4–64.9%] | 39.1% [37.0–41.2%] |
| Planner | 93.0% [91.2–94.7%] | 81.6% [80.0–83.2%] | 66.5% [64.5–68.7%] | 41.6% [39.7–43.4%] |
| Planner, 240 ms, never plans ahead | | | 34.0% [31.9–36.2%] | |

## Score vs the field: Valen Micro, keep straight at junctions (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.4% [29.8–37.2%] | 32.1% [28.7–35.3%] | 24.2% [21.2–27.0%] | 15.0% [12.8–17.6%] |
| Greedy | 89.4% [87.6–91.1%] | 79.0% [76.9–81.0%] | 57.1% [53.5–60.4%] | 32.8% [29.9–35.5%] |
| Planner | 92.2% [90.3–94.0%] | 80.4% [78.3–82.6%] | 58.0% [54.9–61.0%] | 32.4% [29.7–34.9%] |
| Planner, 240 ms, never plans ahead | | | 24.0% [20.6–27.4%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-straight |
| --- | --- | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 15.0% [7.5–24.2%] | 7.5% [2.5–14.2%] |
| Planner, 240 ms | Greedy, 0 ms | 10.0% [3.3–18.3%] | 8.3% [2.5–15.0%] |
| Planner, 500 ms | Greedy, 240 ms | 3.3% [0.0–8.3%] | 11.7% [4.2–20.0%] |
| Planner, 500 ms | Random routes, 0 ms | 86.7% [77.5–94.2%] | 52.5% [40.8–65.0%] |
| Planner, 240 ms | Greedy, 240 ms | 59.2% [50.0–68.3%] | 53.3% [45.0–61.7%] |
| Planner, 100 ms | Greedy, 100 ms | 56.7% [47.5–65.8%] | 58.3% [49.2–67.5%] |
| Planner, 0 ms | Planner, 100 ms | 85.8% [76.7–93.3%] | 86.7% [77.5–93.3%] |
| Planner, 100 ms | Planner, 240 ms | 88.3% [80.0–95.0%] | 90.0% [81.7–96.7%] |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%] | 90.8% [83.3–96.7%] |
| Greedy, 100 ms | Greedy, 240 ms | 87.5% [78.3–95.0%] | 90.8% [83.3–96.7%] |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [95.1–100.0%] | 90.8% [83.3–96.7%] |

## Speed vs judgement summary

| Measure | micro | micro-straight |
| --- | ---: | ---: |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 352 [241, 512] | 382 [260, 585] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 64 [0, 134] | 23 [-35, 83] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 830 [636, 920] | 436 [313, 636] |
| Cyan (southern start) score | 50.0% | 50.0% |
| Draws | 3.5% | 5.1% |
| Ended by 58/64 dominance | 27.1% | 12.7% |
| Mean game length (s) | 102.0 | 112.1 |
| Mean winning margin (squares) | 33.1 | 25.6 |
| Upsets: 240 ms planner beats 100 ms planner | 11.7% | 10.0% |

