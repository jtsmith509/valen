# Ruleset comparison: advanced boards

117,000 games (150 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-slow@0.1.0 vs micro-grace@0.2.0 vs micro-queue2@0.1.0 vs micro-flow@0.2.0. Runtime 349 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.2% [26.6–29.9%] | 25.8% [24.2–27.4%] | 15.2% [14.0–16.4%] | 2.7% [2.0–3.5%] |
| Greedy | 88.3% [87.1–89.6%] | 80.9% [79.9–81.9%] | 61.6% [60.8–62.4%] | 31.1% [29.5–32.7%] |
| Planner | 93.5% [92.3–94.6%] | 85.5% [84.3–86.5%] | 64.0% [63.2–64.8%] | 35.1% [33.6–36.5%] |
| Planner, 240 ms, never plans ahead | | | 38.2% [36.8–39.5%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.9% [13.8–16.0%] | 14.1% [12.8–15.4%] | 15.4% [14.3–16.6%] | 8.2% [7.1–9.3%] |
| Greedy | 82.1% [80.4–84.0%] | 73.3% [72.0–74.8%] | 70.6% [69.1–72.0%] | 43.9% [42.9–44.9%] |
| Planner | 89.2% [87.4–90.9%] | 79.9% [78.3–81.4%] | 76.5% [74.8–78.2%] | 47.6% [46.8–48.4%] |
| Planner, 240 ms, never plans ahead | | | 34.4% [33.6–35.2%] | |

## Score vs the field: Junction grace pause (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 35.2% [33.0–37.3%] | 34.3% [32.5–36.1%] | 7.6% [6.8–8.5%] | 4.7% [3.9–5.5%] |
| Greedy | 88.8% [87.6–90.0%] | 80.9% [80.0–81.9%] | 55.3% [54.3–56.6%] | 31.1% [29.7–32.6%] |
| Planner | 94.2% [93.1–95.1%] | 85.3% [84.1–86.4%] | 59.9% [58.9–60.9%] | 36.4% [34.9–38.0%] |
| Planner, 240 ms, never plans ahead | | | 36.3% [34.8–37.7%] | |

## Score vs the field: Two-junction turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 27.8% [26.3–29.5%] | 26.0% [24.4–27.5%] | 16.7% [15.3–18.0%] | 2.3% [1.6–3.0%] |
| Greedy | 84.9% [83.3–86.5%] | 78.3% [76.9–79.7%] | 64.9% [63.6–66.1%] | 30.8% [29.1–32.4%] |
| Planner | 89.9% [88.4–91.4%] | 84.0% [82.5–85.4%] | 71.0% [69.3–72.7%] | 36.8% [35.1–38.5%] |
| Planner, 240 ms, never plans ahead | | | 36.8% [35.1–38.3%] | |

## Score vs the field: Grace pause and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 32.8% [30.9–34.7%] | 32.4% [30.6–34.3%] | 10.7% [9.4–11.9%] | 4.2% [3.4–5.0%] |
| Greedy | 87.1% [85.7–88.4%] | 81.1% [79.8–82.5%] | 58.4% [57.3–59.5%] | 30.8% [29.4–32.1%] |
| Planner | 91.9% [90.8–93.1%] | 85.6% [84.4–86.7%] | 63.9% [62.6–65.3%] | 36.5% [35.0–37.9%] |
| Planner, 240 ms, never plans ahead | | | 34.6% [33.1–36.1%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 2.3% [0.3–4.7%], 4-6-290 | 59.3% [52.3–66.3%], 146-64-90 | 0.0% [≤2.0%], 0-0-300 | 28.0% [21.0–35.3%], 78-12-210 | 11.3% [6.7–16.3%], 30-8-262 |
| Planner, 240 ms | Greedy, 0 ms | 2.3% [0.7–4.7%], 4-6-290 | 40.0% [32.3–48.3%], 112-16-172 | 0.0% [≤2.0%], 0-0-300 | 27.7% [20.3–35.0%], 80-6-214 | 10.3% [5.7–15.0%], 28-6-266 |
| Planner, 500 ms | Greedy, 240 ms | 0.3% [0.0–1.0%], 0-2-298 | 1.3% [0.0–3.3%], 4-0-296 | 4.0% [1.3–7.3%], 8-8-284 | 2.0% [0.0–4.7%], 6-0-294 | 2.3% [0.7–4.7%], 4-6-290 |
| Planner, 500 ms | Random routes, 0 ms | 52.3% [44.7–60.3%], 154-6-140 | 99.3% [98.0–100.0%], 298-0-2 | 54.7% [46.7–62.3%], 156-16-128 | 62.0% [54.3–69.3%], 182-8-110 | 49.7% [42.0–57.0%], 136-26-138 |
| Planner, 240 ms | Greedy, 240 ms | 63.3% [56.7–69.7%], 154-72-74 | 65.0% [58.0–71.3%], 154-82-64 | 66.0% [59.7–72.7%], 158-80-62 | 65.0% [58.3–71.7%], 162-66-72 | 65.7% [59.0–72.0%], 162-70-68 |
| Planner, 100 ms | Greedy, 100 ms | 65.0% [58.3–71.7%], 154-82-64 | 64.7% [58.3–71.0%], 150-88-62 | 62.7% [56.0–69.0%], 146-84-70 | 64.0% [57.3–70.3%], 160-64-76 | 63.7% [57.0–70.0%], 156-70-74 |
| Planner, 0 ms | Planner, 100 ms | 82.0% [76.0–87.7%], 242-8-50 | 78.0% [71.3–84.0%], 230-8-62 | 81.0% [75.0–86.3%], 238-10-52 | 70.0% [63.0–77.0%], 198-24-78 | 71.7% [64.7–78.3%], 206-18-76 |
| Planner, 100 ms | Planner, 240 ms | 99.0% [97.3–100.0%], 296-2-2 | 60.3% [54.0–66.7%], 132-98-70 | 100.0% [≥98.0%], 300-0-0 | 83.0% [76.7–88.7%], 246-6-48 | 94.7% [91.0–98.0%], 282-4-14 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥98.0%], 300-0-0 | 98.0% [95.3–100.0%], 294-0-6 | 100.0% [≥98.0%], 300-0-0 | 99.3% [98.0–100.0%], 298-0-2 | 98.7% [96.7–100.0%], 296-0-4 |
| Greedy, 100 ms | Greedy, 240 ms | 97.7% [95.0–99.7%], 292-2-6 | 59.7% [53.7–66.0%], 130-98-72 | 98.3% [96.0–100.0%], 294-2-4 | 85.3% [79.7–90.7%], 252-8-40 | 96.7% [93.7–99.0%], 288-4-8 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥98.0%], 300-0-0 | 98.3% [96.3–100.0%], 294-2-4 | 98.0% [95.3–100.0%], 294-0-6 | 100.0% [≥98.0%], 300-0-0 | 99.3% [98.0–100.0%], 298-0-2 |

## Speed vs judgement summary

| Measure | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 263 [200, 341] | 220 [158, 288] | 252 [191, 320] | 147 [92, 210] | 161 [105, 223] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 798 [625, 920] | 73 [28, 120] | 920 [≥678] | 275 [207, 357] | 500 [402, 676] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 95 [47, 144] | 108 [56, 158] | 115 [68, 170] | 108 [58, 161] | 113 [63, 164] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 869 [676, 920] | 869 [676, 920] | 869 [676, 920] | 920 [≥678] | 869 [676, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.6% | 3.7% | 2.8% | 2.5% | 2.5% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 41.1% | 28.3% | 44.2% | 33.1% | 36.7% |
| Mean game length (s) | 90.1 | 106.4 | 86.3 | 96.4 | 93.7 |
| Mean winning margin (squares) | 36.9 | 32.1 | 37.5 | 33.8 | 35.0 |
| Win rate of the 100 ms planner against the 240 ms planner | 98.7% | 44.0% | 100.0% | 82.0% | 94.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.7% | 23.3% | 0.0% | 16.0% | 4.7% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 8.5 vs 150.2 | 0.4 vs 60.1 | 8.4 vs 64.8 | 4.5 vs 68.9 | 4.8 vs 35.7 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 230.6 vs 84.9 | 203.6 vs 81.9 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −38.7 pts [−44.7, −32.0] | +1.0 pts [+0.0, +2.7] | −16.0 pts [−22.3, −10.0] | −4.3 pts [−8.3, −0.7] |
| Planner, 0 ms | Planner, 100 ms | −4.0 pts [−8.7, +0.7] | −1.0 pts [−5.0, +3.3] | −12.0 pts [−19.7, −4.0] | −10.3 pts [−18.0, −2.7] |
| Planner, 240 ms | Greedy, 240 ms | +1.7 pts [−6.7, +10.7] | +2.7 pts [−4.3, +10.0] | +1.7 pts [−6.7, +9.7] | +2.3 pts [−5.7, +10.7] |
| Planner, 100 ms | Greedy, 100 ms | −0.3 pts [−5.0, +4.7] | −2.3 pts [−8.0, +3.0] | −1.0 pts [−9.7, +7.3] | −1.3 pts [−10.3, +7.0] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [−2.0, +2.0] | +0.0 pts [−2.0, +2.0] | +0.7 pts [+0.0, +2.0] | +0.0 pts [−2.0, +2.0] |

