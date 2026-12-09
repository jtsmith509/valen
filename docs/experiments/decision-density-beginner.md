# Ruleset comparison: beginner boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-slow@0.1.0 vs micro-grace@0.2.0 vs micro-queue2@0.1.0 vs micro-flow@0.2.0. Runtime 185 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.4% [18.3–22.6%] | 21.9% [19.7–24.2%] | 16.5% [14.6–18.5%] | 5.4% [4.0–6.9%] |
| Greedy | 89.7% [87.7–91.5%] | 78.6% [76.5–80.7%] | 63.7% [61.9–65.6%] | 38.3% [36.2–40.5%] |
| Planner | 92.0% [90.1–93.8%] | 81.7% [80.1–83.5%] | 66.9% [64.8–69.1%] | 41.2% [39.2–43.2%] |
| Planner, 240 ms, never plans ahead | | | 33.6% [31.4–35.9%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.0% [12.0–15.8%] | 13.3% [11.7–14.9%] | 12.8% [10.8–14.7%] | 11.8% [9.8–13.7%] |
| Greedy | 84.3% [81.2–87.4%] | 71.7% [69.4–74.2%] | 68.4% [65.8–71.0%] | 47.3% [45.1–49.8%] |
| Planner | 89.7% [87.2–92.2%] | 75.6% [73.8–77.4%] | 72.8% [70.1–75.6%] | 50.8% [48.3–53.5%] |
| Planner, 240 ms, never plans ahead | | | 37.6% [35.3–40.7%] | |

## Score vs the field: Junction grace pause (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 27.9% [25.3–30.6%] | 26.9% [24.2–29.8%] | 9.9% [8.3–11.6%] | 6.3% [4.9–7.7%] |
| Greedy | 90.8% [89.0–92.4%] | 80.6% [78.8–82.3%] | 58.3% [56.5–60.3%] | 37.2% [35.1–39.0%] |
| Planner | 93.9% [92.4–95.3%] | 83.5% [81.8–85.4%] | 61.0% [59.6–62.4%] | 40.2% [38.4–42.1%] |
| Planner, 240 ms, never plans ahead | | | 33.7% [31.8–35.6%] | |

## Score vs the field: Two-junction turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.4% [18.2–22.6%] | 20.3% [18.4–22.2%] | 16.7% [15.0–18.5%] | 6.5% [4.9–8.1%] |
| Greedy | 80.1% [77.0–83.0%] | 73.4% [70.8–75.8%] | 69.4% [66.5–72.4%] | 41.6% [39.0–44.6%] |
| Planner | 86.8% [83.8–89.7%] | 78.6% [76.0–81.3%] | 74.9% [71.7–78.0%] | 47.0% [44.2–50.3%] |
| Planner, 240 ms, never plans ahead | | | 34.3% [31.7–37.0%] | |

## Score vs the field: Grace pause and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 23.5% [20.7–26.2%] | 22.1% [19.6–24.5%] | 16.3% [14.2–18.3%] | 6.3% [4.8–7.8%] |
| Greedy | 82.4% [79.1–85.3%] | 76.3% [73.9–78.5%] | 65.3% [62.4–68.3%] | 39.6% [36.8–42.5%] |
| Planner | 88.2% [85.4–90.8%] | 80.7% [78.0–83.3%] | 72.4% [69.4–75.4%] | 45.3% [42.5–48.6%] |
| Planner, 240 ms, never plans ahead | | | 31.7% [30.0–33.5%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 15.8% [8.3–25.0%], 12-14-94 | 49.2% [38.3–59.2%], 38-42-40 | 0.0% [≤4.9%], 0-0-120 | 47.5% [35.0–60.0%], 54-6-60 | 34.2% [23.3–45.8%], 36-10-74 |
| Planner, 240 ms | Greedy, 0 ms | 8.3% [2.5–15.8%], 8-4-108 | 30.8% [20.0–42.5%], 34-6-80 | 0.8% [0.0–2.5%], 0-2-118 | 43.3% [31.7–55.0%], 48-8-64 | 36.7% [25.8–48.3%], 40-8-72 |
| Planner, 500 ms | Greedy, 240 ms | 4.2% [0.0–9.2%], 4-2-114 | 13.3% [5.0–21.7%], 16-0-104 | 5.0% [0.0–11.7%], 6-0-114 | 13.3% [5.8–21.7%], 14-4-102 | 10.0% [3.3–17.5%], 10-4-106 |
| Planner, 500 ms | Random routes, 0 ms | 83.3% [74.2–91.7%], 98-4-18 | 99.2% [97.5–100.0%], 118-2-0 | 62.5% [50.0–74.2%], 74-2-44 | 86.7% [77.5–94.2%], 102-4-14 | 79.2% [68.3–88.3%], 92-6-22 |
| Planner, 240 ms | Greedy, 240 ms | 59.2% [49.2–68.3%], 46-50-24 | 59.2% [50.0–68.3%], 46-50-24 | 56.7% [47.5–65.8%], 42-52-26 | 60.0% [49.2–70.0%], 56-32-32 | 65.8% [55.8–75.8%], 62-34-24 |
| Planner, 100 ms | Greedy, 100 ms | 60.8% [50.8–70.0%], 48-50-22 | 60.0% [50.8–69.2%], 46-52-22 | 61.7% [52.5–70.8%], 48-52-20 | 58.3% [48.3–69.2%], 54-32-34 | 63.3% [53.3–73.3%], 60-32-28 |
| Planner, 0 ms | Planner, 100 ms | 86.7% [77.5–94.2%], 102-4-14 | 85.0% [75.8–92.5%], 98-8-14 | 84.2% [75.0–92.5%], 98-6-16 | 80.0% [70.0–88.3%], 92-8-20 | 75.8% [65.0–85.8%], 88-6-26 |
| Planner, 100 ms | Planner, 240 ms | 86.7% [78.3–95.0%], 104-0-16 | 56.7% [48.3–65.0%], 34-68-18 | 99.2% [97.5–100.0%], 118-2-0 | 62.5% [50.8–74.2%], 74-2-44 | 68.3% [56.7–79.2%], 80-4-36 |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%], 118-0-2 | 86.7% [78.3–95.0%], 104-0-16 | 98.3% [95.0–100.0%], 118-0-2 | 91.7% [83.3–98.3%], 110-0-10 | 89.2% [80.8–96.7%], 106-2-12 |
| Greedy, 100 ms | Greedy, 240 ms | 87.5% [78.3–95.0%], 104-2-14 | 53.3% [45.0–62.5%], 34-60-26 | 98.3% [95.0–100.0%], 118-0-2 | 62.5% [50.8–74.2%], 68-14-38 | 76.7% [66.7–85.8%], 86-12-22 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥95.1%], 120-0-0 | 98.3% [95.0–100.0%], 118-0-2 | 98.3% [95.0–100.0%], 118-0-2 | 98.3% [95.0–100.0%], 118-0-2 | 100.0% [≥95.1%], 120-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 325 [215, 483] | 301 [199, 436] | 290 [191, 436] | 241 [147, 352] | 199 [108, 313] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 325 [223, 512] | 47 [-12, 108] | 830 [636, 920] | 89 [6, 183] | 134 [47, 232] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 64 [-6, 134] | 64 [0, 134] | 47 [-17, 114] | 70 [-6, 147] | 114 [41, 199] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 830 [636, 920] | 920 [≥516] | 920 [≥516] | 585 [417, 920] | 920 [≥516] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 3.6% | 5.6% | 3.4% | 3.5% | 3.7% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 24.9% | 17.4% | 29.1% | 18.6% | 21.1% |
| Mean game length (s) | 103.6 | 112.2 | 100.4 | 108.7 | 106.8 |
| Mean winning margin (squares) | 32.2 | 27.0 | 34.0 | 28.2 | 29.7 |
| Win rate of the 100 ms planner against the 240 ms planner | 86.7% | 28.3% | 98.3% | 61.7% | 66.7% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 13.3% | 15.0% | 0.0% | 36.7% | 30.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 5.2 vs 82.2 | 0.1 vs 21.6 | 3.5 vs 59.6 | 2.0 vs 11.6 | 1.8 vs 8.4 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 205.4 vs 137.9 | 199.9 vs 127.6 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −30.0 pts [−40.0, −20.0] | +12.5 pts [+5.0, +21.7] | −24.2 pts [−37.5, −10.8] | −18.3 pts [−30.8, −6.7] |
| Planner, 0 ms | Planner, 100 ms | −1.7 pts [−6.7, +2.5] | −2.5 pts [−6.7, +0.0] | −6.7 pts [−16.7, +3.3] | −10.8 pts [−22.5, +0.8] |
| Planner, 240 ms | Greedy, 240 ms | +0.0 pts [−9.2, +9.2] | −2.5 pts [−15.0, +10.0] | +0.8 pts [−15.0, +15.8] | +6.7 pts [−6.7, +19.2] |
| Planner, 100 ms | Greedy, 100 ms | −0.8 pts [−2.5, +0.0] | +0.8 pts [+0.0, +2.5] | −2.5 pts [−11.7, +6.7] | +2.5 pts [−7.5, +11.7] |
| Greedy, 240 ms | Random routes, 240 ms | +0.8 pts [+0.0, +2.5] | +0.8 pts [+0.0, +2.5] | −2.5 pts [−8.3, +1.7] | +0.8 pts [+0.0, +2.5] |

