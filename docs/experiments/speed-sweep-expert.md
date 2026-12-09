# Ruleset comparison: expert boards

43,680 games (40 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-pace160@0.1.0 vs micro-pace180@0.1.0 vs micro-pace200@0.1.0 vs micro-slow@0.1.0 vs micro-slowqueue@0.1.0 vs micro-ramp@0.1.0. Runtime 128 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.1% [30.6–35.5%] | 31.5% [28.1–34.6%] | 14.3% [12.4–16.3%] | 2.2% [1.1–3.3%] |
| Greedy | 87.2% [84.8–89.5%] | 82.9% [80.8–85.1%] | 59.8% [58.8–61.0%] | 22.1% [19.5–24.6%] |
| Planner | 92.6% [90.3–94.7%] | 87.1% [84.9–89.4%] | 64.7% [63.4–65.8%] | 30.2% [27.6–32.8%] |
| Planner, 240 ms, never plans ahead | | | 42.4% [39.7–44.8%] | |

## Score vs the field: Pieces at 160 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 25.6% [22.8–28.3%] | 23.9% [20.7–27.1%] | 14.0% [12.2–16.0%] | 2.9% [1.5–4.6%] |
| Greedy | 87.2% [84.8–89.7%] | 82.9% [80.8–85.2%] | 60.8% [59.4–62.6%] | 30.6% [28.2–33.0%] |
| Planner | 92.9% [91.0–94.7%] | 86.0% [83.4–88.4%] | 64.7% [63.2–66.0%] | 39.5% [37.0–41.7%] |
| Planner, 240 ms, never plans ahead | | | 39.0% [36.3–41.6%] | |

## Score vs the field: Pieces at 180 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.6% [18.2–22.9%] | 22.6% [19.7–25.5%] | 14.9% [12.9–17.0%] | 3.1% [1.7–4.8%] |
| Greedy | 84.2% [81.6–87.0%] | 82.7% [80.9–84.6%] | 61.7% [60.2–63.2%] | 33.6% [31.0–36.4%] |
| Planner | 90.0% [88.4–91.6%] | 89.9% [87.5–92.1%] | 66.4% [65.0–67.8%] | 42.3% [39.9–44.4%] |
| Planner, 240 ms, never plans ahead | | | 38.0% [35.6–40.4%] | |

## Score vs the field: Pieces at 200 ms per square (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 17.8% [15.7–19.9%] | 19.6% [17.6–21.5%] | 13.9% [12.0–16.0%] | 5.0% [3.4–6.7%] |
| Greedy | 85.1% [82.2–88.0%] | 79.5% [77.3–81.8%] | 62.3% [60.6–64.2%] | 37.5% [35.2–39.7%] |
| Planner | 93.0% [91.1–94.8%] | 87.5% [85.1–89.9%] | 67.6% [65.3–69.9%] | 44.8% [42.7–46.6%] |
| Planner, 240 ms, never plans ahead | | | 36.5% [34.3–38.8%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 18.2% [16.0–20.3%] | 17.2% [15.0–19.5%] | 13.0% [11.0–15.2%] | 5.0% [3.2–6.8%] |
| Greedy | 80.4% [77.2–83.9%] | 74.6% [71.8–77.4%] | 68.5% [66.3–70.7%] | 40.6% [38.9–42.4%] |
| Planner | 92.2% [90.0–94.3%] | 83.6% [81.4–86.1%] | 75.4% [72.0–79.0%] | 46.8% [45.3–48.1%] |
| Planner, 240 ms, never plans ahead | | | 34.4% [33.2–35.6%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.6% [14.4–18.8%] | 14.9% [12.8–16.9%] | 14.9% [12.9–16.9%] | 7.1% [5.1–9.1%] |
| Greedy | 77.3% [73.4–81.3%] | 71.8% [68.2–75.2%] | 70.7% [67.6–74.0%] | 47.3% [44.0–50.9%] |
| Planner | 85.1% [82.0–88.2%] | 78.2% [75.2–81.4%] | 81.0% [77.6–84.4%] | 51.5% [47.9–55.2%] |
| Planner, 240 ms, never plans ahead | | | 33.6% [32.1–35.2%] | |

## Score vs the field: Pieces speed up by plateau (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 22.8% [20.4–25.2%] | 23.4% [20.6–26.0%] | 14.3% [12.2–16.6%] | 2.4% [1.3–3.5%] |
| Greedy | 86.7% [84.1–89.3%] | 80.9% [79.2–82.9%] | 60.9% [59.7–62.2%] | 35.3% [32.3–37.9%] |
| Planner | 93.0% [90.9–94.7%] | 87.9% [85.6–90.1%] | 65.2% [63.9–66.8%] | 41.4% [38.9–43.8%] |
| Planner, 240 ms, never plans ahead | | | 35.7% [33.8–37.8%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% [≤7.2%], 0-0-80 | 2.5% [0.0–7.5%], 2-0-78 | 7.5% [0.0–17.5%], 6-0-74 | 22.5% [10.0–35.0%], 18-0-62 | 55.0% [40.0–70.0%], 42-4-34 | 72.5% [58.8–85.0%], 56-4-20 | 8.8% [1.3–18.8%], 6-2-72 |
| Planner, 240 ms | Greedy, 0 ms | 2.5% [0.0–7.5%], 2-0-78 | 2.5% [0.0–7.5%], 2-0-78 | 8.8% [1.3–17.5%], 6-2-72 | 10.0% [2.5–20.0%], 8-0-72 | 46.3% [31.3–61.3%], 36-2-42 | 57.5% [43.8–72.5%], 42-8-30 | 3.8% [0.0–10.0%], 2-2-76 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤7.2%], 0-0-80 | 0.0% [≤7.2%], 0-0-80 | 0.0% [≤7.2%], 0-0-80 | 0.0% [≤7.2%], 0-0-80 | 0.0% [≤7.2%], 0-0-80 | 21.3% [10.0–35.0%], 16-2-62 | 0.0% [≤7.2%], 0-0-80 |
| Planner, 500 ms | Random routes, 0 ms | 45.0% [30.0–61.3%], 34-4-42 | 78.8% [65.0–90.0%], 62-2-16 | 88.8% [78.8–97.5%], 70-2-8 | 91.3% [82.5–98.8%], 72-2-6 | 95.0% [87.5–100.0%], 76-0-4 | 95.0% [87.5–100.0%], 76-0-4 | 81.3% [68.8–92.5%], 64-2-14 |
| Planner, 240 ms | Greedy, 240 ms | 78.8% [66.3–90.0%], 60-6-14 | 70.0% [57.5–82.5%], 50-12-18 | 77.5% [63.7–88.8%], 58-8-14 | 72.5% [60.0–85.0%], 54-8-18 | 66.3% [52.5–78.8%], 48-10-22 | 70.0% [56.3–82.5%], 50-12-18 | 72.5% [60.0–83.8%], 52-12-16 |
| Planner, 100 ms | Greedy, 100 ms | 61.3% [47.5–75.0%], 42-14-24 | 63.7% [50.0–77.5%], 46-10-24 | 66.3% [52.5–80.0%], 48-10-22 | 65.0% [51.2–78.8%], 46-12-22 | 66.3% [51.2–80.0%], 48-10-22 | 57.5% [42.5–72.5%], 42-8-30 | 63.7% [50.0–77.5%], 46-10-24 |
| Planner, 0 ms | Planner, 100 ms | 71.3% [57.5–85.0%], 56-2-22 | 76.3% [63.7–88.8%], 60-2-18 | 47.5% [36.3–58.8%], 22-32-26 | 70.0% [55.0–82.5%], 54-4-22 | 75.0% [61.3–87.5%], 58-4-18 | 68.8% [55.0–81.3%], 52-6-22 | 67.5% [53.8–80.0%], 50-8-22 |
| Planner, 100 ms | Planner, 240 ms | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 96.3% [90.0–100.0%], 76-2-2 | 75.0% [62.5–85.0%], 52-16-12 | 47.5% [33.8–60.0%], 28-20-32 | 100.0% [≥92.8%], 80-0-0 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 92.5% [85.0–98.8%], 72-4-4 | 100.0% [≥92.8%], 80-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 97.5% [92.5–100.0%], 78-0-2 | 95.0% [87.5–100.0%], 76-0-4 | 61.3% [47.5–75.0%], 44-10-26 | 48.8% [35.0–62.5%], 34-10-36 | 98.8% [96.3–100.0%], 78-2-0 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 158 [53, 301] | 203 [98, 359] | -17 [-98, 61] | 147 [35, 269] | 191 [80, 338] | 137 [35, 255] | 127 [26, 241] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [≥444] | 920 [≥444] | 920 [≥444] | 564 [382, 920] | 191 [89, 301] | -17 [-117, 70] | 920 [≥444] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 228 [117, 382] | 147 [53, 269] | 215 [98, 359] | 168 [70, 301] | 117 [17, 228] | 147 [44, 269] | 168 [70, 285] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥444] | 920 [≥444] | 920 [≥444] | 920 [≥444] | 920 [≥444] | 920 [≥444] | 920 [≥444] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 1.7% | 1.5% | 2.2% | 1.8% | 2.0% | 2.9% | 1.8% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 53.0% | 48.8% | 46.8% | 44.4% | 39.0% | 28.6% | 45.6% |
| Mean game length (s) | 78.8 | 86.4 | 89.9 | 93.1 | 99.6 | 106.2 | 94.4 |
| Mean winning margin (squares) | 39.9 | 38.8 | 38.2 | 36.8 | 35.6 | 32.0 | 37.8 |
| Win rate of the 100 ms planner against the 240 ms planner | 100.0% | 100.0% | 100.0% | 95.0% | 65.0% | 35.0% | 100.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.0% | 0.0% | 0.0% | 2.5% | 15.0% | 40.0% | 0.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 6.6 vs 185.5 | 0.0 vs 116.8 | 0.0 vs 123.2 | 0.0 vs 116.5 | 0.0 vs 105.4 | 0.0 vs 3.3 | 0.0 vs 124.3 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 222.9 vs 110.2 | 0.0 vs 0.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-pace160 | micro-pace180 | micro-pace200 | micro-slow | micro-slowqueue | micro-ramp |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −3.8 pts [−10.0, +0.0] | −25.0 pts [−36.3, −15.0] | −52.5 pts [−66.3, −38.8] | +0.0 pts [+0.0, +0.0] |
| Planner, 0 ms | Planner, 100 ms | +5.0 pts [−7.5, +17.5] | −23.8 pts [−37.5, −8.8] | −1.3 pts [−13.8, +10.0] | +3.8 pts [−5.0, +13.8] | −2.5 pts [−17.5, +12.5] | −3.8 pts [−15.0, +6.3] |
| Planner, 240 ms | Greedy, 240 ms | −8.8 pts [−22.5, +6.3] | −1.3 pts [−16.3, +15.0] | −6.3 pts [−22.5, +10.0] | −12.5 pts [−27.5, +2.5] | −8.8 pts [−26.3, +10.0] | −6.3 pts [−20.0, +6.3] |
| Planner, 100 ms | Greedy, 100 ms | +2.5 pts [−10.0, +16.3] | +5.0 pts [−5.0, +16.3] | +3.8 pts [−5.0, +13.8] | +5.0 pts [−6.3, +16.3] | −3.8 pts [−21.3, +15.0] | +2.5 pts [−8.8, +13.8] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |

