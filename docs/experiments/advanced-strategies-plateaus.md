# Advanced strategies: plateaus

Strategies and control share the intermediate skill level of the style players (160 ms decision latency, 3-segment planning, 3% blunders). Opponents are the menu levels plus the raider with marking (the strongest style found so far). Command: `pnpm sim:strategies 100 --part=plateaus`.

## micro-ramp@0.3.0: 1 min games, human limits off

`micro-ramp@0.3.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 9,600 games in 42 s. Human-limits model: off.
Games that reached standard speed (plateau VII, 120 ms per square): 95.0%; top speed (plateau X, 60 ms per square): 84.3%. Ended by dominance: 18.6%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 74.0% [65.0–82.0%], 144-8-48 | 3.0% [0.0–7.0%], 6-0-194 | 1.0% [0.0–3.0%], 2-0-198 | 38.5% [29.5–48.0%], 74-6-120 | – |
| **Scaffolding** | 99.5% [98.5–100.0%], 198-2-0 | 100.0% [≥97.0%], 200-0-0 | 60.5% [51.0–69.5%], 118-6-76 | 2.5% [0.0–5.5%], 4-2-194 | 0.0% [≤3.0%], 0-0-200 | 26.5% [18.5–35.0%], 50-6-144 | 37.5% [29.0–46.5%], 68-14-118 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 67.0% [57.0–75.5%], 130-8-62 | 2.0% [0.0–5.0%], 4-0-196 | 0.0% [≤3.0%], 0-0-200 | 26.0% [18.0–34.5%], 46-12-142 | 43.5% [34.0–53.0%], 84-6-110 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 51.5% [42.5–60.5%], 100-6-94 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 22.0% [14.5–30.0%], 40-8-152 | 31.0% [22.0–40.0%], 58-8-134 |
| **Fortress lock** | 89.0% [83.0–94.5%], 176-4-20 | 58.5% [49.5–67.5%], 114-6-80 | 4.5% [1.0–9.0%], 8-2-190 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 2.5% [0.0–5.5%], 4-2-194 | 0.0% [≤3.0%], 0-0-200 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 43.0% [33.5–52.5%], 84-4-112 | 3.0% [0.0–7.0%], 6-0-194 | 1.0% [0.0–3.0%], 2-0-198 | 22.5% [15.0–31.0%], 44-2-154 | 26.5% [18.0–35.5%], 50-6-144 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 53.0% [44.0–62.5%], 104-4-92 | 2.0% [0.0–5.0%], 4-0-196 | 0.5% [0.0–1.5%], 0-2-198 | 27.0% [19.0–35.5%], 48-12-140 | 31.0% [23.0–39.5%], 50-24-126 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | −0.5 pts [−1.5, +0.0] | +0.0 pts [+0.0, +0.0] | −13.5 pts [−25.0, −2.0] | −0.5 pts [−5.0, +4.0] | −1.0 pts [−3.0, +0.0] | −12.0 pts [−23.0, −0.5] | −4.6 pts [−7.5, −1.5] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −7.0 pts [−17.5, +4.5] | −1.0 pts [−6.0, +3.0] | −1.0 pts [−3.0, +0.0] | −12.5 pts [−23.0, −2.0] | −3.6 pts [−6.1, −1.1] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −22.5 pts [−34.5, −10.5] | −2.0 pts [−6.0, +2.0] | −1.0 pts [−3.0, +0.0] | −16.5 pts [−27.0, −5.5] | −7.0 pts [−9.7, −4.5] |
| **Fortress lock** | −11.0 pts [−17.0, −5.5] | −41.5 pts [−51.0, −32.0] | −69.5 pts [−78.0, −60.5] | −3.0 pts [−7.0, +0.0] | −1.0 pts [−3.0, +0.0] | −36.0 pts [−45.5, −27.0] | −27.0 pts [−30.3, −23.9] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −31.0 pts [−44.0, −18.0] | +0.0 pts [−5.0, +5.0] | +0.0 pts [−3.0, +3.0] | −16.0 pts [−28.5, −4.0] | −7.8 pts [−11.0, −4.7] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −21.0 pts [−34.0, −8.5] | −1.0 pts [−5.0, +3.0] | −0.5 pts [−3.0, +1.5] | −11.5 pts [−22.5, −0.5] | −5.7 pts [−8.7, −2.7] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 81.2% (50.3% of games) | 21.5% (22.4% of games) | 19.9% (27.2% of games) | 37.4 squares |
| **Scaffolding** | 83.5% (44.0% of games) | 34.9% (12.4% of games) | 14.5% (43.7% of games) | 38.0 squares |
| **Counter-trap** | 84.8% (47.6% of games) | 15.4% (22.6% of games) | 14.3% (29.8% of games) | 38.1 squares |
| **Cognitive flooding** | 77.1% (50.3% of games) | 11.9% (22.4% of games) | 8.9% (27.2% of games) | 39.9 squares |
| **Fortress lock** | 79.4% (19.8% of games) | 33.7% (7.7% of games) | 10.2% (72.5% of games) | 29.0 squares |
| **Fortress lock (marking)** | 86.0% (41.7% of games) | 20.0% (11.7% of games) | 14.2% (46.6% of games) | 38.1 squares |
| **Controlled compression** | 84.3% (44.9% of games) | 20.6% (26.3% of games) | 10.0% (28.8% of games) | 38.3 squares |

## micro-ramp@0.3.0: 1 min games, human limits on

`micro-ramp@0.3.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 9,600 games in 46 s. Human-limits model: on.
Games that reached standard speed (plateau VII, 120 ms per square): 95.4%; top speed (plateau X, 60 ms per square): 85.3%. Ended by dominance: 16.1%.
Across all players: 136 decisions per player per game, mean extra latency 78 ms, misclicks 2.3% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 61.5% [52.0–70.5%], 120-6-74 | 11.5% [6.0–18.5%], 22-2-176 | 1.5% [0.0–4.0%], 2-2-196 | 41.0% [31.0–50.0%], 80-4-116 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 55.0% [45.5–64.0%], 102-16-82 | 13.0% [7.0–19.5%], 24-4-172 | 6.5% [2.0–12.0%], 12-2-186 | 39.0% [30.0–48.0%], 76-4-120 | 53.5% [43.5–63.0%], 104-6-90 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 56.0% [46.5–65.5%], 110-4-86 | 6.5% [2.0–11.5%], 12-2-186 | 3.0% [0.0–7.0%], 6-0-194 | 35.5% [27.0–45.0%], 70-2-128 | 41.0% [31.5–50.5%], 76-12-112 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 46.0% [36.5–55.5%], 88-8-104 | 6.0% [2.5–10.5%], 8-8-184 | 3.5% [0.5–7.5%], 6-2-192 | 27.0% [19.0–35.5%], 50-8-142 | 32.0% [24.0–41.5%], 60-8-132 |
| **Fortress lock** | 82.5% [75.5–89.5%], 162-6-32 | 42.5% [33.5–52.5%], 84-2-114 | 6.5% [2.5–11.5%], 12-2-186 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 2.0% [0.0–5.0%], 4-0-196 | 4.0% [1.0–8.0%], 8-0-192 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 98.5% [96.0–100.0%], 196-2-2 | 45.0% [35.0–55.0%], 90-0-110 | 9.0% [4.0–15.0%], 16-4-180 | 3.5% [0.5–7.5%], 6-2-192 | 27.0% [18.5–36.0%], 50-8-142 | 35.0% [26.0–44.5%], 66-8-126 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 44.0% [35.0–53.5%], 84-8-108 | 8.0% [3.5–13.5%], 14-4-182 | 4.5% [1.0–9.0%], 8-2-190 | 28.0% [19.5–37.0%], 54-4-142 | 46.0% [36.5–56.0%], 90-4-106 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −6.5 pts [−19.0, +5.5] | +1.5 pts [−7.0, +9.5] | +5.0 pts [+1.0, +10.0] | −2.0 pts [−15.5, +11.0] | −0.3 pts [−3.6, +2.9] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −5.5 pts [−18.5, +8.0] | −5.0 pts [−13.0, +2.5] | +1.5 pts [−2.0, +6.0] | −5.5 pts [−18.5, +7.0] | −2.4 pts [−5.8, +1.1] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | −1.0 pts [−3.0, +0.0] | −15.5 pts [−28.0, −2.5] | −5.5 pts [−13.0, +2.0] | +2.0 pts [−2.0, +6.5] | −14.0 pts [−25.5, −2.0] | −5.7 pts [−9.1, −2.3] |
| **Fortress lock** | −17.5 pts [−24.5, −10.5] | −57.5 pts [−67.0, −47.5] | −55.0 pts [−65.5, −43.5] | −11.5 pts [−18.0, −6.0] | −1.5 pts [−4.0, +0.0] | −39.0 pts [−48.5, −29.0] | −30.3 pts [−33.7, −27.0] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | −1.5 pts [−4.0, +0.0] | −16.5 pts [−30.0, −2.5] | −2.5 pts [−11.5, +6.5] | +2.0 pts [−2.0, +6.0] | −14.0 pts [−28.0, +0.0] | −5.4 pts [−8.7, −1.9] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −17.5 pts [−30.5, −4.0] | −3.5 pts [−12.0, +4.5] | +3.0 pts [−1.5, +7.5] | −13.0 pts [−26.0, −0.5] | −5.2 pts [−8.5, −1.8] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 77.5% (50.8% of games) | 30.6% (11.5% of games) | 21.7% (37.7% of games) | 35.7 squares |
| **Scaffolding** | 79.7% (46.2% of games) | 39.8% (9.2% of games) | 23.8% (44.5% of games) | 35.0 squares |
| **Counter-trap** | 80.0% (47.8% of games) | 28.6% (10.8% of games) | 17.3% (41.3% of games) | 35.5 squares |
| **Cognitive flooding** | 72.7% (50.8% of games) | 25.4% (11.5% of games) | 14.2% (37.7% of games) | 36.3 squares |
| **Fortress lock** | 68.7% (19.2% of games) | 44.7% (9.5% of games) | 6.8% (71.3% of games) | 25.4 squares |
| **Fortress lock (marking)** | 85.2% (42.7% of games) | 30.3% (11.0% of games) | 16.2% (46.3% of games) | 35.2 squares |
| **Controlled compression** | 76.2% (48.0% of games) | 19.4% (12.1% of games) | 20.4% (39.9% of games) | 37.1 squares |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 76 | 3.2 | 78 | 3.0 |
| **Scaffolding** | 72 | 3.2 | 76 | 3.0 |
| **Counter-trap** | 77 | 3.2 | 80 | 3.1 |
| **Cognitive flooding** | 75 | 3.2 | 77 | 3.2 |
| **Fortress lock** | 60 | 3.3 | 56 | 2.7 |
| **Fortress lock (marking)** | 70 | 3.4 | 69 | 3.0 |
| **Controlled compression** | 76 | 3.3 | 78 | 3.1 |

## micro-ramp@0.3.0: 2 min games, human limits off

`micro-ramp@0.3.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 76 s. Human-limits model: off.
Games that reached standard speed (plateau VII, 120 ms per square): 83.1%; top speed (plateau X, 60 ms per square): 75.2%. Ended by dominance: 28.1%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 77.0% [69.5–84.5%], 148-12-40 | 2.0% [0.0–5.0%], 4-0-196 | 0.0% [≤3.0%], 0-0-200 | 35.5% [26.5–44.5%], 66-10-124 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 69.0% [60.0–78.0%], 134-8-58 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 34.0% [25.5–43.5%], 62-12-126 | 39.5% [30.0–48.5%], 72-14-114 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 66.5% [57.5–74.5%], 128-10-62 | 0.0% [≤3.0%], 0-0-200 | 1.0% [0.0–3.0%], 2-0-198 | 29.0% [21.0–38.5%], 54-8-138 | 47.5% [38.0–57.0%], 90-10-100 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 55.5% [46.0–65.0%], 106-10-84 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 21.0% [13.5–28.5%], 36-12-152 | 28.0% [19.5–37.0%], 52-8-140 |
| **Fortress lock** | 83.5% [76.0–90.0%], 164-6-30 | 61.0% [51.5–70.5%], 116-12-72 | 6.0% [2.0–11.0%], 10-4-186 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 60.0% [50.5–69.0%], 118-4-78 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 30.0% [21.5–38.5%], 56-8-136 | 43.5% [33.5–53.5%], 82-10-108 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 66.0% [57.0–75.0%], 124-16-60 | 1.0% [0.0–3.0%], 2-0-198 | 1.0% [0.0–3.0%], 2-0-198 | 25.5% [17.0–34.0%], 48-6-146 | 33.5% [25.0–43.0%], 64-6-130 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −8.0 pts [−20.0, +4.0] | −2.0 pts [−5.0, +0.0] | +0.0 pts [+0.0, +0.0] | −1.5 pts [−13.0, +9.5] | −1.9 pts [−4.6, +0.7] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −10.5 pts [−23.0, +2.0] | −2.0 pts [−5.0, +0.0] | +1.0 pts [+0.0, +3.0] | −6.5 pts [−17.5, +4.5] | −3.0 pts [−5.8, −0.3] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −21.5 pts [−34.0, −8.5] | −1.0 pts [−5.0, +2.0] | +0.0 pts [+0.0, +0.0] | −14.5 pts [−25.5, −3.5] | −6.2 pts [−8.9, −3.3] |
| **Fortress lock** | −16.5 pts [−23.5, −9.0] | −39.0 pts [−48.0, −30.0] | −71.0 pts [−80.0, −61.0] | −2.0 pts [−5.0, +0.0] | +0.0 pts [+0.0, +0.0] | −34.5 pts [−44.0, −25.0] | −27.2 pts [−30.1, −24.3] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −17.0 pts [−28.5, −5.5] | −1.0 pts [−5.0, +2.0] | +0.0 pts [+0.0, +0.0] | −5.5 pts [−18.0, +7.0] | −3.9 pts [−6.8, −1.1] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −11.0 pts [−24.0, +0.5] | −1.0 pts [−5.0, +2.0] | +1.0 pts [+0.0, +3.0] | −10.0 pts [−21.5, +2.0] | −3.5 pts [−6.4, −0.7] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 67.0% (42.2% of games) | 29.0% (20.8% of games) | 17.1% (37.0% of games) | 35.9 squares |
| **Scaffolding** | 76.6% (32.0% of games) | 27.4% (11.0% of games) | 19.1% (57.1% of games) | 36.1 squares |
| **Counter-trap** | 67.0% (39.1% of games) | 19.8% (20.3% of games) | 13.8% (40.6% of games) | 35.7 squares |
| **Cognitive flooding** | 62.1% (42.2% of games) | 14.5% (20.8% of games) | 10.1% (37.0% of games) | 37.3 squares |
| **Fortress lock** | 80.4% (19.3% of games) | 48.6% (6.1% of games) | 9.3% (74.6% of games) | 29.9 squares |
| **Fortress lock (marking)** | 82.4% (41.8% of games) | 26.2% (11.5% of games) | 16.9% (46.7% of games) | 40.5 squares |
| **Controlled compression** | 71.8% (37.8% of games) | 25.9% (21.1% of games) | 15.3% (41.0% of games) | 38.4 squares |

## micro-ramp-fortify@0.1.0: 1 min games, human limits off

`micro-ramp-fortify@0.1.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 9,600 games in 42 s. Human-limits model: off.
Games that reached standard speed (plateau VII, 120 ms per square): 97.2%; top speed (plateau X, 60 ms per square): 84.9%. Ended by dominance: 19.6%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 64.0% [55.0–73.0%], 128-0-72 | 6.5% [2.0–11.5%], 12-2-186 | 2.5% [0.0–6.0%], 4-2-194 | 26.0% [18.5–34.5%], 48-8-144 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 64.5% [55.0–73.0%], 126-6-68 | 5.5% [1.5–10.0%], 10-2-188 | 1.0% [0.0–3.0%], 2-0-198 | 23.5% [15.5–32.0%], 44-6-150 | 44.0% [35.0–53.0%], 78-20-102 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 35.5% [26.5–44.5%], 66-10-124 | 5.5% [1.5–10.5%], 10-2-188 | 0.5% [0.0–1.5%], 0-2-198 | 6.5% [2.5–11.5%], 10-6-184 | 33.5% [24.5–42.5%], 60-14-126 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 50.0% [40.5–59.5%], 90-20-90 | 4.5% [1.0–8.5%], 8-2-190 | 2.0% [0.0–5.0%], 4-0-196 | 19.5% [12.5–26.5%], 34-10-156 | 39.0% [29.0–48.5%], 74-8-118 |
| **Fortress lock** | 88.5% [82.0–94.5%], 174-6-20 | 44.5% [35.0–54.0%], 84-10-106 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 1.0% [0.0–3.0%], 2-0-198 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 98.5% [96.0–100.0%], 196-2-2 | 40.0% [31.0–49.5%], 76-8-116 | 5.0% [1.0–10.0%], 10-0-190 | 1.0% [0.0–3.0%], 2-0-198 | 30.0% [21.5–39.0%], 54-12-134 | 42.5% [33.0–51.5%], 78-14-108 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 48.0% [38.5–57.5%], 94-4-102 | 7.5% [3.0–12.5%], 14-2-184 | 3.5% [0.5–7.0%], 6-2-192 | 19.0% [12.0–26.5%], 36-4-160 | 45.5% [36.5–54.5%], 84-14-102 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | −1.0 pts [−3.0, +0.0] | +0.5 pts [−12.0, +13.5] | −1.0 pts [−8.0, +5.0] | −1.5 pts [−5.0, +2.0] | −2.5 pts [−13.5, +9.5] | −0.9 pts [−3.9, +2.1] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −28.5 pts [−42.0, −15.0] | −1.0 pts [−7.0, +5.0] | −2.0 pts [−5.5, +0.5] | −19.5 pts [−28.5, −10.0] | −8.5 pts [−11.2, −5.9] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −14.0 pts [−26.5, −2.0] | −2.0 pts [−7.0, +2.5] | −0.5 pts [−4.5, +4.0] | −6.5 pts [−16.0, +3.5] | −3.8 pts [−6.6, −1.1] |
| **Fortress lock** | −11.5 pts [−18.0, −6.0] | −55.5 pts [−64.5, −45.5] | −64.0 pts [−74.0, −55.0] | −6.5 pts [−12.0, −2.5] | −2.5 pts [−6.0, +0.0] | −26.0 pts [−34.5, −18.0] | −27.7 pts [−30.4, −24.9] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | −1.5 pts [−4.0, +0.0] | −24.0 pts [−38.5, −10.5] | −1.5 pts [−8.0, +5.0] | −1.5 pts [−5.5, +2.0] | +4.0 pts [−7.5, +15.0] | −4.1 pts [−7.4, −0.9] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −16.0 pts [−30.0, −1.5] | +1.0 pts [−5.0, +7.0] | +1.0 pts [−3.5, +6.0] | −7.0 pts [−18.0, +3.5] | −3.5 pts [−6.5, −0.5] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 74.5% (55.7% of games) | 18.3% (17.4% of games) | 17.8% (26.8% of games) | 38.8 squares |
| **Scaffolding** | 80.0% (46.4% of games) | 26.5% (13.9% of games) | 19.8% (39.7% of games) | 39.2 squares |
| **Counter-trap** | 71.5% (51.1% of games) | 12.0% (16.1% of games) | 7.9% (32.8% of games) | 42.0 squares |
| **Cognitive flooding** | 68.8% (55.7% of games) | 21.6% (17.4% of games) | 13.1% (26.8% of games) | 41.9 squares |
| **Fortress lock** | 77.5% (20.3% of games) | 33.8% (11.8% of games) | 3.6% (67.8% of games) | 27.2 squares |
| **Fortress lock (marking)** | 81.0% (43.0% of games) | 36.5% (16.0% of games) | 12.4% (41.0% of games) | 31.7 squares |
| **Controlled compression** | 71.3% (54.0% of games) | 23.1% (15.2% of games) | 14.1% (30.8% of games) | 42.0 squares |

## micro-ramp-fortify@0.1.0: 1 min games, human limits on

`micro-ramp-fortify@0.1.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 9,600 games in 45 s. Human-limits model: on.
Games that reached standard speed (plateau VII, 120 ms per square): 97.1%; top speed (plateau X, 60 ms per square): 86.7%. Ended by dominance: 15.9%.
Across all players: 153 decisions per player per game, mean extra latency 46 ms, misclicks 1.6% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 58.0% [49.0–67.0%], 110-12-78 | 8.0% [3.0–14.0%], 16-0-184 | 6.0% [2.0–11.0%], 12-0-188 | 28.5% [20.0–37.0%], 52-10-138 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 48.5% [39.0–58.5%], 96-2-102 | 12.0% [6.5–18.0%], 22-4-174 | 5.0% [1.0–9.0%], 10-0-190 | 25.5% [17.5–34.0%], 46-10-144 | 47.5% [37.5–57.5%], 92-6-102 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 48.0% [38.5–57.5%], 88-16-96 | 15.5% [9.0–23.0%], 30-2-168 | 1.0% [0.0–3.0%], 2-0-198 | 25.0% [17.0–34.0%], 48-4-148 | 27.5% [19.0–36.0%], 54-2-144 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 56.0% [46.5–65.5%], 108-8-84 | 13.5% [7.5–20.5%], 26-2-172 | 1.0% [0.0–2.5%], 0-4-196 | 26.0% [18.5–34.5%], 48-8-144 | 56.0% [46.5–65.5%], 110-4-86 |
| **Fortress lock** | 82.0% [74.0–89.0%], 160-8-32 | 34.5% [25.5–43.5%], 68-2-130 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 1.0% [0.0–3.0%], 2-0-198 | 1.5% [0.0–4.0%], 2-2-196 |
| **Fortress lock (marking)** | 99.0% [97.0–100.0%], 198-0-2 | 94.5% [90.0–98.5%], 188-2-10 | 42.0% [32.5–51.5%], 80-8-112 | 8.0% [3.0–13.0%], 16-0-184 | 2.0% [0.0–5.0%], 4-0-196 | 38.5% [29.0–48.0%], 74-6-120 | 43.0% [33.0–52.0%], 82-8-110 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 69.5% [60.0–78.0%], 138-2-60 | 13.0% [7.0–20.0%], 24-4-172 | 3.0% [0.0–7.0%], 6-0-194 | 24.0% [16.0–32.5%], 44-8-148 | 46.5% [37.5–56.0%], 86-14-100 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −9.5 pts [−22.5, +4.0] | +4.0 pts [−4.5, +12.5] | −1.0 pts [−7.0, +5.0] | −3.0 pts [−14.5, +9.5] | −1.6 pts [−5.2, +2.0] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −10.0 pts [−23.0, +2.0] | +7.5 pts [−0.5, +15.5] | −5.0 pts [−10.0, −1.0] | −3.5 pts [−16.0, +8.5] | −1.8 pts [−5.4, +1.8] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −2.0 pts [−15.0, +11.0] | +5.5 pts [−2.5, +14.0] | −5.0 pts [−10.5, −0.5] | −2.5 pts [−14.5, +9.5] | −0.7 pts [−4.2, +2.7] |
| **Fortress lock** | −18.0 pts [−25.5, −11.0] | −65.5 pts [−74.5, −56.0] | −58.0 pts [−67.5, −49.5] | −8.0 pts [−13.0, −3.0] | −6.0 pts [−11.0, −2.0] | −27.5 pts [−36.0, −19.5] | −30.5 pts [−33.7, −27.3] |
| **Fortress lock (marking)** | −1.0 pts [−3.0, +0.0] | −5.5 pts [−10.5, −1.5] | −16.0 pts [−29.0, −4.0] | +0.0 pts [−8.0, +8.0] | −4.0 pts [−10.0, +1.0] | +10.0 pts [−2.5, +22.0] | −2.8 pts [−6.5, +0.6] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +11.5 pts [−1.5, +24.0] | +5.0 pts [−3.0, +13.0] | −3.0 pts [−8.0, +2.0] | −4.5 pts [−15.5, +7.0] | +1.5 pts [−2.2, +5.1] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 77.3% (51.4% of games) | 28.8% (14.3% of games) | 16.9% (34.3% of games) | 35.7 squares |
| **Scaffolding** | 81.4% (44.4% of games) | 26.0% (13.0% of games) | 19.8% (42.6% of games) | 36.1 squares |
| **Counter-trap** | 71.8% (53.2% of games) | 26.3% (15.6% of games) | 18.0% (31.2% of games) | 36.9 squares |
| **Cognitive flooding** | 76.6% (51.4% of games) | 28.2% (14.3% of games) | 16.2% (34.3% of games) | 37.4 squares |
| **Fortress lock** | 66.4% (20.9% of games) | 34.5% (9.7% of games) | 3.5% (69.4% of games) | 23.8 squares |
| **Fortress lock (marking)** | 83.4% (39.2% of games) | 44.7% (15.9% of games) | 16.5% (44.9% of games) | 28.0 squares |
| **Controlled compression** | 74.8% (55.8% of games) | 32.4% (12.3% of games) | 18.3% (31.8% of games) | 37.1 squares |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 42 | 2.2 | 45 | 2.4 |
| **Scaffolding** | 41 | 2.2 | 44 | 2.4 |
| **Counter-trap** | 42 | 2.2 | 44 | 2.3 |
| **Cognitive flooding** | 41 | 2.2 | 45 | 2.3 |
| **Fortress lock** | 42 | 2.6 | 36 | 2.1 |
| **Fortress lock (marking)** | 41 | 2.6 | 39 | 2.3 |
| **Controlled compression** | 43 | 2.5 | 44 | 2.4 |

## micro-ramp-fortify@0.1.0: 2 min games, human limits off

`micro-ramp-fortify@0.1.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 77 s. Human-limits model: off.
Games that reached standard speed (plateau VII, 120 ms per square): 85.8%; top speed (plateau X, 60 ms per square): 73.6%. Ended by dominance: 35.7%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 71.0% [62.5–80.0%], 140-4-56 | 5.0% [1.0–10.0%], 10-0-190 | 0.0% [≤3.0%], 0-0-200 | 20.5% [13.5–28.0%], 36-10-154 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 68.5% [59.5–77.5%], 134-6-60 | 1.0% [0.0–3.0%], 2-0-198 | 1.0% [0.0–3.0%], 2-0-198 | 19.5% [12.5–27.0%], 38-2-160 | 48.0% [38.5–58.0%], 92-8-100 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 49.5% [40.0–58.5%], 92-14-94 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 11.5% [6.0–18.0%], 22-2-176 | 34.5% [25.5–43.5%], 62-14-124 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 53.5% [44.5–62.5%], 104-6-90 | 1.0% [0.0–3.0%], 2-0-198 | 1.0% [0.0–3.0%], 2-0-198 | 16.0% [9.5–23.0%], 28-8-164 | 42.0% [32.5–51.5%], 78-12-110 |
| **Fortress lock** | 82.0% [74.5–89.0%], 160-8-32 | 53.0% [43.5–62.5%], 104-4-92 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 1.0% [0.0–3.0%], 2-0-198 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 98.5% [96.0–100.0%], 196-2-2 | 50.5% [41.0–60.0%], 96-10-94 | 3.0% [0.0–7.0%], 6-0-194 | 4.0% [1.0–8.0%], 8-0-192 | 36.5% [27.5–46.0%], 68-10-122 | 39.5% [30.0–49.0%], 74-10-116 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 67.0% [57.5–76.0%], 132-4-64 | 1.0% [0.0–3.0%], 2-0-198 | 1.0% [0.0–3.0%], 2-0-198 | 14.5% [8.0–22.0%], 28-2-170 | 52.5% [42.5–62.0%], 102-6-92 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −2.5 pts [−14.0, +9.0] | −4.0 pts [−9.0, +0.0] | +1.0 pts [+0.0, +3.0] | −1.0 pts [−12.5, +10.0] | −1.1 pts [−4.1, +1.8] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −21.5 pts [−33.0, −9.0] | −4.0 pts [−8.0, −1.0] | +0.0 pts [+0.0, +0.0] | −9.0 pts [−18.0, +0.0] | −5.8 pts [−8.3, −3.2] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −17.5 pts [−29.5, −4.5] | −4.0 pts [−9.0, +0.0] | +1.0 pts [+0.0, +3.0] | −4.5 pts [−15.0, +6.0] | −4.2 pts [−7.0, −1.2] |
| **Fortress lock** | −18.0 pts [−25.5, −11.0] | −47.0 pts [−56.5, −37.5] | −71.0 pts [−79.5, −62.0] | −5.0 pts [−10.0, −1.0] | +0.0 pts [+0.0, +0.0] | −20.5 pts [−28.0, −13.0] | −26.9 pts [−29.8, −23.9] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | −1.5 pts [−4.0, +0.0] | −20.5 pts [−33.5, −7.0] | −2.0 pts [−7.0, +3.0] | +4.0 pts [+1.0, +8.0] | +16.0 pts [+4.0, +28.0] | −0.7 pts [−4.2, +2.9] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −4.0 pts [−16.5, +8.5] | −4.0 pts [−9.0, +1.0] | +1.0 pts [+0.0, +3.0] | −6.0 pts [−16.5, +4.5] | −2.2 pts [−5.2, +1.2] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 55.9% (45.2% of games) | 27.7% (17.0% of games) | 21.1% (37.8% of games) | 39.0 squares |
| **Scaffolding** | 71.0% (39.3% of games) | 23.3% (11.4% of games) | 17.3% (49.3% of games) | 40.2 squares |
| **Counter-trap** | 61.3% (41.4% of games) | 16.0% (14.3% of games) | 11.7% (44.3% of games) | 42.0 squares |
| **Cognitive flooding** | 54.5% (45.2% of games) | 19.3% (17.0% of games) | 13.0% (37.8% of games) | 41.4 squares |
| **Fortress lock** | 84.8% (17.1% of games) | 41.7% (7.0% of games) | 6.8% (75.9% of games) | 29.8 squares |
| **Fortress lock (marking)** | 88.6% (42.8% of games) | 33.8% (11.9% of games) | 14.3% (45.3% of games) | 39.4 squares |
| **Controlled compression** | 69.5% (50.8% of games) | 18.3% (10.9% of games) | 13.1% (38.3% of games) | 46.3 squares |
