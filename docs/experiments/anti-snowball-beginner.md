# Ruleset comparison: beginner boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-fortify@0.1.0 vs micro-shield@0.1.0 vs micro-slowraid@0.1.0 vs micro-antisnowball@0.1.0. Runtime 170 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.4% [18.3–22.6%] | 21.9% [19.7–24.2%] | 16.5% [14.6–18.5%] | 5.4% [4.0–6.9%] |
| Greedy | 89.7% [87.7–91.5%] | 78.6% [76.5–80.7%] | 63.7% [61.9–65.6%] | 38.3% [36.2–40.5%] |
| Planner | 92.0% [90.1–93.8%] | 81.7% [80.1–83.5%] | 66.9% [64.8–69.1%] | 41.2% [39.2–43.2%] |
| Planner, 240 ms, never plans ahead | | | 33.6% [31.4–35.9%] | |

## Score vs the field: Fortified squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.6% [26.3–31.0%] | 30.5% [27.6–33.1%] | 20.5% [18.3–22.8%] | 1.8% [0.9–2.9%] |
| Greedy | 87.3% [85.5–89.2%] | 79.8% [77.8–81.8%] | 67.2% [65.4–69.1%] | 29.7% [26.7–32.8%] |
| Planner | 90.1% [88.1–91.9%] | 82.3% [80.0–84.6%] | 66.5% [64.8–68.2%] | 29.9% [27.4–32.4%] |
| Planner, 240 ms, never plans ahead | | | 36.0% [33.9–38.1%] | |

## Score vs the field: Fresh-claim shield (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.4% [18.1–22.6%] | 19.7% [17.7–21.5%] | 15.2% [13.2–17.2%] | 5.8% [4.4–7.5%] |
| Greedy | 86.5% [84.0–88.9%] | 79.4% [77.3–81.7%] | 64.0% [62.6–65.6%] | 38.5% [36.4–40.8%] |
| Planner | 91.4% [89.2–93.5%] | 82.7% [80.8–84.7%] | 67.5% [65.2–69.9%] | 40.7% [38.3–43.1%] |
| Planner, 240 ms, never plans ahead | | | 38.1% [36.3–40.0%] | |

## Score vs the field: Slower on enemy ground (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 18.7% [16.5–20.8%] | 18.0% [15.7–20.3%] | 15.2% [13.2–17.3%] | 6.5% [5.1–8.1%] |
| Greedy | 87.5% [85.2–89.6%] | 81.4% [79.6–83.2%] | 63.9% [62.5–65.4%] | 41.1% [39.8–42.4%] |
| Planner | 90.2% [88.3–92.0%] | 83.7% [82.1–85.4%] | 67.1% [65.1–69.2%] | 42.9% [41.5–44.4%] |
| Planner, 240 ms, never plans ahead | | | 33.8% [32.2–35.6%] | |

## Score vs the field: All anti-snowball rules (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 25.8% [23.0–28.3%] | 25.5% [22.8–28.1%] | 17.3% [15.1–19.6%] | 2.9% [1.8–4.1%] |
| Greedy | 84.7% [82.6–86.8%] | 84.2% [82.3–86.1%] | 70.3% [67.8–72.8%] | 35.0% [32.4–37.5%] |
| Planner | 83.0% [80.7–85.2%] | 84.0% [81.7–86.2%] | 66.7% [64.7–68.9%] | 35.6% [33.0–38.1%] |
| Planner, 240 ms, never plans ahead | | | 35.0% [32.7–37.2%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 15.8% [8.3–25.0%], 12-14-94 | 16.7% [8.3–26.7%], 20-0-100 | 17.5% [9.2–26.7%], 16-10-94 | 14.2% [6.7–23.3%], 16-2-102 | 18.3% [10.0–28.3%], 22-0-98 |
| Planner, 240 ms | Greedy, 0 ms | 8.3% [2.5–15.8%], 8-4-108 | 11.7% [5.0–20.0%], 12-4-104 | 15.0% [6.7–23.3%], 16-4-100 | 15.8% [7.5–25.0%], 18-2-100 | 11.7% [4.2–19.2%], 12-4-104 |
| Planner, 500 ms | Greedy, 240 ms | 4.2% [0.0–9.2%], 4-2-114 | 0.0% [≤4.9%], 0-0-120 | 2.5% [0.0–6.7%], 2-2-116 | 0.0% [≤4.9%], 0-0-120 | 0.8% [0.0–2.5%], 0-2-118 |
| Planner, 500 ms | Random routes, 0 ms | 83.3% [74.2–91.7%], 98-4-18 | 59.2% [46.7–70.8%], 66-10-44 | 86.7% [78.3–94.2%], 102-4-14 | 82.5% [72.5–91.7%], 98-2-20 | 70.8% [59.2–81.7%], 82-6-32 |
| Planner, 240 ms | Greedy, 240 ms | 59.2% [49.2–68.3%], 46-50-24 | 51.7% [40.8–62.5%], 46-32-42 | 64.2% [55.0–73.3%], 54-46-20 | 61.7% [52.5–70.8%], 48-52-20 | 50.8% [39.2–62.5%], 52-18-50 |
| Planner, 100 ms | Greedy, 100 ms | 60.8% [50.8–70.0%], 48-50-22 | 62.5% [52.5–71.7%], 58-34-28 | 55.8% [45.8–65.8%], 46-42-32 | 55.8% [46.7–65.0%], 40-54-26 | 52.5% [40.8–63.3%], 54-18-48 |
| Planner, 0 ms | Planner, 100 ms | 86.7% [77.5–94.2%], 102-4-14 | 69.2% [57.5–80.8%], 80-6-34 | 77.5% [66.7–87.5%], 90-6-24 | 80.0% [72.5–87.5%], 80-32-8 | 58.3% [46.7–70.0%], 68-4-48 |
| Planner, 100 ms | Planner, 240 ms | 86.7% [78.3–95.0%], 104-0-16 | 90.0% [82.5–96.7%], 106-4-10 | 84.2% [74.2–93.3%], 100-2-18 | 89.2% [80.8–96.7%], 106-2-12 | 92.5% [85.8–98.3%], 110-2-8 |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%], 118-0-2 | 100.0% [≥95.1%], 120-0-0 | 98.3% [95.0–100.0%], 118-0-2 | 98.3% [95.0–100.0%], 118-0-2 | 95.0% [88.3–100.0%], 114-0-6 |
| Greedy, 100 ms | Greedy, 240 ms | 87.5% [78.3–95.0%], 104-2-14 | 83.3% [74.2–92.5%], 98-4-18 | 86.7% [76.7–95.0%], 104-0-16 | 90.8% [83.3–97.5%], 108-2-10 | 88.3% [80.0–95.8%], 104-4-12 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥95.1%], 120-0-0 | 98.3% [95.0–100.0%], 118-0-2 | 97.5% [93.3–100.0%], 116-2-2 | 100.0% [≥95.1%], 120-0-0 | 96.7% [91.7–100.0%], 116-0-4 |

## Speed vs judgement summary

| Measure | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 325 [215, 483] | 140 [53, 250] | 215 [120, 338] | 241 [168, 338] | 58 [-23, 147] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 325 [223, 512] | 382 [269, 585] | 290 [183, 458] | 366 [250, 585] | 436 [313, 708] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 64 [-6, 134] | 12 [-64, 89] | 101 [35, 176] | 83 [17, 154] | 6 [-76, 89] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 830 [636, 920] | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 3.6% | 2.8% | 3.4% | 4.6% | 2.2% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 24.9% | 41.4% | 16.3% | 23.4% | 35.4% |
| Ended before half time | 16.2% | 28.0% | 9.4% | 14.0% | 19.5% |
| Mean game length (s) | 103.6 | 91.3 | 109.9 | 105.6 | 98.7 |
| Mean winning margin (squares) | 32.2 | 35.1 | 28.5 | 31.2 | 33.4 |
| Win rate of the 100 ms planner against the 240 ms planner | 86.7% | 88.3% | 83.3% | 88.3% | 91.7% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 13.3% | 8.3% | 15.0% | 10.0% | 6.7% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 3.3 vs 79.8 | 6.2 vs 113.8 | 4.3 vs 91.0 | 1.0 vs 28.3 | 3.8 vs 65.2 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 9.1% (672 of 7408) | 15.7% (1000 of 6352) | 9.4% (756 of 8066) | 8.2% (620 of 7522) | 16.4% (1170 of 7148) |
| Decided games with a cut, lost by the side cut first | n/a | n/a | n/a | n/a | n/a |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | +3.3 pts [−6.7, +13.3] | −2.5 pts [−13.3, +9.2] | +2.5 pts [−7.5, +11.7] | +5.8 pts [−4.2, +15.8] |
| Planner, 0 ms | Planner, 100 ms | −17.5 pts [−30.8, −4.2] | −9.2 pts [−16.7, −2.5] | −6.7 pts [−15.8, +3.3] | −28.3 pts [−43.3, −11.7] |
| Planner, 240 ms | Greedy, 240 ms | −7.5 pts [−22.5, +7.5] | +5.0 pts [−5.0, +15.8] | +2.5 pts [−10.0, +15.8] | −8.3 pts [−22.5, +5.8] |
| Planner, 100 ms | Greedy, 100 ms | +1.7 pts [−11.7, +15.0] | −5.0 pts [−14.2, +4.2] | −5.0 pts [−15.8, +5.8] | −8.3 pts [−23.3, +6.7] |
| Greedy, 240 ms | Random routes, 240 ms | +0.8 pts [+0.0, +2.5] | +0.8 pts [+0.0, +2.5] | +0.8 pts [+0.0, +2.5] | +0.8 pts [+0.0, +2.5] |
