# Ruleset comparison: beginner boards

18,720 games (30 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-ramp@0.1.0 vs micro-rushqueue@0.1.0 vs micro-blitz@0.1.0. Runtime 79 s.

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

## Score vs the field: Fast speed ramp to full speed with two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 21.1% [18.1–24.2%] | 21.5% [18.2–24.9%] | 17.1% [14.0–20.0%] | 6.7% [4.0–9.9%] |
| Greedy | 79.6% [75.4–83.3%] | 77.6% [73.8–81.7%] | 64.4% [61.0–67.8%] | 40.7% [36.0–45.6%] |
| Planner | 82.4% [78.6–86.3%] | 81.0% [77.2–84.6%] | 74.6% [70.4–78.8%] | 50.0% [44.6–55.8%] |
| Planner, 240 ms, never plans ahead | | | 33.3% [29.9–36.8%] | |

## Score vs the field: Speeds up all game, past full speed (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 40.6% [37.1–44.2%] | 38.6% [34.7–42.6%] | 16.4% [13.6–19.2%] | 2.6% [1.1–4.2%] |
| Greedy | 87.6% [84.2–90.7%] | 79.7% [77.1–82.5%] | 57.6% [54.9–60.8%] | 26.5% [22.9–30.1%] |
| Planner | 90.7% [88.1–93.2%] | 84.2% [80.8–87.2%] | 63.3% [59.7–67.6%] | 26.4% [23.3–29.4%] |
| Planner, 240 ms, never plans ahead | | | 35.7% [32.1–39.2%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-ramp | micro-rushqueue | micro-blitz |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 1.7% [0.0–5.0%], 0-2-58 | 25.0% [10.0–40.0%], 12-6-42 | 56.7% [40.0–73.3%], 30-8-22 | 11.7% [1.7–23.3%], 6-2-52 |
| Planner, 240 ms | Greedy, 0 ms | 8.3% [0.0–18.3%], 4-2-54 | 16.7% [6.7–28.3%], 6-8-46 | 40.0% [23.3–56.7%], 22-4-34 | 10.0% [1.7–20.0%], 4-4-52 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤9.5%], 0-0-60 | 5.0% [0.0–13.3%], 2-2-56 | 16.7% [5.0–30.0%], 8-4-48 | 0.0% [≤9.5%], 0-0-60 |
| Planner, 500 ms | Random routes, 0 ms | 78.3% [63.3–91.7%], 46-2-12 | 96.7% [90.0–100.0%], 58-0-2 | 78.3% [63.3–91.7%], 46-2-12 | 21.7% [10.0–35.0%], 8-10-42 |
| Planner, 240 ms | Greedy, 240 ms | 46.7% [31.7–61.7%], 22-12-26 | 53.3% [38.3–68.3%], 24-16-20 | 66.7% [51.7–81.7%], 34-12-14 | 58.3% [41.7–75.0%], 30-10-20 |
| Planner, 100 ms | Greedy, 100 ms | 60.0% [45.0–73.3%], 26-20-14 | 61.7% [48.3–75.0%], 24-26-10 | 60.0% [45.0–75.0%], 30-12-18 | 63.3% [46.7–78.3%], 34-8-18 |
| Planner, 0 ms | Planner, 100 ms | 78.3% [65.0–90.0%], 42-10-8 | 80.0% [68.3–90.0%], 40-16-4 | 55.0% [40.0–68.3%], 24-18-18 | 71.7% [55.0–86.7%], 42-2-16 |
| Planner, 100 ms | Planner, 240 ms | 96.7% [90.0–100.0%], 58-0-2 | 91.7% [83.3–98.3%], 52-6-2 | 66.7% [50.0–81.7%], 38-4-18 | 88.3% [76.7–98.3%], 52-2-6 |
| Planner, 240 ms | Planner, 500 ms | 98.3% [95.0–100.0%], 58-2-0 | 100.0% [≥90.5%], 60-0-0 | 80.0% [66.7–93.3%], 48-0-12 | 100.0% [≥90.5%], 60-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 95.0% [86.7–100.0%], 56-2-2 | 78.3% [63.3–91.7%], 44-6-10 | 88.3% [76.7–98.3%], 52-2-6 | 96.7% [90.0–100.0%], 58-0-2 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 96.7% [90.0–100.0%], 58-0-2 | 100.0% [≥90.5%], 60-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-ramp | micro-rushqueue | micro-blitz |
| --- | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 223 [108, 382] | 241 [134, 382] | 35 [-70, 134] | 161 [35, 325] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 585 [382, 920] | 417 [280, 708] | 120 [0, 260] | 352 [207, 708] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | -23 [-134, 83] | 23 [-83, 134] | 120 [12, 260] | 58 [-58, 191] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥392] | 920 [≥392] | 920 [≥392] | 585 [382, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.5% | 4.0% | 4.0% | 2.6% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 29.2% | 23.2% | 21.1% | 30.9% |
| Ended before half time | 17.6% | 8.8% | 10.0% | 17.8% |
| Mean game length (s) | 101.3 | 108.7 | 108.9 | 101.6 |
| Mean winning margin (squares) | 33.6 | 30.2 | 28.9 | 34.7 |
| Win rate of the 100 ms planner against the 240 ms planner | 96.7% | 86.7% | 63.3% | 86.7% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 3.3% | 3.3% | 30.0% | 10.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 29.5 vs 70.8 | 2.1 vs 22.3 | 0.8 vs 12.9 | 50.4 vs 115.4 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 177.0 vs 121.4 | 188.4 vs 63.2 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 9.8% (358 of 3668) | 9.5% (376 of 3948) | 13.4% (526 of 3930) | 14.5% (530 of 3650) |
| Decided games with a cut, lost by the side cut first | n/a | n/a | n/a | n/a |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-ramp | micro-rushqueue | micro-blitz |
| --- | --- | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −5.0 pts [−15.0, +5.0] | −30.0 pts [−45.0, −15.0] | −8.3 pts [−21.7, +5.0] |
| Planner, 0 ms | Planner, 100 ms | +1.7 pts [−15.0, +18.3] | −23.3 pts [−40.0, −5.0] | −6.7 pts [−26.7, +13.3] |
| Planner, 240 ms | Greedy, 240 ms | +6.7 pts [−11.7, +23.3] | +20.0 pts [+1.7, +36.7] | +11.7 pts [−11.7, +35.0] |
| Planner, 100 ms | Greedy, 100 ms | +1.7 pts [−15.0, +18.3] | +0.0 pts [−20.0, +20.0] | +3.3 pts [−15.0, +23.3] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −3.3 pts [−10.0, +0.0] |
