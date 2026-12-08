# Junction rule experiment: beginner boards

18,720 games (60 seeds per pairing per ruleset, sides swapped). Rulesets: micro@0.1.0 vs micro-straight@0.1.0. Runtime 37 s.

All competitors plan their next turn while sliding; the decision lands after their reaction delay.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 35.8% | 34.8% | 7.6% | 2.0% |
| Greedy | 89.4% | 81.1% | 56.7% | 25.3% |
| Planner | 94.4% | 83.7% | 60.5% | 29.4% |
| Planner, 240 ms, never plans ahead | | | 49.3% | |

## Score vs the field: Valen Micro, keep straight at junctions (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 44.7% | 41.9% | 20.9% | 12.7% |
| Greedy | 88.8% | 80.2% | 46.4% | 26.7% |
| Planner | 93.1% | 83.0% | 46.7% | 26.3% |
| Planner, 240 ms, never plans ahead | | | 38.6% | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-straight |
| --- | --- | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% ± 0.0% | 0.8% ± 1.6% |
| Planner, 240 ms | Greedy, 0 ms | 2.1% ± 2.4% | 3.3% ± 3.2% |
| Planner, 500 ms | Greedy, 240 ms | 0.8% ± 1.6% | 15.8% ± 5.6% |
| Planner, 500 ms | Random routes, 0 ms | 39.2% ± 8.5% | 27.9% ± 7.8% |
| Planner, 240 ms | Greedy, 240 ms | 63.3% ± 6.6% | 47.9% ± 5.8% |
| Planner, 100 ms | Greedy, 100 ms | 63.7% ± 6.7% | 57.5% ± 6.6% |
| Planner, 0 ms | Planner, 100 ms | 92.1% ± 4.6% | 89.2% ± 5.3% |
| Planner, 100 ms | Planner, 240 ms | 98.3% ± 2.3% | 98.8% ± 1.8% |
| Planner, 240 ms | Planner, 500 ms | 100.0% ± 0.0% | 86.3% ± 5.4% |
| Greedy, 100 ms | Greedy, 240 ms | 99.6% ± 0.8% | 98.8% ± 1.8% |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 88.8% ± 4.6% | 60.0% ± 6.0% |

## Speed vs judgement summary

| Measure | micro | micro-straight |
| --- | ---: | ---: |
| Elo value of 140 ms faster reflexes (planner 100 vs 240 ms) | 708 | 759 |
| Elo value of better judgement (planner vs greedy, both 240 ms) | 95 | -14 |
| Elo value of route sense (greedy vs random, both 240 ms) | 830 | 264 |
| Cyan (southern start) score | 50.0% | 50.0% |
| Draws | 3.2% | 7.3% |
| Ended by 58/64 dominance | 46.4% | 20.5% |
| Mean game length (s) | 85.6 | 106.4 |
| Mean winning margin (squares) | 39.4 | 28.5 |
| Upsets: 240 ms planner beats 100 ms planner | 1.7% | 1.2% |

