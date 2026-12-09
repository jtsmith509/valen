# Ruleset comparison: beginner boards

23,400 games (30 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-ramp@0.1.0 vs micro-rush@0.1.0 vs micro-rushqueue@0.1.0 vs micro-slowqueue-enclose@0.1.0. Runtime 132 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 22.4% [19.3–25.6%] | 20.3% [16.9–23.8%] | 13.9% [11.5–16.4%] | 5.6% [3.6–7.8%] |
| Greedy | 89.2% [86.3–91.9%] | 82.1% [80.0–84.3%] | 63.2% [61.5–65.0%] | 40.8% [38.1–43.6%] |
| Planner | 92.6% [90.6–94.7%] | 83.5% [81.1–86.0%] | 63.5% [61.5–65.4%] | 39.3% [36.3–42.2%] |
| Planner, 240 ms, never plans ahead | | | 33.8% [31.0–36.7%] | |

## Score vs the field: Pieces speed up by plateau (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 16.0% [12.6–19.3%] | 19.6% [16.5–22.4%] | 13.1% [10.6–15.4%] | 7.6% [5.1–10.4%] |
| Greedy | 84.2% [80.8–87.4%] | 77.6% [74.0–81.1%] | 66.1% [63.2–69.2%] | 43.5% [40.0–47.2%] |
| Planner | 91.3% [88.6–93.6%] | 83.2% [80.4–85.8%] | 66.9% [63.7–70.4%] | 45.8% [42.9–48.6%] |
| Planner, 240 ms, never plans ahead | | | 35.1% [32.8–37.8%] | |

## Score vs the field: Fast speed ramp to full speed (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 23.3% [20.4–26.4%] | 23.6% [19.9–27.2%] | 14.3% [11.8–17.1%] | 5.7% [3.6–7.8%] |
| Greedy | 90.1% [87.2–92.8%] | 80.3% [78.1–82.5%] | 62.8% [60.7–65.0%] | 39.4% [36.3–43.1%] |
| Planner | 90.0% [86.1–93.6%] | 83.1% [80.1–85.8%] | 64.3% [62.4–66.7%] | 39.3% [35.8–43.2%] |
| Planner, 240 ms, never plans ahead | | | 33.8% [31.0–36.5%] | |

## Score vs the field: Fast speed ramp to full speed with two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 21.1% [18.1–24.2%] | 21.5% [18.2–24.9%] | 17.1% [14.0–20.0%] | 6.7% [4.0–9.9%] |
| Greedy | 79.6% [75.4–83.3%] | 77.6% [73.8–81.7%] | 64.4% [61.0–67.8%] | 40.7% [36.0–45.6%] |
| Planner | 82.4% [78.6–86.3%] | 81.0% [77.2–84.6%] | 74.6% [70.4–78.8%] | 50.0% [44.6–55.8%] |
| Planner, 240 ms, never plans ahead | | | 33.3% [29.9–36.8%] | |

## Score vs the field: Slower pieces, two-turn queue and enclosure of neutral squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 15.4% [12.5–18.5%] | 13.2% [10.3–16.0%] | 15.3% [12.4–18.3%] | 10.8% [8.1–13.6%] |
| Greedy | 70.0% [65.7–74.6%] | 69.9% [65.7–74.2%] | 64.4% [59.9–69.2%] | 58.9% [54.7–63.1%] |
| Planner | 76.9% [73.2–80.3%] | 75.3% [70.8–79.4%] | 71.5% [65.8–77.2%] | 66.7% [61.7–71.9%] |
| Planner, 240 ms, never plans ahead | | | 41.7% [35.8–49.2%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-ramp | micro-rush | micro-rushqueue | micro-slowqueue-enclose |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 1.7% [0.0–5.0%], 0-2-58 | 25.0% [10.0–40.0%], 12-6-42 | 10.0% [0.0–23.3%], 6-0-54 | 56.7% [40.0–73.3%], 30-8-22 | 51.7% [35.0–68.3%], 28-6-26 |
| Planner, 240 ms | Greedy, 0 ms | 8.3% [0.0–18.3%], 4-2-54 | 16.7% [6.7–28.3%], 6-8-46 | 1.7% [0.0–5.0%], 0-2-58 | 40.0% [23.3–56.7%], 22-4-34 | 48.3% [30.0–66.7%], 28-2-30 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤9.5%], 0-0-60 | 5.0% [0.0–13.3%], 2-2-56 | 0.0% [≤9.5%], 0-0-60 | 16.7% [5.0–30.0%], 8-4-48 | 60.0% [43.3–76.7%], 34-4-22 |
| Planner, 500 ms | Random routes, 0 ms | 78.3% [63.3–91.7%], 46-2-12 | 96.7% [90.0–100.0%], 58-0-2 | 73.3% [56.7–88.3%], 42-4-14 | 78.3% [63.3–91.7%], 46-2-12 | 100.0% [≥90.5%], 60-0-0 |
| Planner, 240 ms | Greedy, 240 ms | 46.7% [31.7–61.7%], 22-12-26 | 53.3% [38.3–68.3%], 24-16-20 | 61.7% [45.0–76.7%], 32-10-18 | 66.7% [51.7–81.7%], 34-12-14 | 65.0% [48.3–81.7%], 38-2-20 |
| Planner, 100 ms | Greedy, 100 ms | 60.0% [45.0–73.3%], 26-20-14 | 61.7% [48.3–75.0%], 24-26-10 | 70.0% [56.7–83.3%], 34-16-10 | 60.0% [45.0–75.0%], 30-12-18 | 65.0% [48.3–80.0%], 38-2-20 |
| Planner, 0 ms | Planner, 100 ms | 78.3% [65.0–90.0%], 42-10-8 | 80.0% [68.3–90.0%], 40-16-4 | 78.3% [65.0–90.0%], 42-10-8 | 55.0% [40.0–68.3%], 24-18-18 | 45.0% [31.7–60.0%], 16-22-22 |
| Planner, 100 ms | Planner, 240 ms | 96.7% [90.0–100.0%], 58-0-2 | 91.7% [83.3–98.3%], 52-6-2 | 96.7% [90.0–100.0%], 58-0-2 | 66.7% [50.0–81.7%], 38-4-18 | 60.0% [43.3–76.7%], 32-8-20 |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%], 58-2-0 | 100.0% [≥90.5%], 60-0-0 | 96.7% [90.0–100.0%], 58-0-2 | 80.0% [66.7–93.3%], 48-0-12 | 66.7% [50.0–81.7%], 38-4-18 |
| Greedy, 100 ms | Greedy, 240 ms | 95.0% [86.7–100.0%], 56-2-2 | 78.3% [63.3–91.7%], 44-6-10 | 95.0% [86.7–100.0%], 56-2-2 | 88.3% [76.7–98.3%], 52-2-6 | 55.0% [38.3–71.7%], 26-14-20 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 96.7% [90.0–100.0%], 58-0-2 | 86.7% [73.3–96.7%], 52-0-8 |

## Speed vs judgement summary

| Measure | micro | micro-ramp | micro-rush | micro-rushqueue | micro-slowqueue-enclose |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 223 [108, 382] | 241 [134, 382] | 223 [108, 382] | 35 [-70, 134] | -35 [-134, 70] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 585 [382, 920] | 417 [280, 708] | 585 [382, 920] | 120 [0, 260] | 70 [-47, 207] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | -23 [-134, 83] | 23 [-83, 134] | 83 [-35, 207] | 120 [12, 260] | 108 [-12, 260] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥392] | 920 [≥392] | 585 [382, 920] | 920 [≥392] | 920 [≥392] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.5% | 4.0% | 3.2% | 4.0% | 4.7% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 29.2% | 23.2% | 28.3% | 21.1% | 17.2% |
| Ended before half time | 17.6% | 8.8% | 16.0% | 10.0% | 7.9% |
| Mean game length (s) | 101.3 | 108.7 | 103.4 | 108.9 | 110.8 |
| Mean winning margin (squares) | 33.6 | 30.2 | 33.1 | 28.9 | 25.9 |
| Win rate of the 100 ms planner against the 240 ms planner | 96.7% | 86.7% | 96.7% | 63.3% | 53.3% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 3.3% | 3.3% | 3.3% | 30.0% | 33.3% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 29.5 vs 70.8 | 2.1 vs 22.3 | 26.7 vs 64.1 | 0.8 vs 12.9 | 0.0 vs 1.8 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 177.0 vs 121.4 | 119.2 vs 89.8 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 | 20.6 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 9.8% (358 of 3668) | 9.5% (376 of 3948) | 11.4% (422 of 3704) | 13.4% (526 of 3930) | 14.2% (558 of 3926) |
| Decided games with a cut, lost by the side cut first | n/a | n/a | n/a | n/a | n/a |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-ramp | micro-rush | micro-rushqueue | micro-slowqueue-enclose |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −5.0 pts [−15.0, +5.0] | +0.0 pts [−10.0, +10.0] | −30.0 pts [−45.0, −15.0] | −36.7 pts [−55.0, −18.3] |
| Planner, 0 ms | Planner, 100 ms | +1.7 pts [−15.0, +18.3] | +0.0 pts [−15.0, +16.7] | −23.3 pts [−40.0, −5.0] | −33.3 pts [−50.0, −16.7] |
| Planner, 240 ms | Greedy, 240 ms | +6.7 pts [−11.7, +23.3] | +15.0 pts [+3.3, +28.3] | +20.0 pts [+1.7, +36.7] | +18.3 pts [+0.0, +36.7] |
| Planner, 100 ms | Greedy, 100 ms | +1.7 pts [−15.0, +18.3] | +10.0 pts [−3.3, +23.3] | +0.0 pts [−20.0, +20.0] | +5.0 pts [−20.0, +28.3] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | −3.3 pts [−10.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |
