# Junction rule experiment: advanced boards

70,200 games (150 seeds per pairing per ruleset, sides swapped). Rulesets: micro@0.1.0 vs micro-straight@0.1.0 vs micro-slow@sim-only. Runtime 127 s.

All competitors plan their next turn while sliding; the decision lands after their reaction delay.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 42.1% | 39.6% | 6.9% | 1.9% |
| Greedy | 88.4% | 82.2% | 53.9% | 23.6% |
| Planner | 93.6% | 85.5% | 57.8% | 26.4% |
| Planner, 240 ms, never plans ahead | | | 48.0% | |

## Score vs the field: Valen Micro, keep straight at junctions (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 45.7% | 44.6% | 19.8% | 9.8% |
| Greedy | 88.6% | 81.0% | 46.5% | 23.2% |
| Planner | 93.4% | 84.6% | 48.2% | 25.3% |
| Planner, 240 ms, never plans ahead | | | 39.5% | |

## Score vs the field: Valen Micro, 240 ms per square (sim only)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 27.3% | 25.6% | 8.1% | 2.1% |
| Greedy | 87.8% | 81.8% | 60.8% | 30.3% |
| Planner | 93.1% | 85.3% | 63.6% | 34.7% |
| Planner, 240 ms, never plans ahead | | | 49.6% | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-straight | micro-slow |
| --- | --- | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% ± 0.0% | 1.3% ± 1.2% | 1.7% ± 1.5% |
| Planner, 240 ms | Greedy, 0 ms | 0.0% ± 0.0% | 0.8% ± 1.0% | 1.8% ± 1.4% |
| Planner, 500 ms | Greedy, 240 ms | 0.3% ± 0.7% | 12.3% ± 3.5% | 0.3% ± 0.7% |
| Planner, 500 ms | Random routes, 0 ms | 26.0% ± 4.9% | 27.5% ± 5.0% | 69.2% ± 5.1% |
| Planner, 240 ms | Greedy, 240 ms | 66.2% ± 4.6% | 53.5% ± 4.2% | 65.7% ± 4.7% |
| Planner, 100 ms | Greedy, 100 ms | 64.7% ± 4.5% | 63.8% ± 4.5% | 64.3% ± 4.6% |
| Planner, 0 ms | Planner, 100 ms | 84.2% ± 4.0% | 81.7% ± 4.2% | 79.0% ± 4.5% |
| Planner, 100 ms | Planner, 240 ms | 100.0% ± 0.0% | 98.2% ± 1.4% | 98.0% ± 1.6% |
| Planner, 240 ms | Planner, 500 ms | 100.0% ± 0.0% | 89.0% ± 3.2% | 100.0% ± 0.0% |
| Greedy, 100 ms | Greedy, 240 ms | 99.8% ± 0.3% | 97.7% ± 1.6% | 96.5% ± 2.0% |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 81.5% ± 3.7% | 63.0% ± 3.6% | 97.3% ± 1.8% |

## Speed vs judgement summary

| Measure | micro | micro-straight | micro-slow |
| --- | ---: | ---: | ---: |
| Elo value of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 | 691 | 676 |
| Elo value of better judgement (planner vs greedy, both 240 ms) | 117 | 24 | 113 |
| Elo value of route sense (greedy vs random, both 240 ms) | 920 | 286 | 920 |
| Cyan (southern start) score | 49.8% | 50.1% | 49.9% |
| Draws | 2.6% | 6.0% | 2.0% |
| Ended by 58/64 dominance | 57.4% | 26.2% | 46.1% |
| Mean game length (s) | 74.9 | 101.5 | 93.6 |
| Mean winning margin (squares) | 41.7 | 29.6 | 39.1 |
| Upsets: 240 ms planner beats 100 ms planner | 0.0% | 1.8% | 2.0% |

