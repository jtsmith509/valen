# Ruleset comparison: advanced boards

117,000 games (150 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-slow@0.1.0 vs micro-grace@0.2.0 vs micro-queue2@0.1.0 vs micro-flow@0.2.0. Runtime 341 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–120 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 32.9% [31.1–34.7%] | 25.4% [23.8–27.1%] | 13.7% [12.6–14.8%] | 3.1% [2.4–3.9%] |
| Greedy | 93.6% [92.7–94.3%] | 78.4% [77.7–79.3%] | 60.2% [59.3–61.1%] | 29.2% [27.7–30.8%] |
| Planner | 94.9% [94.0–95.8%] | 82.2% [81.4–83.1%] | 63.5% [62.8–64.3%] | 35.6% [34.1–37.0%] |
| Planner, 240 ms, never plans ahead | | | 37.2% [35.8–38.6%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 17.4% [16.1–18.6%] | 16.3% [15.1–17.4%] | 13.9% [12.8–15.1%] | 6.3% [5.3–7.4%] |
| Greedy | 83.5% [82.0–85.0%] | 81.1% [79.7–82.6%] | 64.8% [63.6–66.1%] | 43.3% [42.3–44.2%] |
| Planner | 87.9% [86.7–89.2%] | 86.4% [84.9–87.8%] | 69.1% [67.6–70.7%] | 46.9% [46.1–47.8%] |
| Planner, 240 ms, never plans ahead | | | 33.1% [32.5–33.7%] | |

## Score vs the field: Junction grace pause (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 35.0% [33.2–36.7%] | 17.5% [16.2–18.7%] | 10.8% [9.7–11.9%] | 4.6% [3.8–5.3%] |
| Greedy | 94.4% [93.7–95.1%] | 77.6% [76.9–78.4%] | 58.7% [57.6–59.8%] | 33.3% [32.0–34.7%] |
| Planner | 96.6% [95.8–97.3%] | 80.1% [79.3–80.8%] | 62.0% [61.1–62.9%] | 37.7% [36.5–38.9%] |
| Planner, 240 ms, never plans ahead | | | 41.7% [40.2–43.1%] | |

## Score vs the field: Two-junction turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 31.9% [30.2–33.7%] | 28.6% [27.1–30.0%] | 14.7% [13.4–16.0%] | 2.6% [1.9–3.4%] |
| Greedy | 86.3% [84.8–87.8%] | 80.6% [79.2–82.0%] | 62.8% [61.5–64.2%] | 30.3% [28.8–31.9%] |
| Planner | 90.2% [89.1–91.3%] | 86.1% [84.8–87.4%] | 66.2% [64.8–67.7%] | 35.1% [33.5–36.6%] |
| Planner, 240 ms, never plans ahead | | | 34.5% [33.0–35.9%] | |

## Score vs the field: Grace pause and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 37.2% [35.3–38.9%] | 25.4% [23.8–27.2%] | 10.9% [9.9–11.9%] | 4.0% [3.2–5.0%] |
| Greedy | 89.4% [88.2–90.7%] | 80.4% [79.3–81.5%] | 58.2% [57.1–59.3%] | 31.1% [29.7–32.5%] |
| Planner | 92.9% [91.9–94.0%] | 84.0% [82.8–85.2%] | 63.8% [62.6–65.1%] | 34.7% [33.4–36.0%] |
| Planner, 240 ms, never plans ahead | | | 38.0% [36.5–39.3%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 2.3% [0.3–5.0%], 6-2-292 | 24.7% [18.0–31.3%], 68-12-220 | 2.7% [0.7–5.3%], 8-0-292 | 16.0% [10.7–22.0%], 44-8-248 | 7.7% [3.7–12.0%], 22-2-276 |
| Planner, 240 ms | Greedy, 0 ms | 0.7% [0.0–2.0%], 2-0-298 | 23.3% [17.0–30.0%], 62-16-222 | 0.0% [≤2.0%], 0-0-300 | 14.7% [9.3–20.0%], 38-12-250 | 6.7% [2.7–10.7%], 20-0-280 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤2.0%], 0-0-300 | 4.7% [1.7–8.0%], 12-4-284 | 2.0% [0.0–4.7%], 6-0-294 | 1.3% [0.0–3.3%], 4-0-296 | 2.0% [0.0–4.7%], 6-0-294 |
| Planner, 500 ms | Random routes, 0 ms | 49.7% [42.3–57.7%], 144-10-146 | 96.0% [92.7–98.7%], 286-4-10 | 54.7% [46.7–62.3%], 154-20-126 | 49.0% [41.0–56.7%], 136-22-142 | 44.3% [36.7–52.3%], 126-14-160 |
| Planner, 240 ms | Greedy, 240 ms | 64.3% [57.3–71.3%], 178-30-92 | 67.7% [61.0–74.3%], 184-38-78 | 64.0% [56.7–71.3%], 178-28-94 | 59.3% [51.7–66.7%], 168-20-112 | 65.0% [57.7–72.3%], 188-14-98 |
| Planner, 100 ms | Greedy, 100 ms | 67.7% [60.7–74.7%], 186-34-80 | 60.3% [53.7–67.3%], 140-82-78 | 62.3% [55.0–69.7%], 176-22-102 | 65.7% [58.7–73.0%], 178-38-84 | 59.3% [52.3–66.7%], 164-28-108 |
| Planner, 0 ms | Planner, 100 ms | 92.7% [88.7–96.3%], 274-8-18 | 54.0% [48.0–60.0%], 94-136-70 | 100.0% [≥98.0%], 300-0-0 | 65.3% [58.0–72.0%], 176-40-84 | 76.0% [69.7–82.3%], 212-32-56 |
| Planner, 100 ms | Planner, 240 ms | 100.0% [≥98.0%], 300-0-0 | 90.7% [86.0–95.0%], 270-4-26 | 98.7% [96.7–100.0%], 296-0-4 | 92.3% [88.0–96.3%], 274-6-20 | 96.0% [93.0–98.3%], 282-12-6 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥98.0%], 300-0-0 | 99.3% [98.0–100.0%], 298-0-2 | 99.3% [98.0–100.0%], 298-0-2 | 98.7% [96.7–100.0%], 296-0-4 | 99.3% [98.0–100.0%], 298-0-2 |
| Greedy, 100 ms | Greedy, 240 ms | 99.7% [99.0–100.0%], 298-2-0 | 85.7% [80.3–91.0%], 256-2-42 | 96.3% [93.0–99.0%], 286-6-8 | 89.3% [84.3–94.0%], 266-4-30 | 97.0% [94.3–99.3%], 290-2-8 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 99.3% [98.0–100.0%], 298-0-2 | 99.3% [98.0–100.0%], 298-0-2 | 95.0% [91.3–98.0%], 284-2-14 | 100.0% [≥98.0%], 300-0-0 | 99.3% [98.0–100.0%], 298-0-2 |

## Speed vs judgement summary

| Measure | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 441 [357, 568] | 28 [-14, 70] | 920 [≥678] | 110 [56, 164] | 200 [144, 267] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [≥678] | 395 [315, 512] | 748 [585, 920] | 432 [346, 568] | 552 [449, 708] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 102 [51, 158] | 128 [78, 185] | 100 [47, 158] | 66 [12, 120] | 108 [54, 167] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥678] | 920 [≥678] | 920 [≥678] | 869 [676, 920] | 920 [≥678] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 1.5% | 3.5% | 1.4% | 2.0% | 1.8% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 45.3% | 31.6% | 44.5% | 38.3% | 40.6% |
| Mean game length (s) | 87.6 | 104.3 | 90.6 | 92.9 | 91.8 |
| Mean winning margin (squares) | 38.8 | 33.7 | 39.3 | 35.7 | 36.6 |
| Win rate of the 100 ms planner against the 240 ms planner | 100.0% | 90.0% | 98.7% | 91.3% | 94.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.0% | 8.7% | 1.3% | 6.7% | 2.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 99.6 vs 144.4 | 0.9 vs 58.2 | 82.9 vs 122.5 | 22.9 vs 100.8 | 20.5 vs 63.1 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 165.6 vs 46.2 | 143.8 vs 47.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −9.3 pts [−14.0, −5.0] | −1.3 pts [−3.3, +0.0] | −7.7 pts [−12.0, −4.0] | −4.0 pts [−7.0, −1.7] |
| Planner, 0 ms | Planner, 100 ms | −38.7 pts [−46.0, −31.0] | +7.3 pts [+3.7, +11.3] | −27.3 pts [−35.0, −19.0] | −16.7 pts [−24.0, −9.3] |
| Planner, 240 ms | Greedy, 240 ms | +3.3 pts [−5.3, +12.0] | −0.3 pts [−9.3, +8.7] | −5.0 pts [−14.3, +4.0] | +0.7 pts [−9.3, +10.0] |
| Planner, 100 ms | Greedy, 100 ms | −7.3 pts [−15.3, +0.3] | −5.3 pts [−15.0, +4.0] | −2.0 pts [−11.0, +7.0] | −8.3 pts [−18.0, +1.0] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −0.7 pts [−2.0, +0.0] | +0.0 pts [+0.0, +0.0] |

