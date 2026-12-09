# Ruleset comparison: expert boards

28,080 games (30 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-enclose@0.1.0 vs micro-slow@0.1.0 vs micro-slow-enclose@0.1.0 vs micro-slowqueue@0.1.0 vs micro-slowqueue-enclose@0.1.0. Runtime 213 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 34.9% [31.4–38.2%] | 31.8% [28.5–35.3%] | 13.6% [10.8–16.5%] | 1.1% [0.0–2.5%] |
| Greedy | 91.4% [89.7–92.9%] | 78.3% [76.9–80.0%] | 57.8% [56.1–59.4%] | 23.3% [20.3–26.5%] |
| Planner | 97.8% [96.1–99.0%] | 82.5% [80.8–84.0%] | 64.0% [62.4–65.4%] | 31.0% [28.6–33.3%] |
| Planner, 240 ms, never plans ahead | | | 42.5% [39.4–45.0%] | |

## Score vs the field: Enclosure of neutral squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.3% [29.9–36.8%] | 31.1% [27.2–35.0%] | 14.6% [12.1–16.9%] | 1.1% [0.0–2.5%] |
| Greedy | 90.0% [88.3–91.4%] | 78.5% [76.9–80.3%] | 60.3% [58.3–62.2%] | 25.3% [22.5–28.3%] |
| Planner | 98.5% [97.4–99.3%] | 82.8% [81.1–84.4%] | 62.8% [60.7–64.7%] | 28.3% [25.7–31.1%] |
| Planner, 240 ms, never plans ahead | | | 43.5% [41.0–46.0%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 18.8% [15.8–21.5%] | 18.5% [16.1–20.8%] | 14.3% [11.9–16.8%] | 3.5% [1.9–5.3%] |
| Greedy | 81.8% [78.6–84.7%] | 78.9% [76.0–81.9%] | 63.6% [61.7–65.8%] | 40.4% [38.1–42.8%] |
| Planner | 90.4% [87.5–93.3%] | 88.8% [86.0–91.4%] | 71.3% [67.9–74.4%] | 46.3% [44.9–47.6%] |
| Planner, 240 ms, never plans ahead | | | 33.6% [31.5–36.0%] | |

## Score vs the field: Slower pieces and enclosure of neutral squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 17.2% [14.3–20.0%] | 19.6% [17.2–21.8%] | 14.0% [11.5–16.7%] | 3.5% [1.9–5.3%] |
| Greedy | 80.1% [76.7–83.5%] | 77.6% [74.9–80.1%] | 63.7% [61.4–66.5%] | 40.6% [38.3–42.8%] |
| Planner | 91.8% [89.9–93.8%] | 91.5% [88.6–94.2%] | 70.0% [67.9–72.4%] | 45.8% [43.8–47.8%] |
| Planner, 240 ms, never plans ahead | | | 34.4% [32.9–36.0%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 17.4% [14.4–20.4%] | 14.4% [11.9–16.9%] | 13.8% [11.0–16.5%] | 8.1% [5.6–10.8%] |
| Greedy | 76.4% [73.2–79.6%] | 75.8% [72.2–79.6%] | 71.8% [68.6–74.7%] | 44.6% [42.1–47.2%] |
| Planner | 85.1% [81.3–88.8%] | 81.8% [78.8–84.7%] | 77.9% [74.7–81.1%] | 50.1% [46.4–54.7%] |
| Planner, 240 ms, never plans ahead | | | 32.8% [31.4–34.0%] | |

## Score vs the field: Slower pieces, two-turn queue and enclosure of neutral squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 17.9% [14.4–21.4%] | 15.1% [12.4–17.9%] | 13.9% [10.8–16.8%] | 8.1% [5.6–10.8%] |
| Greedy | 74.7% [71.3–78.2%] | 77.4% [73.5–81.4%] | 71.0% [68.2–73.9%] | 45.0% [40.8–49.7%] |
| Planner | 84.9% [80.3–88.9%] | 81.0% [76.9–85.4%] | 79.2% [74.4–83.6%] | 49.6% [46.1–53.6%] |
| Planner, 240 ms, never plans ahead | | | 32.4% [30.3–34.4%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-enclose | micro-slow | micro-slow-enclose | micro-slowqueue | micro-slowqueue-enclose |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% [≤9.5%], 0-0-60 | 0.0% [≤9.5%], 0-0-60 | 28.3% [13.3–45.0%], 16-2-42 | 25.0% [11.7–40.0%], 14-2-44 | 43.3% [26.7–60.0%], 26-0-34 | 46.7% [30.0–63.3%], 28-0-32 |
| Planner, 240 ms | Greedy, 0 ms | 0.0% [≤9.5%], 0-0-60 | 0.0% [≤9.5%], 0-0-60 | 23.3% [10.0–40.0%], 14-0-46 | 26.7% [11.7–41.7%], 14-4-42 | 61.7% [45.0–78.3%], 36-2-22 | 58.3% [41.7–75.0%], 34-2-24 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤9.5%], 0-0-60 | 0.0% [≤9.5%], 0-0-60 | 0.0% [≤9.5%], 0-0-60 | 1.7% [0.0–5.0%], 0-2-58 | 8.3% [0.0–18.3%], 4-2-54 | 3.3% [0.0–10.0%], 2-0-58 |
| Planner, 500 ms | Random routes, 0 ms | 26.7% [13.3–43.3%], 16-0-44 | 30.0% [15.0–46.7%], 16-4-40 | 85.0% [70.0–96.7%], 50-2-8 | 90.0% [80.0–100.0%], 54-0-6 | 90.0% [76.7–100.0%], 54-0-6 | 86.7% [73.3–96.7%], 52-0-8 |
| Planner, 240 ms | Greedy, 240 ms | 86.7% [73.3–96.7%], 52-0-8 | 70.0% [53.3–86.7%], 42-0-18 | 78.3% [63.3–91.7%], 46-2-12 | 78.3% [65.0–90.0%], 44-6-10 | 61.7% [45.0–78.3%], 36-2-22 | 78.3% [63.3–91.7%], 46-2-12 |
| Planner, 100 ms | Greedy, 100 ms | 75.0% [60.0–90.0%], 44-2-14 | 68.3% [51.7–83.3%], 38-6-16 | 70.0% [53.3–85.0%], 40-4-16 | 85.0% [71.7–96.7%], 50-2-8 | 60.0% [43.3–76.7%], 34-4-22 | 58.3% [40.0–75.0%], 34-2-24 |
| Planner, 0 ms | Planner, 100 ms | 96.7% [90.0–100.0%], 58-0-2 | 90.0% [80.0–98.3%], 52-4-4 | 50.0% [33.3–66.7%], 24-12-24 | 43.3% [26.7–60.0%], 22-8-30 | 50.0% [35.0–65.0%], 22-16-22 | 53.3% [36.7–70.0%], 28-8-24 |
| Planner, 100 ms | Planner, 240 ms | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 81.7% [66.7–95.0%], 48-2-10 | 91.7% [80.0–100.0%], 54-2-4 | 51.7% [35.0–68.3%], 26-10-24 | 55.0% [38.3–71.7%], 30-6-24 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 86.7% [73.3–96.7%], 52-0-8 | 91.7% [81.7–100.0%], 54-2-4 |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 88.3% [76.7–98.3%], 52-2-6 | 86.7% [75.0–96.7%], 50-4-6 | 58.3% [41.7–75.0%], 34-2-24 | 51.7% [35.0–68.3%], 28-6-26 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-enclose | micro-slow | micro-slow-enclose | micro-slowqueue | micro-slowqueue-enclose |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 585 [382, 920] | 382 [241, 708] | 0 [-120, 120] | -47 [-176, 70] | 0 [-108, 108] | 23 [-95, 147] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [≥392] | 920 [≥392] | 260 [120, 512] | 417 [241, 920] | 12 [-108, 134] | 35 [-83, 161] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 325 [176, 585] | 147 [23, 325] | 223 [95, 417] | 223 [108, 382] | 83 [-35, 223] | 223 [95, 417] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥392] | 920 [≥392] | 920 [≥392] | 920 [≥392] | 920 [≥392] | 920 [≥392] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 0.7% | 1.4% | 1.8% | 1.7% | 2.0% | 1.7% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 54.3% | 57.4% | 41.8% | 47.0% | 31.0% | 34.8% |
| Ended before half time | 42.0% | 48.2% | 18.3% | 30.8% | 12.1% | 20.0% |
| Mean game length (s) | 78.4 | 70.4 | 97.9 | 88.2 | 104.8 | 98.6 |
| Mean winning margin (squares) | 41.0 | 41.6 | 36.3 | 37.3 | 33.0 | 33.7 |
| Win rate of the 100 ms planner against the 240 ms planner | 100.0% | 100.0% | 80.0% | 90.0% | 43.3% | 50.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.0% | 0.0% | 16.7% | 6.7% | 40.0% | 40.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 113.4 vs 145.6 | 104.3 vs 129.6 | 0.0 vs 103.0 | 0.0 vs 107.8 | 0.0 vs 6.6 | 0.0 vs 9.9 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 222.2 vs 102.6 | 223.6 vs 94.5 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 24.3 | 0.0 | 24.0 | 0.0 | 22.5 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 13.4% (350 of 2620) | 15.7% (364 of 2316) | 10.9% (400 of 3670) | 12.8% (396 of 3088) | 11.9% (470 of 3948) | 15.0% (536 of 3576) |
| Decided games with a cut, lost by the side cut first | n/a | n/a | n/a | n/a | n/a | n/a |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-enclose | micro-slow | micro-slow-enclose | micro-slowqueue | micro-slowqueue-enclose |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | +0.0 pts [+0.0, +0.0] | −18.3 pts [−31.7, −6.7] | −8.3 pts [−18.3, +0.0] | −48.3 pts [−65.0, −31.7] | −45.0 pts [−63.3, −28.3] |
| Planner, 0 ms | Planner, 100 ms | −6.7 pts [−18.3, +5.0] | −46.7 pts [−61.7, −31.7] | −53.3 pts [−70.0, −36.7] | −46.7 pts [−61.7, −31.7] | −43.3 pts [−61.7, −25.0] |
| Planner, 240 ms | Greedy, 240 ms | −16.7 pts [−36.7, +0.0] | −8.3 pts [−26.7, +8.3] | −8.3 pts [−25.0, +6.7] | −25.0 pts [−43.3, −5.0] | −8.3 pts [−28.3, +10.0] |
| Planner, 100 ms | Greedy, 100 ms | −6.7 pts [−21.7, +6.7] | −5.0 pts [−21.7, +13.3] | +10.0 pts [−8.3, +30.0] | −15.0 pts [−40.0, +10.0] | −16.7 pts [−43.3, +8.3] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |
