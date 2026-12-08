# Skill vs speed: beginner boards, 120 ms per square

18,200 games: 100 board seeds per pairing, each seed played with sides swapped. Runtime 20 s. Ruleset micro@0.1.0. Intervals are 95% bootstrap intervals that resample whole board seeds (a seed's two games are one unit).

## Overall score against the whole field

| Competitor | Score [95% CI, joint seed bootstrap] | Score-equivalent Elo vs field |
| --- | ---: | ---: |
| planner (3 segments ahead), instant (0 ms) | 96.9% [96.3–97.5%] | 597 [565, 636] |
| greedy (next segment only), instant (0 ms) | 94.4% [93.7–95.1%] | 491 [470, 514] |
| planner, human (240 ms), decides while sliding | 80.4% [79.1–81.5%] | 245 [231, 258] |
| greedy, human (240 ms), decides while sliding | 78.1% [76.8–79.2%] | 221 [208, 233] |
| planner (3 segments ahead), fast (100 ms) | 68.6% [67.7–69.6%] | 136 [129, 144] |
| greedy (next segment only), fast (100 ms) | 65.4% [64.7–66.2%] | 111 [105, 117] |
| planner (3 segments ahead), human (240 ms) | 51.3% [50.6–51.9%] | 9 [4, 13] |
| greedy (next segment only), human (240 ms) | 49.0% [48.3–49.8%] | -7 [-12, -1] |
| planner (3 segments ahead), slow (500 ms) | 35.7% [35.0–36.2%] | -103 [-107, -98] |
| greedy (next segment only), slow (500 ms) | 32.5% [31.9–33.1%] | -127 [-132, -122] |
| random routes, instant (0 ms) | 19.1% [17.8–20.4%] | -251 [-266, -237] |
| random routes, fast (100 ms) | 13.0% [11.8–14.0%] | -331 [-349, -315] |
| random routes, human (240 ms) | 10.6% [9.5–11.7%] | -370 [-391, -351] |
| random routes, slow (500 ms) | 5.0% [4.0–6.2%] | -510 [-554, -473] |

## Score vs the field by decision quality (rows) and reaction delay (columns)

| | instant (0 ms) | fast (100 ms) | human (240 ms) | slow (500 ms) |
| --- | ---: | ---: | ---: | ---: |
| random routes | 19.1% | 13.0% | 10.6% | 5.0% |
| greedy (next segment only) | 94.4% | 65.4% | 49.0% | 32.5% |
| planner (3 segments ahead) | 96.9% | 68.6% | 51.3% | 35.7% |

## Key head-to-heads (score of the first competitor)

| First | Second | Score [95% CI] | Score-equivalent Elo | W-D-L | Seeds | Mean square margin |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| planner (3 segments ahead), slow (500 ms) | greedy (next segment only), instant (0 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -55.6 |
| planner (3 segments ahead), slow (500 ms) | random routes, instant (0 ms) | 95.0% [91.0–99.0%] | 512 [402, 798] | 190-0-10 | 100 | 26.5 |
| greedy (next segment only), slow (500 ms) | random routes, instant (0 ms) | 92.0% [86.0–97.0%] | 424 [315, 604] | 184-0-16 | 100 | 27.5 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), instant (0 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -54.8 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), human (240 ms) | 65.5% [59.0–71.5%] | 111 [63, 160] | 84-94-22 | 100 | 3.0 |
| greedy (next segment only), human (240 ms) | random routes, human (240 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 51.7 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), slow (500 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 56.0 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), human (240 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 54.8 |
| greedy (next segment only), instant (0 ms) | greedy (next segment only), slow (500 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 56.6 |
| random routes, instant (0 ms) | random routes, slow (500 ms) | 87.5% [81.0–93.0%] | 338 [252, 449] | 170-10-20 | 100 | 25.3 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), human (240 ms) | 98.0% [95.0–100.0%] | 676 [512, 920] | 196-0-4 | 100 | 44.4 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), instant (0 ms) | 2.0% [0.0–5.0%] | -676 [-920, -512] | 4-0-196 | 100 | -33.7 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), fast (100 ms) | 92.0% [86.0–97.0%] | 424 [315, 604] | 184-0-16 | 100 | 29.1 |
| planner, human (240 ms), decides while sliding | greedy (next segment only), instant (0 ms) | 4.0% [1.0–7.5%] | -552 [-798, -436] | 4-8-188 | 100 | -31.0 |
| greedy, human (240 ms), decides while sliding | greedy (next segment only), instant (0 ms) | 2.5% [0.0–6.0%] | -636 [-920, -478] | 4-2-194 | 100 | -32.4 |
| planner, human (240 ms), decides while sliding | greedy, human (240 ms), decides while sliding | 60.5% [52.5–68.0%] | 74 [17, 131] | 90-62-48 | 100 | 1.8 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), fast (100 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -53.2 |
| planner (3 segments ahead), fast (100 ms) | greedy (next segment only), instant (0 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -54.6 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), fast (100 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 54.5 |
| planner (3 segments ahead), fast (100 ms) | planner (3 segments ahead), human (240 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 50.4 |

## Other measurements

- Cyan (southern start) score across all games: 50.0% (50% = no side advantage in this sample).
- Draws: 2.9% of games. Stopped by the harness budget: 0.
- Decided by 58/64 dominance: 59.8% of games.

