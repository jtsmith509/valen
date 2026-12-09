# Ruleset comparison: beginner boards

28,080 games (30 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-enclose@0.1.0 vs micro-slow@0.1.0 vs micro-slow-enclose@0.1.0 vs micro-slowqueue@0.1.0 vs micro-slowqueue-enclose@0.1.0. Runtime 245 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 22.4% [19.3–25.6%] | 20.3% [16.9–23.8%] | 13.9% [11.5–16.4%] | 5.6% [3.6–7.8%] |
| Greedy | 89.2% [86.3–91.9%] | 82.1% [80.0–84.3%] | 63.2% [61.5–65.0%] | 40.8% [38.1–43.6%] |
| Planner | 92.6% [90.6–94.7%] | 83.5% [81.1–86.0%] | 63.5% [61.5–65.4%] | 39.3% [36.3–42.2%] |
| Planner, 240 ms, never plans ahead | | | 33.8% [31.0–36.7%] | |

## Score vs the field: Enclosure of neutral squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 23.5% [20.1–26.8%] | 21.7% [18.8–24.4%] | 14.6% [11.9–17.4%] | 5.3% [3.2–7.5%] |
| Greedy | 88.3% [85.0–91.4%] | 83.3% [79.7–86.9%] | 63.2% [61.7–64.9%] | 40.0% [37.6–42.4%] |
| Planner | 90.8% [87.9–93.6%] | 82.8% [79.7–85.8%] | 64.3% [62.1–66.8%] | 39.9% [37.4–42.2%] |
| Planner, 240 ms, never plans ahead | | | 32.4% [29.7–35.1%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.0% [11.3–16.8%] | 12.6% [10.1–15.1%] | 14.7% [11.7–17.8%] | 10.7% [8.1–13.2%] |
| Greedy | 80.7% [76.9–84.2%] | 78.1% [75.4–80.6%] | 67.1% [64.0–70.1%] | 46.7% [43.5–50.0%] |
| Planner | 86.9% [84.0–89.6%] | 83.3% [79.7–86.9%] | 69.9% [66.5–73.3%] | 50.0% [47.1–53.3%] |
| Planner, 240 ms, never plans ahead | | | 35.3% [34.0–36.8%] | |

## Score vs the field: Slower pieces and enclosure of neutral squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.2% [11.3–17.2%] | 13.6% [11.0–16.1%] | 14.2% [11.4–17.2%] | 10.7% [8.1–13.2%] |
| Greedy | 76.7% [72.8–80.8%] | 76.1% [72.6–79.6%] | 70.0% [65.6–74.7%] | 47.1% [43.8–50.7%] |
| Planner | 86.7% [82.9–90.1%] | 82.2% [77.2–86.5%] | 71.3% [67.1–75.4%] | 50.8% [47.6–54.7%] |
| Planner, 240 ms, never plans ahead | | | 36.5% [34.6–38.6%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.4% [13.6–18.9%] | 13.6% [11.0–16.3%] | 16.3% [13.1–19.3%] | 12.1% [8.5–16.5%] |
| Greedy | 72.9% [68.1–77.6%] | 68.1% [63.7–72.2%] | 63.3% [59.2–67.4%] | 53.9% [49.2–58.8%] |
| Planner | 76.3% [71.7–80.8%] | 77.5% [73.2–81.5%] | 72.6% [69.0–76.0%] | 65.0% [59.9–70.6%] |
| Planner, 240 ms, never plans ahead | | | 42.1% [36.5–48.8%] | |

## Score vs the field: Slower pieces, two-turn queue and enclosure of neutral squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 15.4% [12.5–18.5%] | 13.2% [10.3–16.0%] | 15.3% [12.4–18.3%] | 10.8% [8.1–13.6%] |
| Greedy | 70.0% [65.7–74.6%] | 69.9% [65.7–74.2%] | 64.4% [59.9–69.2%] | 58.9% [54.7–63.1%] |
| Planner | 76.9% [73.2–80.3%] | 75.3% [70.8–79.4%] | 71.5% [65.8–77.2%] | 66.7% [61.7–71.9%] |
| Planner, 240 ms, never plans ahead | | | 41.7% [35.8–49.2%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-enclose | micro-slow | micro-slow-enclose | micro-slowqueue | micro-slowqueue-enclose |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 1.7% [0.0–5.0%], 0-2-58 | 8.3% [0.0–18.3%], 4-2-54 | 41.7% [26.7–56.7%], 18-14-28 | 46.7% [30.0–63.3%], 26-4-30 | 68.3% [53.3–83.3%], 34-14-12 | 51.7% [35.0–68.3%], 28-6-26 |
| Planner, 240 ms | Greedy, 0 ms | 8.3% [0.0–18.3%], 4-2-54 | 6.7% [0.0–16.7%], 4-0-56 | 30.0% [16.7–45.0%], 14-8-38 | 30.0% [15.0–46.7%], 14-8-38 | 55.0% [38.3–71.7%], 28-10-22 | 48.3% [30.0–66.7%], 28-2-30 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤9.5%], 0-0-60 | 0.0% [≤9.5%], 0-0-60 | 6.7% [0.0–15.0%], 2-4-54 | 15.0% [3.3–28.3%], 8-2-50 | 46.7% [30.0–63.3%], 26-4-30 | 60.0% [43.3–76.7%], 34-4-22 |
| Planner, 500 ms | Random routes, 0 ms | 78.3% [63.3–91.7%], 46-2-12 | 78.3% [63.3–91.7%], 46-2-12 | 96.7% [90.0–100.0%], 58-0-2 | 100.0% [≥90.5%], 60-0-0 | 96.7% [90.0–100.0%], 58-0-2 | 100.0% [≥90.5%], 60-0-0 |
| Planner, 240 ms | Greedy, 240 ms | 46.7% [31.7–61.7%], 22-12-26 | 55.0% [38.3–71.7%], 30-6-24 | 60.0% [43.3–75.0%], 30-12-18 | 61.7% [45.0–78.3%], 34-6-20 | 58.3% [41.7–75.0%], 32-6-22 | 65.0% [48.3–81.7%], 38-2-20 |
| Planner, 100 ms | Greedy, 100 ms | 60.0% [45.0–73.3%], 26-20-14 | 55.0% [36.7–73.3%], 32-2-26 | 68.3% [55.0–80.0%], 30-22-8 | 66.7% [50.0–81.7%], 36-8-16 | 60.0% [45.0–75.0%], 28-16-16 | 65.0% [48.3–80.0%], 38-2-20 |
| Planner, 0 ms | Planner, 100 ms | 78.3% [65.0–90.0%], 42-10-8 | 81.7% [66.7–93.3%], 48-2-10 | 58.3% [48.3–68.3%], 16-38-6 | 60.0% [46.7–71.7%], 22-28-10 | 43.3% [30.0–56.7%], 14-24-22 | 45.0% [31.7–60.0%], 16-22-22 |
| Planner, 100 ms | Planner, 240 ms | 96.7% [90.0–100.0%], 58-0-2 | 95.0% [86.7–100.0%], 56-2-2 | 78.3% [65.0–90.0%], 42-10-8 | 75.0% [60.0–88.3%], 42-6-12 | 65.0% [50.0–78.3%], 30-18-12 | 60.0% [43.3–76.7%], 32-8-20 |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%], 58-2-0 | 100.0% [≥90.5%], 60-0-0 | 90.0% [76.7–100.0%], 54-0-6 | 90.0% [76.7–100.0%], 54-0-6 | 71.7% [55.0–86.7%], 42-2-16 | 66.7% [50.0–81.7%], 38-4-18 |
| Greedy, 100 ms | Greedy, 240 ms | 95.0% [86.7–100.0%], 56-2-2 | 91.7% [81.7–100.0%], 54-2-4 | 86.7% [75.0–96.7%], 48-8-4 | 70.0% [53.3–83.3%], 38-8-14 | 60.0% [45.0–75.0%], 28-16-16 | 55.0% [38.3–71.7%], 26-14-20 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 96.7% [90.0–100.0%], 58-0-2 | 96.7% [90.0–100.0%], 58-0-2 | 85.0% [71.7–96.7%], 50-2-8 | 86.7% [73.3–96.7%], 52-0-8 |

## Speed vs judgement summary

| Measure | micro | micro-enclose | micro-slow | micro-slow-enclose | micro-slowqueue | micro-slowqueue-enclose |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 223 [108, 382] | 260 [120, 458] | 58 [-12, 134] | 70 [-23, 161] | -47 [-147, 47] | -35 [-134, 70] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 585 [382, 920] | 512 [325, 920] | 223 [108, 382] | 191 [70, 352] | 108 [0, 223] | 70 [-47, 207] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | -23 [-134, 83] | 35 [-83, 161] | 70 [-47, 191] | 83 [-35, 223] | 58 [-58, 191] | 108 [-12, 260] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥392] | 920 [≥392] | 920 [≥392] | 920 [≥392] | 417 [241, 920] | 920 [≥392] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.5% | 1.5% | 5.4% | 3.9% | 6.6% | 4.7% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 29.2% | 31.4% | 20.2% | 23.6% | 14.2% | 17.2% |
| Ended before half time | 17.6% | 22.0% | 7.2% | 12.3% | 3.6% | 7.9% |
| Mean game length (s) | 101.3 | 97.3 | 110.4 | 106.2 | 114.1 | 110.8 |
| Mean winning margin (squares) | 33.6 | 34.8 | 27.7 | 29.6 | 24.0 | 25.9 |
| Win rate of the 100 ms planner against the 240 ms planner | 96.7% | 93.3% | 70.0% | 70.0% | 50.0% | 53.3% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 3.3% | 3.3% | 13.3% | 20.0% | 20.0% | 33.3% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 29.5 vs 70.8 | 32.9 vs 72.5 | 0.0 vs 17.0 | 0.0 vs 20.7 | 0.0 vs 0.9 | 0.0 vs 1.8 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 114.9 vs 92.3 | 119.2 vs 89.8 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 21.0 | 0.0 | 21.0 | 0.0 | 20.6 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 9.8% (358 of 3668) | 10.4% (364 of 3486) | 8.9% (354 of 3994) | 8.4% (320 of 3824) | 13.0% (530 of 4092) | 14.2% (558 of 3926) |
| Decided games with a cut, lost by the side cut first | n/a | n/a | n/a | n/a | n/a | n/a |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-enclose | micro-slow | micro-slow-enclose | micro-slowqueue | micro-slowqueue-enclose |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −1.7 pts [−11.7, +8.3] | −18.3 pts [−33.3, −3.3] | −21.7 pts [−36.7, −8.3] | −31.7 pts [−45.0, −18.3] | −36.7 pts [−55.0, −18.3] |
| Planner, 0 ms | Planner, 100 ms | +3.3 pts [−13.3, +20.0] | −20.0 pts [−33.3, −6.7] | −18.3 pts [−31.7, −6.7] | −35.0 pts [−48.3, −21.7] | −33.3 pts [−50.0, −16.7] |
| Planner, 240 ms | Greedy, 240 ms | +8.3 pts [−13.3, +30.0] | +13.3 pts [−3.3, +30.0] | +15.0 pts [−10.0, +40.0] | +11.7 pts [−11.7, +35.0] | +18.3 pts [+0.0, +36.7] |
| Planner, 100 ms | Greedy, 100 ms | −5.0 pts [−26.7, +15.0] | +8.3 pts [−8.3, +25.0] | +6.7 pts [−13.3, +26.7] | +0.0 pts [−16.7, +16.7] | +5.0 pts [−20.0, +28.3] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −8.3 pts [−18.3, +0.0] | +0.0 pts [+0.0, +0.0] |
