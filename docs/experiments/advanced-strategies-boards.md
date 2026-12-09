# Advanced strategies: boards

Strategies and control share the intermediate skill level of the style players (160 ms decision latency, 3-segment planning, 3% blunders). Opponents are the menu levels plus the raider with marking (the strongest style found so far). Command: `pnpm sim:strategies 100 --part=boards`.

## beginner boards, 1 min games, human limits off

`micro-ramp@0.2.0`, beginner boards, 1 min games, 100 random boards per pairing, sides swapped: 8,200 games in 35 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 91.8%. Ended by dominance: 13.3%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 68.0% [58.5–77.0%], 132-8-60 | 37.0% [28.0–46.5%], 70-8-122 | 13.0% [8.0–18.5%], 10-32-158 | 46.0% [36.5–55.5%], 86-12-102 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 98.0% [95.0–100.0%], 196-0-4 | 60.5% [51.5–69.5%], 116-10-74 | 30.0% [21.5–39.0%], 54-12-134 | 9.5% [4.0–15.0%], 14-10-176 | 34.5% [25.5–43.5%], 66-6-128 | 38.0% [29.5–47.5%], 68-16-116 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 70.0% [61.0–78.0%], 132-16-52 | 25.5% [17.5–33.5%], 46-10-144 | 13.0% [7.5–19.0%], 14-24-162 | 39.0% [29.5–47.5%], 72-12-116 | 41.0% [32.0–50.5%], 72-20-108 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 50.5% [41.0–59.5%], 98-6-96 | 29.5% [21.0–38.5%], 58-2-140 | 18.0% [11.0–25.5%], 30-12-158 | 31.0% [22.5–40.0%], 60-4-136 | 35.0% [26.0–44.0%], 66-8-126 |
| **Fortress lock** | 67.5% [58.5–76.5%], 132-6-62 | 37.5% [28.5–46.5%], 70-10-120 | 3.0% [0.5–6.5%], 4-4-192 | 1.0% [0.0–3.0%], 2-0-198 | 2.0% [0.0–5.0%], 4-0-196 | 2.5% [0.0–5.5%], 4-2-194 | 2.0% [0.0–5.0%], 4-0-196 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 61.5% [52.0–71.0%], 116-14-70 | 26.0% [18.0–35.0%], 48-8-144 | 13.5% [7.5–20.5%], 26-2-172 | 22.0% [14.5–30.0%], 40-8-152 | 36.0% [27.0–45.0%], 72-0-128 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | −2.0 pts [−5.0, +0.0] | −7.5 pts [−20.0, +4.5] | −7.0 pts [−18.0, +3.5] | −3.5 pts [−10.0, +2.5] | −11.5 pts [−23.0, +0.0] | −5.3 pts [−8.8, −1.6] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +2.0 pts [−9.5, +14.0] | −11.5 pts [−20.0, −3.5] | +0.0 pts [−7.0, +7.0] | −7.0 pts [−17.5, +3.0] | −2.8 pts [−5.8, +0.3] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −17.5 pts [−29.5, −5.5] | −7.5 pts [−18.0, +2.5] | +5.0 pts [−2.5, +13.0] | −15.0 pts [−26.5, −4.5] | −5.8 pts [−9.5, −2.5] |
| **Fortress lock** | −32.5 pts [−41.5, −24.0] | −62.5 pts [−72.0, −53.0] | −65.0 pts [−74.0, −55.5] | −36.0 pts [−45.0, −26.5] | −11.0 pts [−17.0, −5.5] | −43.5 pts [−53.0, −34.0] | −41.8 pts [−45.6, −37.9] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | −1.0 pts [−3.0, +0.0] | −6.5 pts [−19.0, +6.0] | −11.0 pts [−23.5, +1.5] | +0.5 pts [−8.0, +9.0] | −24.0 pts [−37.0, −12.0] | −7.0 pts [−11.3, −2.8] |

## beginner boards, 1 min games, human limits on

`micro-ramp@0.2.0`, beginner boards, 1 min games, 100 random boards per pairing, sides swapped: 8,200 games in 41 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 91.7%. Ended by dominance: 13.7%.
Across all players: 110 decisions per player per game, mean extra latency 71 ms, misclicks 2.1% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 54.5% [45.5–64.0%], 104-10-86 | 25.0% [17.0–33.0%], 48-4-148 | 14.0% [8.0–21.0%], 26-4-170 | 35.0% [26.0–45.0%], 68-4-128 | – |
| **Scaffolding** | 99.0% [97.0–100.0%], 198-0-2 | 97.0% [93.0–100.0%], 194-0-6 | 57.5% [48.5–66.5%], 110-10-80 | 19.0% [12.0–27.0%], 38-0-162 | 14.0% [8.0–21.0%], 28-0-172 | 27.5% [19.0–36.5%], 52-6-142 | 41.5% [31.0–51.5%], 78-10-112 |
| **Counter-trap** | 99.0% [97.0–100.0%], 198-0-2 | 99.5% [98.5–100.0%], 198-2-0 | 58.5% [49.0–67.5%], 110-14-76 | 24.0% [16.0–33.0%], 46-4-150 | 7.5% [3.0–12.5%], 12-6-182 | 31.0% [22.0–40.0%], 60-4-136 | 32.5% [24.0–41.5%], 58-14-128 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 99.5% [98.5–100.0%], 198-2-0 | 48.5% [39.0–58.0%], 94-6-100 | 20.5% [13.0–28.5%], 36-10-154 | 12.5% [6.5–19.0%], 24-2-174 | 27.0% [18.5–35.5%], 50-8-142 | 43.0% [33.0–53.0%], 84-4-112 |
| **Fortress lock** | 75.5% [67.0–83.5%], 148-6-46 | 41.5% [32.5–51.0%], 80-6-114 | 7.5% [3.0–13.0%], 14-2-184 | 1.0% [0.0–3.0%], 2-0-198 | 7.5% [3.0–13.0%], 14-2-184 | 6.0% [2.0–11.0%], 12-0-188 | 4.0% [1.0–8.0%], 8-0-192 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 52.0% [43.0–61.5%], 98-12-90 | 19.0% [12.0–27.0%], 36-4-160 | 11.0% [5.0–17.5%], 20-4-176 | 35.5% [27.0–45.0%], 66-10-124 | 38.0% [29.5–47.0%], 70-12-118 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | −1.0 pts [−3.0, +0.0] | −2.0 pts [−5.0, +0.0] | +3.0 pts [−10.5, +16.5] | −6.0 pts [−16.5, +4.5] | +0.0 pts [−9.0, +8.5] | −7.5 pts [−19.0, +4.0] | −2.2 pts [−6.0, +1.4] |
| **Counter-trap** | −1.0 pts [−3.0, +0.0] | +0.5 pts [−1.5, +3.0] | +4.0 pts [−8.0, +16.5] | −1.0 pts [−12.5, +9.5] | −6.5 pts [−14.0, +1.0] | −4.0 pts [−14.5, +6.5] | −1.3 pts [−5.1, +2.3] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.5 pts [−1.5, +3.0] | −6.0 pts [−18.5, +6.5] | −4.5 pts [−15.5, +5.5] | −1.5 pts [−10.0, +7.5] | −8.0 pts [−19.0, +2.5] | −3.2 pts [−7.3, +0.8] |
| **Fortress lock** | −24.5 pts [−33.0, −16.5] | −57.5 pts [−67.5, −47.5] | −47.0 pts [−58.0, −35.5] | −24.0 pts [−32.0, −16.0] | −6.5 pts [−15.0, +2.0] | −29.0 pts [−39.5, −18.0] | −31.4 pts [−35.6, −27.4] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +1.0 pts [+0.0, +3.0] | −2.5 pts [−16.5, +11.5] | −6.0 pts [−15.5, +3.5] | −3.0 pts [−11.0, +5.0] | +0.5 pts [−13.0, +14.5] | −1.7 pts [−5.7, +2.4] |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 73 | 2.4 | 74 | 2.1 |
| **Scaffolding** | 69 | 2.4 | 71 | 2.1 |
| **Counter-trap** | 73 | 2.5 | 74 | 2.1 |
| **Cognitive flooding** | 72 | 2.5 | 73 | 2.2 |
| **Fortress lock** | 50 | 2.2 | 46 | 1.7 |
| **Fortress lock (marking)** | 66 | 2.4 | 66 | 2.0 |

## advanced boards, 1 min games, human limits off

`micro-ramp@0.2.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 8,200 games in 41 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 86.2%. Ended by dominance: 18.3%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 76.5% [68.5–85.0%], 150-6-44 | 22.0% [14.5–30.0%], 38-12-150 | 13.5% [7.5–20.0%], 24-6-170 | 34.0% [26.0–42.5%], 60-16-124 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 61.5% [52.0–71.0%], 116-14-70 | 21.0% [13.5–28.5%], 38-8-154 | 8.5% [4.0–13.5%], 12-10-178 | 27.0% [18.5–35.5%], 50-8-142 | 46.0% [37.5–55.0%], 84-16-100 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 63.5% [54.5–72.5%], 124-6-70 | 23.0% [15.5–31.0%], 42-8-150 | 11.0% [5.5–17.0%], 18-8-174 | 27.5% [19.5–36.0%], 46-18-136 | 39.5% [30.0–49.0%], 70-18-112 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 59.5% [49.5–69.0%], 114-10-76 | 15.5% [9.0–23.0%], 30-2-168 | 7.0% [2.5–11.5%], 12-4-184 | 18.5% [11.5–26.0%], 32-10-158 | 30.5% [21.5–38.5%], 58-6-136 |
| **Fortress lock** | 84.5% [77.0–90.5%], 166-6-28 | 53.0% [43.5–62.5%], 104-4-92 | 5.5% [1.5–10.5%], 10-2-188 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 4.0% [1.0–8.0%], 8-0-192 | 3.0% [0.0–7.0%], 6-0-194 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 47.0% [37.0–56.5%], 90-8-102 | 10.0% [4.5–15.5%], 18-4-178 | 4.0% [1.0–8.0%], 8-0-192 | 16.5% [10.0–23.5%], 32-2-166 | 30.5% [21.5–39.5%], 58-6-136 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −15.0 pts [−26.0, −4.0] | −1.0 pts [−10.5, +9.0] | −5.0 pts [−12.5, +2.5] | −7.0 pts [−18.0, +3.5] | −4.7 pts [−8.1, −1.2] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −13.0 pts [−25.5, +0.5] | +1.0 pts [−7.5, +9.5] | −2.5 pts [−10.0, +5.5] | −6.5 pts [−16.5, +2.5] | −3.5 pts [−6.8, −0.2] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −17.0 pts [−29.0, −5.0] | −6.5 pts [−15.5, +2.5] | −6.5 pts [−13.5, +0.5] | −15.5 pts [−24.5, −7.0] | −7.6 pts [−10.4, −4.8] |
| **Fortress lock** | −15.5 pts [−23.0, −9.0] | −47.0 pts [−56.5, −37.0] | −71.0 pts [−79.5, −61.5] | −21.0 pts [−29.0, −14.0] | −13.5 pts [−20.0, −7.5] | −30.0 pts [−40.0, −20.0] | −33.0 pts [−36.5, −29.5] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −29.5 pts [−42.5, −15.5] | −12.0 pts [−22.0, −2.0] | −9.5 pts [−16.5, −3.0] | −17.5 pts [−29.5, −6.0] | −11.4 pts [−14.8, −8.0] |

## advanced boards, 1 min games, human limits on

`micro-ramp@0.2.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 8,200 games in 44 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 85.7%. Ended by dominance: 17.8%.
Across all players: 136 decisions per player per game, mean extra latency 73 ms, misclicks 2.2% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 68.5% [59.0–77.5%], 134-6-60 | 15.5% [9.0–23.0%], 28-6-166 | 6.0% [2.0–10.5%], 10-4-186 | 45.0% [35.5–54.5%], 86-8-106 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 57.5% [48.5–67.0%], 110-10-80 | 21.0% [13.5–28.5%], 40-4-156 | 6.5% [2.0–11.5%], 12-2-186 | 29.0% [20.5–38.0%], 54-8-138 | 44.0% [34.5–53.0%], 84-8-108 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 58.0% [48.0–67.5%], 112-8-80 | 12.0% [6.0–18.5%], 22-4-174 | 3.5% [0.5–7.5%], 6-2-192 | 33.0% [24.5–42.5%], 62-8-130 | 32.5% [24.0–42.0%], 62-6-132 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 58.0% [48.5–67.5%], 112-8-80 | 13.5% [7.5–20.0%], 22-10-168 | 3.0% [0.0–7.0%], 6-0-194 | 26.5% [19.0–35.0%], 50-6-144 | 46.0% [37.0–55.5%], 88-8-104 |
| **Fortress lock** | 84.5% [77.0–91.0%], 168-2-30 | 53.5% [44.0–63.0%], 100-14-86 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 3.5% [0.5–7.5%], 6-2-192 | 3.0% [0.0–7.0%], 6-0-194 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 54.5% [45.0–64.0%], 106-6-88 | 10.5% [5.5–16.5%], 18-6-176 | 2.5% [0.0–5.5%], 4-2-194 | 23.5% [15.5–31.5%], 44-6-150 | 46.5% [36.5–56.0%], 90-6-104 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −11.0 pts [−24.0, +2.0] | +5.5 pts [−4.5, +15.5] | +0.5 pts [−5.5, +6.5] | −16.0 pts [−28.5, −3.0] | −3.5 pts [−6.8, −0.2] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −10.5 pts [−23.5, +3.5] | −3.5 pts [−12.0, +4.5] | −2.5 pts [−8.0, +2.5] | −12.0 pts [−23.0, −0.5] | −4.7 pts [−8.0, −1.5] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −10.5 pts [−23.5, +2.0] | −2.0 pts [−11.0, +7.5] | −3.0 pts [−8.0, +2.0] | −18.5 pts [−30.5, −7.0] | −5.7 pts [−8.9, −2.5] |
| **Fortress lock** | −15.5 pts [−23.0, −9.0] | −46.5 pts [−55.5, −37.0] | −67.5 pts [−76.5, −58.0] | −15.5 pts [−22.5, −8.5] | −6.0 pts [−10.5, −2.0] | −41.5 pts [−51.0, −32.5] | −32.1 pts [−35.2, −29.0] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −14.0 pts [−28.0, −1.0] | −5.0 pts [−14.5, +5.0] | −3.5 pts [−9.0, +2.0] | −21.5 pts [−33.0, −11.0] | −7.3 pts [−10.5, −4.2] |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 71 | 3.0 | 73 | 2.9 |
| **Scaffolding** | 68 | 2.9 | 71 | 2.8 |
| **Counter-trap** | 72 | 3.0 | 74 | 2.9 |
| **Cognitive flooding** | 71 | 2.9 | 73 | 3.0 |
| **Fortress lock** | 56 | 3.0 | 51 | 2.6 |
| **Fortress lock (marking)** | 65 | 3.2 | 64 | 2.8 |

## expert boards, 1 min games, human limits off

`micro-ramp@0.2.0`, expert boards, 1 min games, 100 random boards per pairing, sides swapped: 8,200 games in 49 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 79.0%. Ended by dominance: 22.0%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 71.0% [62.0–79.5%], 136-12-52 | 9.0% [4.0–14.5%], 16-4-180 | 1.5% [0.0–4.5%], 2-2-196 | 26.5% [18.5–35.0%], 50-6-144 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 53.5% [44.0–63.5%], 102-10-88 | 6.5% [2.0–11.5%], 12-2-186 | 1.0% [0.0–3.0%], 2-0-198 | 18.0% [11.0–25.5%], 32-8-160 | 41.5% [32.5–51.0%], 80-6-114 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 70.0% [61.5–78.5%], 134-12-54 | 8.0% [3.5–13.5%], 14-4-182 | 2.0% [0.0–5.0%], 4-0-196 | 23.5% [15.5–32.0%], 46-2-152 | 42.5% [33.5–51.5%], 80-10-110 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 59.5% [50.0–68.5%], 116-6-78 | 6.0% [2.0–11.0%], 10-4-186 | 0.0% [≤3.0%], 0-0-200 | 16.0% [9.0–23.0%], 32-0-168 | 36.0% [27.0–45.5%], 68-8-124 |
| **Fortress lock** | 98.0% [95.0–100.0%], 196-0-4 | 71.0% [62.0–79.5%], 140-4-56 | 1.0% [0.0–3.0%], 2-0-198 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.5% [0.0–1.5%], 0-2-198 | 0.0% [≤3.0%], 0-0-200 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 38.0% [29.0–47.0%], 76-0-124 | 4.0% [1.0–8.0%], 6-4-190 | 0.0% [≤3.0%], 0-0-200 | 14.0% [8.0–21.0%], 28-0-172 | 23.0% [15.0–31.0%], 44-4-152 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | −1.0 pts [−3.0, +0.0] | −17.5 pts [−30.5, −4.5] | −2.5 pts [−9.5, +4.5] | −0.5 pts [−3.5, +2.5] | −8.5 pts [−19.5, +2.5] | −5.0 pts [−8.2, −1.8] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −1.0 pts [−13.0, +11.0] | −1.0 pts [−8.0, +6.0] | +0.5 pts [−2.5, +4.0] | −3.0 pts [−14.5, +8.5] | −0.7 pts [−3.9, +2.2] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −11.5 pts [−24.0, +1.0] | −3.0 pts [−9.5, +3.5] | −1.5 pts [−4.0, +0.0] | −10.5 pts [−20.5, −1.0] | −4.4 pts [−7.3, −1.6] |
| **Fortress lock** | −2.0 pts [−5.0, +0.0] | −29.0 pts [−38.5, −20.5] | −70.0 pts [−79.0, −61.5] | −9.0 pts [−15.0, −4.0] | −1.5 pts [−4.0, +0.0] | −26.0 pts [−34.5, −17.5] | −22.9 pts [−25.9, −20.1] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −33.0 pts [−45.5, −21.0] | −5.0 pts [−11.5, +1.5] | −1.5 pts [−4.0, +0.0] | −12.5 pts [−23.5, −1.0] | −8.7 pts [−11.7, −5.7] |

## expert boards, 1 min games, human limits on

`micro-ramp@0.2.0`, expert boards, 1 min games, 100 random boards per pairing, sides swapped: 8,200 games in 51 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 79.1%. Ended by dominance: 21.9%.
Across all players: 165 decisions per player per game, mean extra latency 72 ms, misclicks 2.2% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 67.0% [58.0–75.5%], 130-8-62 | 8.0% [3.0–14.0%], 16-0-184 | 1.0% [0.0–3.0%], 2-0-198 | 34.5% [25.5–43.5%], 64-10-126 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 99.5% [98.5–100.0%], 198-2-0 | 65.5% [56.0–74.0%], 128-6-66 | 8.0% [3.5–13.5%], 14-4-182 | 1.0% [0.0–3.0%], 2-0-198 | 34.5% [25.5–43.5%], 68-2-130 | 46.0% [37.0–55.5%], 86-12-102 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 67.0% [58.0–75.5%], 130-8-62 | 6.5% [2.0–11.5%], 12-2-186 | 1.0% [0.0–3.0%], 2-0-198 | 38.5% [29.5–48.0%], 74-6-120 | 53.0% [43.0–62.0%], 106-0-94 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 63.0% [53.5–72.0%], 122-8-70 | 11.0% [5.5–17.0%], 18-8-174 | 0.0% [≤3.0%], 0-0-200 | 30.0% [21.5–39.0%], 56-8-136 | 40.5% [30.5–50.5%], 78-6-116 |
| **Fortress lock** | 95.5% [91.5–99.0%], 188-6-6 | 71.0% [62.0–79.5%], 140-4-56 | 4.0% [1.0–8.0%], 8-0-192 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 0.5% [0.0–1.5%], 0-2-198 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 45.0% [35.0–54.5%], 82-16-102 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 12.0% [6.0–19.0%], 24-0-176 | 25.5% [17.5–34.5%], 46-10-144 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | −0.5 pts [−1.5, +0.0] | −1.5 pts [−13.5, +10.5] | +0.0 pts [−7.5, +7.5] | +0.0 pts [−3.0, +3.0] | +0.0 pts [−14.0, +13.5] | −0.3 pts [−3.8, +3.2] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.0 pts [−11.5, +12.5] | −1.5 pts [−9.0, +6.0] | +0.0 pts [−3.0, +3.0] | +4.0 pts [−8.0, +16.0] | +0.4 pts [−2.3, +3.3] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −4.0 pts [−16.0, +8.0] | +3.0 pts [−4.5, +10.5] | −1.0 pts [−3.0, +0.0] | −4.5 pts [−17.5, +8.0] | −1.1 pts [−4.7, +2.2] |
| **Fortress lock** | −4.5 pts [−8.5, −1.5] | −29.0 pts [−37.5, −20.5] | −63.0 pts [−73.0, −53.0] | −8.0 pts [−14.0, −3.0] | −1.0 pts [−3.0, +0.0] | −34.5 pts [−44.0, −25.5] | −23.3 pts [−26.1, −20.5] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −22.0 pts [−34.5, −10.0] | −8.0 pts [−14.0, −3.0] | −1.0 pts [−3.0, +0.0] | −22.5 pts [−33.5, −11.5] | −8.9 pts [−11.8, −6.1] |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 66 | 3.5 | 70 | 3.6 |
| **Scaffolding** | 63 | 3.4 | 67 | 3.6 |
| **Counter-trap** | 67 | 3.4 | 71 | 3.6 |
| **Cognitive flooding** | 66 | 3.4 | 70 | 3.7 |
| **Fortress lock** | 57 | 3.7 | 52 | 3.1 |
| **Fortress lock (marking)** | 62 | 3.9 | 61 | 3.5 |

## hubs boards, 1 min games, human limits off

`micro-ramp@0.2.0`, hubs boards, 1 min games, 100 random boards per pairing, sides swapped: 8,200 games in 38 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 86.3%. Ended by dominance: 17.6%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 73.0% [64.5–81.0%], 142-8-50 | 28.0% [19.0–36.0%], 56-0-144 | 5.5% [2.0–10.5%], 10-2-188 | 33.5% [25.0–42.5%], 64-6-130 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 55.0% [45.5–65.0%], 106-8-86 | 14.0% [8.0–20.5%], 26-4-170 | 7.0% [2.0–12.0%], 14-0-186 | 26.0% [18.0–35.0%], 50-4-146 | 30.5% [22.0–39.0%], 58-6-136 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 66.5% [58.0–75.5%], 130-6-64 | 20.0% [12.0–28.0%], 40-0-160 | 3.5% [0.5–7.5%], 6-2-192 | 21.5% [14.0–29.5%], 42-2-156 | 56.0% [46.5–65.0%], 110-4-86 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 61.5% [52.0–70.0%], 118-10-72 | 16.0% [9.0–23.5%], 30-4-166 | 10.0% [4.5–16.5%], 18-4-178 | 25.5% [17.0–34.0%], 48-6-146 | 36.5% [27.5–45.5%], 72-2-126 |
| **Fortress lock** | 92.0% [86.0–97.0%], 184-0-16 | 69.5% [60.0–78.0%], 138-2-60 | 3.0% [0.0–7.0%], 6-0-194 | 0.0% [≤3.0%], 0-0-200 | 0.0% [≤3.0%], 0-0-200 | 1.0% [0.0–2.5%], 0-4-196 | 3.0% [0.0–7.0%], 6-0-194 |
| **Fortress lock (marking)** | 99.5% [98.5–100.0%], 198-2-0 | 99.5% [98.5–100.0%], 198-2-0 | 45.0% [35.5–54.5%], 86-8-106 | 13.5% [7.5–20.5%], 26-2-172 | 6.5% [2.5–11.0%], 10-6-184 | 22.5% [15.5–31.0%], 40-10-150 | 36.0% [27.0–45.5%], 70-4-126 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −18.0 pts [−30.5, −4.5] | −14.0 pts [−25.0, −3.0] | +1.5 pts [−5.0, +8.5] | −7.5 pts [−20.5, +5.5] | −6.3 pts [−10.3, −2.3] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −6.5 pts [−18.5, +5.0] | −8.0 pts [−19.0, +3.0] | −2.0 pts [−7.5, +4.0] | −12.0 pts [−23.0, −0.5] | −4.8 pts [−8.2, −1.1] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −11.5 pts [−23.5, +0.5] | −12.0 pts [−23.0, −1.0] | +4.5 pts [−2.0, +11.5] | −8.0 pts [−18.5, +2.0] | −4.5 pts [−8.3, −0.7] |
| **Fortress lock** | −8.0 pts [−14.0, −3.0] | −30.5 pts [−40.0, −21.5] | −70.0 pts [−79.0, −60.5] | −28.0 pts [−37.0, −20.0] | −5.5 pts [−10.0, −1.5] | −32.5 pts [−41.5, −24.0] | −29.1 pts [−32.2, −25.8] |
| **Fortress lock (marking)** | −0.5 pts [−1.5, +0.0] | −0.5 pts [−1.5, +0.0] | −28.0 pts [−40.5, −15.0] | −14.5 pts [−26.0, −3.0] | +1.0 pts [−5.0, +7.0] | −11.0 pts [−22.0, +1.0] | −8.9 pts [−12.9, −5.1] |

## hubs boards, 1 min games, human limits on

`micro-ramp@0.2.0`, hubs boards, 1 min games, 100 random boards per pairing, sides swapped: 8,200 games in 44 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 87.3%. Ended by dominance: 16.8%.
Across all players: 143 decisions per player per game, mean extra latency 66 ms, misclicks 2.0% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 71.5% [63.0–80.0%], 138-10-52 | 21.0% [13.0–29.0%], 40-4-156 | 15.0% [8.0–22.0%], 30-0-170 | 45.0% [35.5–54.5%], 86-8-106 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 99.0% [97.0–100.0%], 198-0-2 | 64.5% [55.5–73.5%], 126-6-68 | 20.0% [12.0–28.0%], 40-0-160 | 3.0% [0.0–7.0%], 6-0-194 | 25.0% [17.0–33.5%], 46-8-146 | 36.5% [27.0–46.0%], 72-2-126 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 72.0% [63.0–80.5%], 142-4-54 | 13.5% [7.0–20.5%], 26-2-172 | 4.5% [1.0–9.0%], 8-2-190 | 36.0% [27.0–45.5%], 68-8-124 | 50.0% [40.5–59.0%], 98-4-98 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 61.5% [53.0–70.5%], 116-14-70 | 15.0% [8.5–22.5%], 28-4-168 | 7.0% [3.0–12.0%], 14-0-186 | 32.5% [23.5–41.5%], 62-6-132 | 38.5% [29.5–48.5%], 74-6-120 |
| **Fortress lock** | 95.0% [90.5–98.5%], 188-4-8 | 65.0% [55.5–74.5%], 128-4-68 | 3.5% [0.5–7.5%], 6-2-192 | 0.5% [0.0–1.5%], 0-2-198 | 0.0% [≤3.0%], 0-0-200 | 3.5% [0.5–7.5%], 6-2-192 | 1.0% [0.0–2.5%], 0-4-196 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 98.0% [95.0–100.0%], 196-0-4 | 50.0% [40.0–59.5%], 94-12-94 | 15.5% [9.0–23.0%], 30-2-168 | 8.0% [3.0–14.0%], 16-0-184 | 26.0% [17.5–35.0%], 50-4-146 | 30.0% [21.5–38.0%], 56-8-136 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | −1.0 pts [−3.0, +0.0] | −7.0 pts [−20.5, +6.5] | −1.0 pts [−11.0, +9.0] | −12.0 pts [−20.0, −5.0] | −20.0 pts [−32.0, −7.5] | −6.8 pts [−10.7, −3.2] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | +0.5 pts [−12.0, +13.5] | −7.5 pts [−17.5, +3.0] | −10.5 pts [−18.0, −3.5] | −9.0 pts [−21.0, +3.0] | −4.4 pts [−7.8, −0.9] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −10.0 pts [−22.0, +3.0] | −6.0 pts [−15.5, +3.0] | −8.0 pts [−16.0, −1.0] | −12.5 pts [−22.0, −1.5] | −6.1 pts [−9.2, −2.9] |
| **Fortress lock** | −5.0 pts [−9.5, −1.5] | −35.0 pts [−45.0, −26.0] | −68.0 pts [−76.5, −59.0] | −20.5 pts [−28.5, −12.5] | −15.0 pts [−22.0, −9.0] | −41.5 pts [−52.0, −31.0] | −30.8 pts [−34.1, −27.7] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | −2.0 pts [−5.0, +0.0] | −21.5 pts [−34.0, −8.0] | −5.5 pts [−16.5, +5.5] | −7.0 pts [−16.0, +1.0] | −19.0 pts [−32.5, −6.0] | −9.2 pts [−12.8, −5.7] |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 63 | 2.8 | 65 | 2.8 |
| **Scaffolding** | 61 | 2.9 | 64 | 2.8 |
| **Counter-trap** | 64 | 2.9 | 66 | 2.9 |
| **Cognitive flooding** | 64 | 2.9 | 66 | 2.8 |
| **Fortress lock** | 52 | 2.8 | 48 | 2.3 |
| **Fortress lock (marking)** | 58 | 2.9 | 57 | 2.6 |
