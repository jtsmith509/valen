# Advanced strategies: plateaus

Strategies and control share the intermediate skill level of the style players (160 ms decision latency, 3-segment planning, 3% blunders). Opponents are the menu levels plus the raider with marking (the strongest style found so far). Command: `pnpm sim:strategies 100 --part=plateaus`.

## micro-ramp@0.3.0: 1 min games, human limits off

`micro-ramp@0.3.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 9,600 games in 41 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 100.0%. Ended by dominance: 18.6%.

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

`micro-ramp@0.3.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 9,600 games in 44 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 99.9%. Ended by dominance: 16.1%.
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

`micro-ramp@0.3.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 79 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 92.7%. Ended by dominance: 28.1%.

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
Games that reached full speed (plateau V) before ending: 100.0%. Ended by dominance: 19.0%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 64.0% [55.0–73.0%], 128-0-72 | 6.5% [2.0–11.5%], 12-2-186 | 2.5% [0.0–6.0%], 4-2-194 | 26.0% [18.5–34.5%], 48-8-144 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 64.5% [55.0–73.0%], 126-6-68 | 5.5% [1.5–10.0%], 10-2-188 | 1.0% [0.0–3.0%], 2-0-198 | 23.5% [15.5–32.0%], 44-6-150 | 44.0% [35.0–53.0%], 78-20-102 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 51.0% [42.0–60.5%], 96-12-92 | 3.0% [0.5–6.0%], 4-4-192 | 1.0% [0.0–3.0%], 2-0-198 | 21.5% [14.0–29.5%], 40-6-154 | 29.0% [21.0–37.5%], 54-8-138 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 54.0% [44.5–63.0%], 100-16-84 | 4.0% [1.0–7.5%], 6-4-190 | 0.0% [≤3.0%], 0-0-200 | 20.5% [13.0–28.5%], 40-2-158 | 45.5% [35.5–55.5%], 88-6-106 |
| **Fortress lock** | 91.0% [85.5–96.0%], 180-4-16 | 54.0% [44.0–64.0%], 106-4-90 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 1.0% [0.0–3.0%], 2-0-198 | 1.0% [0.0–3.0%], 2-0-198 | 2.5% [0.0–6.0%], 4-2-194 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 62.0% [52.5–71.0%], 118-12-70 | 4.5% [1.0–9.0%], 8-2-190 | 3.0% [0.0–7.0%], 6-0-194 | 26.5% [18.5–36.0%], 52-2-146 | 40.5% [31.5–50.0%], 76-10-114 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 55.0% [45.5–64.5%], 104-12-84 | 9.5% [4.0–15.5%], 18-2-180 | 2.0% [0.0–5.0%], 4-0-196 | 23.5% [15.5–31.5%], 42-10-148 | 52.5% [43.0–62.0%], 104-2-94 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | −1.0 pts [−3.0, +0.0] | +0.5 pts [−12.0, +13.5] | −1.0 pts [−8.0, +5.0] | −1.5 pts [−5.0, +2.0] | −2.5 pts [−13.5, +9.5] | −0.9 pts [−3.9, +2.1] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −13.0 pts [−26.0, +0.0] | −3.5 pts [−9.0, +1.5] | −1.5 pts [−5.0, +2.0] | −4.5 pts [−14.0, +5.5] | −3.7 pts [−6.5, −1.0] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −10.0 pts [−20.5, +1.0] | −2.5 pts [−8.5, +3.5] | −2.5 pts [−6.0, +0.0] | −5.5 pts [−14.5, +3.5] | −3.4 pts [−5.8, −1.1] |
| **Fortress lock** | −9.0 pts [−14.5, −3.5] | −46.0 pts [−56.0, −36.5] | −63.0 pts [−72.0, −53.0] | −6.5 pts [−12.0, −2.5] | −1.5 pts [−5.5, +2.0] | −25.0 pts [−34.0, −17.0] | −25.2 pts [−27.8, −22.5] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −2.0 pts [−15.0, +10.0] | −2.0 pts [−8.0, +3.5] | +0.5 pts [−4.5, +5.0] | +0.5 pts [−11.0, +13.0] | −0.5 pts [−3.8, +2.7] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −9.0 pts [−20.5, +2.5] | +3.0 pts [−3.5, +10.0] | −0.5 pts [−4.5, +4.0] | −2.5 pts [−13.5, +9.0] | −1.5 pts [−4.5, +1.6] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 74.5% (55.7% of games) | 18.3% (17.4% of games) | 17.8% (26.8% of games) | 38.8 squares |
| **Scaffolding** | 80.0% (46.4% of games) | 26.5% (13.9% of games) | 19.8% (39.7% of games) | 39.2 squares |
| **Counter-trap** | 74.8% (52.3% of games) | 25.9% (13.5% of games) | 9.6% (34.1% of games) | 40.8 squares |
| **Cognitive flooding** | 70.9% (55.7% of games) | 17.8% (17.4% of games) | 12.8% (26.8% of games) | 40.1 squares |
| **Fortress lock** | 74.6% (23.0% of games) | 40.6% (11.5% of games) | 4.3% (65.5% of games) | 28.8 squares |
| **Fortress lock (marking)** | 90.2% (40.2% of games) | 47.1% (11.5% of games) | 15.9% (48.3% of games) | 34.1 squares |
| **Controlled compression** | 72.6% (54.7% of games) | 27.4% (17.7% of games) | 13.9% (27.7% of games) | 39.5 squares |

## micro-ramp-fortify@0.1.0: 1 min games, human limits on

`micro-ramp-fortify@0.1.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 9,600 games in 43 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 100.0%. Ended by dominance: 15.5%.
Across all players: 154 decisions per player per game, mean extra latency 47 ms, misclicks 1.6% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 58.0% [49.0–67.0%], 110-12-78 | 8.0% [3.0–14.0%], 16-0-184 | 6.0% [2.0–11.0%], 12-0-188 | 28.5% [20.0–37.0%], 52-10-138 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 48.5% [39.0–58.5%], 96-2-102 | 12.0% [6.5–18.0%], 22-4-174 | 5.0% [1.0–9.0%], 10-0-190 | 25.5% [17.5–34.0%], 46-10-144 | 47.5% [37.5–57.5%], 92-6-102 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 40.5% [31.5–50.0%], 72-18-110 | 5.5% [1.5–10.0%], 8-6-186 | 3.0% [0.0–7.0%], 6-0-194 | 20.0% [12.5–28.5%], 38-4-158 | 33.0% [24.0–42.0%], 64-4-132 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 55.0% [45.5–64.5%], 106-8-86 | 11.0% [5.5–17.0%], 20-4-176 | 4.0% [1.0–8.0%], 6-4-190 | 22.5% [15.0–30.5%], 42-6-152 | 53.5% [44.5–63.5%], 104-6-90 |
| **Fortress lock** | 87.5% [81.0–94.0%], 174-2-24 | 38.5% [30.0–47.5%], 68-18-114 | 3.0% [0.5–6.5%], 4-4-192 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 3.0% [0.0–7.0%], 6-0-194 | 1.0% [0.0–3.0%], 2-0-198 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 64.0% [55.0–73.5%], 124-8-68 | 11.5% [5.5–18.0%], 20-6-174 | 3.0% [0.0–7.0%], 6-0-194 | 36.0% [27.5–45.5%], 70-4-126 | 41.5% [31.5–51.0%], 80-6-114 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 63.0% [53.0–72.5%], 122-8-70 | 9.0% [4.0–15.0%], 18-0-182 | 3.5% [0.5–7.5%], 6-2-192 | 25.5% [17.0–34.5%], 50-2-148 | 50.0% [40.0–59.5%], 94-12-94 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −9.5 pts [−22.5, +4.0] | +4.0 pts [−4.5, +12.5] | −1.0 pts [−7.0, +5.0] | −3.0 pts [−14.5, +9.5] | −1.6 pts [−5.2, +2.0] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −17.5 pts [−30.5, −5.0] | −2.5 pts [−9.5, +4.5] | −3.0 pts [−8.0, +2.0] | −8.5 pts [−19.0, +2.0] | −5.3 pts [−8.6, −2.0] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −3.0 pts [−15.5, +10.0] | +3.0 pts [−5.0, +11.5] | −2.0 pts [−7.5, +3.0] | −6.0 pts [−16.5, +5.0] | −1.3 pts [−4.6, +1.8] |
| **Fortress lock** | −12.5 pts [−19.0, −6.5] | −61.5 pts [−70.5, −53.0] | −55.0 pts [−64.5, −45.5] | −8.0 pts [−13.0, −3.0] | −6.0 pts [−11.0, −2.0] | −25.5 pts [−34.5, −16.0] | −28.1 pts [−31.3, −25.0] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +6.0 pts [−7.5, +18.5] | +3.5 pts [−4.0, +11.0] | −3.0 pts [−8.0, +2.0] | +7.5 pts [−4.5, +20.0] | +2.3 pts [−1.4, +6.1] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +5.0 pts [−7.0, +16.5] | +1.0 pts [−6.0, +8.0] | −2.5 pts [−8.5, +3.5] | −3.0 pts [−15.0, +9.0] | +0.1 pts [−3.2, +3.1] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 77.3% (51.4% of games) | 28.8% (14.3% of games) | 16.9% (34.3% of games) | 35.7 squares |
| **Scaffolding** | 81.4% (44.4% of games) | 26.0% (13.0% of games) | 19.8% (42.6% of games) | 36.1 squares |
| **Counter-trap** | 75.0% (49.9% of games) | 22.2% (14.7% of games) | 10.9% (35.3% of games) | 38.2 squares |
| **Cognitive flooding** | 77.0% (51.4% of games) | 25.9% (14.3% of games) | 14.7% (34.3% of games) | 36.0 squares |
| **Fortress lock** | 67.7% (21.7% of games) | 40.4% (11.3% of games) | 4.1% (67.0% of games) | 25.5 squares |
| **Fortress lock (marking)** | 87.9% (42.1% of games) | 43.8% (10.7% of games) | 23.0% (47.2% of games) | 29.3 squares |
| **Controlled compression** | 74.6% (57.8% of games) | 26.4% (14.5% of games) | 11.4% (27.7% of games) | 34.7 squares |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 42 | 2.2 | 45 | 2.4 |
| **Scaffolding** | 41 | 2.2 | 44 | 2.4 |
| **Counter-trap** | 42 | 2.3 | 44 | 2.3 |
| **Cognitive flooding** | 42 | 2.3 | 45 | 2.4 |
| **Fortress lock** | 41 | 2.6 | 37 | 2.3 |
| **Fortress lock (marking)** | 40 | 2.5 | 40 | 2.3 |
| **Controlled compression** | 43 | 2.5 | 44 | 2.3 |

## micro-ramp-fortify@0.1.0: 2 min games, human limits off

`micro-ramp-fortify@0.1.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 77 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 95.9%. Ended by dominance: 33.6%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 71.0% [62.5–80.0%], 140-4-56 | 5.0% [1.0–10.0%], 10-0-190 | 0.0% [≤3.0%], 0-0-200 | 20.5% [13.5–28.0%], 36-10-154 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 68.5% [59.5–77.5%], 134-6-60 | 1.0% [0.0–3.0%], 2-0-198 | 1.0% [0.0–3.0%], 2-0-198 | 19.5% [12.5–27.0%], 38-2-160 | 48.0% [38.5–58.0%], 92-8-100 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 46.0% [36.5–55.0%], 86-12-102 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 13.5% [7.5–20.0%], 26-2-172 | 38.0% [29.0–47.0%], 76-0-124 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 63.0% [54.0–71.5%], 122-8-70 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 22.0% [14.5–29.5%], 40-8-152 | 34.0% [25.0–42.5%], 64-8-128 |
| **Fortress lock** | 92.5% [87.0–97.0%], 184-2-14 | 59.0% [49.5–68.5%], 114-8-78 | 2.0% [0.0–5.0%], 4-0-196 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 1.0% [0.0–3.0%], 2-0-198 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 77.0% [69.0–85.0%], 152-4-44 | 4.5% [1.0–8.5%], 8-2-190 | 2.0% [0.0–5.0%], 4-0-196 | 31.5% [23.0–40.5%], 60-6-134 | 53.5% [44.0–63.0%], 98-18-84 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 66.0% [57.5–75.0%], 128-8-64 | 2.0% [0.0–5.0%], 4-0-196 | 1.0% [0.0–3.0%], 2-0-198 | 25.5% [18.0–34.0%], 50-2-148 | 46.5% [37.0–55.5%], 82-22-96 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −2.5 pts [−14.0, +9.0] | −4.0 pts [−9.0, +0.0] | +1.0 pts [+0.0, +3.0] | −1.0 pts [−12.5, +10.0] | −1.1 pts [−4.1, +1.8] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −25.0 pts [−38.0, −12.0] | −5.0 pts [−10.0, −1.0] | +0.0 pts [+0.0, +0.0] | −7.0 pts [−17.0, +3.0] | −6.2 pts [−9.0, −3.3] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −8.0 pts [−19.5, +4.0] | −4.0 pts [−9.0, +1.0] | +0.0 pts [+0.0, +0.0] | +1.5 pts [−10.0, +13.0] | −1.7 pts [−4.7, +1.3] |
| **Fortress lock** | −7.5 pts [−12.5, −3.0] | −41.0 pts [−50.5, −31.5] | −69.0 pts [−77.5, −59.0] | −5.0 pts [−10.0, −1.0] | +0.0 pts [+0.0, +0.0] | −20.5 pts [−28.0, −13.0] | −23.8 pts [−26.5, −20.9] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +6.0 pts [−5.5, +18.0] | −0.5 pts [−5.0, +4.0] | +2.0 pts [+0.0, +5.0] | +11.0 pts [+0.0, +21.5] | +3.1 pts [+0.1, +6.2] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −5.0 pts [−18.0, +7.5] | −3.0 pts [−8.0, +2.0] | +1.0 pts [+0.0, +3.0] | +5.0 pts [−5.5, +15.0] | −0.3 pts [−3.4, +2.7] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 55.9% (45.2% of games) | 27.7% (17.0% of games) | 21.1% (37.8% of games) | 39.0 squares |
| **Scaffolding** | 71.0% (39.3% of games) | 23.3% (11.4% of games) | 17.3% (49.3% of games) | 40.2 squares |
| **Counter-trap** | 62.8% (38.0% of games) | 21.6% (14.7% of games) | 10.8% (47.2% of games) | 41.2 squares |
| **Cognitive flooding** | 59.0% (45.2% of games) | 18.7% (17.0% of games) | 15.7% (37.8% of games) | 40.3 squares |
| **Fortress lock** | 82.4% (19.9% of games) | 51.7% (10.1% of games) | 5.9% (70.0% of games) | 31.4 squares |
| **Fortress lock (marking)** | 89.5% (42.3% of games) | 45.4% (11.1% of games) | 17.8% (46.6% of games) | 39.6 squares |
| **Controlled compression** | 68.7% (52.1% of games) | 23.2% (10.2% of games) | 16.4% (37.7% of games) | 43.7 squares |
