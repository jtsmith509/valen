# Ruleset comparison: advanced boards

70,200 games (150 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-straight@0.1.0 vs micro-slow@0.1.0. Runtime 249 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.2% [26.6–29.9%] | 25.8% [24.2–27.4%] | 15.2% [14.0–16.4%] | 2.7% [2.0–3.5%] |
| Greedy | 88.3% [87.1–89.6%] | 80.9% [79.9–81.9%] | 61.6% [60.8–62.4%] | 31.1% [29.5–32.7%] |
| Planner | 93.5% [92.3–94.6%] | 85.5% [84.3–86.5%] | 64.0% [63.2–64.8%] | 35.1% [33.6–36.5%] |
| Planner, 240 ms, never plans ahead | | | 38.2% [36.8–39.5%] | |

## Score vs the field: Valen Micro, keep straight at junctions (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 30.6% [28.7–32.6%] | 30.7% [28.7–32.7%] | 21.7% [20.1–23.4%] | 9.6% [8.3–10.8%] |
| Greedy | 87.2% [85.5–88.7%] | 79.6% [78.2–81.1%] | 52.3% [50.4–54.2%] | 24.7% [23.0–26.4%] |
| Planner | 92.7% [91.4–94.0%] | 83.2% [81.9–84.4%] | 56.1% [54.3–57.9%] | 26.0% [24.1–27.8%] |
| Planner, 240 ms, never plans ahead | | | 55.6% [53.8–57.5%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.9% [13.8–16.0%] | 14.1% [12.8–15.4%] | 15.4% [14.3–16.6%] | 8.2% [7.1–9.3%] |
| Greedy | 82.1% [80.4–84.0%] | 73.3% [72.0–74.8%] | 70.6% [69.1–72.0%] | 43.9% [42.9–44.9%] |
| Planner | 89.2% [87.4–90.9%] | 79.9% [78.3–81.4%] | 76.5% [74.8–78.2%] | 47.6% [46.8–48.4%] |
| Planner, 240 ms, never plans ahead | | | 34.4% [33.6–35.2%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-straight | micro-slow |
| --- | --- | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 2.3% [0.3–4.7%], 4-6-290 | 7.7% [3.7–12.3%], 22-2-276 | 59.3% [52.3–66.3%], 146-64-90 |
| Planner, 240 ms | Greedy, 0 ms | 2.3% [0.7–4.7%], 4-6-290 | 6.7% [3.0–11.0%], 18-4-278 | 40.0% [32.3–48.3%], 112-16-172 |
| Planner, 500 ms | Greedy, 240 ms | 0.3% [0.0–1.0%], 0-2-298 | 8.7% [4.7–13.3%], 20-12-268 | 1.3% [0.0–3.3%], 4-0-296 |
| Planner, 500 ms | Random routes, 0 ms | 52.3% [44.7–60.3%], 154-6-140 | 51.0% [43.3–58.7%], 144-18-138 | 99.3% [98.0–100.0%], 298-0-2 |
| Planner, 240 ms | Greedy, 240 ms | 63.3% [56.7–69.7%], 154-72-74 | 57.0% [50.3–63.3%], 120-102-78 | 65.0% [58.0–71.3%], 154-82-64 |
| Planner, 100 ms | Greedy, 100 ms | 65.0% [58.3–71.7%], 154-82-64 | 61.3% [54.7–67.7%], 140-88-72 | 64.7% [58.3–71.0%], 150-88-62 |
| Planner, 0 ms | Planner, 100 ms | 82.0% [76.0–87.7%], 242-8-50 | 83.0% [77.0–88.3%], 244-10-46 | 78.0% [71.3–84.0%], 230-8-62 |
| Planner, 100 ms | Planner, 240 ms | 99.0% [97.3–100.0%], 296-2-2 | 95.3% [91.3–98.7%], 286-0-14 | 60.3% [54.0–66.7%], 132-98-70 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥98.0%], 300-0-0 | 92.7% [88.3–96.3%], 274-8-18 | 98.0% [95.3–100.0%], 294-0-6 |
| Greedy, 100 ms | Greedy, 240 ms | 97.7% [95.0–99.7%], 292-2-6 | 94.3% [90.3–97.7%], 282-2-16 | 59.7% [53.7–66.0%], 130-98-72 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥98.0%], 300-0-0 | 49.3% [45.0–54.0%], 42-212-46 | 98.3% [96.3–100.0%], 294-2-4 |

## Speed vs judgement summary

| Measure | micro | micro-straight | micro-slow |
| --- | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 263 [200, 341] | 275 [210, 352] | 220 [158, 288] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 798 [625, 920] | 524 [409, 748] | 73 [28, 120] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 95 [47, 144] | 49 [2, 95] | 108 [56, 158] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 869 [676, 920] | 335 [263, 424] | 869 [676, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% |
| Draws | 2.6% | 5.1% | 3.7% |
| Unfinished at the harness budget | 0 | 0 | 0 |
| Ended by 58/64 dominance | 41.1% | 18.9% | 28.3% |
| Mean game length (s) | 90.1 | 108.3 | 106.4 |
| Mean winning margin (squares) | 36.9 | 27.8 | 32.1 |
| Win rate of the 100 ms planner against the 240 ms planner | 98.7% | 95.3% | 44.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.7% | 4.7% | 23.3% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 5.6 vs 148.6 | 0.6 vs 51.5 | 0.0 vs 59.7 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-straight | micro-slow |
| --- | --- | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −3.7 pts [−7.3, −0.7] | −38.7 pts [−44.7, −32.0] |
| Planner, 0 ms | Planner, 100 ms | +1.0 pts [−2.3, +4.7] | −4.0 pts [−8.7, +0.7] |
| Planner, 240 ms | Greedy, 240 ms | −6.3 pts [−15.0, +2.3] | +1.7 pts [−6.7, +10.7] |
| Planner, 100 ms | Greedy, 100 ms | −3.7 pts [−9.3, +2.0] | −0.3 pts [−5.0, +4.7] |
| Greedy, 240 ms | Random routes, 240 ms | −12.0 pts [−17.3, −6.7] | +0.0 pts [−2.0, +2.0] |

