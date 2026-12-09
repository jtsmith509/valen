# Ruleset comparison: expert boards

46,800 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-fortify@0.1.0 vs micro-shield@0.1.0 vs micro-slowraid@0.1.0 vs micro-antisnowball@0.1.0. Runtime 131 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.7% [31.7–35.7%] | 32.4% [29.7–34.8%] | 14.2% [12.6–15.6%] | 1.7% [1.0–2.6%] |
| Greedy | 87.2% [85.2–89.2%] | 83.1% [81.4–84.7%] | 60.2% [59.2–61.3%] | 23.1% [20.9–25.3%] |
| Planner | 93.0% [91.4–94.7%] | 86.7% [84.9–88.4%] | 64.4% [63.3–65.3%] | 29.2% [27.0–31.3%] |
| Planner, 240 ms, never plans ahead | | | 41.4% [39.4–43.3%] | |

## Score vs the field: Fortified squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 44.0% [41.6–46.3%] | 42.2% [39.5–44.9%] | 18.9% [17.2–20.6%] | 0.0% [≤4.9%] |
| Greedy | 87.6% [85.8–89.4%] | 84.9% [83.2–86.5%] | 59.2% [57.9–60.6%] | 18.2% [16.5–20.0%] |
| Planner | 91.7% [90.0–93.5%] | 85.8% [84.0–87.5%] | 61.7% [60.3–63.1%] | 17.9% [16.4–19.4%] |
| Planner, 240 ms, never plans ahead | | | 37.9% [36.6–39.4%] | |

## Score vs the field: Fresh-claim shield (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 31.6% [29.1–34.0%] | 28.7% [26.3–31.1%] | 12.1% [10.5–13.7%] | 1.9% [1.0–2.8%] |
| Greedy | 85.1% [83.5–86.7%] | 82.1% [80.7–83.6%] | 59.4% [58.2–60.7%] | 26.3% [24.0–28.5%] |
| Planner | 94.0% [92.6–95.3%] | 88.3% [86.5–90.1%] | 64.3% [63.1–65.4%] | 31.9% [29.7–34.1%] |
| Planner, 240 ms, never plans ahead | | | 44.4% [42.8–45.9%] | |

## Score vs the field: Slower on enemy ground (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.3% [25.8–30.8%] | 29.5% [26.9–32.1%] | 13.2% [11.5–15.0%] | 2.2% [1.3–3.0%] |
| Greedy | 85.2% [83.6–86.9%] | 83.6% [81.9–85.5%] | 61.0% [60.0–61.9%] | 29.6% [27.4–31.8%] |
| Planner | 92.8% [91.3–94.3%] | 88.4% [86.5–90.4%] | 63.7% [62.7–64.7%] | 35.6% [33.1–37.8%] |
| Planner, 240 ms, never plans ahead | | | 37.0% [34.9–39.1%] | |

## Score vs the field: All anti-snowball rules (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 40.4% [38.2–42.6%] | 41.6% [39.6–43.3%] | 17.2% [15.5–19.1%] | 0.1% [0.0–0.4%] |
| Greedy | 88.7% [86.9–90.4%] | 84.9% [83.1–86.7%] | 61.3% [60.1–62.4%] | 20.2% [18.3–22.2%] |
| Planner | 90.6% [89.0–92.4%] | 85.8% [84.0–87.5%] | 62.8% [61.6–63.9%] | 20.3% [18.5–22.1%] |
| Planner, 240 ms, never plans ahead | | | 36.2% [34.7–37.7%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 |
| Planner, 240 ms | Greedy, 0 ms | 1.7% [0.0–5.0%], 2-0-118 | 0.0% [≤4.9%], 0-0-120 | 1.7% [0.0–5.0%], 2-0-118 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 | 0.0% [≤4.9%], 0-0-120 |
| Planner, 500 ms | Random routes, 0 ms | 42.5% [30.8–55.0%], 48-6-66 | 10.0% [3.3–17.5%], 10-4-106 | 45.8% [33.3–58.3%], 52-6-62 | 60.0% [48.3–71.7%], 68-8-44 | 10.8% [4.2–20.0%], 12-2-106 |
| Planner, 240 ms | Greedy, 240 ms | 74.2% [63.3–84.2%], 84-10-26 | 60.0% [48.3–71.7%], 70-4-46 | 71.7% [60.0–81.7%], 80-12-28 | 66.7% [55.8–77.5%], 72-16-32 | 59.2% [47.5–70.8%], 68-6-46 |
| Planner, 100 ms | Greedy, 100 ms | 64.2% [52.5–75.0%], 66-22-32 | 51.7% [40.0–63.3%], 54-16-50 | 63.3% [51.7–73.3%], 66-20-34 | 64.2% [53.3–75.8%], 68-18-34 | 56.7% [45.0–68.3%], 62-12-46 |
| Planner, 0 ms | Planner, 100 ms | 77.5% [66.7–87.5%], 92-2-26 | 75.0% [63.3–85.0%], 88-4-28 | 70.0% [58.3–80.8%], 80-8-32 | 69.2% [57.5–80.0%], 76-14-30 | 70.8% [58.3–81.7%], 84-2-34 |
| Planner, 100 ms | Planner, 240 ms | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 98.3% [95.0–100.0%], 118-0-2 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 215 [120, 338] | 191 [95, 301] | 147 [58, 250] | 140 [53, 241] | 154 [58, 260] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [≥516] | 920 [≥516] | 708 [512, 920] | 920 [≥516] | 920 [≥516] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 183 [95, 290] | 70 [-12, 161] | 161 [70, 260] | 120 [41, 215] | 64 [-17, 154] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] | 920 [≥516] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 1.7% | 1.2% | 2.0% | 1.8% | 1.4% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 53.3% | 59.6% | 29.6% | 51.7% | 55.1% |
| Ended before half time | 42.0% | 49.2% | 21.2% | 38.7% | 41.4% |
| Mean game length (s) | 78.5 | 71.3 | 98.7 | 81.4 | 78.6 |
| Mean winning margin (squares) | 40.1 | 42.5 | 35.2 | 39.5 | 40.4 |
| Win rate of the 100 ms planner against the 240 ms planner | 100.0% | 100.0% | 98.3% | 100.0% | 100.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.0% | 0.0% | 1.7% | 0.0% | 0.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 7.6 vs 178.4 | 22.0 vs 146.7 | 10.6 vs 283.3 | 6.8 vs 107.0 | 7.9 vs 169.2 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 13.7% (708 of 5186) | 13.1% (596 of 4562) | 9.1% (648 of 7094) | 13.3% (726 of 5442) | 13.9% (730 of 5238) |
| Decided games with a cut, lost by the side cut first | n/a | n/a | n/a | n/a | n/a |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | +0.0 pts [+0.0, +0.0] | −1.7 pts [−5.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |
| Planner, 0 ms | Planner, 100 ms | −2.5 pts [−18.3, +11.7] | −7.5 pts [−19.2, +5.0] | −8.3 pts [−20.8, +5.0] | −6.7 pts [−20.8, +9.2] |
| Planner, 240 ms | Greedy, 240 ms | −14.2 pts [−31.7, +3.3] | −2.5 pts [−15.8, +10.8] | −7.5 pts [−21.7, +6.7] | −15.0 pts [−30.8, +0.8] |
| Planner, 100 ms | Greedy, 100 ms | −12.5 pts [−27.5, +3.3] | −0.8 pts [−15.0, +12.5] | +0.0 pts [−13.3, +13.3] | −7.5 pts [−21.7, +7.5] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |
