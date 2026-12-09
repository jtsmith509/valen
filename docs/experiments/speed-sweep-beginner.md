# Ruleset comparison: beginner boards

43,680 games (40 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-pace160@0.1.0 vs micro-pace180@0.1.0 vs micro-pace200@0.1.0 vs micro-slow@0.1.0 vs micro-slowqueue@0.1.0 vs micro-ramp@0.1.0. Runtime 171 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.1% [17.3–22.9%] | 22.4% [19.7–25.0%] | 16.6% [14.1–19.1%] | 5.6% [4.0–7.5%] |
| Greedy | 90.6% [88.8–92.5%] | 79.3% [77.1–81.5%] | 64.3% [61.8–66.7%] | 37.5% [34.7–40.1%] |
| Planner | 92.1% [89.5–94.4%] | 81.4% [79.5–83.3%] | 64.6% [62.9–66.4%] | 41.1% [38.4–43.6%] |
| Planner, 240 ms, never plans ahead | | | 34.5% [32.0–37.1%] | |

## Score vs the field: Pieces at 160 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 17.5% [15.2–19.9%] | 16.6% [14.0–19.2%] | 15.4% [12.9–17.8%] | 7.1% [4.9–9.2%] |
| Greedy | 87.4% [84.2–90.4%] | 78.1% [75.9–80.3%] | 65.2% [63.0–67.5%] | 43.4% [41.9–44.9%] |
| Planner | 92.9% [90.2–95.2%] | 80.5% [78.5–82.5%] | 67.6% [64.9–70.5%] | 45.1% [43.5–46.7%] |
| Planner, 240 ms, never plans ahead | | | 33.1% [30.7–35.8%] | |

## Score vs the field: Pieces at 180 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 15.8% [13.3–18.5%] | 14.5% [12.2–17.0%] | 15.1% [12.6–17.7%] | 9.6% [7.2–12.0%] |
| Greedy | 81.3% [78.3–83.8%] | 83.0% [80.8–85.2%] | 64.9% [62.4–67.4%] | 44.0% [41.5–46.4%] |
| Planner | 85.8% [84.1–87.7%] | 84.8% [82.3–87.1%] | 69.4% [66.6–72.5%] | 47.4% [45.3–49.6%] |
| Planner, 240 ms, never plans ahead | | | 34.5% [33.0–36.1%] | |

## Score vs the field: Pieces at 200 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 15.2% [13.1–17.5%] | 14.8% [12.1–17.3%] | 13.0% [10.8–15.1%] | 9.8% [7.5–12.4%] |
| Greedy | 86.3% [83.2–89.4%] | 77.2% [74.2–80.0%] | 65.4% [62.6–68.1%] | 45.9% [43.0–49.2%] |
| Planner | 89.6% [86.5–92.4%] | 79.6% [77.4–81.7%] | 69.4% [65.7–73.3%] | 47.8% [45.3–50.4%] |
| Planner, 240 ms, never plans ahead | | | 36.0% [34.3–38.1%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.7% [12.4–17.1%] | 13.8% [11.7–15.8%] | 12.8% [10.1–15.4%] | 11.0% [8.5–13.4%] |
| Greedy | 85.5% [82.1–89.1%] | 72.5% [69.9–75.3%] | 70.0% [66.8–73.0%] | 46.4% [43.9–49.2%] |
| Planner | 90.3% [87.1–93.4%] | 74.3% [72.3–76.3%] | 71.8% [68.8–74.9%] | 49.1% [46.9–51.4%] |
| Planner, 240 ms, never plans ahead | | | 37.9% [34.9–42.2%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.6% [13.6–19.3%] | 13.1% [10.6–15.8%] | 15.1% [12.6–17.7%] | 12.0% [9.5–14.6%] |
| Greedy | 76.5% [71.8–81.1%] | 66.4% [62.9–69.5%] | 65.5% [61.9–69.0%] | 57.4% [52.7–62.1%] |
| Planner | 80.0% [75.2–84.9%] | 70.8% [67.4–74.3%] | 70.0% [65.9–74.3%] | 64.5% [59.4–69.4%] |
| Planner, 240 ms, never plans ahead | | | 42.2% [36.8–48.1%] | |

## Score vs the field: Pieces speed up by plateau (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 17.8% [15.3–20.2%] | 19.4% [16.6–22.0%] | 14.6% [12.6–16.9%] | 6.1% [4.2–8.2%] |
| Greedy | 87.5% [84.4–90.3%] | 77.2% [74.3–80.2%] | 65.5% [63.0–68.2%] | 41.8% [39.6–44.1%] |
| Planner | 91.3% [88.4–93.8%] | 80.9% [79.1–82.8%] | 68.9% [66.1–71.9%] | 44.9% [42.9–46.9%] |
| Planner, 240 ms, never plans ahead | | | 34.2% [32.6–35.8%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 11.3% [3.8–20.0%], 4-10-66 | 23.8% [12.5–35.0%], 14-10-56 | 21.3% [10.0–33.8%], 14-6-60 | 27.5% [15.0–41.3%], 20-4-56 | 47.5% [36.3–60.0%], 22-32-26 | 60.0% [47.5–71.3%], 36-24-20 | 26.3% [13.8–40.0%], 18-6-56 |
| Planner, 240 ms | Greedy, 0 ms | 5.0% [0.0–11.3%], 2-4-74 | 15.0% [5.0–26.3%], 10-4-66 | 23.8% [11.3–37.5%], 16-6-58 | 25.0% [12.5–38.8%], 18-4-58 | 27.5% [15.0–41.3%], 20-4-56 | 45.0% [31.3–58.8%], 30-12-38 | 23.8% [12.5–37.5%], 16-6-58 |
| Planner, 500 ms | Greedy, 240 ms | 3.8% [0.0–10.0%], 2-2-76 | 0.0% [≤7.2%], 0-0-80 | 8.8% [1.3–17.5%], 6-2-72 | 6.3% [0.0–13.8%], 4-2-74 | 7.5% [0.0–17.5%], 6-0-74 | 43.8% [30.0–58.8%], 32-6-42 | 2.5% [0.0–7.5%], 2-0-78 |
| Planner, 500 ms | Random routes, 0 ms | 82.5% [71.3–92.5%], 64-4-12 | 98.8% [96.3–100.0%], 78-2-0 | 91.3% [81.3–98.8%], 72-2-6 | 97.5% [92.5–100.0%], 78-0-2 | 98.8% [96.3–100.0%], 78-2-0 | 93.8% [85.0–100.0%], 74-2-4 | 88.8% [77.5–97.5%], 70-2-8 |
| Planner, 240 ms | Greedy, 240 ms | 50.0% [38.8–61.3%], 20-40-20 | 57.5% [46.3–67.5%], 26-40-14 | 58.8% [47.5–70.0%], 28-38-14 | 61.3% [51.2–71.3%], 28-42-10 | 52.5% [42.5–63.7%], 22-40-18 | 53.8% [41.3–66.3%], 30-26-24 | 55.0% [43.8–65.0%], 24-40-16 |
| Planner, 100 ms | Greedy, 100 ms | 57.5% [46.3–68.8%], 26-40-14 | 57.5% [46.3–68.8%], 26-40-14 | 56.3% [46.3–66.3%], 24-42-14 | 57.5% [46.3–68.8%], 26-40-14 | 56.3% [46.3–66.3%], 24-42-14 | 52.5% [41.3–65.0%], 28-28-24 | 57.5% [46.3–68.8%], 26-40-14 |
| Planner, 0 ms | Planner, 100 ms | 87.5% [76.3–96.3%], 68-4-8 | 88.8% [78.8–96.3%], 68-6-6 | 48.8% [43.8–53.8%], 4-70-6 | 91.3% [82.5–98.8%], 72-2-6 | 87.5% [77.5–96.3%], 66-8-6 | 71.3% [57.5–83.8%], 52-10-18 | 88.8% [78.8–97.5%], 70-2-8 |
| Planner, 100 ms | Planner, 240 ms | 92.5% [82.5–100.0%], 74-0-6 | 87.5% [77.5–97.5%], 70-0-10 | 83.8% [71.3–93.8%], 66-2-12 | 83.8% [72.5–93.8%], 66-2-12 | 55.0% [46.3–63.7%], 18-52-10 | 50.0% [40.0–60.0%], 18-44-18 | 87.5% [77.5–97.5%], 70-0-10 |
| Planner, 240 ms | Planner, 500 ms | 97.5% [92.5–100.0%], 78-0-2 | 97.5% [92.5–100.0%], 78-0-2 | 97.5% [93.8–100.0%], 76-4-0 | 92.5% [82.5–100.0%], 74-0-6 | 90.0% [80.0–97.5%], 72-0-8 | 63.7% [50.0–77.5%], 46-10-24 | 100.0% [≥92.8%], 80-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 87.5% [75.0–97.5%], 70-0-10 | 88.8% [77.5–97.5%], 70-2-8 | 87.5% [75.0–97.5%], 70-0-10 | 80.0% [67.5–92.5%], 64-0-16 | 48.8% [38.8–60.0%], 18-42-20 | 45.0% [33.8–55.0%], 16-40-24 | 78.8% [66.3–90.0%], 62-2-16 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 97.5% [92.5–100.0%], 78-0-2 | 97.5% [92.5–100.0%], 78-0-2 | 85.0% [72.5–95.0%], 68-0-12 | 100.0% [≥92.8%], 80-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 338 [203, 564] | 359 [228, 564] | -9 [-44, 26] | 407 [269, 759] | 338 [215, 564] | 158 [53, 285] | 359 [228, 636] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 436 [269, 920] | 338 [215, 636] | 285 [158, 470] | 285 [168, 470] | 35 [-26, 98] | 0 [-70, 70] | 338 [215, 636] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 0 [-80, 80] | 53 [-26, 127] | 61 [-17, 147] | 80 [9, 158] | 17 [-53, 98] | 26 [-61, 117] | 35 [-44, 108] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 759 [564, 920] | 920 [≥444] | 636 [436, 920] | 920 [≥444] | 920 [≥444] | 636 [436, 920] | 920 [≥444] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 4.0% | 4.0% | 7.3% | 3.9% | 6.4% | 7.0% | 3.9% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 24.6% | 22.5% | 19.5% | 18.8% | 17.7% | 12.1% | 19.9% |
| Mean game length (s) | 103.7 | 107.0 | 109.6 | 110.5 | 111.8 | 114.8 | 110.8 |
| Mean winning margin (squares) | 31.8 | 30.5 | 28.8 | 28.1 | 26.5 | 23.4 | 29.1 |
| Win rate of the 100 ms planner against the 240 ms planner | 92.5% | 87.5% | 82.5% | 82.5% | 22.5% | 22.5% | 87.5% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 7.5% | 12.5% | 15.0% | 15.0% | 12.5% | 22.5% | 12.5% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 1.9 vs 74.5 | 0.0 vs 25.9 | 0.0 vs 24.0 | 0.0 vs 23.3 | 0.0 vs 19.9 | 0.0 vs 1.1 | 0.0 vs 25.5 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 115.3 vs 94.5 | 0.0 vs 0.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −5.0 pts [−15.0, +5.0] | −8.8 pts [−21.3, +2.5] | −8.8 pts [−21.3, +5.0] | −37.5 pts [−47.5, −27.5] | −42.5 pts [−55.0, −28.7] | −5.0 pts [−15.0, +5.0] |
| Planner, 0 ms | Planner, 100 ms | +1.3 pts [−5.0, +8.8] | −38.8 pts [−46.3, −30.0] | +3.8 pts [+0.0, +10.0] | +0.0 pts [−5.0, +5.0] | −16.3 pts [−27.5, −6.3] | +1.3 pts [−2.5, +6.3] |
| Planner, 240 ms | Greedy, 240 ms | +7.5 pts [−3.8, +18.8] | +8.8 pts [−3.8, +21.3] | +11.3 pts [−1.3, +23.8] | +2.5 pts [−11.3, +16.3] | +3.8 pts [−10.0, +17.5] | +5.0 pts [−10.0, +18.8] |
| Planner, 100 ms | Greedy, 100 ms | +0.0 pts [+0.0, +0.0] | −1.3 pts [−3.8, +0.0] | +0.0 pts [+0.0, +0.0] | −1.3 pts [−3.8, +0.0] | −5.0 pts [−16.3, +6.3] | +0.0 pts [+0.0, +0.0] |
| Greedy, 240 ms | Random routes, 240 ms | +1.3 pts [+0.0, +3.8] | −1.3 pts [−7.5, +3.8] | +1.3 pts [+0.0, +3.8] | +1.3 pts [+0.0, +3.8] | −1.3 pts [−7.5, +3.8] | +1.3 pts [+0.0, +3.8] |

