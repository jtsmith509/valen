# Skill vs speed: advanced boards, 240 ms per square

18,200 games: 100 board seeds per pairing, each seed played with sides swapped. Runtime 17 s. Ruleset micro-experimental@traversal-12. Intervals are 95% bootstrap intervals that resample whole board seeds (a seed's two games are one unit).

## Overall score against the whole field

| Competitor | Score [95% CI, joint seed bootstrap] | Score-equivalent Elo vs field |
| --- | ---: | ---: |
| planner (3 segments ahead), instant (0 ms) | 95.3% [94.3–96.3%] | 523 [488, 565] |
| greedy (next segment only), instant (0 ms) | 90.6% [89.3–92.0%] | 394 [368, 423] |
| planner, human (240 ms), decides while sliding | 84.8% [83.6–86.0%] | 298 [283, 315] |
| greedy, human (240 ms), decides while sliding | 81.3% [80.3–82.4%] | 256 [244, 268] |
| planner (3 segments ahead), fast (100 ms) | 67.5% [66.7–68.3%] | 127 [121, 133] |
| greedy (next segment only), fast (100 ms) | 64.4% [63.5–65.3%] | 103 [96, 110] |
| planner (3 segments ahead), human (240 ms) | 51.6% [50.8–52.4%] | 11 [6, 17] |
| greedy (next segment only), human (240 ms) | 49.0% [48.3–49.7%] | -7 [-12, -2] |
| planner (3 segments ahead), slow (500 ms) | 35.7% [35.0–36.4%] | -102 [-108, -97] |
| greedy (next segment only), slow (500 ms) | 33.3% [32.7–34.0%] | -121 [-126, -115] |
| random routes, instant (0 ms) | 17.3% [16.1–18.4%] | -272 [-287, -258] |
| random routes, fast (100 ms) | 13.8% [12.5–15.0%] | -319 [-338, -301] |
| random routes, human (240 ms) | 9.5% [8.2–10.7%] | -392 [-419, -369] |
| random routes, slow (500 ms) | 6.0% [4.7–7.2%] | -479 [-522, -443] |

## Score vs the field by decision quality (rows) and reaction delay (columns)

| | instant (0 ms) | fast (100 ms) | human (240 ms) | slow (500 ms) |
| --- | ---: | ---: | ---: | ---: |
| random routes | 17.3% | 13.8% | 9.5% | 6.0% |
| greedy (next segment only) | 90.6% | 64.4% | 49.0% | 33.3% |
| planner (3 segments ahead) | 95.3% | 67.5% | 51.6% | 35.7% |

## Key head-to-heads (score of the first competitor)

| First | Second | Score [95% CI] | Score-equivalent Elo | W-D-L | Seeds | Mean square margin |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| planner (3 segments ahead), slow (500 ms) | greedy (next segment only), instant (0 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -57.1 |
| planner (3 segments ahead), slow (500 ms) | random routes, instant (0 ms) | 99.0% [97.0–100.0%] | 798 [604, 920] | 198-0-2 | 100 | 34.4 |
| greedy (next segment only), slow (500 ms) | random routes, instant (0 ms) | 98.5% [96.0–100.0%] | 727 [552, 920] | 196-2-2 | 100 | 33.9 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), instant (0 ms) | 0.0% [0.0–3.0%] | -920 [-920, -607] | 0-0-200 | 100 | -54.3 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), human (240 ms) | 65.0% [56.5–73.0%] | 108 [45, 173] | 112-36-52 | 100 | 3.6 |
| greedy (next segment only), human (240 ms) | random routes, human (240 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 52.4 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), slow (500 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 57.3 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), human (240 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 54.1 |
| greedy (next segment only), instant (0 ms) | greedy (next segment only), slow (500 ms) | 100.0% [97.0–100.0%] | 920 [607, 920] | 200-0-0 | 100 | 57.4 |
| random routes, instant (0 ms) | random routes, slow (500 ms) | 83.5% [76.0–90.0%] | 282 [200, 382] | 164-6-30 | 100 | 17.0 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), human (240 ms) | 98.5% [96.0–100.0%] | 727 [552, 920] | 196-2-2 | 100 | 46.2 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), instant (0 ms) | 9.5% [4.5–15.5%] | -392 [-531, -295] | 18-2-180 | 100 | -8.5 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), fast (100 ms) | 98.0% [95.0–100.0%] | 676 [512, 920] | 196-0-4 | 100 | 34.5 |
| planner, human (240 ms), decides while sliding | greedy (next segment only), instant (0 ms) | 35.0% [26.0–44.5%] | -108 [-182, -38] | 68-4-128 | 100 | -6.0 |
| greedy, human (240 ms), decides while sliding | greedy (next segment only), instant (0 ms) | 22.0% [14.0–30.0%] | -220 [-315, -147] | 42-4-154 | 100 | -10.5 |
| planner, human (240 ms), decides while sliding | greedy, human (240 ms), decides while sliding | 65.5% [58.0–73.5%] | 111 [56, 177] | 104-54-42 | 100 | 4.5 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), fast (100 ms) | 1.5% [0.0–4.0%] | -727 [-920, -552] | 2-2-196 | 100 | -45.6 |
| planner (3 segments ahead), fast (100 ms) | greedy (next segment only), instant (0 ms) | 1.0% [0.0–3.0%] | -798 [-920, -604] | 2-0-198 | 100 | -47.2 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), fast (100 ms) | 99.0% [97.0–100.0%] | 798 [604, 920] | 198-0-2 | 100 | 49.5 |
| planner (3 segments ahead), fast (100 ms) | planner (3 segments ahead), human (240 ms) | 98.0% [95.0–100.0%] | 676 [512, 920] | 196-0-4 | 100 | 48.7 |

## Other measurements

- Cyan (southern start) score across all games: 50.0% (50% = no side advantage in this sample).
- Draws: 1.4% of games. Stopped by the harness budget: 0.
- Decided by 58/64 dominance: 61.7% of games.

