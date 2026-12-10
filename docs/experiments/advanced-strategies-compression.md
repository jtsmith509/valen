# Advanced strategies: compression

Strategies and control share the intermediate skill level of the style players (160 ms decision latency, 3-segment planning, 3% blunders). Opponents are the menu levels plus the raider with marking (the strongest style found so far). Command: `pnpm sim:strategies 100 --part=compression`.

## Controlled compression: 1 min games, human limits off

`micro-ramp@0.2.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 5,400 games in 28 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 83.9%. Ended by dominance: 21.7%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 76.5% [68.5–85.0%], 150-6-44 | 22.0% [14.5–30.0%], 38-12-150 | 13.5% [7.5–20.0%], 24-6-170 | 34.0% [26.0–42.5%], 60-16-124 | – |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 56.5% [47.0–66.0%], 108-10-82 | 14.0% [8.0–21.0%], 24-8-168 | 6.0% [2.0–10.5%], 10-4-186 | 25.0% [17.0–33.0%], 40-20-140 | 39.0% [30.5–47.5%], 64-28-108 |
| **Compression when ahead only** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 60.5% [50.5–69.5%], 114-14-72 | 16.5% [10.0–24.0%], 28-10-162 | 2.0% [0.0–4.5%], 2-4-194 | 20.5% [13.0–28.0%], 34-14-152 | 34.0% [25.0–42.5%], 58-20-122 |
| **Chaos when behind only** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 75.0% [67.0–83.0%], 148-4-48 | 21.0% [13.5–29.0%], 38-8-154 | 9.5% [4.5–15.5%], 16-6-178 | 28.0% [20.0–36.5%], 48-16-136 | 43.0% [34.0–52.0%], 76-20-104 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −20.0 pts [−32.5, −8.0] | −8.0 pts [−16.0, +0.5] | −7.5 pts [−15.5, +0.5] | −9.0 pts [−18.0, −0.5] | −7.4 pts [−10.5, −4.3] |
| **Compression when ahead only** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −16.0 pts [−28.5, −3.5] | −5.5 pts [−13.5, +2.5] | −11.5 pts [−18.0, −6.0] | −13.5 pts [−21.0, −7.0] | −7.7 pts [−10.8, −4.7] |
| **Chaos when behind only** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −1.5 pts [−10.0, +7.0] | −1.0 pts [−7.5, +5.0] | −4.0 pts [−11.5, +3.0] | −6.0 pts [−15.0, +2.0] | −2.1 pts [−4.4, +0.3] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 87.2% (49.1% of games) | 48.3% (15.7% of games) | 15.1% (35.2% of games) | 31.1 squares |
| **Controlled compression** | 83.3% (46.5% of games) | 36.1% (16.5% of games) | 12.0% (37.0% of games) | 32.3 squares |
| **Compression when ahead only** | 82.6% (46.5% of games) | 38.3% (16.7% of games) | 10.9% (36.8% of games) | 31.2 squares |
| **Chaos when behind only** | 83.3% (50.7% of games) | 43.7% (15.2% of games) | 13.8% (34.1% of games) | 31.9 squares |

## Controlled compression: 2 min games, human limits off

`micro-ramp@0.2.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 5,400 games in 45 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 84.3%. Ended by dominance: 28.7%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 86.5% [80.0–92.5%], 170-6-24 | 15.0% [8.5–22.0%], 28-4-168 | 5.5% [1.5–10.0%], 8-6-186 | 37.5% [29.0–46.5%], 72-6-122 | – |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 64.5% [55.5–73.5%], 122-14-64 | 6.5% [2.5–11.5%], 12-2-186 | 4.5% [1.0–8.5%], 8-2-190 | 26.0% [18.0–34.0%], 46-12-142 | 38.5% [30.0–47.5%], 64-26-110 |
| **Compression when ahead only** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 48.0% [39.0–58.0%], 90-12-98 | 7.5% [3.0–13.0%], 14-2-184 | 2.0% [0.0–4.5%], 2-4-194 | 28.0% [20.0–36.5%], 50-12-138 | 32.0% [24.0–40.5%], 54-20-126 |
| **Chaos when behind only** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 75.0% [66.5–83.0%], 146-8-46 | 13.5% [7.5–20.5%], 24-6-170 | 5.5% [1.5–10.0%], 10-2-188 | 35.5% [26.5–44.5%], 68-6-126 | 49.0% [39.5–58.5%], 90-16-94 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −22.0 pts [−32.5, −10.5] | −8.5 pts [−17.0, +0.0] | −1.0 pts [−6.5, +5.0] | −11.5 pts [−22.5, −0.5] | −7.2 pts [−10.3, −3.7] |
| **Compression when ahead only** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −38.5 pts [−49.5, −27.5] | −7.5 pts [−15.0, +0.0] | −3.5 pts [−8.0, +1.0] | −9.5 pts [−20.5, +1.5] | −9.8 pts [−13.2, −6.3] |
| **Chaos when behind only** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −11.5 pts [−21.5, −1.0] | −1.5 pts [−10.0, +7.5] | +0.0 pts [−5.0, +5.0] | −2.0 pts [−13.5, +9.0] | −2.5 pts [−5.7, +0.7] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 76.6% (35.2% of games) | 46.5% (13.0% of games) | 16.7% (51.8% of games) | 26.8 squares |
| **Controlled compression** | 77.5% (29.5% of games) | 38.3% (12.8% of games) | 15.0% (57.7% of games) | 29.8 squares |
| **Compression when ahead only** | 74.1% (29.3% of games) | 30.8% (13.9% of games) | 12.0% (56.8% of games) | 28.9 squares |
| **Chaos when behind only** | 78.8% (33.3% of games) | 41.5% (13.4% of games) | 12.8% (53.3% of games) | 27.1 squares |

## Controlled compression: 1 min games, human limits on

`micro-ramp@0.2.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 5,400 games in 26 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 82.8%. Ended by dominance: 21.7%.
Across all players: 129 decisions per player per game, mean extra latency 79 ms, misclicks 2.4% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 68.5% [59.0–77.5%], 134-6-60 | 15.5% [9.0–23.0%], 28-6-166 | 6.0% [2.0–10.5%], 10-4-186 | 45.0% [35.5–54.5%], 86-8-106 | – |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 53.0% [43.5–62.5%], 102-8-90 | 16.5% [10.0–23.5%], 28-10-162 | 6.5% [2.0–11.5%], 12-2-186 | 28.5% [20.5–37.0%], 52-10-138 | 31.5% [23.0–40.5%], 60-6-134 |
| **Compression when ahead only** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 60.5% [51.5–69.5%], 116-10-74 | 11.5% [6.0–18.5%], 20-6-174 | 3.5% [0.5–7.0%], 6-2-192 | 29.0% [21.0–37.5%], 54-8-138 | 35.0% [26.5–45.0%], 66-8-126 |
| **Chaos when behind only** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 67.5% [58.0–76.0%], 134-2-64 | 15.0% [8.5–22.0%], 28-4-168 | 8.5% [3.0–14.5%], 16-2-182 | 31.0% [22.0–40.5%], 60-4-136 | 43.5% [33.5–53.5%], 86-2-112 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −15.5 pts [−29.5, −2.0] | +1.0 pts [−7.5, +10.0] | +0.5 pts [−6.5, +7.5] | −16.5 pts [−29.0, −3.5] | −5.1 pts [−8.0, −2.1] |
| **Compression when ahead only** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −8.0 pts [−22.0, +5.5] | −4.0 pts [−12.5, +4.0] | −2.5 pts [−7.0, +1.5] | −16.0 pts [−27.5, −5.0] | −5.1 pts [−8.2, −1.7] |
| **Chaos when behind only** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −1.0 pts [−12.0, +10.5] | −0.5 pts [−9.0, +8.0] | +2.5 pts [−5.0, +10.0] | −14.0 pts [−25.5, −2.5] | −2.2 pts [−5.4, +1.0] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 78.9% (47.5% of games) | 44.4% (11.1% of games) | 26.7% (41.5% of games) | 34.2 squares |
| **Controlled compression** | 80.4% (47.0% of games) | 29.1% (12.6% of games) | 19.9% (40.3% of games) | 34.5 squares |
| **Compression when ahead only** | 82.9% (45.0% of games) | 30.3% (11.3% of games) | 20.1% (43.8% of games) | 33.4 squares |
| **Chaos when behind only** | 79.2% (47.3% of games) | 38.4% (12.8% of games) | 22.0% (39.9% of games) | 35.0 squares |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 71 | 3.0 | 73 | 2.9 |
| **Controlled compression** | 71 | 3.1 | 73 | 2.9 |
| **Compression when ahead only** | 72 | 3.1 | 73 | 2.9 |
| **Chaos when behind only** | 71 | 3.0 | 74 | 2.9 |

## Controlled compression: 2 min games, human limits on

`micro-ramp@0.2.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 5,400 games in 43 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 82.8%. Ended by dominance: 30.7%.
Across all players: 248 decisions per player per game, mean extra latency 99 ms, misclicks 2.9% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 61.0% [51.0–69.5%], 120-4-76 | 11.0% [5.5–17.5%], 20-4-176 | 1.5% [0.0–4.0%], 2-2-196 | 48.5% [39.0–58.5%], 94-6-100 | – |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 45.5% [35.5–55.0%], 88-6-106 | 9.5% [4.5–16.0%], 18-2-180 | 4.0% [1.0–8.0%], 8-0-192 | 36.5% [27.5–46.0%], 72-2-126 | 40.5% [32.0–50.0%], 74-14-112 |
| **Compression when ahead only** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 50.5% [41.0–60.0%], 94-14-92 | 9.5% [4.5–15.5%], 16-6-178 | 1.0% [0.0–3.0%], 2-0-198 | 31.0% [22.0–40.0%], 56-12-132 | 37.5% [28.5–46.5%], 66-18-116 |
| **Chaos when behind only** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 66.5% [57.5–75.5%], 128-10-62 | 10.5% [5.0–17.0%], 20-2-178 | 4.0% [1.0–8.0%], 8-0-192 | 31.5% [23.0–39.5%], 58-10-132 | 45.5% [36.5–55.0%], 86-10-104 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −15.5 pts [−29.0, −2.0] | −1.5 pts [−10.5, +7.0] | +2.5 pts [−0.5, +6.5] | −12.0 pts [−25.5, +1.5] | −4.4 pts [−8.3, −0.5] |
| **Compression when ahead only** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −10.5 pts [−22.5, +2.0] | −1.5 pts [−10.0, +6.0] | −0.5 pts [−1.5, +0.0] | −17.5 pts [−31.0, −4.0] | −5.0 pts [−8.3, −1.5] |
| **Chaos when behind only** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +5.5 pts [−6.5, +17.5] | −0.5 pts [−8.0, +7.5] | +2.5 pts [−0.5, +6.0] | −17.0 pts [−28.5, −5.0] | −1.6 pts [−4.9, +1.7] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 64.1% (34.8% of games) | 32.5% (9.2% of games) | 20.2% (56.1% of games) | 28.0 squares |
| **Controlled compression** | 63.9% (31.4% of games) | 35.3% (10.9% of games) | 19.8% (57.7% of games) | 31.4 squares |
| **Compression when ahead only** | 68.3% (31.9% of games) | 33.9% (11.9% of games) | 15.7% (56.2% of games) | 30.3 squares |
| **Chaos when behind only** | 63.2% (32.0% of games) | 32.1% (9.6% of games) | 18.9% (58.4% of games) | 28.8 squares |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 83 | 6.8 | 85 | 6.8 |
| **Controlled compression** | 83 | 6.9 | 85 | 7.0 |
| **Compression when ahead only** | 83 | 6.9 | 85 | 7.0 |
| **Chaos when behind only** | 82 | 6.8 | 86 | 7.0 |
