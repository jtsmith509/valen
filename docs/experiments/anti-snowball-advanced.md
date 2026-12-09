# Ruleset comparison: advanced boards

117,000 games (150 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-fortify@0.1.0 vs micro-shield@0.1.0 vs micro-slowraid@0.1.0 vs micro-antisnowball@0.1.0. Runtime 395 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.2% [26.6–29.9%] | 25.8% [24.2–27.4%] | 15.2% [14.0–16.4%] | 2.7% [2.0–3.5%] |
| Greedy | 88.3% [87.1–89.6%] | 80.9% [79.9–81.9%] | 61.6% [60.8–62.4%] | 31.1% [29.5–32.7%] |
| Planner | 93.5% [92.3–94.6%] | 85.5% [84.3–86.5%] | 64.0% [63.2–64.8%] | 35.1% [33.6–36.5%] |
| Planner, 240 ms, never plans ahead | | | 38.2% [36.8–39.5%] | |

## Score vs the field: Fortified squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 38.7% [37.1–40.1%] | 36.6% [35.0–38.1%] | 19.8% [18.5–21.2%] | 0.7% [0.4–1.2%] |
| Greedy | 88.6% [87.4–89.8%] | 82.4% [81.4–83.5%] | 61.8% [60.9–62.7%] | 21.3% [19.9–22.7%] |
| Planner | 91.3% [90.1–92.4%] | 85.8% [84.6–87.0%] | 63.3% [62.4–64.3%] | 21.1% [19.8–22.5%] |
| Planner, 240 ms, never plans ahead | | | 38.5% [37.3–39.8%] | |

## Score vs the field: Fresh-claim shield (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 26.7% [25.4–28.0%] | 24.9% [23.3–26.6%] | 15.3% [14.1–16.4%] | 2.8% [2.0–3.6%] |
| Greedy | 86.1% [84.7–87.3%] | 81.1% [80.0–82.4%] | 61.4% [60.6–62.3%] | 31.2% [29.7–32.7%] |
| Planner | 92.1% [90.9–93.3%] | 85.7% [84.5–86.9%] | 66.4% [65.6–67.3%] | 35.9% [34.4–37.4%] |
| Planner, 240 ms, never plans ahead | | | 40.5% [39.2–41.7%] | |

## Score vs the field: Slower on enemy ground (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 25.4% [23.8–26.9%] | 23.7% [22.1–25.4%] | 13.8% [12.8–14.9%] | 3.4% [2.7–4.2%] |
| Greedy | 86.4% [85.1–87.8%] | 82.4% [81.3–83.6%] | 61.5% [60.8–62.2%] | 35.5% [34.1–36.9%] |
| Planner | 91.1% [89.9–92.2%] | 87.5% [86.3–88.7%] | 65.4% [64.6–66.3%] | 40.5% [39.1–41.9%] |
| Planner, 240 ms, never plans ahead | | | 33.3% [32.0–34.6%] | |

## Score vs the field: All anti-snowball rules (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 36.8% [35.3–38.4%] | 33.8% [32.2–35.3%] | 17.9% [16.7–19.2%] | 0.5% [0.3–0.9%] |
| Greedy | 87.7% [86.4–88.8%] | 85.5% [84.3–86.7%] | 63.6% [62.6–64.5%] | 26.4% [24.8–27.9%] |
| Planner | 88.6% [87.3–89.8%] | 85.6% [84.4–86.8%] | 63.4% [62.6–64.3%] | 25.8% [24.4–27.3%] |
| Planner, 240 ms, never plans ahead | | | 34.4% [33.0–35.9%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 2.3% [0.3–4.7%], 4-6-290 | 3.3% [1.0–6.3%], 8-4-288 | 6.7% [3.3–11.0%], 16-8-276 | 7.0% [3.3–11.0%], 20-2-278 | 3.7% [1.0–7.0%], 10-2-288 |
| Planner, 240 ms | Greedy, 0 ms | 2.3% [0.7–4.7%], 4-6-290 | 2.0% [0.0–4.7%], 6-0-294 | 9.7% [5.3–14.0%], 26-6-268 | 6.7% [3.0–10.3%], 18-4-278 | 3.3% [1.0–6.3%], 8-4-288 |
| Planner, 500 ms | Greedy, 240 ms | 0.3% [0.0–1.0%], 0-2-298 | 0.0% [≤2.0%], 0-0-300 | 1.0% [0.0–2.7%], 2-2-296 | 2.0% [0.0–4.7%], 6-0-294 | 0.3% [0.0–1.0%], 0-2-298 |
| Planner, 500 ms | Random routes, 0 ms | 52.3% [44.7–60.3%], 154-6-140 | 16.7% [11.0–22.7%], 42-16-242 | 65.3% [57.7–72.7%], 186-20-94 | 70.7% [63.7–77.0%], 204-16-80 | 31.0% [24.3–38.3%], 88-10-202 |
| Planner, 240 ms | Greedy, 240 ms | 63.3% [56.7–69.7%], 154-72-74 | 54.0% [47.3–61.0%], 126-72-102 | 70.0% [63.7–76.0%], 172-76-52 | 67.3% [60.7–73.7%], 168-68-64 | 48.3% [41.0–55.7%], 126-38-136 |
| Planner, 100 ms | Greedy, 100 ms | 65.0% [58.3–71.7%], 154-82-64 | 57.7% [51.0–64.3%], 136-74-90 | 61.0% [54.3–67.7%], 144-78-78 | 65.7% [59.0–72.0%], 160-74-66 | 56.7% [49.7–64.0%], 156-28-116 |
| Planner, 0 ms | Planner, 100 ms | 82.0% [76.0–87.7%], 242-8-50 | 69.7% [62.3–76.7%], 204-10-86 | 76.0% [69.3–82.3%], 220-16-64 | 64.7% [58.3–71.0%], 152-84-64 | 60.3% [52.3–68.0%], 164-34-102 |
| Planner, 100 ms | Planner, 240 ms | 99.0% [97.3–100.0%], 296-2-2 | 98.0% [95.3–100.0%], 294-0-6 | 95.0% [91.0–98.0%], 284-2-14 | 98.7% [96.7–100.0%], 296-0-4 | 96.0% [93.0–98.7%], 286-4-10 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥98.0%], 300-0-0 | 100.0% [≥98.0%], 300-0-0 | 100.0% [≥98.0%], 300-0-0 | 99.3% [98.0–100.0%], 298-0-2 | 99.7% [99.0–100.0%], 298-2-0 |
| Greedy, 100 ms | Greedy, 240 ms | 97.7% [95.0–99.7%], 292-2-6 | 98.7% [96.7–100.0%], 294-4-2 | 94.7% [90.7–98.0%], 282-4-14 | 97.0% [94.3–99.3%], 290-2-8 | 95.7% [92.3–98.3%], 284-6-10 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥98.0%], 300-0-0 | 99.3% [98.0–100.0%], 298-0-2 | 100.0% [≥98.0%], 300-0-0 | 100.0% [≥98.0%], 300-0-0 | 100.0% [≥98.0%], 300-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 263 [200, 341] | 144 [88, 207] | 200 [142, 267] | 105 [58, 156] | 73 [16, 131] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 798 [625, 920] | 676 [524, 920] | 512 [402, 676] | 748 [585, 920] | 552 [449, 748] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 95 [47, 144] | 28 [-19, 78] | 147 [97, 200] | 126 [75, 179] | -12 [-63, 40] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 869 [676, 920] | 920 [≥678] | 649 [512, 920] | 920 [≥678] | 920 [≥678] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.6% | 2.5% | 2.6% | 3.1% | 1.9% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 41.1% | 53.0% | 21.2% | 39.1% | 47.1% |
| Mean game length (s) | 90.1 | 79.3 | 105.8 | 92.7 | 87.0 |
| Mean winning margin (squares) | 36.9 | 39.8 | 31.5 | 36.2 | 37.5 |
| Win rate of the 100 ms planner against the 240 ms planner | 98.7% | 98.0% | 94.7% | 98.7% | 95.3% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.7% | 2.0% | 4.7% | 1.3% | 3.3% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 8.5 vs 150.2 | 16.9 vs 159.4 | 12.5 vs 182.7 | 5.5 vs 75.3 | 11.7 vs 137.6 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −1.0 pts [−4.0, +1.7] | −4.0 pts [−7.3, −1.0] | −0.3 pts [−2.7, +2.0] | −3.0 pts [−6.7, +0.3] |
| Planner, 0 ms | Planner, 100 ms | −12.3 pts [−21.0, −3.3] | −6.0 pts [−12.3, +0.0] | −17.3 pts [−24.3, −9.7] | −21.7 pts [−31.0, −11.7] |
| Planner, 240 ms | Greedy, 240 ms | −9.3 pts [−19.7, +1.0] | +6.7 pts [−0.7, +14.7] | +4.0 pts [−4.7, +13.0] | −15.0 pts [−25.0, −5.0] |
| Planner, 100 ms | Greedy, 100 ms | −7.3 pts [−16.0, +1.3] | −4.0 pts [−11.7, +4.0] | +0.7 pts [−7.3, +8.7] | −8.3 pts [−18.3, +2.0] |
| Greedy, 240 ms | Random routes, 240 ms | +0.7 pts [+0.0, +2.0] | −1.7 pts [−4.3, +1.0] | +0.7 pts [+0.0, +2.0] | +0.7 pts [+0.0, +2.0] |

