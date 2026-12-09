# Ruleset comparison: beginner boards

12,480 games (40 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro-slow@0.1.0 vs micro-slowqueue@0.1.0. Runtime 47 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Each decision's latency varies: an extra 0–60 ms, uniformly at random. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 14.3% [12.0–16.5%] | 13.1% [10.8–15.4%] | 15.1% [12.5–18.0%] | 10.1% [8.0–12.3%] |
| Greedy | 81.9% [78.8–84.8%] | 78.2% [75.9–80.5%] | 67.1% [64.4–70.0%] | 46.0% [43.3–48.8%] |
| Planner | 87.2% [84.8–89.6%] | 83.0% [80.1–86.0%] | 69.2% [66.4–72.1%] | 50.0% [47.6–52.5%] |
| Planner, 240 ms, never plans ahead | | | 34.8% [33.6–36.1%] | |

## Score vs the field: Slower pieces and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 15.9% [13.8–18.1%] | 13.6% [11.6–15.7%] | 15.4% [12.8–18.0%] | 12.0% [9.3–15.2%] |
| Greedy | 74.6% [70.1–78.9%] | 68.5% [64.7–72.5%] | 63.3% [59.6–66.8%] | 52.8% [49.0–56.8%] |
| Planner | 78.0% [73.9–82.4%] | 77.7% [74.2–81.3%] | 71.9% [68.9–74.9%] | 64.8% [60.2–69.8%] |
| Planner, 240 ms, never plans ahead | | | 41.4% [36.9–46.8%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro-slow | micro-slowqueue |
| --- | --- | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 38.8% [26.3–52.5%], 24-14-42 | 63.7% [50.0–76.3%], 44-14-22 |
| Planner, 240 ms | Greedy, 0 ms | 22.5% [11.3–33.8%], 14-8-58 | 51.2% [36.3–66.3%], 36-10-34 |
| Planner, 500 ms | Greedy, 240 ms | 7.5% [1.3–15.0%], 4-4-72 | 45.0% [31.3–58.8%], 34-4-42 |
| Planner, 500 ms | Random routes, 0 ms | 97.5% [92.5–100.0%], 78-0-2 | 95.0% [87.5–100.0%], 76-0-4 |
| Planner, 240 ms | Greedy, 240 ms | 56.3% [42.5–70.0%], 36-18-26 | 60.0% [46.3–72.5%], 42-12-26 |
| Planner, 100 ms | Greedy, 100 ms | 66.3% [55.0–77.5%], 38-30-12 | 58.8% [46.3–71.3%], 36-22-22 |
| Planner, 0 ms | Planner, 100 ms | 60.0% [50.0–68.8%], 24-48-8 | 50.0% [38.8–61.3%], 22-36-22 |
| Planner, 100 ms | Planner, 240 ms | 81.3% [70.0–91.3%], 60-10-10 | 72.5% [61.3–83.8%], 48-20-12 |
| Planner, 240 ms | Planner, 500 ms | 92.5% [85.0–100.0%], 74-0-6 | 72.5% [58.8–85.0%], 56-4-20 |
| Greedy, 100 ms | Greedy, 240 ms | 87.5% [77.5–95.0%], 66-8-6 | 65.0% [52.5–77.5%], 42-20-18 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 97.5% [92.5–100.0%], 78-0-2 | 88.8% [78.8–97.5%], 70-2-8 |

## Speed vs judgement summary

| Measure | micro-slow | micro-slowqueue |
| --- | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 70 [0, 137] | 0 [-80, 80] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 255 [147, 407] | 168 [80, 285] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 44 [-53, 147] | 70 [-26, 168] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 920 [≥444] | 470 [319, 920] |
| Cyan (southern start) score | 50.0% | 50.0% |
| Draws | 5.1% | 6.4% |
| Unfinished at the harness budget | 0 | 0 |
| Ended by 58/64 dominance | 19.7% | 13.9% |
| Ended before half time | 7.3% | 3.5% |
| Mean game length (s) | 110.6 | 114.2 |
| Mean winning margin (squares) | 27.6 | 23.8 |
| Win rate of the 100 ms planner against the 240 ms planner | 75.0% | 60.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 12.5% | 15.0% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 0.0 vs 18.6 | 0.0 vs 0.8 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 116.7 vs 93.1 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 9.0% (478 of 5336) | 12.2% (670 of 5484) |
| Decided games with a cut, lost by the side cut first | n/a | n/a |

## Paired changes against micro-slow (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-slowqueue |
| --- | --- | ---: |
| Planner, 100 ms | Planner, 240 ms | −8.8 pts [−22.5, +6.3] |
| Planner, 0 ms | Planner, 100 ms | −10.0 pts [−18.8, −1.3] |
| Planner, 240 ms | Greedy, 240 ms | +3.8 pts [−15.0, +23.8] |
| Planner, 100 ms | Greedy, 100 ms | −7.5 pts [−23.8, +8.8] |
| Greedy, 240 ms | Random routes, 240 ms | −6.3 pts [−13.8, +0.0] |
