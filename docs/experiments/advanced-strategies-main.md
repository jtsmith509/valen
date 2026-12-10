# Advanced strategies: main

Strategies and control share the intermediate skill level of the style players (160 ms decision latency, 3-segment planning, 3% blunders). Opponents are the menu levels plus the raider with marking (the strongest style found so far). Command: `pnpm sim:strategies 100 --part=main`.

## 1 min games, human limits off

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

## 2 min games, human limits off

`micro-ramp@0.2.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 8,200 games in 75 s. Human-limits model: off.
Games that reached full speed (plateau V) before ending: 87.1%. Ended by dominance: 26.5%.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 86.5% [80.0–92.5%], 170-6-24 | 15.0% [8.5–22.0%], 28-4-168 | 5.5% [1.5–10.0%], 8-6-186 | 37.5% [29.0–46.5%], 72-6-122 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 70.5% [62.0–78.5%], 134-14-52 | 14.0% [8.0–20.5%], 26-4-170 | 1.5% [0.0–4.0%], 2-2-196 | 35.0% [26.0–43.5%], 66-8-126 | 47.5% [38.5–56.5%], 84-22-94 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 67.0% [58.0–76.0%], 132-4-64 | 14.0% [8.0–21.0%], 24-8-168 | 4.5% [1.0–9.0%], 8-2-190 | 25.5% [18.0–34.0%], 46-10-144 | 38.0% [28.5–47.5%], 72-8-120 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 64.5% [55.5–73.5%], 126-6-68 | 13.5% [7.5–20.0%], 26-2-172 | 6.0% [2.0–11.0%], 12-0-188 | 20.5% [13.5–28.0%], 36-10-154 | 32.5% [23.5–42.0%], 64-2-134 |
| **Fortress lock** | 89.0% [83.0–95.0%], 178-0-22 | 67.5% [58.5–76.5%], 132-6-62 | 2.0% [0.0–5.0%], 4-0-196 | 1.5% [0.0–4.0%], 2-2-196 | 0.5% [0.0–1.5%], 0-2-198 | 0.5% [0.0–1.5%], 0-2-198 | 0.5% [0.0–1.5%], 0-2-198 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 74.0% [66.0–82.0%], 144-8-48 | 7.0% [2.5–12.5%], 12-4-184 | 1.0% [0.0–3.0%], 2-0-198 | 23.5% [16.0–32.0%], 44-6-150 | 35.5% [26.5–45.0%], 68-6-126 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −16.0 pts [−26.0, −5.0] | −1.0 pts [−9.0, +7.0] | −4.0 pts [−9.0, +0.0] | −2.5 pts [−14.5, +10.0] | −3.9 pts [−7.3, −0.4] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −19.5 pts [−30.5, −8.5] | −1.0 pts [−9.5, +7.5] | −1.0 pts [−6.0, +4.0] | −12.0 pts [−23.0, −2.0] | −5.6 pts [−9.1, −2.3] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −22.0 pts [−32.0, −11.5] | −1.5 pts [−10.5, +7.5] | +0.5 pts [−5.0, +6.0] | −17.0 pts [−29.0, −5.0] | −6.7 pts [−9.9, −3.3] |
| **Fortress lock** | −11.0 pts [−17.0, −5.0] | −32.5 pts [−41.5, −23.5] | −84.5 pts [−91.0, −77.5] | −13.5 pts [−21.0, −6.5] | −5.0 pts [−9.5, −1.0] | −37.0 pts [−46.0, −27.5] | −30.6 pts [−33.4, −27.8] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −12.5 pts [−23.0, −2.5] | −8.0 pts [−15.5, −0.5] | −4.5 pts [−9.5, +0.0] | −14.0 pts [−25.5, −2.5] | −6.5 pts [−9.5, −3.5] |

## 1 min games, human limits on

`micro-ramp@0.2.0`, advanced boards, 1 min games, 100 random boards per pairing, sides swapped: 8,200 games in 42 s. Human-limits model: on.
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

## 2 min games, human limits on

`micro-ramp@0.2.0`, advanced boards, 2 min games, 100 random boards per pairing, sides swapped: 8,200 games in 79 s. Human-limits model: on.
Games that reached full speed (plateau V) before ending: 86.0%. Ended by dominance: 27.7%.
Across all players: 265 decisions per player per game, mean extra latency 92 ms, misclicks 2.7% of decisions.

Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | Control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 61.0% [51.0–69.5%], 120-4-76 | 11.0% [5.5–17.5%], 20-4-176 | 1.5% [0.0–4.0%], 2-2-196 | 48.5% [39.0–58.5%], 94-6-100 | – |
| **Scaffolding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 59.5% [50.5–68.5%], 114-10-76 | 13.0% [7.0–20.0%], 26-0-174 | 3.0% [0.0–7.0%], 6-0-194 | 41.5% [32.0–51.0%], 80-6-114 | 46.5% [37.0–55.5%], 88-10-102 |
| **Counter-trap** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 50.0% [40.5–59.5%], 94-12-94 | 10.5% [5.0–16.5%], 20-2-178 | 1.0% [0.0–2.5%], 0-4-196 | 36.0% [27.0–45.0%], 68-8-124 | 47.0% [37.0–56.5%], 90-8-102 |
| **Cognitive flooding** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 49.0% [39.5–58.5%], 96-4-100 | 9.5% [4.0–15.5%], 18-2-180 | 7.0% [2.5–12.0%], 12-4-184 | 35.5% [26.0–45.0%], 68-6-126 | 38.5% [29.5–48.0%], 74-6-120 |
| **Fortress lock** | 84.0% [77.0–90.5%], 162-12-26 | 63.5% [54.0–73.0%], 124-6-70 | 7.0% [2.5–12.0%], 12-4-184 | 2.0% [0.0–5.0%], 4-0-196 | 0.0% [≤3.0%], 0-0-200 | 2.0% [0.0–5.0%], 4-0-196 | 3.0% [0.0–7.0%], 6-0-194 |
| **Fortress lock (marking)** | 100.0% [≥97.0%], 200-0-0 | 100.0% [≥97.0%], 200-0-0 | 60.0% [50.5–69.0%], 114-12-74 | 10.5% [5.0–16.5%], 18-6-176 | 4.0% [1.0–8.0%], 8-0-192 | 40.5% [31.0–49.5%], 76-10-114 | 37.0% [28.0–46.5%], 72-4-124 |

What each strategy adds over the control, on the same boards against the same opponent: paired change in score, percentage points [95% interval over boards].

| | Beginner | Novice | Intermediate | Advanced | Expert | Raider + marking | All six |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Scaffolding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −1.5 pts [−14.0, +11.0] | +2.0 pts [−6.5, +10.5] | +1.5 pts [−2.5, +6.0] | −7.0 pts [−20.5, +7.0] | −0.8 pts [−4.8, +2.8] |
| **Counter-trap** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −11.0 pts [−24.0, +2.0] | −0.5 pts [−8.0, +6.5] | −0.5 pts [−3.5, +2.0] | −12.5 pts [−25.0, +0.0] | −4.1 pts [−7.5, −0.8] |
| **Cognitive flooding** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −12.0 pts [−25.0, +1.5] | −1.5 pts [−10.0, +7.0] | +5.5 pts [+0.5, +11.0] | −13.0 pts [−27.0, +0.0] | −3.5 pts [−7.0, +0.1] |
| **Fortress lock** | −16.0 pts [−23.0, −9.5] | −36.5 pts [−46.0, −27.5] | −54.0 pts [−64.5, −43.0] | −9.0 pts [−15.5, −3.0] | −1.5 pts [−4.5, +0.0] | −46.5 pts [−57.5, −36.0] | −27.2 pts [−30.7, −23.8] |
| **Fortress lock (marking)** | +0.0 pts [+0.0, +0.0] | +0.0 pts [+0.0, +0.0] | −1.0 pts [−13.0, +11.0] | −0.5 pts [−9.0, +8.0] | +2.5 pts [−0.5, +6.5] | −8.0 pts [−20.5, +5.0] | −1.2 pts [−4.4, +1.9] |

Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and misclicks per game, for the strategy player and for its opponents.

| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |
| --- | ---: | ---: | ---: | ---: |
| **Control (no strategy)** | 83 | 6.8 | 85 | 6.8 |
| **Scaffolding** | 81 | 6.6 | 84 | 6.7 |
| **Counter-trap** | 83 | 6.8 | 87 | 7.0 |
| **Cognitive flooding** | 81 | 6.6 | 84 | 7.1 |
| **Fortress lock** | 70 | 7.3 | 65 | 5.9 |
| **Fortress lock (marking)** | 79 | 7.2 | 78 | 6.6 |
