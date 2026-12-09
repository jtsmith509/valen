# Ruleset comparison: advanced boards

37,440 games (40 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-enclose@0.1.0 vs micro-slow@0.1.0 vs micro-slow-enclose@0.1.0 vs micro-slowqueue@0.1.0 vs micro-slowqueue-enclose@0.1.0. Runtime 294 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.9% [25.6–32.2%] | 26.0% [22.9–29.3%] | 13.0% [11.0–15.0%] | 2.9% [1.6–4.4%] |
| Greedy | 90.3% [88.2–92.4%] | 79.3% [77.5–80.9%] | 61.6% [59.6–63.6%] | 32.9% [30.0–35.8%] |
| Planner | 94.3% [92.5–95.8%] | 84.3% [82.1–86.5%] | 63.4% [62.2–64.7%] | 35.4% [32.0–38.5%] |
| Planner, 240 ms, never plans ahead | | | 37.7% [35.0–40.3%] | |

## Score vs the field: Enclosure of neutral squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 29.0% [25.9–32.2%] | 26.6% [23.6–29.5%] | 14.9% [12.5–17.3%] | 2.9% [1.6–4.4%] |
| Greedy | 90.9% [88.8–92.9%] | 80.9% [78.6–83.0%] | 60.4% [59.1–61.9%] | 29.2% [25.8–32.5%] |
| Planner | 95.0% [92.9–96.9%] | 81.7% [80.1–83.2%] | 63.9% [62.5–65.2%] | 36.0% [33.0–38.9%] |
| Planner, 240 ms, never plans ahead | | | 38.6% [36.6–40.7%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.0% [11.5–16.5%] | 17.0% [14.6–19.7%] | 14.1% [12.1–16.0%] | 7.7% [5.8–9.6%] |
| Greedy | 83.4% [80.3–86.6%] | 80.1% [77.8–82.3%] | 64.2% [61.3–67.1%] | 42.7% [40.8–44.4%] |
| Planner | 87.1% [84.1–90.0%] | 85.9% [83.5–88.3%] | 72.6% [69.7–75.7%] | 46.6% [44.9–48.1%] |
| Planner, 240 ms, never plans ahead | | | 34.7% [33.2–36.3%] | |

## Score vs the field: Slower pieces and enclosure of neutral squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 13.8% [11.4–16.1%] | 16.7% [14.7–18.8%] | 14.4% [12.3–16.4%] | 7.7% [5.9–9.4%] |
| Greedy | 81.4% [78.6–84.2%] | 77.8% [74.9–80.6%] | 65.3% [62.7–68.0%] | 44.1% [42.0–46.1%] |
| Planner | 89.4% [86.7–91.9%] | 87.9% [85.6–90.3%] | 70.6% [67.9–73.5%] | 47.2% [45.7–48.5%] |
| Planner, 240 ms, never plans ahead | | | 33.9% [32.2–35.4%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.9% [12.9–16.9%] | 14.1% [11.7–16.6%] | 13.6% [11.5–15.7%] | 10.5% [8.1–13.0%] |
| Greedy | 76.1% [72.1–80.3%] | 74.2% [71.0–77.2%] | 69.1% [65.4–73.0%] | 46.7% [44.1–49.6%] |
| Planner | 82.1% [78.2–85.8%] | 80.0% [76.5–83.3%] | 78.5% [74.9–82.2%] | 56.8% [53.0–60.5%] |
| Planner, 240 ms, never plans ahead | | | 33.4% [31.9–35.0%] | |

## Score vs the field: Slower pieces, two-turn queue and enclosure of neutral squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.6% [12.3–17.0%] | 14.6% [11.9–17.4%] | 13.9% [11.8–15.8%] | 10.2% [7.9–12.7%] |
| Greedy | 75.7% [72.4–79.3%] | 74.0% [70.1–77.8%] | 71.3% [68.1–74.6%] | 48.6% [45.0–52.5%] |
| Planner | 80.5% [77.9–82.8%] | 79.5% [75.9–82.9%] | 76.5% [73.0–79.7%] | 56.9% [52.6–61.5%] |
| Planner, 240 ms, never plans ahead | | | 33.9% [32.1–35.8%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-enclose | micro-slow | micro-slow-enclose | micro-slowqueue | micro-slowqueue-enclose |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 2.5% [0.0–7.5%], 2-0-78 | 2.5% [0.0–7.5%], 2-0-78 | 30.0% [16.3–43.8%], 22-4-54 | 28.7% [15.0–42.5%], 22-2-56 | 60.0% [47.5–72.5%], 40-16-24 | 60.0% [46.3–73.8%], 44-8-28 |
| Planner, 240 ms | Greedy, 0 ms | 2.5% [0.0–7.5%], 2-0-78 | 5.0% [0.0–12.5%], 4-0-76 | 32.5% [18.8–47.5%], 24-4-52 | 38.8% [25.0–53.8%], 28-6-46 | 57.5% [42.5–72.5%], 44-4-32 | 48.8% [33.8–63.7%], 36-6-38 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤7.2%], 0-0-80 | 0.0% [≤7.2%], 0-0-80 | 3.8% [0.0–10.0%], 2-2-76 | 5.0% [0.0–12.5%], 4-0-76 | 17.5% [7.5–30.0%], 14-0-66 | 26.3% [13.8–38.8%], 20-2-58 |
| Planner, 500 ms | Random routes, 0 ms | 55.0% [40.0–68.8%], 42-4-34 | 52.5% [37.5–67.5%], 40-4-36 | 100.0% [≥92.8%], 80-0-0 | 97.5% [92.5–100.0%], 78-0-2 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 |
| Planner, 240 ms | Greedy, 240 ms | 61.3% [46.3–76.3%], 46-6-28 | 68.8% [55.0–82.5%], 54-2-24 | 65.0% [51.2–77.5%], 46-12-22 | 75.0% [60.0–87.5%], 60-0-20 | 58.8% [45.0–71.3%], 40-14-26 | 58.8% [43.8–73.8%], 44-6-30 |
| Planner, 100 ms | Greedy, 100 ms | 68.8% [55.0–80.0%], 48-14-18 | 58.8% [43.8–73.8%], 46-2-32 | 65.0% [52.5–76.3%], 40-24-16 | 83.8% [73.8–93.8%], 62-10-8 | 56.3% [42.5–70.0%], 36-18-26 | 61.3% [47.5–76.3%], 48-2-30 |
| Planner, 0 ms | Planner, 100 ms | 88.8% [80.0–96.3%], 68-6-6 | 95.0% [88.8–100.0%], 74-4-2 | 48.8% [36.3–61.3%], 26-26-28 | 60.0% [48.8–71.3%], 34-28-18 | 51.2% [38.8–63.7%], 28-26-26 | 61.3% [48.8–73.8%], 40-18-22 |
| Planner, 100 ms | Planner, 240 ms | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 82.5% [71.3–92.5%], 62-8-10 | 95.0% [87.5–100.0%], 76-0-4 | 60.0% [46.3–73.8%], 40-16-24 | 60.0% [46.3–73.8%], 40-16-24 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 97.5% [92.5–100.0%], 78-0-2 | 91.3% [82.5–98.8%], 72-2-6 | 82.5% [70.0–92.5%], 66-0-14 |
| Greedy, 100 ms | Greedy, 240 ms | 96.3% [90.0–100.0%], 76-2-2 | 100.0% [≥92.8%], 80-0-0 | 90.0% [80.0–97.5%], 72-0-8 | 83.8% [72.5–93.8%], 66-2-12 | 61.3% [48.8–75.0%], 38-22-20 | 67.5% [55.0–80.0%], 48-12-20 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 | 97.5% [92.5–100.0%], 78-0-2 | 100.0% [≥92.8%], 80-0-0 | 100.0% [≥92.8%], 80-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-enclose | micro-slow | micro-slow-enclose | micro-slowqueue | micro-slowqueue-enclose |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 359 [241, 564] | 512 [359, 920] | -9 [-98, 80] | 70 [-9, 158] | 9 [-80, 98] | 80 [-9, 179] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [≥444] | 920 [≥444] | 269 [158, 436] | 512 [338, 920] | 70 [-26, 179] | 70 [-26, 179] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 80 [-26, 203] | 137 [35, 269] | 108 [9, 215] | 191 [70, 338] | 61 [-35, 158] | 61 [-44, 179] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥444] | 920 [≥444] | 920 [≥444] | 636 [436, 920] | 920 [≥444] | 920 [≥444] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.2% | 1.3% | 3.4% | 2.3% | 4.5% | 3.1% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 45.9% | 47.4% | 33.0% | 37.8% | 21.8% | 25.0% |
| Ended before half time | 32.2% | 37.6% | 11.5% | 21.0% | 7.5% | 12.9% |
| Mean game length (s) | 87.7 | 81.6 | 104.4 | 96.7 | 109.8 | 105.7 |
| Mean winning margin (squares) | 38.7 | 39.3 | 33.7 | 35.0 | 28.9 | 30.4 |
| Win rate of the 100 ms planner against the 240 ms planner | 100.0% | 100.0% | 77.5% | 95.0% | 50.0% | 50.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.0% | 0.0% | 12.5% | 5.0% | 30.0% | 30.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 97.3 vs 143.9 | 78.2 vs 117.8 | 0.0 vs 59.1 | 0.0 vs 62.6 | 0.0 vs 2.6 | 0.0 vs 3.7 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 172.4 vs 103.1 | 177.8 vs 100.5 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 24.1 | 0.0 | 24.2 | 0.0 | 22.8 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 11.4% (458 of 4030) | 12.8% (478 of 3734) | 9.4% (490 of 5220) | 10.5% (490 of 4680) | 11.0% (590 of 5382) | 11.7% (600 of 5112) |
| Decided games with a cut, lost by the side cut first | n/a | n/a | n/a | n/a | n/a | n/a |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-enclose | micro-slow | micro-slow-enclose | micro-slowqueue | micro-slowqueue-enclose |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | +0.0 pts [+0.0, +0.0] | −17.5 pts [−28.7, −7.5] | −5.0 pts [−12.5, +0.0] | −40.0 pts [−53.8, −27.5] | −40.0 pts [−53.8, −27.5] |
| Planner, 0 ms | Planner, 100 ms | +6.3 pts [−5.0, +17.5] | −40.0 pts [−53.8, −26.3] | −28.7 pts [−41.3, −17.5] | −37.5 pts [−52.5, −23.8] | −27.5 pts [−43.8, −11.3] |
| Planner, 240 ms | Greedy, 240 ms | +7.5 pts [−8.8, +23.8] | +3.8 pts [−13.8, +22.5] | +13.8 pts [−5.0, +31.3] | −2.5 pts [−23.8, +20.0] | −2.5 pts [−23.8, +18.8] |
| Planner, 100 ms | Greedy, 100 ms | −10.0 pts [−28.7, +10.0] | −3.8 pts [−17.5, +8.8] | +15.0 pts [+0.0, +30.0] | −12.5 pts [−31.3, +6.3] | −7.5 pts [−27.5, +13.8] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −2.5 pts [−7.5, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |
