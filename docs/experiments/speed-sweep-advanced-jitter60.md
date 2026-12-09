# Ruleset comparison: advanced boards

109,200 games (100 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-pace160@0.1.0 vs micro-pace180@0.1.0 vs micro-pace200@0.1.0 vs micro-slow@0.1.0 vs micro-slowqueue@0.1.0 vs micro-ramp@0.1.0. Runtime 489 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 29.7% [27.5–31.8%] | 26.6% [24.8–28.4%] | 13.0% [11.6–14.5%] | 3.1% [2.2–4.1%] |
| Greedy | 90.2% [88.9–91.6%] | 80.7% [79.5–82.0%] | 60.8% [59.7–61.9%] | 31.8% [30.3–33.5%] |
| Planner | 94.0% [92.9–95.0%] | 83.5% [82.3–84.9%] | 63.7% [62.8–64.7%] | 35.7% [33.8–37.6%] |
| Planner, 240 ms, never plans ahead | | | 37.0% [35.3–38.7%] | |

## Score vs the field: Pieces at 160 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 21.1% [19.5–22.8%] | 21.4% [19.7–23.2%] | 14.9% [13.3–16.5%] | 4.6% [3.6–5.7%] |
| Greedy | 86.2% [84.5–87.8%] | 82.6% [81.3–83.9%] | 62.0% [60.9–63.0%] | 36.3% [34.6–38.2%] |
| Planner | 90.1% [88.8–91.3%] | 87.8% [86.2–89.4%] | 65.1% [64.1–66.1%] | 42.0% [40.4–43.4%] |
| Planner, 240 ms, never plans ahead | | | 36.0% [34.5–37.4%] | |

## Score vs the field: Pieces at 180 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.6% [18.8–22.4%] | 19.8% [18.1–21.4%] | 13.8% [12.6–15.2%] | 4.7% [3.5–6.0%] |
| Greedy | 85.2% [83.2–87.0%] | 80.9% [79.3–82.4%] | 64.2% [62.8–65.8%] | 39.3% [37.8–40.7%] |
| Planner | 90.5% [89.0–91.9%] | 86.9% [85.2–88.5%] | 66.2% [64.9–67.5%] | 43.8% [42.6–45.1%] |
| Planner, 240 ms, never plans ahead | | | 34.1% [32.9–35.3%] | |

## Score vs the field: Pieces at 200 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 19.2% [17.5–21.0%] | 17.8% [16.2–19.4%] | 14.5% [13.1–15.8%] | 5.3% [4.0–6.4%] |
| Greedy | 83.2% [81.3–85.1%] | 82.0% [80.6–83.5%] | 64.0% [62.7–65.5%] | 41.1% [39.9–42.3%] |
| Planner | 88.1% [86.4–89.6%] | 86.7% [84.8–88.5%] | 68.9% [67.4–70.5%] | 46.5% [45.4–47.8%] |
| Planner, 240 ms, never plans ahead | | | 32.8% [31.5–33.9%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.0% [14.3–17.7%] | 15.8% [14.2–17.2%] | 14.3% [13.0–15.7%] | 6.9% [5.8–8.1%] |
| Greedy | 82.2% [80.2–84.2%] | 79.8% [78.2–81.4%] | 66.1% [64.3–67.9%] | 43.5% [42.5–44.7%] |
| Planner | 86.8% [85.0–88.5%] | 86.0% [84.3–87.7%] | 71.7% [69.8–73.5%] | 47.0% [45.8–48.2%] |
| Planner, 240 ms, never plans ahead | | | 34.0% [33.0–35.0%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.0% [14.5–17.4%] | 12.6% [11.1–14.0%] | 14.8% [13.5–16.1%] | 9.8% [8.3–11.4%] |
| Greedy | 74.4% [71.8–77.0%] | 74.2% [72.3–76.2%] | 70.4% [67.8–73.0%] | 48.6% [46.5–50.7%] |
| Planner | 81.9% [79.5–84.2%] | 79.5% [77.3–81.6%] | 77.4% [75.0–79.8%] | 56.8% [54.4–59.4%] |
| Planner, 240 ms, never plans ahead | | | 33.7% [32.7–35.0%] | |

## Score vs the field: Pieces speed up by plateau (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.8% [18.8–22.5%] | 20.8% [19.2–22.5%] | 15.3% [13.9–17.0%] | 4.5% [3.4–5.6%] |
| Greedy | 85.6% [83.8–87.4%] | 81.6% [80.1–83.2%] | 62.3% [61.1–63.5%] | 39.1% [37.5–40.7%] |
| Planner | 91.8% [90.3–93.1%] | 85.9% [84.3–87.5%] | 66.0% [64.8–67.3%] | 42.8% [41.4–44.1%] |
| Planner, 240 ms, never plans ahead | | | 33.5% [32.0–34.9%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 1.5% [0.0–4.0%], 2-2-196 | 7.5% [3.0–12.5%], 12-6-182 | 11.0% [5.5–17.5%], 16-12-172 | 16.5% [10.0–24.0%], 30-6-164 | 30.5% [22.0–39.5%], 58-6-136 | 54.0% [45.0–62.5%], 94-28-78 | 9.0% [4.0–15.0%], 16-4-180 |
| Planner, 240 ms | Greedy, 0 ms | 2.5% [0.0–5.5%], 4-2-194 | 4.0% [1.0–8.0%], 6-4-190 | 14.0% [8.0–21.0%], 24-8-168 | 18.5% [11.0–26.5%], 36-2-162 | 35.0% [26.0–44.0%], 66-8-126 | 58.5% [49.0–67.5%], 110-14-76 | 9.5% [4.0–15.5%], 18-2-180 |
| Planner, 500 ms | Greedy, 240 ms | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 2.5% [0.0–5.5%], 4-2-194 | 4.5% [1.0–9.0%], 8-2-190 | 23.0% [15.0–31.0%], 46-0-154 | 0.0% [≤3.0%], 0-0-200 |
| Planner, 500 ms | Random routes, 0 ms | 55.5% [46.0–65.0%], 106-10-84 | 85.5% [78.5–92.0%], 170-2-28 | 89.0% [83.0–94.5%], 174-8-18 | 95.0% [90.0–99.0%], 190-0-10 | 96.0% [92.0–99.0%], 192-0-8 | 97.0% [93.5–99.5%], 192-4-4 | 86.0% [79.0–92.0%], 168-8-24 |
| Planner, 240 ms | Greedy, 240 ms | 65.0% [56.0–74.0%], 126-8-66 | 65.5% [57.0–74.0%], 120-22-58 | 60.5% [51.5–69.5%], 106-30-64 | 71.5% [63.0–79.5%], 130-26-44 | 66.5% [58.5–75.0%], 118-30-52 | 58.0% [48.5–66.5%], 106-20-74 | 63.5% [54.5–72.5%], 114-26-60 |
| Planner, 100 ms | Greedy, 100 ms | 64.5% [56.0–73.0%], 116-26-58 | 65.0% [56.5–73.0%], 108-44-48 | 66.0% [57.0–74.5%], 118-28-54 | 63.0% [54.5–71.5%], 102-48-50 | 62.0% [54.0–70.5%], 100-48-52 | 59.0% [50.5–67.0%], 102-32-66 | 63.5% [55.5–71.5%], 102-50-48 |
| Planner, 0 ms | Planner, 100 ms | 86.5% [80.0–92.5%], 168-10-22 | 54.5% [46.0–62.5%], 76-66-58 | 58.0% [50.0–66.0%], 86-60-54 | 54.5% [46.5–62.0%], 72-74-54 | 50.5% [42.5–58.0%], 64-74-62 | 53.0% [45.0–60.5%], 68-76-56 | 70.0% [61.5–78.0%], 126-28-46 |
| Planner, 100 ms | Planner, 240 ms | 99.0% [97.0–100.0%], 198-0-2 | 95.5% [91.0–99.0%], 190-2-8 | 93.5% [89.0–97.5%], 182-10-8 | 89.0% [82.5–94.5%], 176-4-20 | 86.5% [79.5–92.5%], 168-10-22 | 58.5% [49.5–67.0%], 98-38-64 | 94.0% [89.0–98.0%], 188-0-12 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 98.0% [95.0–100.0%], 196-0-4 | 99.0% [97.0–100.0%], 198-0-2 | 97.0% [94.0–100.0%], 194-0-6 | 88.0% [81.5–94.0%], 174-4-22 | 100.0% [≥97.0%], 200-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 97.5% [94.0–100.0%], 194-2-4 | 98.0% [95.5–100.0%], 194-4-2 | 87.0% [80.5–93.0%], 170-8-22 | 89.5% [83.0–95.0%], 176-6-18 | 82.0% [74.0–89.0%], 164-0-36 | 57.0% [48.0–66.5%], 96-36-68 | 93.0% [88.0–98.0%], 186-0-14 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 99.0% [97.0–100.0%], 198-0-2 | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 |

## Speed vs judgement summary

| Measure | micro | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 323 [241, 436] | 31 [-28, 89] | 56 [0, 115] | 31 [-24, 85] | 3 [-53, 56] | 21 [-35, 74] | 147 [81, 220] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 798 [604, 920] | 531 [402, 798] | 463 [363, 636] | 363 [269, 494] | 323 [235, 436] | 60 [-3, 123] | 478 [363, 676] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 108 [42, 182] | 111 [49, 182] | 74 [10, 143] | 160 [92, 235] | 119 [60, 191] | 56 [-10, 119] | 96 [31, 168] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥607] | 920 [≥607] | 798 [604, 920] | 798 [604, 920] | 920 [≥607] | 920 [≥607] | 798 [604, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 1.9% | 2.8% | 3.1% | 3.1% | 3.1% | 4.0% | 2.3% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 44.5% | 39.8% | 37.2% | 35.6% | 30.7% | 20.7% | 36.0% |
| Mean game length (s) | 88.3 | 95.4 | 98.3 | 100.9 | 105.3 | 110.2 | 101.6 |
| Mean winning margin (squares) | 38.3 | 36.3 | 35.7 | 34.8 | 33.3 | 28.6 | 35.4 |
| Win rate of the 100 ms planner against the 240 ms planner | 99.0% | 95.0% | 91.0% | 88.0% | 84.0% | 49.0% | 94.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 1.0% | 4.0% | 4.0% | 10.0% | 11.0% | 32.0% | 6.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 94.2 vs 144.4 | 25.1 vs 76.7 | 0.4 vs 71.8 | 0.0 vs 64.7 | 0.0 vs 57.2 | 0.0 vs 1.9 | 8.0 vs 69.9 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 169.4 vs 106.3 | 0.0 vs 0.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −3.5 pts [−7.5, −1.0] | −5.5 pts [−9.5, −2.0] | −10.0 pts [−16.0, −4.5] | −12.5 pts [−19.0, −6.5] | −40.5 pts [−49.5, −32.0] | −5.0 pts [−10.0, −1.0] |
| Planner, 0 ms | Planner, 100 ms | −32.0 pts [−41.0, −23.5] | −28.5 pts [−38.0, −19.0] | −32.0 pts [−41.5, −22.5] | −36.0 pts [−44.5, −27.5] | −33.5 pts [−43.5, −23.5] | −16.5 pts [−26.0, −7.0] |
| Planner, 240 ms | Greedy, 240 ms | +0.5 pts [−10.0, +10.5] | −4.5 pts [−15.0, +5.5] | +6.5 pts [−4.0, +16.5] | +1.5 pts [−9.0, +11.5] | −7.0 pts [−20.0, +7.0] | −1.5 pts [−12.0, +9.0] |
| Planner, 100 ms | Greedy, 100 ms | +0.5 pts [−9.0, +10.5] | +1.5 pts [−8.0, +11.0] | −1.5 pts [−11.0, +8.5] | −2.5 pts [−12.0, +7.5] | −5.5 pts [−17.5, +6.0] | −1.0 pts [−10.5, +9.0] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | −1.0 pts [−3.0, +0.0] | −1.0 pts [−3.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −1.0 pts [−3.0, +0.0] |

