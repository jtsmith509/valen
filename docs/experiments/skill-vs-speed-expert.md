# Skill vs speed: expert boards, 120 ms per square

18,200 games: 100 board seeds per pairing, each seed played with sides swapped. Runtime 21 s. Ruleset micro@0.1.0. Intervals are 95% bootstrap intervals that resample whole board seeds (a seed's two games are one unit).

## Overall score against the whole field

| Competitor | Score [95% CI, joint seed bootstrap] | Score-equivalent Elo vs field |
| --- | ---: | ---: |
| planner (3 segments ahead), instant (0 ms) | 97.0% [96.4–97.7%] | 606 [570, 654] |
| greedy (next segment only), instant (0 ms) | 95.3% [94.6–95.9%] | 522 [497, 549] |
| planner, human (240 ms), decides while sliding | 80.9% [80.0–81.8%] | 251 [241, 261] |
| greedy, human (240 ms), decides while sliding | 74.6% [73.2–75.8%] | 187 [175, 198] |
| planner (3 segments ahead), fast (100 ms) | 68.7% [67.7–69.7%] | 136 [128, 145] |
| greedy (next segment only), fast (100 ms) | 68.2% [67.0–69.4%] | 132 [123, 142] |
| planner (3 segments ahead), human (240 ms) | 51.4% [50.7–52.1%] | 10 [5, 14] |
| greedy (next segment only), human (240 ms) | 48.4% [47.8–49.0%] | -11 [-16, -7] |
| planner (3 segments ahead), slow (500 ms) | 34.2% [33.2–35.1%] | -114 [-122, -107] |
| greedy (next segment only), slow (500 ms) | 30.8% [29.8–31.8%] | -141 [-149, -132] |
| random routes, instant (0 ms) | 24.4% [23.1–25.8%] | -196 [-209, -184] |
| random routes, fast (100 ms) | 15.2% [14.1–16.3%] | -299 [-314, -284] |
| random routes, human (240 ms) | 8.3% [7.4–9.2%] | -416 [-439, -397] |
| random routes, slow (500 ms) | 2.7% [1.8–3.6%] | -623 [-690, -570] |

## Score vs the field by decision quality (rows) and reaction delay (columns)

| | instant (0 ms) | fast (100 ms) | human (240 ms) | slow (500 ms) |
| --- | ---: | ---: | ---: | ---: |
| random routes | 24.4% | 15.2% | 8.3% | 2.7% |
| greedy (next segment only) | 95.3% | 68.2% | 48.4% | 30.8% |
| planner (3 segments ahead) | 97.0% | 68.7% | 51.4% | 34.2% |

## Key head-to-heads (score of the first competitor)

| First | Second | Score [95% CI] | Score-equivalent Elo | W-D-L | Seeds | Mean square margin |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| planner (3 segments ahead), slow (500 ms) | greedy (next segment only), instant (0 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -58.9 |
| planner (3 segments ahead), slow (500 ms) | random routes, instant (0 ms) | 77.5% [69.5–85.0%] | 215 [143, 301] | 152-6-42 | 100 | 12.3 |
| greedy (next segment only), slow (500 ms) | random routes, instant (0 ms) | 70.5% [61.5–79.0%] | 151 [81, 230] | 136-10-54 | 100 | 10.9 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), instant (0 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -58.8 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), human (240 ms) | 70.5% [62.5–78.5%] | 151 [89, 225] | 126-30-44 | 100 | 5.5 |
| greedy (next segment only), human (240 ms) | random routes, human (240 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 51.8 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), slow (500 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 59.3 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), human (240 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 57.9 |
| greedy (next segment only), instant (0 ms) | greedy (next segment only), slow (500 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 59.2 |
| random routes, instant (0 ms) | random routes, slow (500 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 37.6 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), human (240 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 54.7 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), instant (0 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -53.5 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), fast (100 ms) | 94.0% [89.0–98.0%] | 478 [363, 676] | 188-0-12 | 100 | 32.7 |
| planner, human (240 ms), decides while sliding | greedy (next segment only), instant (0 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -54.2 |
| greedy, human (240 ms), decides while sliding | greedy (next segment only), instant (0 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -54.9 |
| planner, human (240 ms), decides while sliding | greedy, human (240 ms), decides while sliding | 70.5% [61.5–78.5%] | 151 [81, 225] | 128-26-46 | 100 | 7.1 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), fast (100 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -56.0 |
| planner (3 segments ahead), fast (100 ms) | greedy (next segment only), instant (0 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -56.1 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), fast (100 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 56.6 |
| planner (3 segments ahead), fast (100 ms) | planner (3 segments ahead), human (240 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 56.9 |

## Other measurements

- Cyan (southern start) score across all games: 50.0% (50% = no side advantage in this sample).
- Draws: 1.1% of games. Stopped by the harness budget: 0.
- Decided by 58/64 dominance: 71.4% of games.

