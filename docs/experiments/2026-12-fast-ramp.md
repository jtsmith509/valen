# Fast speed ramp to full speed (2026-12-09)

## Question

Josh played `micro-ramp` (240 → 160 ms per square): "a decent starting place, but the moves need to come faster.
It should feel like Tetris, but maybe shorter. Eventually, past a certain plateau, it's full speed." What does a
faster ramp that reaches the standard 120 ms do to the reflex edge and to planning?

## Rules tested

| Ruleset | Rule |
| --- | --- |
| `micro@0.1.0` | Standard, 120 ms per square throughout |
| `micro-ramp@0.1.0` | 240 ms in plateaus I–II, then 220, 200, 180, 160 ms |
| `micro-rush@0.1.0` | **New.** 200 ms in plateau I, 20 ms faster each plateau, 120 ms from plateau V (400 combined traversals) |
| `micro-rushqueue@0.1.0` | **New.** As `micro-rush`, with the two-turn queue |
| `micro-slowqueue-enclose@0.1.0` | Slower pieces + two-turn queue + neutral enclosure (decision 0013), for reference |

## Method

`pnpm sim:compare 30 <complexity> --rules=… --jitter=60` on advanced and beginner boards (30 seeds per pairing;
quick runs, so intervals are wide). Raw tables: [advanced](fast-ramp-advanced.md), [beginner](fast-ramp-beginner.md).

## Results (beginner / advanced boards)

| Ruleset | Reflex edge (Elo) | Faster planner wins | Judgement (Elo) | Ended before half time | Comebacks |
| --- | --- | --- | --- | --- | --- |
| standard | 585 / 920 | 97% / 100% | −23 / 58 | 18% / 33% | 10% / 12% |
| ramp | 417 / 458 | 92% / 93% | 23 / 58 | 9% / 16% | 10% / 11% |
| rush | 585 / 920 | 97% / 100% | 83 / 95 | 16% / 28% | 11% / 12% |
| rushqueue | 120 / 301 | 67% / 85% | 120 / 147 | 10% / 22% | 13% / 13% |
| slowqueue-enclose | 70 / 120 | 60% / 67% | 108 / 35 | 8% / 13% | 14% / 13% |

## Interpretation

1. **Reaching full speed brings the full reflex race back.** `micro-rush` plays like the standard rules for the
   reflex edge: once pieces are at 120 ms, the faster player wins nearly every game.
2. **The two-turn queue makes the fast ramp workable.** `micro-rushqueue` keeps the faster pace but cuts the
   reflex edge to 120 / 301 Elo and gives the most planning value of the five (120 / 147).
3. Slower pieces + queue + enclosure is still the fairest between fast and slow players, at the cost of pace.
4. Bots cannot say whether the pace feels like Tetris; that is for hands-on play.
