# Junction rule experiment: advanced boards

31,200 games (100 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-straight@0.1.0. Runtime 60 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 29.4% [27.3–31.3%] | 23.8% [21.7–25.8%] | 14.7% [13.1–16.2%] | 3.3% [2.3–4.3%] |
| Greedy | 89.4% [88.0–90.8%] | 80.7% [79.5–81.9%] | 61.3% [60.5–62.2%] | 31.9% [30.2–34.0%] |
| Planner | 93.6% [92.4–94.8%] | 85.0% [83.6–86.4%] | 63.6% [62.7–64.5%] | 34.7% [33.0–36.3%] |
| Planner, 240 ms, never plans ahead | | | 38.7% [37.0–40.5%] | |

## Score vs the field: Valen Micro, keep straight at junctions (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 34.5% [32.0–37.0%] | 32.8% [30.0–35.4%] | 26.9% [24.3–29.3%] | 12.9% [10.8–15.1%] |
| Greedy | 87.4% [85.3–89.2%] | 79.5% [77.5–81.4%] | 56.2% [54.0–58.4%] | 28.1% [25.7–30.7%] |
| Planner | 92.4% [90.5–94.0%] | 82.4% [80.2–84.2%] | 59.5% [57.3–61.9%] | 27.5% [25.0–30.0%] |
| Planner, 240 ms, never plans ahead | | | 29.9% [27.3–32.8%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-straight |
| --- | --- | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.5% [0.0–1.5%] | 6.5% [2.0–11.5%] |
| Planner, 240 ms | Greedy, 0 ms | 1.0% [0.0–2.5%] | 7.5% [3.0–13.0%] |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [0.0–3.0%] | 7.0% [2.5–12.0%] |
| Planner, 500 ms | Random routes, 0 ms | 46.5% [37.0–56.0%] | 47.0% [37.5–57.0%] |
| Planner, 240 ms | Greedy, 240 ms | 63.5% [55.5–71.5%] | 50.5% [43.0–58.5%] |
| Planner, 100 ms | Greedy, 100 ms | 66.0% [58.5–73.5%] | 59.0% [51.0–67.0%] |
| Planner, 0 ms | Planner, 100 ms | 81.0% [73.5–88.0%] | 80.5% [72.5–88.0%] |
| Planner, 100 ms | Planner, 240 ms | 98.5% [96.0–100.0%] | 96.0% [92.0–99.0%] |
| Planner, 240 ms | Planner, 500 ms | 100.0% [97.0–100.0%] | 95.0% [90.5–98.5%] |
| Greedy, 100 ms | Greedy, 240 ms | 99.0% [97.0–100.0%] | 92.0% [86.0–97.0%] |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [97.0–100.0%] | 89.0% [83.5–94.0%] |

## Speed vs judgement summary

| Measure | micro | micro-straight |
| --- | ---: | ---: |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 727 [552, 920] | 552 [424, 798] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 96 [38, 160] | 3 [-49, 60] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 798 [604, 920] | 338 [252, 463] |
| Cyan (southern start) score | 50.0% | 50.0% |
| Draws | 2.7% | 4.3% |
| Ended by 58/64 dominance | 42.9% | 19.6% |
| Mean game length (s) | 88.7 | 107.5 |
| Mean winning margin (squares) | 37.5 | 28.3 |
| Upsets: 240 ms planner beats 100 ms planner | 1.5% | 4.0% |

