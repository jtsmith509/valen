# Junction rule: stop vs keep straight (ruleset micro-straight@0.1.0)

**Question:** if pieces keep going straight through junctions unless a turn is queued (instead of stopping
to wait for input), does raw reaction speed matter less?

**Answer: not enough, and it also makes judgement matter less, so it is not recommended.** The keep-straight
rule cuts the value of a 140 ms reflex edge from about 920 to about 690 Elo, but it also cuts the value of
better route planning from 117 to 24 Elo, and the value of sensible routing over random routing from 920 to
286. A 100 ms player still beats an otherwise identical 240 ms player 98% of the time. Slowing pieces to
240 ms per square (sim-only variant) reduces the reflex edge by a similar amount while keeping judgement
just as valuable. That is better than keep-straight, but it does not fix the problem either.

## Method

- Harness: `pnpm sim:junction <seedsPerPairing> <complexity> [--slow]` (`packages/sim/src/junction-rule.ts`).
- This uses a more realistic player model than the first experiment. Every competitor plans its next turn while
  sliding, but the decision only lands after its reaction delay (0, 100, 240 or 500 ms), as with a person who
  reads the board and then presses a key. A late decision means stopping (stop rule) or missing the turn
  (keep-straight rule). There are three levels of judgement (random, greedy, 3-segment planner), plus one
  planner that never plans ahead.
- Full round robin of 13 competitors under each ruleset. Every board seed is played with sides swapped.
- Advanced boards: 150 seeds per pairing for each of the three rulesets (70,200 games). Beginner and expert
  boards: 60 seeds per pairing for the two real rulesets (18,720 games each). Raw tables:
  [advanced](junction-rule-advanced.md), [beginner](junction-rule-beginner.md), [expert](junction-rule-expert.md).

## Results (advanced boards)

| Measure | Stop (current) | Keep straight | 240 ms squares (sim only) |
| --- | ---: | ---: | ---: |
| Elo value of 140 ms faster reflexes (planner 100 vs 240 ms) | 920 | 691 | 676 |
| Elo value of better planning (planner vs greedy, both 240 ms) | 117 | 24 | 113 |
| Elo value of route sense (greedy vs random, both 240 ms) | 920 | 286 | 920 |
| 240 ms planner beats 100 ms greedy | 0% | 1.3% | 1.7% |
| 500 ms planner beats 0 ms random | 26% | 28% | 69% |
| Planning ahead vs never planning ahead (planner, 240 ms) | 82% | 63% | 97% |
| Cyan (southern start) score | 49.8% | 50.1% | 49.9% |
| Draws | 2.6% | 6.0% | 2.0% |
| Ended by 58/64 dominance | 57% | 26% | 46% |
| Mean game length | 75 s | 102 s | 94 s |

(920 Elo is the cap the harness uses for a clean sweep.)

Beginner and expert boards show the same pattern. Under keep-straight, better planning is worth −14 and 23 Elo
(against 95 and 111 under stop), and route sense is worth 264 and 260 (against 830 and 920). On beginner boards,
keep-straight actually *increases* the value of reflexes (759 against 708).

## Interpretation

1. **The snowball is the core issue, not the junction rule.** Under every variant, any consistent edge in how
   quickly a player turns decisions into movement compounds into a near-certain win between equally skilled
   players. Territory is reclaimed by simply running over it, so the faster player keeps erasing the slower
   one's work.
2. **Keep-straight dilutes skill.** Missing a turn sends a piece somewhere it did not choose, so outcomes depend
   less on route choice. Even random routing becomes competitive (route sense drops from 920 to 286 Elo).
3. **Slower pieces help a little and keep skill intact.** When decisions come less often relative to human
   reaction time, judgement matters more (a slow planner beats an instant random player 69% of the time instead
   of 26%), but the reflex snowball remains.
4. These are deterministic AIs with perfectly consistent reaction times. Human reaction varies from moment to
   moment, which adds upsets, so real matches between people 100 ms apart will be closer than this.

## Recommendation

Keep **stop at junctions** as the stable rule. Leave keep-straight as an experimental ruleset (selectable in
the prototype for hands-on comparison) rather than adopting it. Target the snowball directly next. Options:
- reclaiming an opponent's square costs more than claiming a neutral one (e.g. two passes, or a short lock after
  a claim);
- recently claimed squares are briefly protected;
- blocking and entrapment (spec 7.11) so position can beat raw coverage;
- scoring model B (spec 8.3).
