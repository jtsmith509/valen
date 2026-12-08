# Junction rule experiment: expert boards

18,720 games (60 seeds per pairing per ruleset, sides swapped). Rulesets: micro@0.1.0 vs micro-straight@0.1.0. Runtime 33 s.

All competitors plan their next turn while sliding; the decision lands after their reaction delay.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 46.5% | 43.3% | 6.9% | 1.4% |
| Greedy | 88.1% | 82.7% | 50.7% | 22.1% |
| Planner | 93.2% | 85.8% | 55.8% | 23.9% |
| Planner, 240 ms, never plans ahead | | | 49.7% | |

## Score vs the field: Valen Micro, keep straight at junctions (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 49.1% | 47.4% | 19.1% | 11.9% |
| Greedy | 87.2% | 82.1% | 42.7% | 23.5% |
| Planner | 92.2% | 86.7% | 43.4% | 23.9% |
| Planner, 240 ms, never plans ahead | | | 40.8% | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-straight |
| --- | --- | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 0.0% ± 0.0% | 0.8% ± 1.6% |
| Planner, 240 ms | Greedy, 0 ms | 0.0% ± 0.0% | 1.3% ± 1.8% |
| Planner, 500 ms | Greedy, 240 ms | 0.0% ± 0.0% | 20.8% ± 6.9% |
| Planner, 500 ms | Random routes, 0 ms | 11.3% ± 5.5% | 19.2% ± 6.9% |
| Planner, 240 ms | Greedy, 240 ms | 65.4% ± 7.7% | 53.3% ± 7.0% |
| Planner, 100 ms | Greedy, 100 ms | 58.8% ± 8.1% | 62.1% ± 7.9% |
| Planner, 0 ms | Planner, 100 ms | 72.1% ± 7.9% | 70.0% ± 8.2% |
| Planner, 100 ms | Planner, 240 ms | 100.0% ± 0.0% | 99.2% ± 1.6% |
| Planner, 240 ms | Planner, 500 ms | 100.0% ± 0.0% | 83.8% ± 6.3% |
| Greedy, 100 ms | Greedy, 240 ms | 100.0% ± 0.0% | 99.2% ± 1.6% |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 72.9% ± 7.6% | 54.2% ± 6.3% |

## Speed vs judgement summary

| Measure | micro | micro-straight |
| --- | ---: | ---: |
| Elo value of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 | 830 |
| Elo value of better judgement (planner vs greedy, both 240 ms) | 111 | 23 |
| Elo value of route sense (greedy vs random, both 240 ms) | 920 | 260 |
| Cyan (southern start) score | 49.8% | 49.7% |
| Draws | 1.8% | 5.3% |
| Ended by 58/64 dominance | 62.6% | 31.2% |
| Mean game length (s) | 68.5 | 96.1 |
| Mean winning margin (squares) | 42.9 | 31.1 |
| Upsets: 240 ms planner beats 100 ms planner | 0.0% | 0.8% |

