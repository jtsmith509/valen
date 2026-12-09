# Ruleset comparison: advanced boards

18,720 games (30 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-ramp@0.1.0 vs micro-rushqueue@0.1.0 vs micro-blitz@0.1.0. Runtime 65 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.3% [24.6–31.9%] | 25.8% [22.2–29.4%] | 12.6% [10.3–15.1%] | 2.9% [1.4–4.6%] |
| Greedy | 90.1% [87.6–92.6%] | 79.7% [77.6–81.7%] | 62.1% [59.7–64.6%] | 33.1% [29.6–36.8%] |
| Planner | 93.5% [91.4–95.4%] | 84.2% [81.7–86.8%] | 63.5% [61.9–64.9%] | 36.0% [31.7–40.1%] |
| Planner, 240 ms, never plans ahead | | | 38.2% [34.9–41.4%] | |

## Score vs the field: Pieces speed up by plateau (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 20.0% [16.7–23.5%] | 21.4% [18.6–24.4%] | 13.8% [11.1–16.5%] | 3.9% [2.4–5.4%] |
| Greedy | 86.0% [82.9–88.9%] | 81.4% [79.2–83.8%] | 61.5% [59.4–63.6%] | 40.0% [36.7–43.8%] |
| Planner | 92.1% [89.9–94.2%] | 85.8% [83.1–88.8%] | 65.8% [63.9–68.1%] | 44.4% [41.4–46.8%] |
| Planner, 240 ms, never plans ahead | | | 33.9% [31.0–36.8%] | |

## Score vs the field: Fast speed ramp to full speed with two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 26.3% [22.9–29.4%] | 26.8% [23.1–31.0%] | 15.1% [12.6–17.6%] | 2.9% [1.1–5.0%] |
| Greedy | 85.0% [81.9–88.2%] | 80.1% [77.4–82.9%] | 61.1% [59.0–63.2%] | 29.3% [25.8–32.6%] |
| Planner | 89.3% [86.4–91.9%] | 85.6% [82.8–88.3%] | 70.8% [67.5–74.3%] | 40.8% [37.2–44.6%] |
| Planner, 240 ms, never plans ahead | | | 36.8% [33.2–40.3%] | |

## Score vs the field: Speeds up all game, past full speed (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 51.2% [46.8–55.3%] | 35.3% [31.9–38.5%] | 14.9% [12.1–17.8%] | 1.5% [0.6–2.6%] |
| Greedy | 91.7% [89.7–93.6%] | 76.8% [75.1–78.3%] | 57.1% [54.7–59.3%] | 20.6% [17.5–23.9%] |
| Planner | 96.3% [94.7–97.8%] | 84.2% [82.1–86.4%] | 57.1% [54.2–60.3%] | 24.0% [21.3–26.9%] |
| Planner, 240 ms, never plans ahead | | | 39.4% [36.9–41.8%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-ramp | micro-rushqueue | micro-blitz |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 3.3% [0.0–10.0%], 2-0-58 | 8.3% [0.0–18.3%], 4-2-54 | 26.7% [13.3–41.7%], 12-8-40 | 3.3% [0.0–10.0%], 2-0-58 |
| Planner, 240 ms | Greedy, 0 ms | 3.3% [0.0–10.0%], 2-0-58 | 10.0% [0.0–23.3%], 6-0-54 | 21.7% [8.3–36.7%], 12-2-46 | 1.7% [0.0–5.0%], 0-2-58 |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [≤9.5%], 0-0-60 | 0.0% [≤9.5%], 0-0-60 | 5.0% [0.0–13.3%], 2-2-56 | 0.0% [≤9.5%], 0-0-60 |
| Planner, 500 ms | Random routes, 0 ms | 58.3% [40.0–75.0%], 34-2-24 | 93.3% [83.3–100.0%], 56-0-4 | 76.7% [61.7–90.0%], 44-4-12 | 5.0% [0.0–13.3%], 2-2-56 |
| Planner, 240 ms | Greedy, 240 ms | 58.3% [41.7–75.0%], 34-2-24 | 58.3% [41.7–75.0%], 30-10-20 | 70.0% [55.0–83.3%], 36-12-12 | 48.3% [30.0–66.7%], 28-2-30 |
| Planner, 100 ms | Greedy, 100 ms | 66.7% [53.3–81.7%], 34-12-14 | 60.0% [46.7–75.0%], 26-20-14 | 61.7% [46.7–76.7%], 28-18-14 | 80.0% [66.7–93.3%], 46-4-10 |
| Planner, 0 ms | Planner, 100 ms | 88.3% [78.3–96.7%], 50-6-4 | 66.7% [51.7–80.0%], 34-12-14 | 55.0% [40.0–70.0%], 24-18-18 | 86.7% [75.0–96.7%], 50-4-6 |
| Planner, 100 ms | Planner, 240 ms | 100.0% [≥90.5%], 60-0-0 | 93.3% [83.3–100.0%], 56-0-4 | 85.0% [73.3–95.0%], 46-10-4 | 100.0% [≥90.5%], 60-0-0 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 95.0% [86.7–100.0%], 56-2-2 | 96.7% [90.0–100.0%], 58-0-2 | 95.0% [88.3–100.0%], 54-6-0 | 100.0% [≥90.5%], 60-0-0 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 | 100.0% [≥90.5%], 60-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-ramp | micro-rushqueue | micro-blitz |
| --- | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 352 [223, 585] | 120 [12, 241] | 35 [-70, 147] | 325 [191, 585] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 [≥392] | 458 [280, 920] | 301 [176, 512] | 920 [≥392] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 58 [-58, 191] | 58 [-58, 191] | 147 [35, 280] | -12 [-147, 120] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥392] | 920 [≥392] | 920 [≥392] | 920 [≥392] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.3% | 2.5% | 3.6% | 1.6% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 46.2% | 37.3% | 36.3% | 48.6% |
| Ended before half time | 32.6% | 15.8% | 22.0% | 34.1% |
| Mean game length (s) | 87.4 | 100.7 | 97.4 | 87.5 |
| Mean winning margin (squares) | 38.9 | 35.6 | 34.5 | 40.3 |
| Win rate of the 100 ms planner against the 240 ms planner | 100.0% | 93.3% | 76.7% | 100.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.0% | 6.7% | 6.7% | 0.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 88.8 vs 133.5 | 8.4 vs 66.8 | 4.7 vs 63.7 | 141.5 vs 174.5 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 198.3 vs 76.1 | 111.7 vs 25.9 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 11.9% (358 of 2996) | 10.8% (402 of 3728) | 13.0% (442 of 3400) | 13.4% (394 of 2946) |
| Decided games with a cut, lost by the side cut first | n/a | n/a | n/a | n/a |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-ramp | micro-rushqueue | micro-blitz |
| --- | --- | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −6.7 pts [−16.7, +0.0] | −15.0 pts [−26.7, −5.0] | +0.0 pts [+0.0, +0.0] |
| Planner, 0 ms | Planner, 100 ms | −21.7 pts [−40.0, −3.3] | −33.3 pts [−50.0, −15.0] | −1.7 pts [−16.7, +13.3] |
| Planner, 240 ms | Greedy, 240 ms | +0.0 pts [−21.7, +21.7] | +11.7 pts [−8.3, +30.0] | −10.0 pts [−30.0, +10.0] |
| Planner, 100 ms | Greedy, 100 ms | −6.7 pts [−25.0, +11.7] | −5.0 pts [−23.3, +13.3] | +13.3 pts [−5.0, +33.3] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] |
