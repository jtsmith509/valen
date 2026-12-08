# Skill vs speed: beginner boards, 120 ms per square

18,200 games, 100 seeds per pairing, every seed played with sides swapped. Runtime 44 s on 4 threads. Ruleset micro@0.1.0.

## Overall score against the whole field

| Competitor | Score | ± 95% | Elo vs field |
| --- | ---: | ---: | ---: |
| planner (3 segments ahead), instant (0 ms) | 95.8% | 0.7% | 544 |
| greedy (next segment only), instant (0 ms) | 92.1% | 1.0% | 427 |
| planner, human (240 ms), queues turns ahead | 82.8% | 1.4% | 273 |
| greedy, human (240 ms), queues turns ahead | 80.7% | 1.5% | 249 |
| planner (3 segments ahead), fast (100 ms) | 67.4% | 1.8% | 126 |
| greedy (next segment only), fast (100 ms) | 65.1% | 1.8% | 108 |
| planner (3 segments ahead), human (240 ms) | 50.9% | 1.9% | 6 |
| greedy (next segment only), human (240 ms) | 49.6% | 1.9% | -3 |
| planner (3 segments ahead), slow (500 ms) | 35.5% | 1.8% | -104 |
| greedy (next segment only), slow (500 ms) | 32.9% | 1.8% | -123 |
| random routes, instant (0 ms) | 18.3% | 1.5% | -260 |
| random routes, fast (100 ms) | 14.7% | 1.3% | -305 |
| random routes, human (240 ms) | 10.0% | 1.1% | -382 |
| random routes, slow (500 ms) | 4.2% | 0.8% | -545 |

## Score vs the field by decision quality (rows) and reaction delay (columns)

| | instant (0 ms) | fast (100 ms) | human (240 ms) | slow (500 ms) |
| --- | ---: | ---: | ---: | ---: |
| random routes | 18.3% | 14.7% | 10.0% | 4.2% |
| greedy (next segment only) | 92.1% | 65.1% | 49.6% | 32.9% |
| planner (3 segments ahead) | 95.8% | 67.4% | 50.9% | 35.5% |

## Key head-to-heads (score of the first competitor)

| First | Second | Score | W-D-L | Mean square margin |
| --- | --- | ---: | ---: | ---: |
| planner (3 segments ahead), slow (500 ms) | greedy (next segment only), instant (0 ms) | 0.5% ± 1.0% | 1-0-199 | -53.6 |
| planner (3 segments ahead), slow (500 ms) | random routes, instant (0 ms) | 95.8% ± 2.8% | 191-1-8 | 28.1 |
| greedy (next segment only), slow (500 ms) | random routes, instant (0 ms) | 95.3% ± 2.8% | 189-3-8 | 27.6 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), instant (0 ms) | 0.0% ± 0.0% | 0-0-200 | -56.0 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), human (240 ms) | 59.8% ± 4.9% | 74-91-35 | 1.8 |
| greedy (next segment only), human (240 ms) | random routes, human (240 ms) | 100.0% ± 0.0% | 200-0-0 | 54.4 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), slow (500 ms) | 100.0% ± 0.0% | 200-0-0 | 54.6 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), human (240 ms) | 100.0% ± 0.0% | 200-0-0 | 54.7 |
| greedy (next segment only), instant (0 ms) | greedy (next segment only), slow (500 ms) | 100.0% ± 0.0% | 200-0-0 | 54.1 |
| random routes, instant (0 ms) | random routes, slow (500 ms) | 89.5% ± 4.1% | 177-4-19 | 23.8 |
| planner, human (240 ms), queues turns ahead | planner (3 segments ahead), human (240 ms) | 98.5% ± 1.7% | 197-0-3 | 46.3 |
| planner, human (240 ms), queues turns ahead | planner (3 segments ahead), instant (0 ms) | 8.3% ± 3.8% | 16-1-183 | -7.1 |
| planner, human (240 ms), queues turns ahead | greedy (next segment only), instant (0 ms) | 24.0% ± 5.8% | 44-8-148 | -6.4 |
| greedy, human (240 ms), queues turns ahead | greedy (next segment only), instant (0 ms) | 13.3% ± 4.7% | 26-1-173 | -9.0 |
| planner, human (240 ms), queues turns ahead | greedy, human (240 ms), queues turns ahead | 58.3% ± 5.1% | 74-85-41 | 0.8 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), fast (100 ms) | 0.5% ± 1.0% | 1-0-199 | -50.7 |
| planner (3 segments ahead), fast (100 ms) | greedy (next segment only), instant (0 ms) | 0.0% ± 0.0% | 0-0-200 | -54.1 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), fast (100 ms) | 100.0% ± 0.0% | 200-0-0 | 54.9 |
| planner (3 segments ahead), fast (100 ms) | planner (3 segments ahead), human (240 ms) | 100.0% ± 0.0% | 200-0-0 | 51.0 |
| planner, human (240 ms), queues turns ahead | greedy (next segment only), fast (100 ms) | 95.0% ± 2.9% | 189-2-9 | 34.3 |

## Other measurements

- Cyan (southern start) score across all games: 50.0% (50% = no side advantage).
- Draws: 2.9% of games.
- Decided by 58/64 dominance: 59.5% of games.

