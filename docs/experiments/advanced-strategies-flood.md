# Advanced strategies: flood

Strategies and control share the intermediate skill level of the style players (160 ms decision latency, 3-segment planning, 3% blunders). Opponents are the menu levels plus the raider with marking (the strongest style found so far). Command: `pnpm sim:strategies 100 --part=flood`.

## Flooding sensitivity: attention 0 ticks (0 ms) per extra trouble spot, 2 min

`micro-ramp@0.2.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 2,600 games in 23 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 84.4%. Ended by dominance: 30.3%.
Across all players: 270 decisions per player per game, mean extra latency 25 ms, misclicks 1.0% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 67.0% [58.0–76.0%], 128-12-60 | 11.5% [6.0–18.0%], 22-2-176 | 6.0% [2.0–11.0%], 12-0-188 | 35.0% [26.5–44.0%], 64-12-124 | – |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 64.5% [55.5–73.0%], 124-10-66 | 11.0% [5.0–18.0%], 22-0-178 | 3.5% [0.5–7.5%], 6-2-192 | 23.5% [15.5–31.5%], 46-2-152 | 39.0% [30.0–48.5%], 74-8-118 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −2.5 pts [−15.0, +9.5] | −0.5 pts [−8.5, +8.0] | −2.5 pts [−8.0, +2.5] | −11.5 pts [−23.5, +1.0] | −2.8 pts [−6.3, +0.4] |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 18 | 2.5 | 17 | 2.5 |
| **Cognitive flooding** | 21 | 3.0 | 21 | 3.0 |

## Flooding sensitivity: attention 2 ticks (40 ms) per extra trouble spot, 2 min

`micro-ramp@0.2.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 2,600 games in 23 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 79.8%. Ended by dominance: 32.3%.
Across all players: 245 decisions per player per game, mean extra latency 99 ms, misclicks 2.9% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 61.0% [51.0–69.5%], 120-4-76 | 11.0% [5.5–17.5%], 20-4-176 | 1.5% [0.0–4.0%], 2-2-196 | 48.5% [39.0–58.5%], 94-6-100 | – |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 49.0% [39.5–58.5%], 96-4-100 | 9.5% [4.0–15.5%], 18-2-180 | 7.0% [2.5–12.0%], 12-4-184 | 35.5% [26.0–45.0%], 68-6-126 | 38.5% [29.5–48.0%], 74-6-120 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −12.0 pts [−25.0, +1.5] | −1.5 pts [−10.0, +7.0] | +5.5 pts [+0.5, +11.0] | −13.0 pts [−27.0, +0.0] | −3.5 pts [−7.0, +0.1] |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 83 | 6.8 | 85 | 6.8 |
| **Cognitive flooding** | 81 | 6.6 | 84 | 7.1 |

## Flooding sensitivity: attention 5 ticks (100 ms) per extra trouble spot, 2 min

`micro-ramp@0.2.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 2,600 games in 21 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 80.2%. Ended by dominance: 32.6%.
Across all players: 219 decisions per player per game, mean extra latency 168 ms, misclicks 4.5% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 60.0% [51.0–69.0%], 114-12-74 | 23.5% [15.5–31.5%], 42-10-148 | 9.5% [4.0–15.5%], 18-2-180 | 60.0% [50.5–69.5%], 116-8-76 | – |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 61.5% [52.0–71.0%], 120-6-74 | 18.5% [11.5–26.0%], 32-10-158 | 6.0% [2.0–11.0%], 12-0-188 | 32.5% [24.0–41.5%], 60-10-130 | 39.5% [30.0–49.5%], 78-2-120 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +1.5 pts [−11.5, +13.5] | −5.0 pts [−15.5, +5.5] | −3.5 pts [−10.5, +3.0] | −27.5 pts [−39.5, −15.0] | −5.8 pts [−9.2, −2.5] |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 145 | 9.6 | 150 | 9.7 |
| **Cognitive flooding** | 143 | 9.5 | 148 | 9.7 |

## Flooding sensitivity: attention 10 ticks (200 ms) per extra trouble spot, 2 min

`micro-ramp@0.2.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 2,600 games in 18 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 78.8%. Ended by dominance: 36.5%.
Across all players: 192 decisions per player per game, mean extra latency 228 ms, misclicks 5.9% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 57.0% [47.0–66.5%], 112-4-84 | 24.5% [16.0–33.5%], 48-2-150 | 19.0% [12.0–26.5%], 32-12-156 | 56.5% [47.0–66.0%], 108-10-82 | – |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 51.0% [41.0–61.0%], 100-4-96 | 34.0% [25.0–43.5%], 64-8-128 | 19.0% [12.0–26.5%], 34-8-158 | 56.5% [47.0–66.0%], 108-10-82 | 45.5% [36.0–55.0%], 88-6-106 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +1.0 pts [+0.0, +3.0] | −6.0 pts [−19.5, +7.5] | +9.5 pts [−2.5, +21.0] | +0.0 pts [−10.5, +11.0] | +0.0 pts [−12.5, +12.5] | +0.8 pts [−3.4, +4.7] |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 200 | 11.0 | 210 | 11.0 |
| **Cognitive flooding** | 198 | 10.8 | 210 | 11.1 |
