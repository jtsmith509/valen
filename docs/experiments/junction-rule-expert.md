# Ruleset comparison: expert boards

28,080 games (60 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-straight@0.1.0 vs micro-slow@0.1.0. Runtime 84 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.7% [31.7–35.7%] | 32.4% [29.7–34.8%] | 14.2% [12.6–15.6%] | 1.7% [1.0–2.6%] |
| Greedy | 87.2% [85.2–89.2%] | 83.1% [81.4–84.7%] | 60.2% [59.2–61.3%] | 23.1% [20.9–25.3%] |
| Planner | 93.0% [91.4–94.7%] | 86.7% [84.9–88.4%] | 64.4% [63.3–65.3%] | 29.2% [27.0–31.3%] |
| Planner, 240 ms, never plans ahead | | | 41.4% [39.4–43.3%] | |

## Score vs the field: Valen Micro, keep straight at junctions (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 35.8% [32.7–39.0%] | 35.2% [32.4–38.3%] | 28.1% [25.3–30.9%] | 9.7% [7.7–11.7%] |
| Greedy | 87.0% [84.7–89.2%] | 83.0% [81.3–84.7%] | 48.6% [45.6–51.6%] | 20.3% [17.5–23.2%] |
| Planner | 92.6% [90.8–94.5%] | 85.3% [83.4–87.3%] | 51.5% [48.9–53.9%] | 22.0% [19.3–24.8%] |
| Planner, 240 ms, never plans ahead | | | 50.9% [48.3–53.4%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 17.6% [15.8–19.5%] | 17.2% [15.4–19.1%] | 13.8% [12.3–15.5%] | 4.8% [3.5–6.2%] |
| Greedy | 80.3% [77.8–82.7%] | 75.1% [72.7–77.4%] | 68.6% [66.7–70.6%] | 41.2% [39.9–42.6%] |
| Planner | 92.5% [90.5–94.4%] | 82.8% [80.8–84.9%] | 75.4% [72.8–78.1%] | 46.7% [45.6–47.7%] |
| Planner, 240 ms, never plans ahead | | | 34.0% [33.0–35.0%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-straight | micro-slow |
| --- | --- | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% [≤4.9%], 0-0-120 | 2.5% [0.0–6.7%], 2-2-116 | 51.7% [38.3–63.3%], 58-8-54 |
| Planner, 240 ms | Greedy, 0 ms | 1.7% [0.0–5.0%], 2-0-118 | 1.7% [0.0–5.0%], 2-0-118 | 48.3% [35.8–60.8%], 52-12-56 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤4.9%], 0-0-120 | 11.7% [3.3–20.0%], 14-0-106 | 0.0% [≤4.9%], 0-0-120 |
| Planner, 500 ms | Random routes, 0 ms | 42.5% [30.8–55.0%], 48-6-66 | 30.8% [20.0–42.5%], 34-6-80 | 96.7% [91.7–100.0%], 116-0-4 |
| Planner, 240 ms | Greedy, 240 ms | 74.2% [63.3–84.2%], 84-10-26 | 52.5% [40.8–63.3%], 52-22-46 | 63.3% [51.7–74.2%], 66-20-34 |
| Planner, 100 ms | Greedy, 100 ms | 64.2% [52.5–75.0%], 66-22-32 | 60.0% [49.2–70.8%], 62-20-38 | 67.5% [55.8–78.3%], 72-18-30 |
| Planner, 0 ms | Planner, 100 ms | 77.5% [66.7–87.5%], 92-2-26 | 76.7% [65.0–86.7%], 92-0-28 | 75.8% [65.0–85.8%], 88-6-26 |
| Planner, 100 ms | Planner, 240 ms | 100.0% [≥95.1%], 120-0-0 | 98.3% [95.0–100.0%], 118-0-2 | 70.0% [60.0–80.0%], 72-24-24 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥95.1%], 120-0-0 | 94.2% [88.3–99.2%], 112-2-6 | 100.0% [≥95.1%], 120-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% [≥95.1%], 120-0-0 | 100.0% [≥95.1%], 120-0-0 | 68.3% [57.5–79.2%], 74-16-30 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥95.1%], 120-0-0 | 54.2% [45.0–63.3%], 36-58-26 | 100.0% [≥95.1%], 120-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-straight | micro-slow |
| --- | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 215 [120, 338] | 207 [108, 325] | 199 [108, 313] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [≥516] | 708 [512, 920] | 147 [70, 241] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 183 [95, 290] | 17 [-64, 95] | 95 [12, 183] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥516] | 301 [199, 458] | 920 [≥516] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% |
| Draws | 1.7% | 3.8% | 2.3% |
| Unfinished at the harness budget | 0 | 0 | 0 |
| Ended by 58/64 dominance | 53.3% | 27.1% | 39.4% |
| Mean game length (s) | 78.5 | 102.1 | 99.4 |
| Mean winning margin (squares) | 40.1 | 30.8 | 35.7 |
| Win rate of the 100 ms planner against the 240 ms planner | 100.0% | 98.3% | 60.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.0% | 1.7% | 20.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 10.9 vs 180.9 | 4.2 vs 67.5 | 1.4 vs 106.3 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-straight | micro-slow |
| --- | --- | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −1.7 pts [−5.0, +0.0] | −30.0 pts [−40.0, −20.8] |
| Planner, 0 ms | Planner, 100 ms | −0.8 pts [−14.2, +11.7] | −1.7 pts [−10.8, +8.3] |
| Planner, 240 ms | Greedy, 240 ms | −21.7 pts [−36.7, −6.7] | −10.8 pts [−23.3, +1.7] |
| Planner, 100 ms | Greedy, 100 ms | −4.2 pts [−16.7, +9.2] | +3.3 pts [−6.7, +13.3] |
| Greedy, 240 ms | Random routes, 240 ms | −15.0 pts [−24.2, −6.7] | +0.0 pts [+0.0, +0.0] |

