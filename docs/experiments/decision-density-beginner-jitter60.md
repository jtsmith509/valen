# Ruleset comparison: beginner boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-slow@0.1.0 vs micro-grace@0.2.0 vs micro-queue2@0.1.0 vs micro-flow@0.2.0. Runtime 163 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 22.9% [20.8–25.1%] | 20.9% [18.8–23.1%] | 14.8% [13.0–16.7%] | 5.7% [4.2–7.2%] |
| Greedy | 89.0% [86.9–91.0%] | 81.3% [79.1–83.3%] | 64.9% [63.3–66.5%] | 39.4% [37.5–41.4%] |
| Planner | 91.7% [89.9–93.5%] | 82.4% [80.3–84.5%] | 64.4% [62.8–66.0%] | 39.9% [37.6–41.9%] |
| Planner, 240 ms, never plans ahead | | | 32.7% [30.8–34.7%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.1% [12.2–16.0%] | 14.2% [12.4–16.0%] | 15.3% [13.3–17.3%] | 9.4% [7.8–11.0%] |
| Greedy | 82.0% [79.4–84.7%] | 78.4% [76.2–80.6%] | 66.5% [64.0–69.0%] | 45.6% [43.5–47.8%] |
| Planner | 86.3% [84.2–88.3%] | 83.3% [80.8–85.7%] | 69.5% [66.9–72.2%] | 50.4% [48.3–52.8%] |
| Planner, 240 ms, never plans ahead | | | 35.1% [33.8–36.5%] | |

## Score vs the field: Junction grace pause (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 27.0% [24.5–29.5%] | 20.1% [17.8–22.4%] | 11.2% [9.3–13.1%] | 6.6% [5.0–8.3%] |
| Greedy | 93.1% [91.5–94.4%] | 79.8% [78.1–81.4%] | 59.8% [58.0–61.4%] | 38.5% [36.0–41.2%] |
| Planner | 95.1% [93.8–96.5%] | 79.5% [78.1–81.0%] | 61.4% [59.9–62.9%] | 41.5% [39.9–43.2%] |
| Planner, 240 ms, never plans ahead | | | 36.4% [34.4–38.6%] | |

## Score vs the field: Two-junction turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 22.2% [20.1–24.3%] | 21.4% [19.2–23.5%] | 19.6% [17.6–21.7%] | 4.9% [3.6–6.2%] |
| Greedy | 83.3% [80.4–86.0%] | 76.7% [74.2–79.2%] | 65.5% [63.3–67.7%] | 42.1% [39.2–45.0%] |
| Planner | 85.4% [82.8–87.8%] | 81.3% [78.8–83.7%] | 72.8% [69.9–76.2%] | 44.7% [42.1–47.8%] |
| Planner, 240 ms, never plans ahead | | | 30.2% [28.3–32.2%] | |

## Score vs the field: Grace pause and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 25.9% [22.7–28.9%] | 24.2% [22.1–26.3%] | 13.8% [11.8–15.8%] | 5.1% [3.5–6.5%] |
| Greedy | 84.1% [81.3–86.7%] | 77.7% [75.6–79.7%] | 62.4% [59.9–64.7%] | 39.6% [37.0–42.1%] |
| Planner | 87.1% [84.6–89.4%] | 83.1% [80.8–85.4%] | 71.4% [68.8–74.2%] | 42.7% [40.1–45.6%] |
| Planner, 240 ms, never plans ahead | | | 33.1% [31.0–35.2%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 11.7% [4.2–20.0%], 12-4-104 | 35.0% [24.2–46.7%], 34-16-70 | 5.0% [0.0–11.7%], 6-0-114 | 38.3% [26.7–50.8%], 42-8-70 | 29.2% [18.3–40.8%], 32-6-82 |
| Planner, 240 ms | Greedy, 0 ms | 7.5% [1.7–14.2%], 8-2-110 | 26.7% [15.8–37.5%], 28-8-84 | 2.5% [0.0–6.7%], 2-2-116 | 32.5% [21.7–45.0%], 36-6-78 | 25.0% [14.2–35.8%], 26-8-86 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤4.9%], 0-0-120 | 10.8% [4.2–18.3%], 10-6-104 | 7.5% [1.7–14.2%], 8-2-110 | 7.5% [1.7–15.0%], 8-2-110 | 7.5% [1.7–15.0%], 8-2-110 |
| Planner, 500 ms | Random routes, 0 ms | 78.3% [67.5–87.5%], 92-4-24 | 98.3% [95.0–100.0%], 118-0-2 | 77.5% [66.7–86.7%], 88-10-22 | 79.2% [68.3–88.3%], 92-6-22 | 66.7% [55.0–78.3%], 78-4-38 |
| Planner, 240 ms | Greedy, 240 ms | 46.7% [35.0–58.3%], 46-20-54 | 58.3% [47.5–69.2%], 56-28-36 | 46.7% [36.7–56.7%], 36-40-44 | 63.3% [52.5–73.3%], 60-32-28 | 68.3% [58.3–78.3%], 70-24-26 |
| Planner, 100 ms | Greedy, 100 ms | 53.3% [42.5–64.2%], 50-28-42 | 65.0% [55.0–74.2%], 58-40-22 | 45.0% [33.3–56.7%], 44-20-56 | 65.8% [54.2–75.8%], 72-14-34 | 64.2% [52.5–75.0%], 68-18-34 |
| Planner, 0 ms | Planner, 100 ms | 79.2% [70.0–88.3%], 88-14-18 | 59.2% [51.7–66.7%], 34-74-12 | 91.7% [85.8–96.7%], 104-12-4 | 69.2% [59.2–79.2%], 70-26-24 | 62.5% [51.7–72.5%], 62-26-32 |
| Planner, 100 ms | Planner, 240 ms | 96.7% [91.7–100.0%], 116-0-4 | 85.8% [77.5–93.3%], 96-14-10 | 98.3% [95.0–100.0%], 118-0-2 | 66.7% [55.8–77.5%], 74-12-34 | 75.8% [65.8–85.8%], 86-10-24 |
| Planner, 240 ms | Planner, 500 ms | 99.2% [97.5–100.0%], 118-2-0 | 91.7% [85.0–98.3%], 110-0-10 | 97.5% [94.2–100.0%], 114-6-0 | 89.2% [80.8–96.7%], 106-2-12 | 96.7% [91.7–100.0%], 116-0-4 |
| Greedy, 100 ms | Greedy, 240 ms | 90.8% [83.3–96.7%], 106-6-8 | 84.2% [75.0–92.5%], 96-10-14 | 96.7% [92.5–100.0%], 114-4-2 | 87.5% [79.2–95.0%], 102-6-12 | 85.8% [76.7–93.3%], 100-6-14 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥95.1%], 120-0-0 | 98.3% [95.0–100.0%], 118-0-2 | 95.0% [88.3–100.0%], 114-0-6 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 232 [147, 352] | 64 [12, 120] | 417 [313, 585] | 140 [64, 232] | 89 [12, 168] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 585 [417, 920] | 313 [215, 458] | 708 [512, 920] | 120 [41, 215] | 199 [114, 313] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | -23 [-108, 58] | 58 [-17, 140] | -23 [-95, 47] | 95 [17, 176] | 134 [58, 223] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥516] | 920 [≥516] | 920 [≥516] | 708 [512, 920] | 708 [512, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.2% | 4.9% | 2.7% | 3.7% | 3.3% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 28.9% | 19.1% | 29.6% | 19.8% | 23.1% |
| Mean game length (s) | 101.3 | 111.0 | 101.7 | 108.0 | 105.8 |
| Mean winning margin (squares) | 33.7 | 27.8 | 34.6 | 28.9 | 30.3 |
| Win rate of the 100 ms planner against the 240 ms planner | 96.7% | 80.0% | 98.3% | 61.7% | 71.7% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 3.3% | 8.3% | 1.7% | 28.3% | 20.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 33.8 vs 76.6 | 0.2 vs 20.0 | 33.7 vs 63.9 | 1.6 vs 13.0 | 6.3 vs 12.0 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 194.4 vs 126.7 | 186.9 vs 120.5 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −10.8 pts [−20.0, −1.7] | +1.7 pts [−3.3, +8.3] | −30.0 pts [−40.8, −19.2] | −20.8 pts [−31.7, −10.8] |
| Planner, 0 ms | Planner, 100 ms | −20.0 pts [−30.0, −9.2] | +12.5 pts [+3.3, +23.3] | −10.0 pts [−23.3, +5.0] | −16.7 pts [−28.3, −5.0] |
| Planner, 240 ms | Greedy, 240 ms | +11.7 pts [−0.8, +24.2] | +0.0 pts [−13.3, +13.3] | +16.7 pts [+2.5, +31.7] | +21.7 pts [+7.5, +35.8] |
| Planner, 100 ms | Greedy, 100 ms | +11.7 pts [−0.8, +23.3] | −8.3 pts [−20.0, +3.3] | +12.5 pts [−2.5, +27.5] | +10.8 pts [−4.2, +25.0] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −1.7 pts [−5.0, +0.0] | −1.7 pts [−5.0, +0.0] |

