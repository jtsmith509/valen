# Ruleset comparison: advanced boards

117,000 games (150 board seeds per pairing per ruleset, sides swapped). Intervals: 95% bootstrap resampling whole seeds. Rulesets: micro@0.1.0 vs micro-slow@0.1.0 vs micro-grace@0.1.0 vs micro-queue2@0.1.0 vs micro-flow@0.1.0. Runtime 219 s.

All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands after the competitor's decision latency, moving or stopped.

## Score vs the field: Valen Micro (one panel)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 28.2% [26.5–29.8%] | 25.2% [23.5–26.8%] | 14.8% [13.5–16.0%] | 2.9% [2.2–3.8%] |
| Greedy | 88.4% [87.2–89.8%] | 80.7% [79.8–81.7%] | 61.3% [60.6–62.1%] | 31.5% [29.9–33.1%] |
| Planner | 94.1% [93.0–95.1%] | 85.3% [84.1–86.4%] | 63.9% [63.2–64.7%] | 35.5% [34.1–37.0%] |
| Planner, 240 ms, never plans ahead | | | 38.2% [36.8–39.5%] | |

## Score vs the field: Slower pieces (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 15.3% [14.2–16.4%] | 14.5% [13.2–15.8%] | 14.8% [13.7–16.0%] | 7.9% [6.8–8.9%] |
| Greedy | 82.0% [80.2–83.8%] | 73.2% [71.8–74.6%] | 70.4% [69.0–71.9%] | 43.7% [42.7–44.7%] |
| Planner | 89.7% [88.0–91.3%] | 80.7% [79.2–82.2%] | 76.6% [74.9–78.3%] | 47.4% [46.6–48.1%] |
| Planner, 240 ms, never plans ahead | | | 34.0% [33.4–34.6%] | |

## Score vs the field: Junction grace pause (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 33.6% [31.6–35.4%] | 30.2% [28.2–32.1%] | 8.4% [7.3–9.4%] | 4.4% [3.6–5.1%] |
| Greedy | 89.4% [88.3–90.6%] | 81.5% [80.6–82.6%] | 55.7% [54.4–56.9%] | 31.7% [30.3–33.2%] |
| Planner | 94.2% [93.3–95.1%] | 84.3% [83.2–85.4%] | 60.6% [59.6–61.4%] | 36.9% [35.5–38.2%] |
| Planner, 240 ms, never plans ahead | | | 39.2% [37.6–40.7%] | |

## Score vs the field: Two-junction turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 27.8% [26.3–29.5%] | 25.4% [23.9–27.0%] | 17.2% [15.8–18.5%] | 2.1% [1.5–2.8%] |
| Greedy | 85.1% [83.6–86.7%] | 78.6% [77.3–80.1%] | 64.9% [63.7–66.1%] | 30.9% [29.3–32.5%] |
| Planner | 90.0% [88.6–91.5%] | 84.0% [82.6–85.3%] | 70.7% [69.1–72.3%] | 36.7% [35.1–38.4%] |
| Planner, 240 ms, never plans ahead | | | 36.7% [35.1–38.2%] | |

## Score vs the field: Grace pause and two-turn queue (experimental)

| | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 31.4% [29.5–33.3%] | 28.6% [26.8–30.5%] | 10.8% [9.8–11.9%] | 4.3% [3.4–5.3%] |
| Greedy | 87.4% [86.0–88.9%] | 80.7% [79.4–81.9%] | 59.6% [58.5–60.7%] | 32.0% [30.4–33.6%] |
| Planner | 92.2% [91.0–93.3%] | 84.9% [83.5–86.1%] | 64.7% [63.4–66.1%] | 36.8% [35.4–38.2%] |
| Planner, 240 ms, never plans ahead | | | 36.7% [35.2–38.0%] | |

## Head-to-heads (score of the first competitor)

| First | Second | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Planner, 240 ms | Greedy, 100 ms | 2.0% [0.3–4.0%] | 61.7% [54.3–68.7%] | 0.0% [0.0–2.0%] | 27.3% [20.3–34.3%] | 11.0% [6.3–16.3%] |
| Planner, 240 ms | Greedy, 0 ms | 1.7% [0.3–3.7%] | 39.7% [32.0–47.7%] | 0.0% [0.0–2.0%] | 27.7% [20.7–34.7%] | 12.3% [7.3–17.3%] |
| Planner, 500 ms | Greedy, 240 ms | 0.0% [0.0–2.0%] | 0.7% [0.0–2.0%] | 3.3% [0.7–6.7%] | 1.3% [0.0–3.3%] | 3.3% [1.0–6.3%] |
| Planner, 500 ms | Random routes, 0 ms | 53.3% [45.7–61.0%] | 99.3% [98.0–100.0%] | 59.3% [51.0–67.3%] | 60.3% [52.7–67.7%] | 54.3% [46.7–62.0%] |
| Planner, 240 ms | Greedy, 240 ms | 63.7% [57.0–70.0%] | 64.3% [58.0–71.0%] | 67.3% [60.7–74.0%] | 64.7% [58.3–71.3%] | 68.7% [62.7–74.7%] |
| Planner, 100 ms | Greedy, 100 ms | 66.0% [59.7–72.3%] | 64.7% [58.3–71.3%] | 58.0% [51.0–64.7%] | 62.3% [55.7–68.7%] | 59.7% [52.7–66.3%] |
| Planner, 0 ms | Planner, 100 ms | 82.7% [76.7–88.0%] | 76.0% [69.0–82.3%] | 83.7% [78.0–89.0%] | 72.0% [65.0–78.7%] | 74.0% [67.0–80.7%] |
| Planner, 100 ms | Planner, 240 ms | 99.0% [97.3–100.0%] | 61.3% [55.3–67.7%] | 100.0% [98.0–100.0%] | 84.3% [78.3–89.7%] | 94.7% [91.0–97.7%] |
| Planner, 240 ms | Planner, 500 ms | 100.0% [98.0–100.0%] | 99.3% [98.0–100.0%] | 98.7% [96.7–100.0%] | 99.3% [98.0–100.0%] | 99.3% [98.0–100.0%] |
| Greedy, 100 ms | Greedy, 240 ms | 98.7% [96.7–100.0%] | 60.7% [54.3–67.0%] | 100.0% [98.0–100.0%] | 87.7% [82.7–92.7%] | 94.0% [90.0–97.3%] |
| Planner, 240 ms | Planner, 240 ms, never plans ahead | 100.0% [98.0–100.0%] | 98.7% [96.7–100.0%] | 95.3% [92.0–98.0%] | 100.0% [98.0–100.0%] | 99.3% [98.0–100.0%] |

## Speed vs judgement summary

| Measure | micro | micro-slow | micro-grace | micro-queue2 | micro-flow |
| --- | ---: | ---: | ---: | ---: | ---: |
| Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms) | 271 [207, 346] | 200 [139, 267] | 284 [220, 363] | 164 [108, 227] | 182 [123, 248] |
| Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms) | 798 [625, 920] | 80 [37, 128] | 920 [678, 920] | 292 [223, 375] | 500 [402, 649] |
| Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms) | 97 [49, 147] | 102 [56, 156] | 126 [75, 182] | 105 [58, 158] | 136 [90, 188] |
| Score-equivalent Elo of route sense (greedy vs random, both 240 ms) | 869 [676, 920] | 869 [676, 920] | 920 [678, 920] | 920 [678, 920] | 920 [678, 920] |
| Cyan (southern start) score | 50.0% | 50.0% | 50.0% | 50.0% | 50.0% |
| Draws | 2.6% | 3.8% | 2.4% | 2.5% | 2.5% |
| Ended by 58/64 dominance | 41.9% | 29.2% | 45.3% | 34.1% | 37.2% |
| Mean game length (s) | 89.3 | 105.7 | 86.3 | 95.5 | 93.6 |
| Mean winning margin (squares) | 37.2 | 32.4 | 38.0 | 34.2 | 35.3 |
| Upsets: 240 ms planner beats 100 ms planner | 1.0% | 38.7% | 0.0% | 15.7% | 5.3% |

