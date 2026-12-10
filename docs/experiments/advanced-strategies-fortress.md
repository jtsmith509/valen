# Advanced strategies: fortress

Strategies and control share the intermediate skill level of the style players (160 ms decision latency, 3-segment planning, 3% blunders). Opponents are the menu levels plus the raider with marking (the strongest style found so far). Command: `pnpm sim:strategies 100 --part=fortress`.

## Stamina: opponents tire 4× faster than the default model (40 ms per 100 decisions), strategy players never tire, 2 min

`micro-ramp@0.2.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 4,000 games in 48 s. Human-limits model: on (strategy players: different limits, see below).
Games that reached full speed (plateau V) before ending: 90.3%. Ended by dominance: 21.3%.
Across all players: 282 decisions per player per game, mean extra latency 94 ms, misclicks 2.7% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 94.0% [89.5–97.5%], 184-8-8 | 77.0% [68.0–85.0%], 154-0-46 | 52.0% [42.5–61.5%], 100-8-92 | 90.0% [84.0–95.0%], 180-0-20 | – |
| **Fortress lock** | 85.0% [78.0–92.0%], 168-4-28 | 68.5% [59.5–77.0%], 132-10-58 | 24.0% [16.0–32.5%], 46-4-150 | 7.0% [2.5–12.0%], 12-4-184 | 2.5% [0.0–5.5%], 4-2-194 | 16.0% [9.5–23.0%], 28-8-164 | 16.0% [9.0–23.0%], 32-0-168 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 95.5% [91.0–99.0%], 190-2-8 | 63.5% [54.0–72.5%], 122-10-68 | 39.0% [30.0–48.0%], 76-4-120 | 90.0% [83.0–95.0%], 180-0-20 | 93.5% [88.5–98.0%], 186-2-12 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Fortress lock** | −15.0 pts [−22.0, −8.5] | −31.5 pts [−41.0, −22.5] | −70.0 pts [−79.0, −60.5] | −70.0 pts [−79.5, −60.0] | −49.5 pts [−60.0, −39.0] | −74.0 pts [−82.0, −65.0] | −51.7 pts [−55.7, −47.3] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | −1.0 pts [−3.0, +0.0] | +1.5 pts [−3.5, +7.0] | −13.5 pts [−25.0, −1.5] | −13.0 pts [−26.0, −0.5] | +0.0 pts [−8.0, +8.0] | −4.3 pts [−7.8, −0.6] |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 70 | 5.9 | 115 | 8.5 |
| **Fortress lock** | 55 | 6.8 | 102 | 8.5 |
| **Fortress lock (marking)** | 65 | 6.3 | 112 | 8.5 |

## Stamina: opponents tire 4× faster than the default model (40 ms per 100 decisions), strategy players never tire, 5 min

`micro-ramp@0.2.0`, advanced boards, 5 min games, 100 random boards per pairing, sides swapped: 4,000 games in 105 s. Human-limits model: on (strategy players: different limits, see below).
Games that reached full speed (plateau V) before ending: 90.3%. Ended by dominance: 48.5%.
Across all players: 604 decisions per player per game, mean extra latency 122 ms, misclicks 3.3% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 97.0% [93.0–100.0%], 194-0-6 | 100.0% [≥97.0%], 200-0-0 | – |
| **Fortress lock** | 96.5% [92.5–99.5%], 192-2-6 | 83.0% [76.0–89.5%], 164-4-32 | 65.5% [56.0–74.0%], 126-10-64 | 46.0% [36.5–55.5%], 88-8-104 | 46.5% [37.0–56.0%], 90-6-104 | 59.0% [49.5–68.0%], 114-8-78 | 64.5% [55.5–74.0%], 126-6-68 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 93.5% [88.5–98.0%], 186-2-12 | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Fortress lock** | −3.5 pts [−7.0, −0.5] | −17.0 pts [−24.5, −10.0] | −34.5 pts [−44.0, −25.5] | −53.0 pts [−63.0, −42.5] | −50.5 pts [−61.0, −40.0] | −41.0 pts [−50.5, −31.5] | −33.2 pts [−37.2, −29.5] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [−3.0, +3.0] | −3.5 pts [−9.5, +2.5] | +0.0 pts [+0.0, +0.0] | −0.6 pts [−1.7, +0.6] |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 68 | 12.3 | 151 | 22.0 |
| **Fortress lock** | 57 | 17.3 | 167 | 28.7 |
| **Fortress lock (marking)** | 66 | 13.5 | 155 | 23.5 |
