# Skill vs speed: advanced boards, 120 ms per square

36,400 games, 200 seeds per pairing, every seed played with sides swapped. Runtime 81 s on 4 threads. Ruleset micro@0.1.0.

## Overall score against the whole field

| Competitor | Score | ± 95% | Elo vs field |
| --- | ---: | ---: | ---: |
| planner (3 segments ahead), instant (0 ms) | 95.0% | 0.6% | 510 |
| greedy (next segment only), instant (0 ms) | 91.5% | 0.7% | 413 |
| planner, human (240 ms), queues turns ahead | 85.8% | 0.9% | 313 |
| greedy, human (240 ms), queues turns ahead | 81.2% | 1.0% | 254 |
| planner (3 segments ahead), fast (100 ms) | 66.8% | 1.3% | 121 |
| greedy (next segment only), fast (100 ms) | 64.2% | 1.3% | 101 |
| planner (3 segments ahead), human (240 ms) | 51.3% | 1.3% | 9 |
| greedy (next segment only), human (240 ms) | 48.7% | 1.3% | -9 |
| planner (3 segments ahead), slow (500 ms) | 34.8% | 1.3% | -109 |
| greedy (next segment only), slow (500 ms) | 32.3% | 1.3% | -128 |
| random routes, instant (0 ms) | 21.4% | 1.1% | -226 |
| random routes, fast (100 ms) | 14.2% | 0.9% | -313 |
| random routes, human (240 ms) | 9.3% | 0.8% | -396 |
| random routes, slow (500 ms) | 3.6% | 0.5% | -571 |

## Score vs the field by decision quality (rows) and reaction delay (columns)

| | instant (0 ms) | fast (100 ms) | human (240 ms) | slow (500 ms) |
| --- | ---: | ---: | ---: | ---: |
| random routes | 21.4% | 14.2% | 9.3% | 3.6% |
| greedy (next segment only) | 91.5% | 64.2% | 48.7% | 32.3% |
| planner (3 segments ahead) | 95.0% | 66.8% | 51.3% | 34.8% |

## Key head-to-heads (score of the first competitor)

| First | Second | Score | W-D-L | Mean square margin |
| --- | --- | ---: | ---: | ---: |
| planner (3 segments ahead), slow (500 ms) | greedy (next segment only), instant (0 ms) | 0.0% ± 0.0% | 0-0-400 | -56.5 |
| planner (3 segments ahead), slow (500 ms) | random routes, instant (0 ms) | 88.0% ± 3.1% | 348-8-44 | 19.0 |
| greedy (next segment only), slow (500 ms) | random routes, instant (0 ms) | 87.1% ± 3.2% | 343-11-46 | 19.4 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), instant (0 ms) | 0.0% ± 0.0% | 0-0-400 | -56.9 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), human (240 ms) | 67.3% ± 4.0% | 229-80-91 | 4.4 |
| greedy (next segment only), human (240 ms) | random routes, human (240 ms) | 100.0% ± 0.0% | 400-0-0 | 54.5 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), slow (500 ms) | 100.0% ± 0.0% | 400-0-0 | 57.5 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), human (240 ms) | 100.0% ± 0.0% | 400-0-0 | 56.9 |
| greedy (next segment only), instant (0 ms) | greedy (next segment only), slow (500 ms) | 100.0% ± 0.0% | 400-0-0 | 57.3 |
| random routes, instant (0 ms) | random routes, slow (500 ms) | 94.8% ± 2.1% | 377-4-19 | 31.4 |
| planner, human (240 ms), queues turns ahead | planner (3 segments ahead), human (240 ms) | 100.0% ± 0.0% | 400-0-0 | 53.1 |
| planner, human (240 ms), queues turns ahead | planner (3 segments ahead), instant (0 ms) | 14.2% ± 3.4% | 56-2-342 | -7.1 |
| planner, human (240 ms), queues turns ahead | greedy (next segment only), instant (0 ms) | 35.1% ± 4.6% | 135-11-254 | -5.5 |
| greedy, human (240 ms), queues turns ahead | greedy (next segment only), instant (0 ms) | 14.1% ± 3.4% | 54-5-341 | -11.5 |
| planner, human (240 ms), queues turns ahead | greedy, human (240 ms), queues turns ahead | 67.5% ± 3.8% | 213-114-73 | 4.3 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), fast (100 ms) | 0.0% ± 0.0% | 0-0-400 | -52.2 |
| planner (3 segments ahead), fast (100 ms) | greedy (next segment only), instant (0 ms) | 0.0% ± 0.0% | 0-0-400 | -55.0 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), fast (100 ms) | 100.0% ± 0.0% | 400-0-0 | 55.1 |
| planner (3 segments ahead), fast (100 ms) | planner (3 segments ahead), human (240 ms) | 100.0% ± 0.0% | 400-0-0 | 53.8 |
| planner, human (240 ms), queues turns ahead | greedy (next segment only), fast (100 ms) | 99.5% ± 0.7% | 398-0-2 | 48.0 |

## Other measurements

- Cyan (southern start) score across all games: 50.1% (50% = no side advantage).
- Draws: 1.5% of games.
- Decided by 58/64 dominance: 66.7% of games.

