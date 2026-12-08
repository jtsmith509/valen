# Ruleset comparison: beginner boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-slow@0.1.0 vs micro-grace@0.1.0 vs micro-queue2@0.1.0 vs micro-flow@0.1.0. Runtime 103 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 19.5% [17.6–21.5%] | 21.6% [19.4–23.8%] | 16.6% [14.8–18.5%] | 4.9% [3.5–6.3%] |
| Greedy | 89.9% [88.0–91.8%] | 78.5% [76.5–80.4%] | 63.1% [61.4–64.9%] | 39.1% [37.0–41.2%] |
| Planner | 93.0% [91.2–94.7%] | 81.6% [80.0–83.2%] | 66.5% [64.5–68.7%] | 41.6% [39.7–43.4%] |
| Planner, 240 ms, never plans ahead | | | 34.0% [31.9–36.2%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 15.1% [13.4–16.7%] | 12.9% [11.4–14.6%] | 12.4% [10.6–14.2%] | 11.2% [9.0–13.2%] |
| Greedy | 84.9% [82.0–87.8%] | 72.0% [69.7–74.4%] | 69.0% [66.5–71.3%] | 47.3% [45.1–49.7%] |
| Planner | 90.4% [88.0–92.6%] | 76.5% [74.7–78.4%] | 72.6% [70.2–75.1%] | 50.1% [47.8–52.8%] |
| Planner, 240 ms, never plans ahead | | | 35.7% [34.3–37.2%] | |

## Score vs the field: Junction grace pause (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 23.1% [20.4–25.9%] | 25.0% [22.5–27.5%] | 11.3% [9.7–13.0%] | 6.6% [5.1–8.3%] |
| Greedy | 89.7% [88.0–91.4%] | 81.0% [79.4–82.7%] | 59.5% [57.4–61.7%] | 38.7% [36.3–41.0%] |
| Planner | 93.5% [92.0–95.0%] | 83.5% [81.7–85.4%] | 60.8% [59.4–62.2%] | 41.9% [39.8–44.0%] |
| Planner, 240 ms, never plans ahead | | | 35.3% [33.2–37.5%] | |

## Score vs the field: Two-junction turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 19.3% [17.2–21.5%] | 19.4% [17.4–21.4%] | 16.9% [15.3–18.4%] | 6.0% [4.4–7.6%] |
| Greedy | 80.0% [76.9–83.0%] | 74.5% [71.9–76.9%] | 69.4% [66.6–72.4%] | 43.4% [41.0–46.1%] |
| Planner | 86.9% [83.8–89.7%] | 78.2% [75.4–81.0%] | 75.3% [72.2–78.5%] | 47.2% [44.4–50.4%] |
| Planner, 240 ms, never plans ahead | | | 33.5% [31.6–35.6%] | |

## Score vs the field: Grace pause and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 25.1% [22.6–27.8%] | 20.8% [18.7–22.8%] | 13.5% [11.3–15.8%] | 6.1% [4.6–7.8%] |
| Greedy | 82.3% [79.0–85.2%] | 76.9% [74.3–79.4%] | 65.3% [62.8–67.8%] | 42.3% [39.9–45.1%] |
| Planner | 88.5% [85.8–91.2%] | 80.1% [77.3–82.4%] | 72.8% [70.2–75.9%] | 43.8% [40.9–47.0%] |
| Planner, 240 ms, never plans ahead | | | 32.5% [30.5–34.6%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 15.0% [7.5–24.2%] | 46.7% [35.8–57.5%] | 2.5% [0.0–6.7%] | 46.7% [35.0–59.2%] | 38.3% [26.7–50.0%] |
| Planner, 240 ms | Greedy, 0 ms | 10.0% [3.3–18.3%] | 27.5% [16.7–38.3%] | 2.5% [0.0–6.7%] | 39.2% [28.3–50.8%] | 33.3% [22.5–45.0%] |
| Planner, 500 ms | Greedy, 240 ms | 3.3% [0.0–8.3%] | 10.0% [3.3–18.3%] | 8.3% [2.5–15.8%] | 13.3% [5.8–21.7%] | 14.2% [6.7–23.3%] |
| Planner, 500 ms | Random routes, 0 ms | 86.7% [77.5–94.2%] | 99.2% [97.5–100.0%] | 75.0% [64.2–85.0%] | 86.7% [77.5–94.2%] | 70.8% [58.3–81.7%] |
| Planner, 240 ms | Greedy, 240 ms | 59.2% [50.0–68.3%] | 57.5% [48.3–67.5%] | 53.3% [43.3–63.3%] | 66.7% [56.7–76.7%] | 65.0% [55.0–74.2%] |
| Planner, 100 ms | Greedy, 100 ms | 56.7% [47.5–65.8%] | 60.0% [50.8–69.2%] | 61.7% [52.5–70.8%] | 57.5% [47.5–68.3%] | 60.8% [50.8–70.0%] |
| Planner, 0 ms | Planner, 100 ms | 85.8% [76.7–93.3%] | 89.2% [80.8–95.8%] | 85.8% [76.7–93.3%] | 78.3% [67.5–87.5%] | 81.7% [71.7–90.0%] |
| Planner, 100 ms | Planner, 240 ms | 88.3% [80.0–95.0%] | 57.5% [49.2–65.8%] | 98.3% [95.0–100.0%] | 60.8% [48.3–73.3%] | 68.3% [56.7–79.2%] |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%] | 90.0% [81.7–96.7%] | 97.5% [93.3–100.0%] | 91.7% [83.3–98.3%] | 95.0% [88.3–100.0%] |
| Greedy, 100 ms | Greedy, 240 ms | 87.5% [78.3–95.0%] | 53.3% [44.2–62.5%] | 98.3% [95.0–100.0%] | 62.5% [51.7–74.2%] | 80.8% [71.7–89.2%] |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [95.1–100.0%] | 100.0% [95.1–100.0%] | 98.3% [95.0–100.0%] | 98.3% [95.0–100.0%] | 99.2% [97.5–100.0%] |

## Speed vs judgement summary

| Measure | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 313 [207, 458] | 366 [250, 545] | 313 [207, 458] | 223 [127, 338] | 260 [161, 382] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 352 [241, 512] | 53 [-6, 114] | 708 [512, 920] | 76 [-12, 176] | 134 [47, 232] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 64 [0, 134] | 53 [-12, 127] | 23 [-47, 95] | 120 [47, 207] | 108 [35, 183] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 830 [636, 920] | 920 [516, 920] | 920 [516, 920] | 585 [417, 920] | 920 [516, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 3.5% | 5.4% | 3.4% | 3.5% | 3.7% |
| Ended by 58/64 dominance | 27.1% | 19.5% | 31.7% | 20.3% | 22.4% |
| Mean game length (s) | 102.0 | 110.7 | 99.0 | 106.9 | 105.7 |
| Mean winning margin (squares) | 33.1 | 27.8 | 34.8 | 29.0 | 30.2 |
| Upsets: 240 ms planner beats 100 ms planner | 11.7% | 42.5% | 1.7% | 39.2% | 31.7% |

