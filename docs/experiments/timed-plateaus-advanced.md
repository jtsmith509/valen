# Ruleset comparison: advanced boards

14,040 games (30 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-ramp@0.2.0 vs micro-ramp@0.3.0. Runtime 73 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 29.3% [25.8–32.8%] | 27.4% [23.5–31.1%] | 13.6% [11.3–16.0%] | 2.8% [1.4–4.4%] |
| Greedy | 89.2% [86.8–91.7%] | 80.4% [78.6–82.4%] | 61.8% [60.1–63.5%] | 30.3% [27.1–33.5%] |
| Planner | 94.3% [92.2–96.3%] | 85.4% [83.1–87.8%] | 62.6% [61.1–64.0%] | 35.0% [30.7–39.2%] |
| Planner, 240 ms, never plans ahead | | | 37.9% [34.9–40.8%] | |

## Score vs the field: Valen Micro, slow start speeding up to standard

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 27.9% [24.4–31.4%] | 25.7% [22.5–28.9%] | 16.4% [14.0–18.9%] | 2.9% [1.3–4.7%] |
| Greedy | 91.4% [89.3–93.5%] | 79.3% [77.6–81.3%] | 62.9% [60.8–64.7%] | 31.1% [28.6–33.9%] |
| Planner | 93.6% [91.7–95.4%] | 84.2% [82.1–86.4%] | 61.9% [59.9–64.0%] | 37.6% [34.3–40.7%] |
| Planner, 240 ms, never plans ahead | | | 35.0% [31.8–38.2%] | |

## Score vs the field: Valen Micro, ten timed plateaus

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 49.3% [45.3–53.1%] | 33.1% [29.3–36.7%] | 12.8% [10.6–15.6%] | 1.8% [0.7–3.1%] |
| Greedy | 93.5% [91.8–95.0%] | 78.6% [76.9–80.1%] | 56.3% [54.0–58.5%] | 21.8% [19.0–24.6%] |
| Planner | 96.9% [95.7–98.2%] | 80.6% [78.8–82.5%] | 60.8% [58.6–62.8%] | 26.7% [23.6–29.9%] |
| Planner, 240 ms, never plans ahead | | | 37.9% [35.6–40.3%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-ramp | micro-ramp |
| --- | --- | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 3.3% [0.0–10.0%], 2-0-58 | 1.7% [0.0–5.0%], 0-2-58 | 0.0% [≤9.5%], 0-0-60 |
| Planner, 240 ms | Greedy, 0 ms | 3.3% [0.0–10.0%], 2-0-58 | 0.0% [≤9.5%], 0-0-60 | 0.0% [≤9.5%], 0-0-60 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤9.5%], 0-0-60 | 0.0% [≤9.5%], 0-0-60 | 0.0% [≤9.5%], 0-0-60 |
| Planner, 500 ms | Random routes, 0 ms | 55.0% [38.3–71.7%], 32-2-26 | 60.0% [43.3–76.7%], 34-4-22 | 20.0% [6.7–36.7%], 12-0-48 |
| Planner, 240 ms | Greedy, 240 ms | 50.0% [33.3–66.7%], 30-0-30 | 46.7% [30.0–63.3%], 26-4-30 | 78.3% [63.3–91.7%], 46-2-12 |
| Planner, 100 ms | Greedy, 100 ms | 70.0% [55.0–83.3%], 38-8-14 | 75.0% [60.0–88.3%], 42-6-12 | 53.3% [36.7–70.0%], 28-8-24 |
| Planner, 0 ms | Planner, 100 ms | 85.0% [73.3–95.0%], 48-6-6 | 86.7% [75.0–96.7%], 48-8-4 | 100.0% [≥90.5%], 60-0-0 |
| Planner, 100 ms | Planner, 240 ms | 100.0% [≥90.5%], 60-0-0 | 96.7% [90.0–100.0%], 58-0-2 | 100.0% [≥90.5%], 60-0-0 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 98.3% [95.0–100.0%], 58-2-0 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-ramp | micro-ramp |
| --- | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 301 [176, 512] | 325 [191, 585] | 920 [≥392] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [≥392] | 585 [382, 920] | 920 [≥392] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 0 [-120, 120] | -23 [-147, 95] | 223 [95, 417] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥392] | 920 [≥392] | 920 [≥392] |
| Blue (southern start) score | 50.0% | 50.0% | 50.0% |
| Draws | 2.1% | 1.6% | 1.6% |
| Unfinished at the harness budget | 0 | 0 | 0 |
| Ended by 58/64 dominance | 47.7% | 44.2% | 45.9% |
| Ended before half time | 33.8% | 25.8% | 14.4% |
| Mean game length (s) | 86.2 | 93.4 | 99.1 |
| Mean winning margin (squares) | 39.3 | 38.2 | 41.1 |
| Win rate of the 100 ms planner against the 240 ms planner | 100.0% | 96.7% | 100.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.0% | 3.3% | 0.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 91.2 vs 139.5 | 77.2 vs 130.3 | 89.7 vs 125.5 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 13.0% (384 of 2948) | 14.0% (466 of 3338) | 15.9% (598 of 3754) |
| Decided games with a cut, lost by the side cut first | n/a | n/a | n/a |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-ramp | micro-ramp |
| --- | --- | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −3.3 pts [−10.0, +0.0] | +0.0 pts [+0.0, +0.0] |
| Planner, 0 ms | Planner, 100 ms | +1.7 pts [−13.3, +18.3] | +15.0 pts [+5.0, +28.3] |
| Planner, 240 ms | Greedy, 240 ms | −3.3 pts [−21.7, +15.0] | +28.3 pts [+8.3, +46.7] |
| Planner, 100 ms | Greedy, 100 ms | +5.0 pts [−6.7, +20.0] | −16.7 pts [−38.3, +3.3] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |
