# Ruleset comparison: advanced boards

117,000 games (150 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-slow@0.1.0 vs micro-grace@0.2.0 vs micro-queue2@0.1.0 vs micro-flow@0.2.0. Runtime 353 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 29.9% [28.2–31.6%] | 26.5% [25.0–28.0%] | 13.9% [12.7–15.1%] | 3.0% [2.2–3.8%] |
| Greedy | 90.4% [89.3–91.5%] | 80.9% [79.9–81.9%] | 60.6% [59.8–61.5%] | 31.4% [30.0–32.7%] |
| Planner | 94.3% [93.4–95.1%] | 83.2% [82.2–84.3%] | 63.9% [63.2–64.7%] | 35.0% [33.4–36.5%] |
| Planner, 240 ms, never plans ahead | | | 37.0% [35.7–38.4%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.0% [14.8–17.3%] | 15.4% [14.2–16.6%] | 14.4% [13.3–15.6%] | 7.0% [6.1–8.1%] |
| Greedy | 82.0% [80.2–83.8%] | 79.8% [78.4–81.2%] | 66.6% [65.2–68.1%] | 43.7% [42.7–44.7%] |
| Planner | 86.9% [85.6–88.3%] | 85.8% [84.3–87.2%] | 71.4% [69.7–73.1%] | 47.2% [46.3–48.1%] |
| Planner, 240 ms, never plans ahead | | | 33.7% [32.9–34.4%] | |

## Score vs the field: Junction grace pause (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 38.4% [36.4–40.6%] | 18.9% [17.6–20.2%] | 9.1% [8.1–10.1%] | 4.9% [4.0–5.8%] |
| Greedy | 94.0% [93.3–94.7%] | 77.3% [76.3–78.2%] | 58.3% [57.2–59.3%] | 33.0% [31.8–34.2%] |
| Planner | 96.2% [95.3–96.9%] | 80.1% [79.2–80.9%] | 61.8% [61.0–62.6%] | 38.6% [37.4–39.7%] |
| Planner, 240 ms, never plans ahead | | | 39.6% [37.9–41.1%] | |

## Score vs the field: Two-junction turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 30.6% [28.9–32.4%] | 28.9% [27.2–30.6%] | 15.5% [14.5–16.6%] | 2.4% [1.8–3.2%] |
| Greedy | 84.3% [82.6–85.8%] | 81.6% [80.3–83.0%] | 64.0% [62.8–65.4%] | 29.0% [27.5–30.5%] |
| Planner | 87.8% [86.4–89.1%] | 86.0% [84.5–87.4%] | 69.2% [67.6–70.8%] | 36.1% [34.4–38.1%] |
| Planner, 240 ms, never plans ahead | | | 34.5% [33.0–36.1%] | |

## Score vs the field: Grace pause and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 32.7% [30.8–34.7%] | 29.5% [27.9–31.0%] | 10.0% [8.9–11.2%] | 4.2% [3.4–5.1%] |
| Greedy | 88.2% [86.7–89.6%] | 80.8% [79.7–81.8%] | 58.5% [57.4–59.5%] | 30.6% [29.2–32.1%] |
| Planner | 91.4% [90.4–92.5%] | 85.6% [84.3–86.8%] | 64.5% [63.1–66.0%] | 36.3% [35.0–37.8%] |
| Planner, 240 ms, never plans ahead | | | 37.7% [36.2–39.1%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 1.0% [0.0–2.7%], 2-2-296 | 31.3% [24.0–38.7%], 90-8-202 | 3.3% [0.7–6.7%], 10-0-290 | 18.7% [12.7–25.0%], 54-4-242 | 11.3% [6.7–16.7%], 32-4-264 |
| Planner, 240 ms | Greedy, 0 ms | 2.0% [0.3–4.3%], 4-4-292 | 36.3% [28.7–44.0%], 104-10-186 | 0.0% [≤2.0%], 0-0-300 | 25.0% [18.3–31.3%], 68-14-218 | 10.7% [5.7–15.7%], 30-4-266 |
| Planner, 500 ms | Greedy, 240 ms | 0.7% [0.0–2.0%], 2-0-298 | 4.7% [1.7–8.0%], 12-4-284 | 2.0% [0.0–4.7%], 6-0-294 | 1.3% [0.0–3.3%], 4-0-296 | 1.3% [0.0–3.3%], 4-0-296 |
| Planner, 500 ms | Random routes, 0 ms | 52.0% [44.3–59.7%], 148-16-136 | 96.7% [93.3–99.3%], 290-0-10 | 54.7% [46.7–62.0%], 158-12-130 | 56.0% [47.7–63.7%], 162-12-126 | 55.3% [47.3–63.0%], 156-20-124 |
| Planner, 240 ms | Greedy, 240 ms | 68.7% [61.7–76.0%], 198-16-86 | 65.3% [58.3–72.0%], 174-44-82 | 63.7% [57.0–70.3%], 156-70-74 | 62.7% [55.7–70.0%], 172-32-96 | 64.7% [57.0–72.0%], 178-32-90 |
| Planner, 100 ms | Greedy, 100 ms | 61.3% [54.0–68.3%], 164-40-96 | 60.3% [53.7–67.0%], 144-74-82 | 64.3% [57.0–71.7%], 184-18-98 | 63.3% [56.0–70.3%], 172-36-92 | 62.7% [55.3–69.7%], 172-32-96 |
| Planner, 0 ms | Planner, 100 ms | 88.3% [83.0–93.0%], 260-10-30 | 52.7% [46.7–58.7%], 98-120-82 | 97.0% [94.3–99.0%], 286-10-4 | 58.0% [51.0–64.7%], 144-60-96 | 69.3% [62.3–76.3%], 184-48-68 |
| Planner, 100 ms | Planner, 240 ms | 99.3% [98.0–100.0%], 298-0-2 | 88.3% [83.0–93.0%], 260-10-30 | 97.3% [94.7–99.3%], 290-4-6 | 86.3% [81.0–91.3%], 252-14-34 | 94.3% [90.7–97.3%], 278-10-12 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥98.0%], 300-0-0 | 98.0% [95.3–100.0%], 294-0-6 | 98.7% [96.7–100.0%], 296-0-4 | 99.3% [98.0–100.0%], 298-0-2 | 98.7% [96.7–100.0%], 296-0-4 |
| Greedy, 100 ms | Greedy, 240 ms | 98.3% [96.0–100.0%], 294-2-4 | 80.3% [73.7–86.7%], 240-2-58 | 95.3% [92.0–98.3%], 284-4-12 | 89.3% [84.7–94.0%], 262-12-26 | 97.3% [95.0–99.3%], 288-8-4 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥98.0%], 300-0-0 | 99.3% [98.0–100.0%], 298-0-2 | 98.0% [95.3–100.0%], 294-0-6 | 100.0% [≥98.0%], 300-0-0 | 98.7% [96.7–100.0%], 296-0-4 |

## Speed vs judgement summary

| Measure | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 352 [275, 449] | 19 [-23, 61] | 604 [489, 798] | 56 [7, 105] | 142 [88, 203] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 869 [676, 920] | 352 [275, 449] | 625 [500, 869] | 320 [252, 409] | 489 [395, 625] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 136 [83, 200] | 110 [58, 164] | 97 [49, 150] | 90 [40, 147] | 105 [49, 164] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥678] | 920 [≥678] | 869 [676, 920] | 920 [≥678] | 869 [676, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 1.8% | 3.1% | 1.6% | 2.2% | 2.3% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 43.9% | 30.0% | 44.8% | 36.0% | 38.6% |
| Mean game length (s) | 88.5 | 105.6 | 89.3 | 94.4 | 93.0 |
| Mean winning margin (squares) | 38.2 | 33.1 | 39.1 | 34.8 | 35.9 |
| Win rate of the 100 ms planner against the 240 ms planner | 99.3% | 86.7% | 96.7% | 84.0% | 92.7% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.7% | 10.0% | 2.0% | 11.3% | 4.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 93.9 vs 141.1 | 0.4 vs 57.8 | 72.0 vs 109.4 | 8.6 vs 80.3 | 8.7 vs 49.6 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 201.9 vs 69.3 | 173.8 vs 66.3 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −11.0 pts [−16.0, −6.3] | −2.0 pts [−4.3, −0.3] | −13.0 pts [−18.3, −8.0] | −5.0 pts [−8.3, −2.0] |
| Planner, 0 ms | Planner, 100 ms | −35.7 pts [−42.3, −29.0] | +8.7 pts [+4.3, +13.3] | −30.3 pts [−38.3, −22.0] | −19.0 pts [−26.7, −11.3] |
| Planner, 240 ms | Greedy, 240 ms | −3.3 pts [−11.7, +5.0] | −5.0 pts [−13.3, +3.0] | −6.0 pts [−15.3, +2.7] | −4.0 pts [−14.3, +6.3] |
| Planner, 100 ms | Greedy, 100 ms | −1.0 pts [−9.0, +7.0] | +3.0 pts [−7.7, +12.7] | +2.0 pts [−7.7, +11.0] | +1.3 pts [−8.3, +11.0] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | −0.7 pts [−2.0, +0.0] | +0.0 pts [+0.0, +0.0] | −0.7 pts [−2.0, +0.0] |

