# Ruleset comparison: advanced boards

117,000 games (150 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-fortify@0.1.0 vs micro-shield@0.1.0 vs micro-slowraid@0.1.0 vs micro-antisnowball@0.1.0. Runtime 377 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is decided after the first has been sent (one decision at a time). Latencies are fixed. Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.2% [26.6–29.9%] | 25.8% [24.2–27.4%] | 15.2% [14.0–16.4%] | 2.7% [2.0–3.5%] |
| Greedy | 88.3% [87.1–89.6%] | 80.9% [79.9–81.9%] | 61.6% [60.8–62.4%] | 31.1% [29.5–32.7%] |
| Planner | 93.5% [92.3–94.6%] | 85.5% [84.3–86.5%] | 64.0% [63.2–64.8%] | 35.1% [33.6–36.5%] |
| Planner, 240 ms, never plans ahead | | | 38.2% [36.8–39.5%] | |

## Score vs the field: Fortified squares (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 38.6% [37.1–40.1%] | 36.3% [34.8–37.8%] | 19.8% [18.6–21.2%] | 0.7% [0.4–1.2%] |
| Greedy | 88.1% [86.9–89.3%] | 82.7% [81.6–83.8%] | 62.1% [61.1–63.0%] | 21.7% [20.4–23.1%] |
| Planner | 91.2% [90.1–92.3%] | 86.3% [85.1–87.4%] | 62.9% [62.1–63.8%] | 21.2% [20.0–22.6%] |
| Planner, 240 ms, never plans ahead | | | 38.4% [37.2–39.6%] | |

## Score vs the field: Fresh-claim shield (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 26.1% [24.8–27.4%] | 25.4% [23.7–27.0%] | 15.4% [14.2–16.5%] | 2.8% [2.0–3.6%] |
| Greedy | 86.4% [85.2–87.7%] | 81.2% [80.1–82.4%] | 61.5% [60.6–62.4%] | 31.6% [30.1–33.3%] |
| Planner | 92.4% [91.2–93.5%] | 85.7% [84.6–86.8%] | 65.7% [64.9–66.5%] | 35.8% [34.3–37.4%] |
| Planner, 240 ms, never plans ahead | | | 40.0% [38.6–41.3%] | |

## Score vs the field: Slower on enemy ground (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 25.4% [23.8–26.9%] | 23.7% [22.1–25.4%] | 13.8% [12.8–14.9%] | 3.4% [2.7–4.2%] |
| Greedy | 86.4% [85.1–87.8%] | 82.4% [81.3–83.6%] | 61.5% [60.8–62.2%] | 35.5% [34.1–36.9%] |
| Planner | 91.1% [89.9–92.2%] | 87.5% [86.3–88.7%] | 65.4% [64.6–66.3%] | 40.5% [39.1–41.9%] |
| Planner, 240 ms, never plans ahead | | | 33.3% [32.0–34.6%] | |

## Score vs the field: All anti-snowball rules (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 36.6% [35.0–38.2%] | 33.8% [32.1–35.4%] | 18.0% [16.8–19.2%] | 0.5% [0.3–0.9%] |
| Greedy | 88.0% [86.7–89.2%] | 85.6% [84.4–86.9%] | 63.5% [62.6–64.4%] | 26.8% [25.0–28.6%] |
| Planner | 87.8% [86.6–89.0%] | 85.7% [84.6–86.7%] | 63.7% [62.9–64.5%] | 25.2% [23.8–26.7%] |
| Planner, 240 ms, never plans ahead | | | 34.8% [33.4–36.3%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 2.3% [0.3–4.7%], 4-6-290 | 4.3% [1.3–8.0%], 12-2-286 | 8.0% [4.3–12.3%], 20-8-272 | 7.0% [3.3–11.0%], 20-2-278 | 3.3% [1.0–6.3%], 8-4-288 |
| Planner, 240 ms | Greedy, 0 ms | 2.3% [0.7–4.7%], 4-6-290 | 2.0% [0.0–4.7%], 6-0-294 | 6.7% [3.0–10.7%], 18-4-278 | 6.7% [3.0–10.3%], 18-4-278 | 5.7% [2.3–9.7%], 16-2-282 |
| Planner, 500 ms | Greedy, 240 ms | 0.3% [0.0–1.0%], 0-2-298 | 0.0% [≤2.0%], 0-0-300 | 1.3% [0.3–2.7%], 0-8-292 | 2.0% [0.0–4.7%], 6-0-294 | 0.3% [0.0–1.0%], 0-2-298 |
| Planner, 500 ms | Random routes, 0 ms | 52.3% [44.7–60.3%], 154-6-140 | 19.0% [13.0–25.3%], 48-18-234 | 66.0% [58.7–73.0%], 188-20-92 | 70.7% [63.7–77.0%], 204-16-80 | 33.0% [25.7–40.3%], 96-6-198 |
| Planner, 240 ms | Greedy, 240 ms | 63.3% [56.7–69.7%], 154-72-74 | 51.0% [44.0–58.0%], 118-70-112 | 69.0% [62.7–75.0%], 168-78-54 | 67.3% [60.7–73.7%], 168-68-64 | 50.7% [43.0–58.7%], 140-24-136 |
| Planner, 100 ms | Greedy, 100 ms | 65.0% [58.3–71.7%], 154-82-64 | 57.7% [51.0–64.3%], 136-74-90 | 61.0% [54.3–67.7%], 144-78-78 | 65.7% [59.0–72.0%], 160-74-66 | 54.3% [47.0–62.0%], 148-30-122 |
| Planner, 0 ms | Planner, 100 ms | 82.0% [76.0–87.7%], 242-8-50 | 66.0% [58.3–73.7%], 194-8-98 | 76.0% [69.3–82.3%], 220-16-64 | 64.7% [58.3–71.0%], 152-84-64 | 57.0% [49.3–64.7%], 160-22-118 |
| Planner, 100 ms | Planner, 240 ms | 99.0% [97.3–100.0%], 296-2-2 | 97.7% [95.0–99.7%], 292-2-6 | 96.7% [93.3–99.3%], 290-0-10 | 98.7% [96.7–100.0%], 296-0-4 | 96.7% [93.7–99.0%], 288-4-8 |
| Planner, 240 ms | Planner, 500 ms | 100.0% [≥98.0%], 300-0-0 | 100.0% [≥98.0%], 300-0-0 | 100.0% [≥98.0%], 300-0-0 | 99.3% [98.0–100.0%], 298-0-2 | 100.0% [≥98.0%], 300-0-0 |
| Greedy, 100 ms | Greedy, 240 ms | 97.7% [95.0–99.7%], 292-2-6 | 97.3% [94.7–99.3%], 290-4-6 | 97.7% [95.0–99.7%], 292-2-6 | 97.0% [94.3–99.3%], 290-2-8 | 96.3% [93.3–99.0%], 286-6-8 |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [≥98.0%], 300-0-0 | 99.3% [98.0–100.0%], 298-0-2 | 98.7% [96.7–100.0%], 296-0-4 | 100.0% [≥98.0%], 300-0-0 | 100.0% [≥98.0%], 300-0-0 |

## Speed vs judgement summary

| Measure | micro | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 263 [200, 341] | 115 [58, 179] | 200 [142, 267] | 105 [58, 156] | 49 [-5, 105] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 798 [625, 920] | 649 [512, 920] | 585 [458, 869] | 748 [585, 920] | 585 [468, 798] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 95 [47, 144] | 7 [-42, 56] | 139 [90, 191] | 126 [75, 179] | 5 [-49, 61] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 869 [676, 920] | 920 [≥678] | 798 [625, 920] | 920 [≥678] | 920 [≥678] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.6% | 2.4% | 2.6% | 3.1% | 1.9% |
| Unfinished at the harness budget | 0 | 0 | 0 | 0 | 0 |
| Ended by 58/64 dominance | 41.1% | 52.8% | 21.2% | 39.1% | 47.8% |
| Ended before half time | 29.9% | 40.7% | 13.8% | 27.1% | 32.8% |
| Mean game length (s) | 90.1 | 79.5 | 105.7 | 92.7 | 86.8 |
| Mean winning margin (squares) | 36.9 | 39.7 | 31.7 | 36.2 | 37.7 |
| Win rate of the 100 ms planner against the 240 ms planner | 98.7% | 97.3% | 96.7% | 98.7% | 96.0% |
| Win rate of the 240 ms planner against the 100 ms planner (upsets) | 0.7% | 2.0% | 3.3% | 1.3% | 2.7% |
| Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner | 5.6 vs 148.6 | 10.1 vs 150.8 | 7.8 vs 179.7 | 3.8 vs 73.6 | 7.4 vs 130.3 |
| Second-slot turns queued per game, 100 ms planner vs 240 ms planner | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 | 0.0 vs 0.0 |
| Squares lost to cuts per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Squares gained by enclosure per game (both players) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Comebacks: decided games that reached half time with a leader, won by the side behind then | 10.7% (1664 of 15552) | 13.9% (1816 of 13028) | 9.9% (1910 of 19314) | 10.2% (1646 of 16076) | 14.9% (2216 of 14866) |
| Decided games with a cut, lost by the side cut first | n/a | n/a | n/a | n/a | n/a |

## Paired changes against micro (same seeds, score share of the first competitor)

Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval over seeds. An interval that excludes 0 is a change these seeds support.

| First | Second | micro-fortify | micro-shield | micro-slowraid | micro-antisnowball |
| --- | --- | ---: | ---: | ---: | ---: |
| Planner, 100 ms | Planner, 240 ms | −1.3 pts [−4.3, +1.3] | −2.3 pts [−5.3, +0.0] | −0.3 pts [−2.7, +2.0] | −2.3 pts [−5.3, +0.7] |
| Planner, 0 ms | Planner, 100 ms | −16.0 pts [−24.7, −7.0] | −6.0 pts [−12.0, −0.7] | −17.3 pts [−24.3, −9.7] | −25.0 pts [−35.0, −15.0] |
| Planner, 240 ms | Greedy, 240 ms | −12.3 pts [−22.0, −2.7] | +5.7 pts [−2.0, +14.0] | +4.0 pts [−4.7, +13.0] | −12.7 pts [−22.3, −2.3] |
| Planner, 100 ms | Greedy, 100 ms | −7.3 pts [−16.0, +1.3] | −4.0 pts [−11.7, +4.0] | +0.7 pts [−7.3, +8.7] | −10.7 pts [−20.7, −0.3] |
| Greedy, 240 ms | Random routes, 240 ms | +0.7 pts [+0.0, +2.0] | −0.3 pts [−2.3, +1.7] | +0.7 pts [+0.0, +2.0] | +0.7 pts [+0.0, +2.0] |
