# Advanced strategies: rules

Strategies and control share the intermediate skill level of the style players (160 ms decision latency, 3-segment planning, 3% blunders). Opponents are the menu levels plus the raider with marking (the strongest style found so far). Command: `pnpm sim:strategies 100 --part=rules`.

## micro-fortify@0.1.0 with the speed ramp: 2 min games, human limits off

`micro-fortify+ramp@0.1.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 71 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 89.0%. Ended by dominance: 30.2%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 76.5% [68.0–84.5%], 148-10-42 | 12.0% [6.5–18.5%], 16-16-168 | 6.5% [2.5–11.0%], 8-10-182 | 14.5% [8.5–21.5%], 26-6-168 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 57.0% [47.5–67.0%], 110-8-82 | 16.5% [10.0–24.0%], 28-10-162 | 7.0% [3.0–12.0%], 14-0-186 | 21.5% [14.5–30.0%], 40-6-154 | 44.0% [35.0–53.0%], 82-12-106 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 46.0% [36.5–55.5%], 88-8-104 | 8.0% [3.0–13.5%], 14-4-182 | 7.0% [3.0–12.0%], 14-0-186 | 10.5% [5.0–16.5%], 20-2-178 | 35.0% [26.0–44.0%], 66-8-126 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 47.0% [37.0–56.5%], 90-8-102 | 14.5% [8.0–22.0%], 28-2-170 | 10.5% [5.0–16.5%], 20-2-178 | 8.5% [3.5–14.5%], 16-2-182 | 49.0% [39.5–58.5%], 88-20-92 |
| **Fortress lock** | 85.5% [78.5–91.5%], 168-6-26 | 54.5% [45.0–64.5%], 104-10-86 | 1.5% [0.0–4.0%], 2-2-196 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 60.5% [51.0–70.0%], 118-6-76 | 13.5% [7.0–20.0%], 26-2-172 | 12.0% [6.0–18.5%], 22-4-174 | 24.5% [16.5–32.5%], 44-10-146 | 39.0% [29.5–48.5%], 70-16-114 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 62.0% [52.5–71.0%], 122-4-74 | 12.5% [6.5–19.0%], 22-6-172 | 6.5% [2.0–11.5%], 12-2-186 | 19.5% [12.0–27.5%], 38-2-160 | 46.0% [36.5–55.5%], 88-8-104 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −19.5 pts [−32.0, −6.0] | +4.5 pts [−4.5, +13.5] | +0.5 pts [−5.5, +6.5] | +7.0 pts [−4.0, +17.5] | −1.3 pts [−4.8, +2.3] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −30.5 pts [−42.5, −17.5] | −4.0 pts [−12.0, +4.0] | +0.5 pts [−6.0, +6.5] | −4.0 pts [−13.0, +5.0] | −6.3 pts [−9.3, −3.2] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −29.5 pts [−41.5, −17.5] | +2.5 pts [−6.5, +12.0] | +4.0 pts [−2.5, +10.5] | −6.0 pts [−14.5, +2.5] | −4.8 pts [−8.0, −1.7] |
| **Fortress lock** | −14.5 pts [−21.0, −8.0] | −45.5 pts [−55.0, −36.5] | −75.0 pts [−82.5, −66.5] | −12.0 pts [−18.0, −6.5] | −6.5 pts [−11.0, −2.5] | −13.5 pts [−20.5, −7.0] | −27.8 pts [−30.3, −25.3] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | −1.0 pts [−3.0, +0.0] | −16.0 pts [−27.5, −4.0] | +1.5 pts [−7.0, +9.5] | +5.5 pts [−1.5, +12.5] | +10.0 pts [−1.5, +21.0] | −0.0 pts [−3.3, +3.5] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −14.5 pts [−26.0, −3.0] | +0.5 pts [−8.0, +9.0] | +0.0 pts [−6.0, +6.0] | +5.0 pts [−5.0, +15.0] | −1.5 pts [−4.7, +1.7] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 66.2% (31.3% of games) | 38.0% (10.6% of games) | 15.8% (58.2% of games) | 27.9 squares |
| **Scaffolding** | 68.5% (27.7% of games) | 41.5% (10.5% of games) | 16.8% (61.8% of games) | 29.3 squares |
| **Counter-trap** | 60.0% (20.8% of games) | 20.0% (10.4% of games) | 14.3% (68.8% of games) | 29.1 squares |
| **Cognitive flooding** | 58.3% (26.7% of games) | 22.5% (11.9% of games) | 13.2% (61.4% of games) | 28.9 squares |
| **Fortress lock** | 85.3% (19.8% of games) | 52.9% (6.0% of games) | 6.9% (74.2% of games) | 29.4 squares |
| **Fortress lock (marking)** | 89.9% (45.0% of games) | 39.5% (9.8% of games) | 13.8% (45.2% of games) | 32.3 squares |
| **Controlled compression** | 76.8% (41.9% of games) | 26.2% (8.5% of games) | 11.2% (49.6% of games) | 37.3 squares |

## micro-fortify@0.1.0 with the speed ramp: 2 min games, human limits on

`micro-fortify+ramp@0.1.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 69 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 88.6%. Ended by dominance: 30.8%.
Across all players: 294 decisions per player per game, mean extra latency 56 ms, misclicks 1.8% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 69.5% [60.5–78.0%], 134-10-56 | 14.0% [8.0–21.0%], 26-4-170 | 4.0% [1.0–8.0%], 8-0-192 | 28.5% [20.5–37.5%], 54-6-140 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 56.0% [46.5–65.5%], 106-12-82 | 12.5% [6.5–19.0%], 24-2-174 | 3.5% [0.5–7.5%], 6-2-192 | 29.5% [21.0–38.5%], 52-14-134 | 48.5% [38.5–58.0%], 96-2-102 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 51.5% [42.0–61.0%], 98-10-92 | 4.5% [1.0–8.5%], 8-2-190 | 1.0% [0.0–3.0%], 2-0-198 | 12.5% [7.0–19.0%], 20-10-170 | 33.0% [24.5–42.0%], 60-12-128 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 70.5% [61.0–79.5%], 140-2-58 | 11.5% [6.0–17.5%], 18-10-172 | 9.5% [4.0–15.5%], 18-2-180 | 23.5% [15.5–32.0%], 44-6-150 | 54.5% [45.0–64.0%], 104-10-86 |
| **Fortress lock** | 87.0% [80.0–93.0%], 174-0-26 | 38.0% [28.5–48.0%], 74-4-122 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 98.5% [96.0–100.0%], 196-2-2 | 63.5% [54.5–72.5%], 120-14-66 | 4.0% [1.0–8.0%], 6-4-190 | 5.5% [1.5–10.0%], 10-2-188 | 41.0% [31.0–51.0%], 82-0-118 | 52.0% [42.5–61.5%], 96-16-88 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 60.5% [51.5–69.5%], 116-10-74 | 7.0% [2.5–12.0%], 12-4-184 | 5.0% [1.0–9.0%], 10-0-190 | 22.0% [14.0–30.0%], 44-0-156 | 55.0% [46.0–65.0%], 104-12-84 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −13.5 pts [−28.0, +1.0] | −1.5 pts [−10.5, +7.0] | −0.5 pts [−5.5, +5.0] | +1.0 pts [−10.0, +12.5] | −2.4 pts [−6.1, +1.1] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −18.0 pts [−31.0, −5.0] | −9.5 pts [−17.5, −2.0] | −3.0 pts [−7.0, +1.0] | −16.0 pts [−27.0, −4.5] | −7.8 pts [−11.2, −4.3] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +1.0 pts [−12.5, +15.5] | −2.5 pts [−11.5, +6.0] | +5.5 pts [+0.5, +11.0] | −5.0 pts [−15.5, +6.0] | −0.2 pts [−3.8, +3.5] |
| **Fortress lock** | −13.0 pts [−20.0, −7.0] | −62.0 pts [−71.5, −53.0] | −69.5 pts [−78.0, −60.5] | −14.0 pts [−21.5, −7.5] | −4.0 pts [−8.0, −1.0] | −28.5 pts [−37.5, −19.5] | −31.8 pts [−35.3, −28.2] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | −1.5 pts [−4.0, +0.0] | −6.0 pts [−18.0, +6.5] | −10.0 pts [−17.0, −3.5] | +1.5 pts [−4.0, +7.5] | +12.5 pts [+0.0, +25.0] | −0.6 pts [−3.8, +2.6] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −9.0 pts [−20.5, +3.0] | −7.0 pts [−14.5, +0.0] | +1.0 pts [−4.0, +6.0] | −6.5 pts [−18.5, +6.0] | −3.6 pts [−7.1, −0.3] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 69.4% (29.1% of games) | 34.4% (10.8% of games) | 21.8% (60.0% of games) | 29.6 squares |
| **Scaffolding** | 71.6% (30.8% of games) | 35.7% (9.2% of games) | 17.6% (60.0% of games) | 30.7 squares |
| **Counter-trap** | 66.8% (24.7% of games) | 28.6% (7.8% of games) | 12.0% (67.5% of games) | 31.6 squares |
| **Cognitive flooding** | 73.2% (26.5% of games) | 37.3% (12.8% of games) | 18.7% (60.8% of games) | 30.1 squares |
| **Fortress lock** | 81.3% (18.4% of games) | 48.5% (5.9% of games) | 5.5% (75.7% of games) | 27.9 squares |
| **Fortress lock (marking)** | 89.3% (44.3% of games) | 46.1% (8.8% of games) | 14.8% (46.9% of games) | 33.1 squares |
| **Controlled compression** | 76.9% (43.6% of games) | 30.8% (7.9% of games) | 10.6% (48.5% of games) | 37.0 squares |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 47 | 4.9 | 50 | 5.3 |
| **Scaffolding** | 46 | 4.8 | 49 | 5.1 |
| **Counter-trap** | 46 | 4.8 | 48 | 4.9 |
| **Cognitive flooding** | 45 | 4.7 | 50 | 5.1 |
| **Fortress lock** | 48 | 5.7 | 43 | 4.6 |
| **Fortress lock (marking)** | 48 | 5.8 | 47 | 5.4 |
| **Controlled compression** | 47 | 4.9 | 48 | 4.8 |

## micro-held@0.1.0 with the speed ramp: 2 min games, human limits off

`micro-held+ramp@0.1.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 88 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 87.1%. Ended by dominance: 26.6%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 89.0% [83.0–95.0%], 178-0-22 | 10.0% [5.0–16.0%], 20-0-180 | 5.0% [1.0–10.0%], 10-0-190 | 25.5% [17.5–34.0%], 50-2-148 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 65.0% [56.0–74.0%], 130-0-70 | 10.0% [5.0–16.0%], 20-0-180 | 2.0% [0.0–5.0%], 4-0-196 | 17.5% [10.5–25.0%], 34-2-164 | 37.5% [28.5–47.0%], 74-2-124 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 80.0% [72.0–87.0%], 160-0-40 | 11.0% [5.0–17.0%], 22-0-178 | 2.0% [0.0–5.0%], 4-0-196 | 17.5% [10.0–25.5%], 34-2-164 | 36.5% [27.0–46.0%], 72-2-126 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 59.0% [49.0–69.0%], 118-0-82 | 8.0% [3.0–14.0%], 16-0-184 | 2.0% [0.0–5.0%], 4-0-196 | 11.0% [5.0–18.0%], 22-0-178 | 29.0% [20.0–38.0%], 58-0-142 |
| **Fortress lock** | 95.0% [90.0–99.0%], 190-0-10 | 67.0% [58.0–76.0%], 134-0-66 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 48.0% [38.0–58.0%], 96-0-104 | 5.0% [1.0–10.0%], 10-0-190 | 2.0% [0.0–5.0%], 4-0-196 | 11.0% [6.0–17.0%], 22-0-178 | 24.0% [16.0–33.0%], 48-0-152 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 59.0% [49.0–68.0%], 118-0-82 | 3.0% [0.0–7.0%], 6-0-194 | 0.0% [≤3.0%], 0-0-200 | 15.5% [9.0–22.5%], 30-2-168 | 26.5% [18.5–35.0%], 52-2-146 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −24.0 pts [−35.0, −13.0] | +0.0 pts [−7.0, +7.0] | −3.0 pts [−8.0, +2.0] | −8.0 pts [−18.0, +2.0] | −5.8 pts [−9.0, −2.8] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −9.0 pts [−19.0, +1.0] | +1.0 pts [−6.0, +9.0] | −3.0 pts [−8.0, +1.0] | −8.0 pts [−18.0, +1.0] | −3.2 pts [−5.8, −0.5] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −30.0 pts [−41.0, −19.0] | −2.0 pts [−10.0, +5.0] | −3.0 pts [−7.0, +0.0] | −14.5 pts [−24.0, −6.0] | −8.3 pts [−11.3, −5.4] |
| **Fortress lock** | −5.0 pts [−10.0, −1.0] | −33.0 pts [−42.0, −24.0] | −88.0 pts [−94.0, −81.0] | −10.0 pts [−16.0, −4.0] | −5.0 pts [−10.0, −1.0] | −25.5 pts [−34.5, −17.5] | −27.7 pts [−30.4, −25.2] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −41.0 pts [−53.0, −30.0] | −5.0 pts [−12.0, +2.0] | −3.0 pts [−8.0, +2.0] | −14.5 pts [−25.5, −3.5] | −10.6 pts [−13.6, −7.8] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −30.0 pts [−41.0, −19.0] | −7.0 pts [−14.0, +0.0] | −5.0 pts [−10.0, −1.0] | −10.0 pts [−19.0, +0.0] | −8.7 pts [−11.3, −5.8] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 86.4% (35.2% of games) | 34.2% (13.0% of games) | 6.6% (51.8% of games) | 26.8 squares |
| **Scaffolding** | 83.1% (28.6% of games) | 26.5% (11.8% of games) | 4.3% (59.6% of games) | 27.0 squares |
| **Counter-trap** | 86.1% (28.2% of games) | 32.5% (14.5% of games) | 7.3% (57.3% of games) | 26.0 squares |
| **Cognitive flooding** | 82.4% (27.0% of games) | 28.6% (9.5% of games) | 3.6% (63.4% of games) | 27.8 squares |
| **Fortress lock** | 89.5% (23.3% of games) | 66.7% (5.2% of games) | 5.6% (71.5% of games) | 28.5 squares |
| **Fortress lock (marking)** | 92.6% (35.3% of games) | 34.0% (8.8% of games) | 4.3% (55.9% of games) | 35.0 squares |
| **Controlled compression** | 87.0% (29.5% of games) | 29.2% (12.8% of games) | 3.3% (57.7% of games) | 29.8 squares |

## micro-held@0.1.0 with the speed ramp: 2 min games, human limits on

`micro-held+ramp@0.1.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 97 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 86.0%. Ended by dominance: 27.9%.
Across all players: 263 decisions per player per game, mean extra latency 92 ms, misclicks 2.7% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 79.0% [71.0–87.0%], 158-0-42 | 3.0% [0.0–7.0%], 6-0-194 | 0.0% [≤3.0%], 0-0-200 | 27.0% [19.0–36.0%], 54-0-146 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 58.0% [49.0–68.0%], 116-0-84 | 2.0% [0.0–5.0%], 4-0-196 | 0.0% [≤3.0%], 0-0-200 | 22.0% [14.0–31.0%], 44-0-156 | 32.0% [23.0–41.0%], 64-0-136 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 65.0% [55.0–74.0%], 130-0-70 | 5.0% [1.0–10.0%], 10-0-190 | 0.0% [≤3.0%], 0-0-200 | 17.0% [10.0–24.0%], 34-0-166 | 43.0% [33.0–53.0%], 86-0-114 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 58.0% [49.0–68.0%], 116-0-84 | 2.0% [0.0–5.0%], 4-0-196 | 0.0% [≤3.0%], 0-0-200 | 9.0% [4.0–15.0%], 18-0-182 | 31.0% [23.0–40.0%], 62-0-138 |
| **Fortress lock** | 93.0% [88.0–97.0%], 186-0-14 | 60.0% [51.0–69.0%], 120-0-80 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 55.0% [45.0–64.0%], 110-0-90 | 2.0% [0.0–5.0%], 4-0-196 | 1.0% [0.0–3.0%], 2-0-198 | 15.0% [8.0–22.0%], 30-0-170 | 36.0% [26.0–45.0%], 72-0-128 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 55.0% [44.0–64.0%], 110-0-90 | 0.0% [≤3.0%], 0-0-200 | 1.0% [0.0–3.0%], 2-0-198 | 14.0% [8.0–21.0%], 28-0-172 | 19.0% [12.0–27.0%], 38-0-162 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −21.0 pts [−33.0, −9.0] | −1.0 pts [−5.0, +3.0] | +0.0 pts [+0.0, +0.0] | −5.0 pts [−16.0, +6.0] | −4.5 pts [−7.3, −1.7] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −14.0 pts [−25.0, −2.0] | +2.0 pts [−3.0, +8.0] | +0.0 pts [+0.0, +0.0] | −10.0 pts [−20.0, +0.0] | −3.7 pts [−6.5, −0.8] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −21.0 pts [−32.0, −10.0] | −1.0 pts [−6.0, +3.0] | +0.0 pts [+0.0, +0.0] | −18.0 pts [−29.0, −8.0] | −6.7 pts [−9.3, −4.0] |
| **Fortress lock** | −7.0 pts [−13.0, −3.0] | −40.0 pts [−49.0, −30.0] | −79.0 pts [−86.0, −71.0] | −3.0 pts [−7.0, +0.0] | +0.0 pts [+0.0, +0.0] | −27.0 pts [−36.0, −18.0] | −26.0 pts [−28.5, −23.5] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −24.0 pts [−37.0, −11.0] | −1.0 pts [−5.0, +3.0] | +1.0 pts [+0.0, +3.0] | −12.0 pts [−23.0, −1.0] | −6.0 pts [−8.8, −3.2] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −24.0 pts [−36.0, −12.0] | −3.0 pts [−7.0, +0.0] | +1.0 pts [+0.0, +3.0] | −13.0 pts [−23.0, −3.0] | −6.5 pts [−9.2, −3.8] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 73.0% (34.8% of games) | 25.0% (9.2% of games) | 10.6% (56.1% of games) | 28.0 squares |
| **Scaffolding** | 71.4% (31.7% of games) | 20.5% (10.0% of games) | 6.2% (58.3% of games) | 27.9 squares |
| **Counter-trap** | 72.5% (27.5% of games) | 18.9% (12.2% of games) | 9.9% (60.3% of games) | 27.4 squares |
| **Cognitive flooding** | 71.7% (28.8% of games) | 13.2% (8.6% of games) | 5.8% (62.6% of games) | 29.4 squares |
| **Fortress lock** | 93.5% (21.5% of games) | 58.8% (5.9% of games) | 3.8% (72.7% of games) | 28.7 squares |
| **Fortress lock (marking)** | 86.7% (39.4% of games) | 36.8% (7.1% of games) | 5.6% (53.5% of games) | 35.5 squares |
| **Controlled compression** | 70.1% (31.4% of games) | 29.4% (10.9% of games) | 8.1% (57.7% of games) | 31.4 squares |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 83 | 6.8 | 85 | 6.8 |
| **Scaffolding** | 81 | 6.6 | 84 | 6.7 |
| **Counter-trap** | 83 | 6.8 | 87 | 7.0 |
| **Cognitive flooding** | 81 | 6.6 | 84 | 7.1 |
| **Fortress lock** | 70 | 7.3 | 65 | 5.9 |
| **Fortress lock (marking)** | 79 | 7.2 | 78 | 6.6 |
| **Controlled compression** | 83 | 6.9 | 85 | 7.0 |

## micro-enclose@0.1.0 with the speed ramp: 2 min games, human limits off

`micro-enclose+ramp@0.1.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 215 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 82.3%. Ended by dominance: 28.8%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 74.0% [65.0–82.0%], 144-8-48 | 10.5% [5.0–16.5%], 18-6-176 | 3.5% [0.5–7.5%], 6-2-192 | 39.5% [30.0–48.5%], 72-14-114 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 69.5% [60.5–78.0%], 130-18-52 | 10.0% [4.5–16.0%], 18-4-178 | 4.0% [1.0–8.0%], 8-0-192 | 36.5% [27.0–45.5%], 68-10-122 | 44.5% [35.5–54.0%], 80-18-102 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 65.0% [55.5–73.5%], 124-12-64 | 9.5% [4.5–15.0%], 16-6-178 | 3.0% [0.5–6.5%], 4-4-192 | 31.0% [22.0–39.5%], 52-20-128 | 35.0% [26.5–44.0%], 64-12-124 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 53.5% [44.0–63.0%], 102-10-88 | 9.0% [4.0–15.0%], 16-4-180 | 4.0% [1.0–8.0%], 8-0-192 | 20.5% [13.0–28.0%], 38-6-156 | 35.5% [26.5–45.0%], 68-6-126 |
| **Fortress lock** | 83.5% [76.5–90.0%], 160-14-26 | 51.0% [41.5–61.0%], 100-4-96 | 0.5% [0.0–1.5%], 0-2-198 | 1.0% [0.0–3.0%], 2-0-198 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 0.5% [0.0–1.5%], 0-2-198 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 97.5% [94.0–100.0%], 194-2-4 | 54.0% [44.5–63.5%], 104-8-88 | 5.5% [1.5–10.5%], 10-2-188 | 3.0% [0.0–7.0%], 6-0-194 | 28.0% [19.5–36.5%], 50-12-138 | 25.5% [17.5–34.0%], 44-14-142 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 55.0% [45.5–64.5%], 104-12-84 | 8.0% [3.5–13.0%], 12-8-180 | 5.5% [1.5–10.0%], 10-2-188 | 25.0% [17.0–33.0%], 42-16-142 | 32.5% [24.0–41.5%], 54-22-124 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −4.5 pts [−15.5, +6.5] | −0.5 pts [−8.0, +7.5] | +0.5 pts [−5.0, +6.0] | −3.0 pts [−16.5, +10.0] | −1.3 pts [−4.8, +2.3] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −9.0 pts [−21.5, +3.5] | −1.0 pts [−8.5, +7.0] | −0.5 pts [−5.0, +4.0] | −8.5 pts [−21.0, +4.0] | −3.2 pts [−6.7, +0.2] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −20.5 pts [−32.5, −9.0] | −1.5 pts [−9.0, +6.0] | +0.5 pts [−4.5, +6.0] | −19.0 pts [−30.5, −7.0] | −6.8 pts [−9.9, −3.5] |
| **Fortress lock** | −16.5 pts [−23.5, −9.5] | −49.0 pts [−59.0, −40.0] | −73.5 pts [−81.5, −65.0] | −9.5 pts [−15.5, −3.5] | −2.5 pts [−6.5, +1.5] | −39.5 pts [−49.0, −30.5] | −31.7 pts [−34.8, −28.7] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | −2.5 pts [−6.0, +0.0] | −20.0 pts [−32.5, −8.0] | −5.0 pts [−12.0, +2.0] | −0.5 pts [−5.5, +4.5] | −11.5 pts [−24.5, +1.0] | −6.6 pts [−10.3, −2.9] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −19.0 pts [−30.5, −7.0] | −2.5 pts [−10.0, +5.0] | +2.0 pts [−3.5, +8.0] | −14.5 pts [−27.5, −3.0] | −5.7 pts [−9.3, −2.2] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 72.3% (30.1% of games) | 36.6% (13.2% of games) | 16.4% (56.7% of games) | 25.8 squares |
| **Scaffolding** | 70.8% (26.7% of games) | 37.2% (9.2% of games) | 17.9% (64.1% of games) | 25.7 squares |
| **Counter-trap** | 62.7% (26.3% of games) | 44.3% (12.6% of games) | 13.7% (61.1% of games) | 24.1 squares |
| **Cognitive flooding** | 60.8% (27.3% of games) | 29.3% (10.8% of games) | 11.4% (61.9% of games) | 24.9 squares |
| **Fortress lock** | 76.2% (24.0% of games) | 76.3% (3.6% of games) | 6.7% (72.4% of games) | 28.9 squares |
| **Fortress lock (marking)** | 89.9% (35.9% of games) | 47.2% (6.8% of games) | 12.6% (57.3% of games) | 35.6 squares |
| **Controlled compression** | 66.4% (26.0% of games) | 29.7% (14.7% of games) | 13.8% (59.3% of games) | 26.5 squares |

## micro-enclose@0.1.0 with the speed ramp: 2 min games, human limits on

`micro-enclose+ramp@0.1.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 205 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 81.9%. Ended by dominance: 29.6%.
Across all players: 257 decisions per player per game, mean extra latency 92 ms, misclicks 2.7% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 63.5% [54.5–73.0%], 122-10-68 | 9.5% [4.5–15.0%], 14-10-176 | 3.5% [0.5–7.0%], 4-6-190 | 45.0% [35.5–54.5%], 86-8-106 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 62.5% [53.0–72.0%], 122-6-72 | 10.0% [4.5–16.0%], 18-4-178 | 3.0% [0.5–6.5%], 4-4-192 | 40.5% [31.0–49.5%], 76-10-114 | 52.5% [43.0–61.5%], 98-14-88 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 61.5% [52.5–70.5%], 116-14-70 | 10.0% [5.0–16.5%], 18-4-178 | 3.0% [0.0–7.0%], 6-0-194 | 35.0% [26.0–45.0%], 68-4-128 | 46.0% [36.5–56.0%], 88-8-104 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 48.0% [38.5–58.5%], 90-12-98 | 7.5% [3.0–13.0%], 14-2-184 | 4.5% [1.0–8.5%], 8-2-190 | 35.5% [26.5–44.5%], 68-6-126 | 37.0% [28.0–46.0%], 70-8-122 |
| **Fortress lock** | 81.0% [73.0–88.0%], 160-4-36 | 49.5% [40.0–59.0%], 94-10-96 | 5.0% [1.0–9.0%], 10-0-190 | 1.0% [0.0–3.0%], 2-0-198 | 1.0% [0.0–3.0%], 2-0-198 | 0.5% [0.0–1.5%], 0-2-198 | 2.0% [0.0–5.0%], 4-0-196 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 61.0% [51.5–70.0%], 116-12-72 | 11.0% [5.5–17.0%], 20-4-176 | 4.0% [1.0–8.0%], 8-0-192 | 26.0% [17.5–34.0%], 50-4-146 | 30.5% [21.5–40.0%], 58-6-136 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 57.0% [48.0–67.0%], 106-16-78 | 5.5% [1.5–10.0%], 10-2-188 | 3.0% [0.5–6.0%], 4-4-192 | 28.0% [19.0–37.0%], 56-0-144 | 33.5% [24.5–42.5%], 64-6-130 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −1.0 pts [−14.0, +12.5] | +0.5 pts [−7.0, +8.0] | −0.5 pts [−4.5, +3.5] | −4.5 pts [−17.5, +8.5] | −0.9 pts [−4.4, +2.9] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −2.0 pts [−14.0, +11.0] | +0.5 pts [−7.5, +8.5] | −0.5 pts [−5.0, +4.5] | −10.0 pts [−22.5, +3.0] | −2.0 pts [−5.4, +1.7] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −15.5 pts [−27.5, −2.0] | −2.0 pts [−9.5, +5.5] | +1.0 pts [−4.0, +6.5] | −9.5 pts [−21.0, +3.5] | −4.3 pts [−7.7, −1.0] |
| **Fortress lock** | −19.0 pts [−26.5, −12.0] | −50.5 pts [−60.0, −41.0] | −58.5 pts [−68.5, −48.0] | −8.5 pts [−14.5, −3.0] | −2.5 pts [−6.5, +1.5] | −44.5 pts [−54.0, −35.0] | −30.6 pts [−34.1, −27.0] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −2.5 pts [−15.0, +10.0] | +1.5 pts [−6.0, +9.0] | +0.5 pts [−4.0, +5.5] | −19.0 pts [−31.5, −6.5] | −3.2 pts [−6.8, +0.4] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −6.5 pts [−18.0, +6.0] | −4.0 pts [−11.5, +3.0] | −0.5 pts [−5.0, +4.5] | −17.0 pts [−30.5, −3.0] | −4.7 pts [−8.0, −1.3] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 59.4% (30.5% of games) | 45.2% (7.5% of games) | 19.8% (62.0% of games) | 25.3 squares |
| **Scaffolding** | 60.7% (29.0% of games) | 32.9% (9.8% of games) | 20.0% (61.2% of games) | 26.0 squares |
| **Counter-trap** | 58.8% (27.0% of games) | 37.9% (7.8% of games) | 19.6% (65.2% of games) | 26.0 squares |
| **Cognitive flooding** | 55.5% (25.6% of games) | 27.8% (8.4% of games) | 20.2% (66.0% of games) | 27.1 squares |
| **Fortress lock** | 70.1% (21.6% of games) | 73.7% (3.7% of games) | 11.2% (74.7% of games) | 28.0 squares |
| **Fortress lock (marking)** | 88.2% (38.7% of games) | 51.9% (5.0% of games) | 18.8% (56.3% of games) | 35.1 squares |
| **Controlled compression** | 65.0% (30.2% of games) | 29.3% (9.0% of games) | 17.6% (60.8% of games) | 29.5 squares |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 80 | 6.4 | 84 | 6.7 |
| **Scaffolding** | 79 | 6.4 | 83 | 6.7 |
| **Counter-trap** | 81 | 6.5 | 85 | 6.9 |
| **Cognitive flooding** | 78 | 6.7 | 83 | 7.0 |
| **Fortress lock** | 67 | 6.9 | 61 | 5.1 |
| **Fortress lock (marking)** | 76 | 7.0 | 76 | 6.4 |
| **Controlled compression** | 81 | 6.9 | 84 | 6.9 |

## micro-slowraid@0.1.0 with the speed ramp: 2 min games, human limits off

`micro-slowraid+ramp@0.1.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 81 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 86.1%. Ended by dominance: 25.9%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 73.0% [64.5–81.5%], 142-8-50 | 27.0% [19.0–35.5%], 50-8-142 | 9.0% [4.0–15.0%], 18-0-182 | 21.0% [13.5–29.0%], 38-8-154 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 68.5% [60.0–76.5%], 132-10-58 | 25.5% [18.0–34.0%], 46-10-144 | 4.0% [1.0–8.0%], 6-4-190 | 23.0% [15.5–31.0%], 40-12-148 | 29.5% [21.0–38.5%], 52-14-134 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 63.5% [54.5–72.5%], 120-14-66 | 34.0% [25.0–43.5%], 64-8-128 | 6.0% [2.0–10.5%], 10-4-186 | 27.5% [19.5–36.0%], 50-10-140 | 45.5% [35.5–55.0%], 86-10-104 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 62.0% [52.5–71.0%], 118-12-70 | 15.5% [9.0–23.0%], 30-2-168 | 8.0% [3.0–13.5%], 14-4-182 | 11.0% [5.5–17.5%], 18-8-174 | 31.0% [22.5–40.0%], 56-12-132 |
| **Fortress lock** | 90.0% [84.5–95.0%], 176-8-16 | 59.5% [50.0–69.0%], 114-10-76 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.5% [0.0–1.5%], 0-2-198 | 0.5% [0.0–1.5%], 0-2-198 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 59.0% [50.0–68.5%], 110-16-74 | 17.0% [10.5–24.5%], 30-8-162 | 8.5% [3.5–14.5%], 16-2-182 | 24.5% [16.5–33.0%], 46-6-148 | 36.5% [27.0–45.5%], 70-6-124 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 48.0% [39.0–57.5%], 86-20-94 | 24.0% [16.5–32.0%], 42-12-146 | 3.5% [0.5–7.5%], 6-2-192 | 13.5% [8.0–19.5%], 20-14-166 | 33.0% [24.5–41.5%], 56-20-124 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | −1.0 pts [−3.0, +0.0] | −4.5 pts [−13.5, +5.0] | −1.5 pts [−12.0, +9.0] | −5.0 pts [−12.0, +2.0] | +2.0 pts [−7.5, +12.0] | −1.7 pts [−4.7, +1.5] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −9.5 pts [−21.5, +3.0] | +7.0 pts [−4.0, +18.0] | −3.0 pts [−9.5, +3.5] | +6.5 pts [−4.5, +17.5] | +0.2 pts [−3.5, +3.9] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −11.0 pts [−23.5, +1.0] | −11.5 pts [−22.0, −1.0] | −1.0 pts [−7.5, +5.5] | −10.0 pts [−18.5, −1.5] | −5.6 pts [−8.9, −2.2] |
| **Fortress lock** | −10.0 pts [−15.5, −5.0] | −40.5 pts [−50.0, −31.5] | −73.0 pts [−81.5, −64.0] | −27.0 pts [−35.5, −19.0] | −9.0 pts [−15.0, −4.0] | −20.5 pts [−28.5, −13.0] | −30.0 pts [−33.7, −26.3] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −14.0 pts [−25.0, −3.0] | −10.0 pts [−21.0, +1.0] | −0.5 pts [−8.0, +7.0] | +3.5 pts [−7.0, +14.0] | −3.5 pts [−7.2, −0.0] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −25.0 pts [−36.5, −13.5] | −3.0 pts [−14.0, +8.0] | −5.5 pts [−12.0, +1.0] | −7.5 pts [−16.5, +1.5] | −6.8 pts [−10.5, −3.3] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 73.8% (33.4% of games) | 40.2% (19.8% of games) | 12.9% (46.8% of games) | 22.6 squares |
| **Scaffolding** | 75.5% (23.5% of games) | 58.2% (13.8% of games) | 17.3% (62.7% of games) | 24.5 squares |
| **Counter-trap** | 71.2% (32.3% of games) | 35.6% (21.9% of games) | 14.5% (45.8% of games) | 20.7 squares |
| **Cognitive flooding** | 67.6% (29.4% of games) | 44.1% (11.5% of games) | 11.6% (59.1% of games) | 24.7 squares |
| **Fortress lock** | 81.5% (21.5% of games) | 69.4% (6.2% of games) | 5.3% (72.3% of games) | 28.4 squares |
| **Fortress lock (marking)** | 90.0% (41.4% of games) | 35.6% (10.6% of games) | 14.2% (48.0% of games) | 31.6 squares |
| **Controlled compression** | 69.9% (31.7% of games) | 29.9% (21.1% of games) | 15.1% (47.2% of games) | 27.4 squares |

## micro-slowraid@0.1.0 with the speed ramp: 2 min games, human limits on

`micro-slowraid+ramp@0.1.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 9,600 games in 84 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 85.3%. Ended by dominance: 27.4%.
Across all players: 232 decisions per player per game, mean extra latency 77 ms, misclicks 2.3% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 75.5% [67.0–83.5%], 144-14-42 | 16.0% [9.0–23.5%], 28-8-164 | 6.5% [2.0–11.5%], 12-2-186 | 38.0% [29.0–47.0%], 76-0-124 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 98.5% [96.0–100.0%], 196-2-2 | 66.0% [57.0–74.5%], 126-12-62 | 10.5% [5.0–16.5%], 18-6-176 | 8.0% [3.0–14.0%], 16-0-184 | 33.0% [24.0–42.0%], 64-4-132 | 47.0% [37.5–56.0%], 92-4-104 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 57.5% [48.5–66.5%], 112-6-82 | 10.5% [5.0–17.0%], 20-2-178 | 3.0% [0.0–7.0%], 6-0-194 | 37.0% [28.0–46.5%], 68-12-120 | 38.5% [29.0–48.0%], 76-2-122 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 62.5% [53.0–72.0%], 118-14-68 | 7.0% [2.5–12.0%], 12-4-184 | 4.0% [1.0–8.0%], 8-0-192 | 21.0% [13.5–28.5%], 38-8-154 | 34.5% [26.0–43.5%], 66-6-128 |
| **Fortress lock** | 86.0% [79.0–92.0%], 172-0-28 | 53.5% [44.0–63.0%], 102-10-88 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 2.0% [0.0–5.0%], 4-0-196 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 56.0% [46.5–65.5%], 108-8-84 | 16.0% [9.5–23.0%], 30-4-166 | 5.0% [1.5–9.5%], 8-4-188 | 24.0% [16.0–32.5%], 44-8-148 | 43.0% [33.0–52.5%], 80-12-108 |
| **Controlled compression** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 41.5% [32.5–51.0%], 74-18-108 | 10.5% [5.0–16.5%], 16-10-174 | 4.0% [1.0–8.0%], 6-4-190 | 25.5% [17.5–34.0%], 48-6-146 | 27.0% [19.0–35.5%], 44-20-136 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | −1.5 pts [−4.0, +0.0] | −9.5 pts [−22.0, +3.0] | −5.5 pts [−15.0, +3.5] | +1.5 pts [−4.5, +8.0] | −5.0 pts [−17.0, +7.0] | −3.3 pts [−7.0, +0.2] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −18.0 pts [−30.0, −6.0] | −5.5 pts [−15.0, +3.5] | −3.5 pts [−9.5, +2.5] | −1.0 pts [−14.0, +12.0] | −4.7 pts [−8.9, −0.5] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −13.0 pts [−25.5, +0.0] | −9.0 pts [−17.5, −0.5] | −2.5 pts [−9.0, +3.5] | −17.0 pts [−29.0, −5.0] | −6.9 pts [−10.5, −3.3] |
| **Fortress lock** | −14.0 pts [−21.0, −8.0] | −46.5 pts [−56.5, −37.0] | −74.5 pts [−82.5, −66.5] | −16.0 pts [−23.5, −9.5] | −6.5 pts [−11.5, −2.5] | −38.0 pts [−47.0, −28.0] | −32.6 pts [−36.0, −29.2] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −19.5 pts [−31.0, −7.5] | +0.0 pts [−11.0, +11.0] | −1.5 pts [−8.0, +4.5] | −14.0 pts [−26.5, −1.5] | −5.8 pts [−9.6, −2.1] |
| **Controlled compression** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −34.0 pts [−46.0, −21.5] | −5.5 pts [−14.5, +3.5] | −2.5 pts [−8.0, +3.0] | −12.5 pts [−24.5, −0.5] | −9.1 pts [−12.8, −5.3] |

Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread (standard deviation) of the final square margin.

| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 67.1% (33.8% of games) | 51.0% (11.3% of games) | 21.3% (54.9% of games) | 26.2 squares |
| **Scaffolding** | 71.6% (23.9% of games) | 32.6% (9.9% of games) | 22.0% (66.2% of games) | 26.6 squares |
| **Counter-trap** | 56.8% (27.5% of games) | 43.2% (10.3% of games) | 19.1% (62.2% of games) | 25.5 squares |
| **Cognitive flooding** | 70.7% (24.9% of games) | 40.9% (7.4% of games) | 16.1% (67.6% of games) | 27.8 squares |
| **Fortress lock** | 79.9% (20.2% of games) | 44.1% (5.9% of games) | 7.2% (73.9% of games) | 27.7 squares |
| **Fortress lock (marking)** | 81.8% (42.7% of games) | 27.9% (7.8% of games) | 18.2% (49.5% of games) | 35.1 squares |
| **Controlled compression** | 71.9% (31.7% of games) | 31.8% (9.1% of games) | 14.5% (59.2% of games) | 31.0 squares |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 70 | 5.1 | 72 | 5.1 |
| **Scaffolding** | 67 | 5.0 | 70 | 4.9 |
| **Counter-trap** | 71 | 5.0 | 73 | 5.0 |
| **Cognitive flooding** | 70 | 5.3 | 72 | 5.3 |
| **Fortress lock** | 60 | 6.0 | 54 | 4.6 |
| **Fortress lock (marking)** | 67 | 5.7 | 65 | 4.9 |
| **Controlled compression** | 71 | 5.3 | 72 | 5.1 |
