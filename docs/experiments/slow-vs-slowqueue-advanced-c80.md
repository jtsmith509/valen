# Ruleset comparison: advanced boards

31,200 games (100 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro-slow@0.1.0 vs micro-slowqueue@0.1.0. Runtime 99 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies uniformly within ±40 ms of the competitor's nominal latency, so the mean is unchanged. The base is not lowered below 0, so the 0 ms competitors' latency is 0–80 ms (mean 40 ms) instead. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 15.2% [13.6–16.7%] | 14.4% [12.9–15.8%] | 14.7% [13.2–16.2%] | 8.1% [6.8–9.6%] |
| Greedy | 80.3% [78.1–82.3%] | 79.0% [77.2–80.8%] | 67.9% [66.0–69.8%] | 44.1% [42.8–45.4%] |
| Planner | 85.5% [83.7–87.3%] | 85.2% [83.5–86.9%] | 73.9% [71.8–76.1%] | 47.3% [46.4–48.3%] |
| Planner, 240 ms, never plans ahead | | | 34.5% [33.6–35.5%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 15.6% [14.2–17.0%] | 14.9% [13.5–16.4%] | 13.0% [11.6–14.4%] | 8.9% [7.4–10.3%] |
| Greedy | 74.0% [71.4–76.6%] | 73.1% [71.0–75.2%] | 69.6% [67.0–72.0%] | 51.5% [49.1–54.2%] |
| Planner | 80.5% [78.1–82.9%] | 79.0% [76.8–81.3%] | 75.3% [72.7–77.8%] | 58.5% [55.6–61.7%] |
| Planner, 240 ms, never plans ahead | | | 36.1% [34.6–37.9%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro-slow | micro-slowqueue |
| --- | --- | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 41.0% [31.5–50.0%], 78-8-114 | 57.0% [48.0–65.5%], 98-32-70 |
| Planner, 240 ms | Greedy, 0 ms | 42.5% [33.5–52.0%], 78-14-108 | 51.0% [42.0–60.5%], 90-24-86 |
| Planner, 500 ms | Greedy, 240 ms | 2.0% [0.0–5.0%], 4-0-196 | 31.0% [23.0–40.0%], 52-20-128 |
| Planner, 500 ms | Random routes, 0 ms | 97.0% [93.0–100.0%], 194-0-6 | 99.0% [97.0–100.0%], 198-0-2 |
| Planner, 240 ms | Greedy, 240 ms | 63.5% [54.5–72.5%], 114-26-60 | 55.5% [46.5–64.5%], 98-26-76 |
| Planner, 100 ms | Greedy, 100 ms | 62.0% [54.0–70.5%], 100-48-52 | 57.5% [49.5–66.0%], 98-34-68 |
| Planner, 0 ms | Planner, 100 ms | 51.5% [44.0–58.5%], 60-86-54 | 52.0% [44.5–59.5%], 62-84-54 |
| Planner, 100 ms | Planner, 240 ms | 78.0% [70.0–85.5%], 148-16-36 | 59.5% [51.0–67.5%], 94-50-56 |
| Planner, 240 ms | Planner, 500 ms | 98.0% [95.0–100.0%], 196-0-4 | 80.0% [72.0–87.0%], 154-12-34 |
| Greedy, 100 ms | Greedy, 240 ms | 78.0% [69.5–85.5%], 150-12-38 | 57.0% [48.5–65.0%], 84-60-56 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥97.0%], 200-0-0 | 93.0% [88.0–98.0%], 186-0-14 |

## Speed vs judgement summary

| Measure | micro-slow | micro-slowqueue |
| --- | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 10 [-42, 60] | 14 [-38, 67] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 220 [147, 308] | 67 [7, 127] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 96 [31, 168] | 38 [-24, 104] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥607] | 920 [≥607] |
| Cyan (southern start) score | 50.0% | 50.0% |
| Draws | 3.5% | 5.1% |
| Unfinished at the harness budget | 0 | 0 |
| Ended by 58/64 dominance | 28.4% | 19.5% |
| Ended before half time | 10.0% | 6.6% |
| Mean game length (s) | 106.5 | 111.1 |
| Mean winning margin (squares) | 32.4 | 27.9 |
| Win rate of the 100 ms planner against the 240 ms planner | 74.0% | 47.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 18.0% | 28.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 0.0 vs 35.1 | 0.0 vs 1.6 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 170.4 vs 116.5 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 8.4% (1120 of 13256) | 11.4% (1542 of 13528) |
| Decided games with a cut, lost by the side cut first | n/a | n/a |

## Paired changes against micro-slow (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slowqueue |
| --- | --- | ---: |
| Planner, 100 ms | Planner, 240 ms | −18.5 pts [−28.5, −9.0] |
| Planner, 0 ms | Planner, 100 ms | +0.5 pts [−9.0, +9.0] |
| Planner, 240 ms | Greedy, 240 ms | −8.0 pts [−19.0, +2.0] |
| Planner, 100 ms | Greedy, 100 ms | −4.5 pts [−15.5, +6.5] |
| Greedy, 240 ms | Random routes, 240 ms | +0.0 pts [+0.0, +0.0] |
