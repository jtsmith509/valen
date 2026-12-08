# Skill vs speed: advanced boards, 240 ms per square

18,200 games, 100 seeds per pairing, every seed played with sides swapped. Runtime 14 s on 4 threads. Ruleset micro-experimental@traversal-12.

## Overall score against the whole field

| Competitor | Score | ± 95% | Elo vs field |
| --- | ---: | ---: | ---: |
| planner (3 segments ahead), instant (0 ms) | 94.0% | 0.9% | 477 |
| greedy (next segment only), instant (0 ms) | 90.3% | 1.1% | 387 |
| planner, human (240 ms), queues turns ahead | 86.5% | 1.3% | 323 |
| greedy, human (240 ms), queues turns ahead | 81.5% | 1.5% | 258 |
| planner (3 segments ahead), fast (100 ms) | 67.4% | 1.8% | 126 |
| greedy (next segment only), fast (100 ms) | 64.5% | 1.8% | 103 |
| planner (3 segments ahead), human (240 ms) | 51.3% | 1.9% | 9 |
| greedy (next segment only), human (240 ms) | 49.0% | 1.9% | -7 |
| planner (3 segments ahead), slow (500 ms) | 35.8% | 1.8% | -101 |
| greedy (next segment only), slow (500 ms) | 33.2% | 1.8% | -122 |
| random routes, instant (0 ms) | 17.0% | 1.4% | -275 |
| random routes, fast (100 ms) | 13.7% | 1.3% | -320 |
| random routes, human (240 ms) | 10.0% | 1.1% | -382 |
| random routes, slow (500 ms) | 5.7% | 0.9% | -486 |

## Score vs the field by decision quality (rows) and reaction delay (columns)

| | instant (0 ms) | fast (100 ms) | human (240 ms) | slow (500 ms) |
| --- | ---: | ---: | ---: | ---: |
| random routes | 17.0% | 13.7% | 10.0% | 5.7% |
| greedy (next segment only) | 90.3% | 64.5% | 49.0% | 33.2% |
| planner (3 segments ahead) | 94.0% | 67.4% | 51.3% | 35.8% |

## Key head-to-heads (score of the first competitor)

| First | Second | Score | W-D-L | Mean square margin |
| --- | --- | ---: | ---: | ---: |
| planner (3 segments ahead), slow (500 ms) | greedy (next segment only), instant (0 ms) | 0.0% ± 0.0% | 0-0-200 | -56.2 |
| planner (3 segments ahead), slow (500 ms) | random routes, instant (0 ms) | 99.3% ± 1.1% | 198-1-1 | 35.8 |
| greedy (next segment only), slow (500 ms) | random routes, instant (0 ms) | 98.0% ± 1.9% | 196-0-4 | 36.2 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), instant (0 ms) | 0.0% ± 0.0% | 0-0-200 | -54.1 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), human (240 ms) | 64.8% ± 6.0% | 114-31-55 | 4.0 |
| greedy (next segment only), human (240 ms) | random routes, human (240 ms) | 100.0% ± 0.0% | 200-0-0 | 53.4 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), slow (500 ms) | 100.0% ± 0.0% | 200-0-0 | 56.8 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), human (240 ms) | 100.0% ± 0.0% | 200-0-0 | 54.7 |
| greedy (next segment only), instant (0 ms) | greedy (next segment only), slow (500 ms) | 100.0% ± 0.0% | 200-0-0 | 56.7 |
| random routes, instant (0 ms) | random routes, slow (500 ms) | 86.0% ± 4.7% | 170-4-26 | 18.8 |
| planner, human (240 ms), queues turns ahead | planner (3 segments ahead), human (240 ms) | 99.5% ± 1.0% | 199-0-1 | 47.8 |
| planner, human (240 ms), queues turns ahead | planner (3 segments ahead), instant (0 ms) | 19.8% ± 5.5% | 38-3-159 | -4.3 |
| planner, human (240 ms), queues turns ahead | greedy (next segment only), instant (0 ms) | 44.8% ± 6.7% | 84-11-105 | -1.9 |
| greedy, human (240 ms), queues turns ahead | greedy (next segment only), instant (0 ms) | 21.3% ± 5.6% | 40-5-155 | -7.9 |
| planner, human (240 ms), queues turns ahead | greedy, human (240 ms), queues turns ahead | 67.5% ± 5.2% | 104-62-34 | 4.8 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), fast (100 ms) | 0.3% ± 0.5% | 0-1-199 | -46.1 |
| planner (3 segments ahead), fast (100 ms) | greedy (next segment only), instant (0 ms) | 0.0% ± 0.0% | 0-0-200 | -47.0 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), fast (100 ms) | 99.8% ± 0.5% | 199-1-0 | 48.4 |
| planner (3 segments ahead), fast (100 ms) | planner (3 segments ahead), human (240 ms) | 99.5% ± 1.0% | 199-0-1 | 48.8 |
| planner, human (240 ms), queues turns ahead | greedy (next segment only), fast (100 ms) | 97.0% ± 2.4% | 194-0-6 | 34.0 |

## Other measurements

- Cyan (southern start) score across all games: 50.0% (50% = no side advantage).
- Draws: 1.5% of games.
- Decided by 58/64 dominance: 61.6% of games.

