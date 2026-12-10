# Two panels: attention, reflexes and speed (plan step 3.2)

Date: 2026-12-10. Decision 0024 chose two separate panels with a shared score as the first multi-panel mode. This
is the first look at it in simulation: how bots with a human-like attention limit play it, whether two panels
weaken the reflex race that decided one-panel play, and what speed and panel size it needs.

## Short answer

1. **At today's speed curve two panels are too much.** Under the attention model, pieces stand still 58% of the
   time, and 85% in the last plateau. Watching both panels beats watching only one (80%), but by under 8 squares
   of 128, so the mode would barely reward what it is meant to reward.
2. **At half speed it works as intended.** With the curve twice as slow (600 down to 120 ms per square), pieces
   stand still 31% of the time, and watching both panels clearly beats watching one (99%, +26 squares).
3. **Two panels do not take reflexes out of the game. They make throughput the skill.** A bot that reacts in
   80 ms instead of 160 ms wins 90% on one panel. On two panels at today's speed it wins 99% (+61 squares), and at
   half speed 96% (+27). Every decision now costs a reaction time *and* competes for one focus,
   so fast deciders gain twice.
4. **How fast you can move your attention matters as much as reflexes.** At equal reaction time, a 100 ms focus
   switch beats a 400 ms switch 95–99% of the time.
5. **Planning ahead still pays.** Queueing the next turn beats never planning 99% at half speed (+36 squares) and
   93% at today's speed (+30).
6. **Panel size hardly matters.** 6x6 and 8x8 panels give nearly the same stop times and edges (margins scale
   with the smaller board). Size can be chosen for the screen.
7. **A two-turn queue barely helps** (stop time within 2 points, reflex edge unchanged), because the bot rarely
   has spare attention for the second slot.

**Recommendation for the prototype (step 3.3):** a two-panel ruleset with the speed curve twice as slow
(600, 520, 440, 360, 320, 280, 240, 200, 160, 120 ms per square), 8x8 panels on desktop, and no two-turn queue.
Treat the model's numbers as a ranking, not a forecast. Whether people really pay a full reaction time per
decision and 200 ms per switch is exactly what hands-on play must check.

## The attention model

`FieldAi` (`packages/ai/src/field.ts`) runs one ordinary `ArcadeAi` per panel, each seeing its panel's two pieces.
On top it keeps **one focus**:

- Only the panel in focus is thought about. A piece on the other panel keeps sliding, but nobody decides for it,
  so it stops at its next junction unless a turn was queued before focus left.
- Each decision's reaction time starts when focus reaches it.
- Moving focus costs `switchTicks` (default 10 ticks = 200 ms), during which nothing is decided.
- Focus stays to finish a junction decision and moves when its panel needs nothing more, or when the other panel
  needs more urgently and the current one only wants an optional second queued turn. A decision dropped by a
  switch is forgotten, not finished in the background (`ArcadeAi.interrupt`).
- `mode: "parallel"` gives each panel its own decider: unlimited attention, an upper bound.

On one panel `FieldAi` is exactly `ArcadeAi` (tested command for command).

## Method

`pnpm sim:duo <sanity|reflex|speed> 100` (`packages/sim/src/duo.ts`). 100 seeds per row, each played twice with
sides swapped, board styles mixed (beginner, advanced, expert, hubs in turn), 1-minute games (the web default),
ten timed plateaus, fortify on. Opponents are Club-level bots (280 ms reactions, plan every junction ahead)
with one trait changed. "Time stopped" is the share of piece-time standing still; "junction stops" counts stops for
want of a turn. Intervals are 95% bootstraps over seeds.

Two identical Club bots score between 45% and 55% across rows (the A side always gets the same AI random stream),
so differences under about 10 points of score are noise.

Re-run 2026-12-10 after a Codex review fix: a bot's dwell limit on a panel now counts from when its attention
arrives, not from when the switch starts. This made bots that watch both panels stronger (watching both vs one at
today's speed went from 56% to 80%) and left the recommendation unchanged.

Rulesets are simulation-only variants of `duo@0.1.0`: the same rules with every plateau's ticks per square
multiplied by 1.5 or 2, panel size 6 or 8, and optionally a two-turn queue. The one-panel reference is
`micro-ramp-fortify@0.1.0`, the one-panel default.

## Results

### Sanity: does the attention model reward what it should?

| Speed | Row | Score | Margin | Stopped (row / other) |
| --- | --- | --- | --- | --- |
| today's | watches both panels vs watches one | 80% [73–87] | +7.7 | 60% / 63% |
| today's | 100 ms switches vs 400 ms | 99% [97–100] | +38.4 | 54% / 64% |
| today's | unlimited attention vs one focus | 100% [97–100] | +102.1 | 24% / 56% |
| half | watches both panels vs watches one | 99% [96–100] | +25.5 | 33% / 54% |
| half | 100 ms switches vs 400 ms | 95% [91–99] | +29.1 | 27% / 39% |
| half | unlimited attention vs one focus | 100% [97–100] | +68.8 | 8% / 32% |

### Reflexes and planning, one panel against two

| Setup | 80 ms vs 160 ms reactions | Plans ahead vs never |
| --- | --- | --- |
| one 8x8 panel (today's speed) | 90% [84–95], +23.0 | 99% [96–100], +30.7 |
| two 8x8 panels, today's speed | 99% [97–100], +61.3 | 93% [88–98], +30.0 |
| two 8x8 panels, half speed | 96% [91–99], +27.4 | 99% [97–100], +36.0 |
| two 8x8 panels, half speed, two-turn queue | 94% [89–98], +26.8 | 99% [97–100], +35.2 |

### Time stopped by plateau (Club vs Club)

| Setup | I | II | III | IV | V | VI | VII | VIII | IX | X |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 8x8, today's speed | 28% | 36% | 41% | 51% | 55% | 62% | 67% | 74% | 79% | 85% |
| 8x8, 1.5x slower | 17% | 16% | 22% | 31% | 38% | 42% | 50% | 57% | 67% | 73% |
| 8x8, half speed | 14% | 8% | 14% | 19% | 21% | 31% | 37% | 46% | 56% | 67% |
| 6x6, half speed | 15% | 11% | 14% | 20% | 25% | 34% | 40% | 50% | 58% | 69% |

Even at half speed the last plateaus overload a Club-level player (56–69% stopped), which fits Josh's ramp
design: the end of a game should be where players start to slip.

Full tables: [sanity](two-panels-sanity.md), [reflex](two-panels-reflex.md), [speed](two-panels-speed.md).

## Easier versions for the web (2026-12-10, decision 0028)

Josh found half speed "impossible": watching both sides back and forth was the hard part. `pnpm sim:duo easy 40`
compares the web's two-panel Rules menu (fortify off throughout, 8x8 panels, 1-minute games, Club bots with one
focus):

| Rules | Time stopped (Club vs Club) | Watching both vs one panel | 80 ms vs 160 ms reactions |
|---|---|---|---|
| `duo-easy` (slower + keep going) | 6% | 100%, +50 squares | 55% [40–70], +5 |
| `duo-straight` (keep going, half speed) | 15% | 99%, +41 | 83% [70–93], +20 |
| `duo-slow` (slower only) | 13% | 100%, +39 | 73% [57–85], +14 |
| `duo@0.2.0` (half speed) | 29% | 95%, +20 | 91% [83–99], +37 |

Keeping pieces going at junctions and slowing them down each roughly halve the time pieces stand still; together
they cut it to a fifth and take reaction speed out of the result, while watching both panels still decides games.
`duo-easy` is now the two-panel default. Full table: [easy](two-panels-easy.md).

## What this does not tell us

- **The attention model is a guess.** It charges a full reaction time per junction and 200 ms per switch. People
  may plan routes several junctions deep, or glance at the other panel faster than they react to a stop. Both
  would make two panels easier than shown here. Recording Josh's first two-panel games (step 3.3) gives real
  stop times per panel to calibrate it.
- **No strategy experiments yet.** Cognitive flooding, anchor and raid, and the rest (plan experiment 4) need an
  AI that chooses where to put pressure. They come after the prototype.
- Only Club-level bots were varied. The ladder in two-panel mode is step 3.4.
