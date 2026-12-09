# Opponent ladder: the Novice to Intermediate step (2026-12-09)

**Question.** Codex's play-test and Josh's own play both found Intermediate a big jump from Novice. How big, what
causes it, and what would fill it?

**Method.** `pnpm sim:ladder 40`: web defaults (`micro-ramp@0.2.0`, 1-minute matches), 40 seeds × 4 board styles ×
both sides = 320 games per pairing. Beginner and Novice stand in for a new player ("probes"). Bots are only a proxy
for people; read the margins as relative difficulty.

## Where the jump comes from

Against the Novice probe, changing one Novice trait to its Intermediate value at a time (mean final square margin,
out of 64; win share; games won by dominance):

| Novice with… | vs Novice |
|---|---|
| nothing changed | 0 |
| 220 ms reaction (Intermediate: 160) | +11.6, 75%, 0% |
| 8% blunders (Novice: 20%) | +15.4, 84%, 0% |
| 160 ms reaction | +25.2, 94%, 3% |
| plans every junction ahead (turn buffering) | **+35.7, 97%, 10%** |
| all of the above = Intermediate | **+50.2, 100%, 54%** |

Planning the next junction while still sliding is the cliff: Novice only reacts on arrival, Intermediate always plans
ahead. The new optional `bufferChance` lets a profile plan only some junctions ahead.

## The ladder today and with in-between levels

| Opponent | vs Beginner probe | vs Novice probe |
|---|---|---|
| Novice | +32.6, 95%, 7% | 0 |
| Novice, plans 50% of junctions ahead | +41.8, 99%, 23% | +18.8, 85%, 1% |
| Novice, always plans ahead | +48.2, 100%, 52% | +35.7, 97%, 10% |
| Intermediate | +54.9, 100%, 86% | +50.2, 100%, 54% |
| Advanced | +55.6, 100%, 92% | +54.3, 100%, 78% |
| Expert | +56.4, 100%, 94% | +53.9, 100%, 79% |

Head to head, Intermediate beats "plans 50%" by +42.5 and "always plans" by +29.8; Advanced beats Intermediate by
+19.6 and Expert beats Advanced by +10.3. Softening Intermediate itself (planning 50 or 75% ahead at 160 ms) barely
moves it against the Novice probe (+46.9 and +49.7), so the gap needs new levels, not a retune.

## Result

Josh chose two new levels (decision 0020): **Improver** (Novice, plans 50% of junctions ahead) and **Club** (Novice,
always plans ahead). Head to head, each menu step now: Novice→Improver +18.6 (86%), Improver→Club +20.4 (89%),
Club→Intermediate +29.8 (95%), Intermediate→Advanced +19.6 (90%), Advanced→Expert +10.3 (83%).
