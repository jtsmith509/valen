# Skill vs speed: advanced boards, 120 ms per square

36,400 games: 200 board seeds per pairing, each seed played with sides swapped. Runtime 37 s. Ruleset micro@0.1.0. Intervals are 95% bootstrap intervals that resample whole board seeds (a seed's two games are one unit).

## Overall score against the whole field

| Competitor | Score [95% CI, joint seed bootstrap] | Score-equivalent Elo vs field |
| --- | ---: | ---: |
| planner (3 segments ahead), instant (0 ms) | 97.0% [96.5–97.5%] | 605 [578, 636] |
| greedy (next segment only), instant (0 ms) | 95.1% [94.7–95.6%] | 516 [500, 535] |
| planner, human (240 ms), decides while sliding | 81.5% [80.9–82.1%] | 258 [251, 265] |
| greedy, human (240 ms), decides while sliding | 77.7% [77.1–78.4%] | 217 [211, 224] |
| planner (3 segments ahead), fast (100 ms) | 67.9% [67.3–68.5%] | 130 [126, 135] |
| greedy (next segment only), fast (100 ms) | 65.1% [64.5–65.8%] | 108 [104, 114] |
| planner (3 segments ahead), human (240 ms) | 51.1% [50.6–51.5%] | 7 [4, 11] |
| greedy (next segment only), human (240 ms) | 49.0% [48.5–49.4%] | -7 [-11, -4] |
| planner (3 segments ahead), slow (500 ms) | 35.1% [34.5–35.7%] | -107 [-111, -102] |
| greedy (next segment only), slow (500 ms) | 32.5% [31.9–33.2%] | -127 [-132, -122] |
| random routes, instant (0 ms) | 20.7% [19.8–21.5%] | -234 [-243, -225] |
| random routes, fast (100 ms) | 14.3% [13.6–15.0%] | -311 [-321, -301] |
| random routes, human (240 ms) | 9.3% [8.5–10.1%] | -396 [-412, -380] |
| random routes, slow (500 ms) | 3.6% [2.9–4.3%] | -570 [-607, -540] |

## Score vs the field by decision quality (rows) and reaction delay (columns)

| | instant (0 ms) | fast (100 ms) | human (240 ms) | slow (500 ms) |
| --- | ---: | ---: | ---: | ---: |
| random routes | 20.7% | 14.3% | 9.3% | 3.6% |
| greedy (next segment only) | 95.1% | 65.1% | 49.0% | 32.5% |
| planner (3 segments ahead) | 97.0% | 67.9% | 51.1% | 35.1% |

## Key head-to-heads (score of the first competitor)

| First | Second | Score [95% CI] | Score-equivalent Elo | W-D-L | Seeds | Mean square margin |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| planner (3 segments ahead), slow (500 ms) | greedy (next segment only), instant (0 ms) | 0.0% [0.0–1.5%] | -920 [-920, -729] | 0-0-400 | 200 | -57.9 |
| planner (3 segments ahead), slow (500 ms) | random routes, instant (0 ms) | 88.8% [84.0–92.8%] | 359 [288, 443] | 350-10-40 | 200 | 20.5 |
| greedy (next segment only), slow (500 ms) | random routes, instant (0 ms) | 91.0% [87.0–94.8%] | 402 [330, 503] | 358-12-30 | 200 | 19.2 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), instant (0 ms) | 0.0% [0.0–1.5%] | -920 [-920, -729] | 0-0-400 | 200 | -56.1 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), human (240 ms) | 63.7% [58.0–70.0%] | 98 [56, 147] | 216-78-106 | 200 | 4.1 |
| greedy (next segment only), human (240 ms) | random routes, human (240 ms) | 100.0% [98.5–100.0%] | 920 [729, 920] | 400-0-0 | 200 | 53.1 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), slow (500 ms) | 100.0% [98.5–100.0%] | 920 [729, 920] | 400-0-0 | 200 | 57.6 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), human (240 ms) | 100.0% [98.5–100.0%] | 920 [729, 920] | 400-0-0 | 200 | 56.6 |
| greedy (next segment only), instant (0 ms) | greedy (next segment only), slow (500 ms) | 100.0% [98.5–100.0%] | 920 [729, 920] | 400-0-0 | 200 | 58.0 |
| random routes, instant (0 ms) | random routes, slow (500 ms) | 93.0% [89.3–96.3%] | 449 [368, 564] | 368-8-24 | 200 | 30.3 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), human (240 ms) | 100.0% [98.5–100.0%] | 920 [729, 920] | 400-0-0 | 200 | 50.5 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), instant (0 ms) | 0.0% [0.0–1.5%] | -920 [-920, -729] | 0-0-400 | 200 | -46.2 |
| planner, human (240 ms), decides while sliding | planner (3 segments ahead), fast (100 ms) | 96.5% [93.8–98.8%] | 576 [470, 759] | 384-4-12 | 200 | 34.9 |
| planner, human (240 ms), decides while sliding | greedy (next segment only), instant (0 ms) | 0.5% [0.0–1.3%] | -920 [-920, -759] | 0-4-396 | 200 | -46.3 |
| greedy, human (240 ms), decides while sliding | greedy (next segment only), instant (0 ms) | 0.8% [0.0–2.0%] | -849 [-920, -676] | 2-2-396 | 200 | -47.0 |
| planner, human (240 ms), decides while sliding | greedy, human (240 ms), decides while sliding | 67.5% [61.8–73.0%] | 127 [83, 173] | 220-100-80 | 200 | 6.0 |
| planner (3 segments ahead), human (240 ms) | greedy (next segment only), fast (100 ms) | 0.0% [0.0–1.5%] | -920 [-920, -729] | 0-0-400 | 200 | -55.6 |
| planner (3 segments ahead), fast (100 ms) | greedy (next segment only), instant (0 ms) | 0.0% [0.0–1.5%] | -920 [-920, -729] | 0-0-400 | 200 | -56.0 |
| planner (3 segments ahead), instant (0 ms) | planner (3 segments ahead), fast (100 ms) | 100.0% [98.5–100.0%] | 920 [729, 920] | 400-0-0 | 200 | 55.8 |
| planner (3 segments ahead), fast (100 ms) | planner (3 segments ahead), human (240 ms) | 100.0% [98.5–100.0%] | 920 [729, 920] | 400-0-0 | 200 | 54.4 |

## Other measurements

- Cyan (southern start) score across all games: 50.0% (50% = no side advantage in this sample).
- Draws: 1.5% of games. Stopped by the harness budget: 0.
- Decided by 58/64 dominance: 67.0% of games.

