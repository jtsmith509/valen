# Speeding up all game, past full speed (2026-12-09)

## Question

Josh played `micro-rushqueue` (200 → 120 ms per square, two-turn queue): "still a little slow. I want it to get
progressively faster." `micro-blitz@0.1.0` speeds up at every plateau and keeps going past the standard 120 ms:
180, 160, 140, 120, 100, 80, 60, 60 ms per square, with closer plateau thresholds (40, 100, 180, 300, 450, 650,
900 combined traversals) so a new level comes every 10–15 s, and the two-turn queue. In probe games between the
intermediate and novice bots on advanced boards, plateau V (100 ms) came at about 28 s, VI (80 ms) at about
39 s and VII (60 ms) at about 52 s.

## Method

`pnpm sim:compare 30 <complexity> --rules=micro@0.1.0,micro-ramp@0.1.0,micro-rushqueue@0.1.0,micro-blitz@0.1.0
--jitter=60` on beginner and advanced boards. Raw tables: [advanced](blitz-ramp-advanced.md),
[beginner](blitz-ramp-beginner.md).

## Results (beginner / advanced boards)

| Ruleset | Reflex edge (Elo) | Faster planner wins | Judgement (Elo) | Ended before half time | Comebacks |
| --- | --- | --- | --- | --- | --- |
| standard | 585 / 920 | 97% / 100% | −23 / 58 | 18% / 33% | 10% / 12% |
| ramp | 417 / 458 | 87% / 93% | 23 / 58 | 9% / 16% | 10% / 11% |
| rushqueue | 120 / 301 | 63% / 77% | 120 / 147 | 10% / 22% | 13% / 13% |
| blitz | 352 / 920 | 87% / 100% | 58 / −12 | 18% / 34% | 15% / 13% |

## Interpretation

1. **Past full speed the reflex race decides games again**, even with the two-turn queue: on advanced boards the
   100 ms bot beats the 240 ms bot every time, and planning value disappears. Once a square takes less time than a
   player's reaction, the queue can no longer hide the difference.
2. The trade is the same as in every speed experiment: faster pieces mean more excitement and a bigger edge for
   quicker players. Whether that is the game Josh wants (an arcade score-chaser) or a fairer strategy game is a
   design choice, not something bots can settle.
3. A possible middle ground, if hands-on play likes the acceleration: keep the ramp but cap it at 100 or 120 ms.
