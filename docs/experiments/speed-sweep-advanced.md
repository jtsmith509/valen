# Ruleset comparison: advanced boards

109,200 games (100 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-pace160@0.1.0 vs micro-pace180@0.1.0 vs micro-pace200@0.1.0 vs micro-slow@0.1.0 vs micro-slowqueue@0.1.0 vs micro-ramp@0.1.0. Runtime 531 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 29.7% [27.7–31.5%] | 24.6% [22.5–26.6%] | 15.3% [13.8–16.7%] | 3.0% [2.1–4.0%] |
| Greedy | 89.1% [87.8–90.5%] | 81.0% [79.7–82.2%] | 61.8% [60.8–62.9%] | 31.5% [29.7–33.5%] |
| Planner | 92.8% [91.4–94.2%] | 85.2% [83.9–86.5%] | 63.6% [62.7–64.6%] | 33.9% [32.3–35.6%] |
| Planner, 240 ms, never plans ahead | | | 38.6% [36.9–40.4%] | |

## Score vs the field: Pieces at 160 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 21.0% [19.2–22.7%] | 19.9% [18.2–21.8%] | 15.6% [14.3–17.0%] | 4.6% [3.6–5.7%] |
| Greedy | 87.7% [86.1–89.2%] | 80.5% [78.8–82.0%] | 62.7% [61.6–63.8%] | 37.8% [36.2–39.5%] |
| Planner | 92.5% [91.2–93.9%] | 84.5% [83.0–86.1%] | 65.9% [64.8–67.0%] | 42.0% [40.7–43.3%] |
| Planner, 240 ms, never plans ahead | | | 35.3% [33.9–36.7%] | |

## Score vs the field: Pieces at 180 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 18.4% [16.9–20.0%] | 19.0% [17.3–20.8%] | 14.7% [13.3–16.0%] | 5.5% [4.3–6.8%] |
| Greedy | 84.3% [82.9–85.8%] | 82.5% [81.0–83.8%] | 63.2% [62.1–64.5%] | 40.5% [39.2–42.0%] |
| Planner | 88.6% [87.3–89.9%] | 88.5% [87.1–89.9%] | 66.3% [65.0–67.5%] | 44.7% [43.7–45.7%] |
| Planner, 240 ms, never plans ahead | | | 33.8% [32.7–35.0%] | |

## Score vs the field: Pieces at 200 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.8% [15.4–18.1%] | 16.9% [15.3–18.6%] | 14.9% [13.5–16.3%] | 6.2% [5.0–7.5%] |
| Greedy | 85.0% [83.1–86.9%] | 80.0% [78.4–81.5%] | 65.2% [63.9–66.5%] | 41.5% [40.1–42.8%] |
| Planner | 90.9% [89.3–92.4%] | 83.7% [82.0–85.3%] | 68.4% [67.0–70.1%] | 46.1% [45.0–47.2%] |
| Planner, 240 ms, never plans ahead | | | 34.3% [33.1–35.4%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.4% [13.1–15.8%] | 13.9% [12.3–15.5%] | 15.3% [13.7–16.8%] | 9.1% [7.7–10.5%] |
| Greedy | 83.1% [81.1–85.1%] | 74.5% [72.7–76.3%] | 70.8% [69.1–72.4%] | 44.0% [42.7–45.3%] |
| Planner | 87.5% [85.2–89.7%] | 79.2% [77.5–81.0%] | 76.0% [74.1–78.1%] | 47.7% [46.5–48.9%] |
| Planner, 240 ms, never plans ahead | | | 34.6% [33.6–35.8%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 15.5% [14.2–16.8%] | 13.1% [11.7–14.5%] | 14.2% [12.7–15.7%] | 9.7% [8.2–11.0%] |
| Greedy | 79.5% [77.0–82.0%] | 70.6% [68.7–72.5%] | 69.3% [67.3–71.3%] | 49.3% [47.3–51.2%] |
| Planner | 85.0% [82.6–87.4%] | 76.8% [74.9–78.6%] | 74.3% [72.2–76.5%] | 56.8% [54.7–59.3%] |
| Planner, 240 ms, never plans ahead | | | 35.9% [34.0–38.3%] | |

## Score vs the field: Pieces speed up by plateau (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.8% [19.2–22.5%] | 19.5% [17.8–21.1%] | 16.6% [15.3–18.0%] | 3.3% [2.5–4.2%] |
| Greedy | 87.3% [85.6–88.9%] | 80.3% [78.5–81.9%] | 62.5% [61.5–63.5%] | 39.4% [37.8–41.0%] |
| Planner | 92.2% [90.7–93.6%] | 84.6% [83.1–86.0%] | 66.9% [65.6–68.3%] | 42.6% [41.4–43.8%] |
| Planner, 240 ms, never plans ahead | | | 34.1% [32.8–35.3%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 1.0% [0.0–2.5%], 0-4-196 | 9.5% [5.0–15.0%], 14-10-176 | 11.0% [5.5–17.0%], 18-8-174 | 23.5% [16.0–32.0%], 44-6-150 | 55.5% [46.5–64.0%], 90-42-68 | 48.5% [40.5–56.5%], 72-50-78 | 13.0% [7.0–19.5%], 22-8-170 |
| Planner, 240 ms | Greedy, 0 ms | 2.0% [0.0–5.0%], 2-4-194 | 9.0% [4.0–14.5%], 14-8-178 | 10.5% [5.0–16.5%], 20-2-178 | 22.0% [14.5–30.0%], 42-4-154 | 36.0% [27.5–45.0%], 66-12-122 | 41.5% [32.5–51.0%], 76-14-110 | 15.0% [8.5–22.0%], 26-8-166 |
| Planner, 500 ms | Greedy, 240 ms | 0.5% [0.0–1.5%], 0-2-198 | 0.0% [≤3.0%], 0-0-200 | 1.0% [0.0–3.0%], 2-0-198 | 2.0% [0.0–5.0%], 2-4-194 | 1.0% [0.0–3.0%], 2-0-198 | 28.5% [20.5–37.0%], 50-14-136 | 0.0% [≤3.0%], 0-0-200 |
| Planner, 500 ms | Random routes, 0 ms | 44.5% [35.0–54.0%], 86-6-108 | 83.5% [76.0–90.0%], 166-2-32 | 93.5% [88.5–98.0%], 186-2-12 | 93.5% [88.5–97.5%], 186-2-12 | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 78.5% [71.5–86.0%], 152-10-38 |
| Planner, 240 ms | Greedy, 240 ms | 62.0% [53.5–70.0%], 100-48-52 | 63.5% [55.0–71.5%], 100-54-46 | 62.5% [54.5–70.0%], 98-54-48 | 55.5% [47.0–63.0%], 78-66-56 | 65.5% [57.5–73.0%], 102-58-40 | 62.0% [54.0–70.0%], 100-48-52 | 64.5% [56.5–72.5%], 104-50-46 |
| Planner, 100 ms | Greedy, 100 ms | 63.5% [55.5–71.0%], 98-58-44 | 61.0% [53.0–69.0%], 92-60-48 | 65.0% [57.0–72.5%], 100-60-40 | 65.0% [57.5–72.5%], 100-60-40 | 61.0% [53.0–68.5%], 90-64-46 | 61.0% [53.0–69.0%], 98-48-54 | 64.0% [56.5–71.5%], 98-60-42 |
| Planner, 0 ms | Planner, 100 ms | 79.0% [71.0–86.5%], 154-8-38 | 81.5% [74.0–88.5%], 160-6-34 | 47.5% [41.0–54.0%], 40-110-50 | 74.0% [65.5–82.0%], 142-12-46 | 75.0% [66.5–82.5%], 146-8-46 | 75.0% [67.0–83.0%], 146-8-46 | 72.5% [64.0–81.0%], 140-10-50 |
| Planner, 100 ms | Planner, 240 ms | 98.5% [96.0–100.0%], 196-2-2 | 95.0% [90.0–99.0%], 190-0-10 | 95.0% [90.0–99.0%], 190-0-10 | 88.5% [82.0–94.0%], 176-2-22 | 59.5% [51.5–67.0%], 88-62-50 | 56.5% [49.5–64.0%], 72-82-46 | 94.5% [90.0–98.5%], 188-2-10 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 97.0% [93.0–100.0%], 194-0-6 | 84.0% [77.0–90.0%], 164-8-28 | 100.0% [≥97.0%], 200-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 97.5% [94.5–100.0%], 194-2-4 | 91.5% [86.0–96.5%], 182-2-16 | 89.0% [83.0–94.5%], 172-12-16 | 91.5% [86.0–96.5%], 182-2-16 | 61.5% [53.5–69.5%], 92-62-46 | 51.0% [43.5–58.5%], 66-72-62 | 97.5% [94.0–100.0%], 194-2-4 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 98.5% [96.0–100.0%], 196-2-2 | 93.0% [88.0–97.0%], 186-0-14 | 100.0% [≥97.0%], 200-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 230 [156, 323] | 258 [182, 354] | -17 [-63, 28] | 182 [111, 263] | 191 [119, 269] | 191 [123, 275] | 168 [100, 252] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 727 [552, 920] | 512 [382, 798] | 512 [382, 798] | 354 [263, 478] | 67 [10, 123] | 45 [-3, 100] | 494 [382, 727] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 85 [24, 147] | 96 [35, 160] | 89 [31, 147] | 38 [-21, 92] | 111 [53, 173] | 85 [28, 147] | 104 [45, 168] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 798 [604, 920] | 920 [≥607] | 920 [≥607] | 798 [604, 920] | 798 [604, 920] | 920 [≥607] | 920 [≥607] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.8% | 2.7% | 4.3% | 2.6% | 3.8% | 4.4% | 2.7% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 41.8% | 38.0% | 35.6% | 33.5% | 28.2% | 18.6% | 33.8% |
| Mean game length (s) | 89.6 | 96.3 | 99.4 | 101.9 | 106.3 | 111.3 | 103.1 |
| Mean winning margin (squares) | 37.1 | 35.6 | 35.0 | 34.1 | 32.2 | 27.7 | 34.7 |
| Win rate of the 100 ms planner against the 240 ms planner | 98.0% | 95.0% | 95.0% | 88.0% | 44.0% | 36.0% | 94.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 1.0% | 5.0% | 5.0% | 11.0% | 25.0% | 23.0% | 5.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 6.5 vs 151.5 | 0.0 vs 75.5 | 0.0 vs 72.5 | 0.0 vs 67.5 | 0.0 vs 59.5 | 0.0 vs 1.8 | 0.0 vs 71.5 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 171.6 vs 106.8 | 0.0 vs 0.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −3.5 pts [−8.0, +0.0] | −3.5 pts [−8.0, +0.0] | −10.0 pts [−16.0, −4.5] | −39.0 pts [−47.5, −31.0] | −42.0 pts [−50.0, −34.0] | −4.0 pts [−8.5, −0.5] |
| Planner, 0 ms | Planner, 100 ms | +2.5 pts [−1.0, +6.5] | −31.5 pts [−37.5, −25.0] | −5.0 pts [−11.0, +1.0] | −4.0 pts [−10.0, +1.5] | −4.0 pts [−13.5, +5.5] | −6.5 pts [−12.5, −1.0] |
| Planner, 240 ms | Greedy, 240 ms | +1.5 pts [−7.0, +10.0] | +0.5 pts [−9.0, +10.0] | −6.5 pts [−18.5, +4.5] | +3.5 pts [−7.5, +14.0] | +0.0 pts [−11.5, +11.0] | +2.5 pts [−9.5, +14.0] |
| Planner, 100 ms | Greedy, 100 ms | −2.5 pts [−7.0, +1.5] | +1.5 pts [−3.0, +6.0] | +1.5 pts [−2.0, +5.5] | −2.5 pts [−8.5, +3.0] | −2.5 pts [−13.0, +8.0] | +0.5 pts [−3.5, +4.5] |
| Greedy, 240 ms | Random routes, 240 ms | +1.0 pts [+0.0, +3.0] | +1.0 pts [+0.0, +3.0] | +0.0 pts [−3.0, +3.0] | +0.0 pts [−3.0, +3.0] | +1.0 pts [+0.0, +3.0] | +1.0 pts [+0.0, +3.0] |

