# Skill vs speed: expert boards, 120 ms per square

18,200 games, 100 seeds per pairing, every seed played with sides swapped. Runtime 38 s on 4 threads. Ruleset micro@0.1.0.

## Overall score against the whole field

| Competitor | Score | ± 95% | Elo vs field |
| --- | ---: | ---: | ---: |
| planner (3 segments ahead), instant (0 ms) | 94.6% | 0.8% | 497 |
| greedy (next segment only), instant (0 ms) | 92.5% | 1.0% | 437 |
| planner, human (240 ms), queues turns ahead | 85.6% | 1.3% | 309 |
| greedy, human (240 ms), queues turns ahead | 81.1% | 1.5% | 253 |
| planner (3 segments ahead), fast (100 ms) | 66.6% | 1.8% | 120 |
| greedy (next segment only), fast (100 ms) | 64.2% | 1.8% | 102 |
| planner (3 segments ahead), human (240 ms) | 50.6% | 1.9% | 4 |
| greedy (next segment only), human (240 ms) | 49.3% | 1.9% | -5 |
| planner (3 segments ahead), slow (500 ms) | 34.2% | 1.8% | -114 |
| greedy (next segment only), slow (500 ms) | 31.9% | 1.8% | -131 |
| random routes, instant (0 ms) | 23.4% | 1.6% | -206 |
| random routes, fast (100 ms) | 14.7% | 1.4% | -305 |
| random routes, human (240 ms) | 9.3% | 1.1% | -397 |
| random routes, slow (500 ms) | 2.1% | 0.5% | -669 |

## Score vs the field by decision quality (rows) and reaction delay (columns)

| | instant (0 ms) | fast (100 ms) | human (240 ms) | slow (500 ms) |
| --- | ---: | ---: | ---: | ---: |
| random routes | 23.4% | 14.7% | 9.3% | 2.1% |
| greedy (next segment only) | 92.5% | 64.2% | 49.3% | 31.9% |
| planner (3 segments ahead) | 94.6% | 66.6% | 50.6% | 34.2% |

## Key head-to-heads (score of the first competitor)

| First | Second | Score | W-D-L | Mean square margin |
| --- | --- | ---: | ---: | ---: |
| planner (3 segments ahead), slow (500 ms) | greedy (next segment only), instant (0 ms) | 0.0% ± 0.0% | 0-0-200 | -58.6 |
| planner (3 segments ahead), slow (500 ms) | random routes, instant (0 ms) | 82.8% ± 5.0% | 161-9-30 | 14.6 |
| greedy (next segment only), slow (500 ms) | random routes, instant (0 ms) | 77.5% ± 5.5% | 149-12-39 | 11.2 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), instant (0 ms) | 0.0% ± 0.0% | 0-0-200 | -58.0 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), human (240 ms) | 57.0% ± 6.2% | 96-36-68 | 2.9 |
| greedy (next segment only), human (240 ms) | random routes, human (240 ms) | 100.0% ± 0.0% | 200-0-0 | 54.6 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), slow (500 ms) | 100.0% ± 0.0% | 200-0-0 | 58.5 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), human (240 ms) | 100.0% ± 0.0% | 200-0-0 | 58.1 |
| greedy (next segment only), instant (0 ms) | greedy (next segment only), slow (500 ms) | 100.0% ± 0.0% | 200-0-0 | 58.6 |
| random routes, instant (0 ms) | random routes, slow (500 ms) | 98.5% ± 1.7% | 197-0-3 | 35.3 |
| planner, human (240 ms), queues turns ahead | planner (3 segments ahead), human (240 ms) | 100.0% ± 0.0% | 200-0-0 | 54.5 |
| planner, human (240 ms), queues turns ahead | planner (3 segments ahead), instant (0 ms) | 18.0% ± 5.2% | 34-4-162 | -8.5 |
| planner, human (240 ms), queues turns ahead | greedy (next segment only), instant (0 ms) | 28.2% ± 6.1% | 52-9-139 | -7.6 |
| greedy, human (240 ms), queues turns ahead | greedy (next segment only), instant (0 ms) | 12.3% ± 4.5% | 23-3-174 | -15.1 |
| planner, human (240 ms), queues turns ahead | greedy, human (240 ms), queues turns ahead | 66.8% ± 5.7% | 112-43-45 | 5.4 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), fast (100 ms) | 0.5% ± 1.0% | 1-0-199 | -55.1 |
| planner (3 segments ahead), fast (100 ms) | greedy (next segment only), instant (0 ms) | 0.0% ± 0.0% | 0-0-200 | -55.8 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), fast (100 ms) | 99.8% ± 0.5% | 199-1-0 | 55.6 |
| planner (3 segments ahead), fast (100 ms) | planner (3 segments ahead), human (240 ms) | 99.5% ± 1.0% | 199-0-1 | 55.6 |
| planner, human (240 ms), queues turns ahead | greedy (next segment only), fast (100 ms) | 100.0% ± 0.0% | 200-0-0 | 53.8 |

## Other measurements

- Cyan (southern start) score across all games: 50.1% (50% = no side advantage).
- Draws: 1.4% of games.
- Decided by 58/64 dominance: 71.2% of games.

