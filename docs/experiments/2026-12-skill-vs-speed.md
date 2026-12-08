# Skill vs speed in one-panel Arcade (ruleset micro@0.1.0)

**Question:** does winning reflect strategy, or just blind speed?

**Answer:** both matter, in a specific way. Under the current rules, every junction stop costs a player their
reaction time, and on these boards junctions come every two or three squares. So reaction speed works like
a movement-speed bonus, and any consistent speed edge snowballs into a near-certain win between players of equal
judgement. Judgement still matters a lot: sensible route choice crushes random routing, and anticipation
(choosing the next turn while still sliding, so the piece never stops) beats faster reflexes almost every time.
Deeper route planning gives only a modest edge at equal speed.

## Revision after the Milestone 1 code review (re-run 2026-12-08)

The review found two problems with the original run: the "anticipating" competitors could plan and queue a turn
instantly while sliding (their 240 ms delay only applied once stopped), and the ± intervals treated the two
games on each board seed as independent. Both are fixed (`docs/reviews/2026-12-m1-code-review.md`): every
AI decision now lands after the competitor's latency whether moving or stopped, and intervals are bootstrap
intervals over board seeds. All four runs were repeated; the raw tables linked below are the new ones.

**What changed:** anticipation is still powerful but no longer magic. Deciding while sliding at 240 ms beats
a planner who waits at 100 ms 96.5% of the time [93.8–98.8%] (was 99.5% against a 100 ms greedy), but it now
loses to an instant (0 ms) reactor almost every game (0.5%, was 35%). Its field score fell from 86% to 81.5%.

**What did not change:** between equal judgement, any consistent latency edge wins nearly every game
(planner 100 ms vs 240 ms: 400-0-0 on advanced boards; 100% [97–100%] on beginner and expert). Route sense
still beats reflexes (planner at 500 ms vs random at 0 ms: 88.8% [84.0–92.8%]). Deeper planning is still a
modest edge: planner vs greedy at 240 ms is 63.7% [58.0–70.0%] on advanced, 65.5% beginner, 70.5% expert.
Slower pieces (240 ms per square) still do not fix it (100 ms vs 240 ms planner: 98.0% [95–100%]). No side
advantage: Cyan scores 50.0% on every run.

The rest of this page is the original write-up, kept for the record; its numbers are superseded by the
revision above and the linked tables.

## Method

- Harness: `packages/sim` (`pnpm sim:skill <seedsPerPairing> <beginner|advanced|expert> [traversalTicks]`).
- Competitors cross **decision quality** (random routes; greedy = best next segment; planner = best sequence
  three segments ahead) with **reaction delay** after stopping at a junction (0, 100, 240, 500 ms). None of
  these queue turns while sliding, so reaction delay is the only speed difference.
- Two extra competitors react at 240 ms but **queue their next turn while sliding** (greedy and planner). In
  the original run that queued turn landed instantly; in the revision it lands after the same 240 ms.
- Full round robin of 14 competitors. Every board seed is played twice with sides swapped. All AIs move at the
  same piece speed and obey the same rules.
- Runs: advanced boards with 200 seeds per pairing (36,400 games); beginner and expert boards with 100 seeds
  (18,200 each); and an experimental variant with slower pieces (240 ms per square, 18,200 games). That is
  91,000 games in total.

Full tables: [advanced](skill-vs-speed-advanced.md), [beginner](skill-vs-speed-beginner.md),
[expert](skill-vs-speed-expert.md), [slower pieces](skill-vs-speed-advanced-240ms-squares.md).

## Original results (advanced boards, 400 games per head-to-head; superseded)

Score against the whole field (50% = average):

| Decision quality | 0 ms | 100 ms | 240 ms | 500 ms |
| --- | ---: | ---: | ---: | ---: |
| Random routes | 21% | 14% | 9% | 4% |
| Greedy | 92% | 64% | 49% | 32% |
| Planner | 95% | 67% | 51% | 35% |
| Queues turns ahead (240 ms) | | | greedy 81%, planner 86% | |

Head-to-heads (score of the first player, ± 95% interval):

| Matchup | Score | W-D-L |
| --- | ---: | ---: |
| Smart but 140 ms slower (planner 240 ms) vs fast greedy (100 ms) | 0% | 0-0-400 |
| Planner at 500 ms vs random routes at 0 ms | 88% ± 3% | 348-8-44 |
| Planner vs greedy, both 240 ms | 67% ± 4% | 229-80-91 |
| Planner 0 ms vs planner 100 ms | 100% | 400-0-0 |
| **Anticipating planner (240 ms) vs fast greedy (100 ms)** | **99.5%** | 398-0-2 |
| Anticipating planner (240 ms) vs instant greedy (0 ms) | 35% ± 5% | 135-11-254 |
| Anticipating planner vs anticipating greedy (both 240 ms) | 68% ± 4% | 213-114-73 |

Other measurements:

- **No starting-side advantage:** Cyan scores 50.0–50.1% on every board type.
- Draws are rare (1–3%), and 60–71% of games end early by the 58/64 dominance rule.
- **Board complexity barely changes the picture.** The grid of scores is within about 2 points across beginner,
  advanced and expert boards.
- **Slower pieces do not fix it.** At 240 ms per square, a 100 ms reflex gap still decides 199 of 200 games
  between non-anticipating players of equal or better judgement.

## Interpretation

1. **There is a real skill element.** Route choice is worth more than any reflex advantage tested: a sensible
   router at 500 ms beats random routing at 0 ms 88% of the time.
2. **Foresight beats reflexes.** Planning your next turn before you reach the junction removes the reaction
   cost entirely. That is a learnable, strategic skill, and it beats a 140 ms faster opponent 398 games of 400.
3. **Between equally skilled players, raw speed decides.** With equal judgement, any consistent reaction
   edge (even 100 ms) wins nearly every game. The territory race snowballs: the faster piece covers more ground
   and re-claims the slower player's trail.
4. **Deeper planning is a modest edge (about 60–67%).** The current planner only maximizes territory gained per
   unit of travel. It does not intercept, block or defend, so the strategic ceiling may be higher than this
   shows. These are AI players, not humans: human reaction varies from moment to moment, which would add variance.

## Design options to test next (not decided)

- **Don't stop at junctions by default:** keep going straight unless a turn is queued, so reacting late costs a
  missed turn rather than lost movement.
- **Short decision grace:** a piece arriving at a junction with no queued turn waits a fixed window (e.g.
  200 ms) for everyone, so the fastest reflexes no longer convert directly into ground covered.
- **Anti-snowball scoring:** test scoring model B, or make reclaimed squares worth less than fresh ones.
- **Strategic tools:** blocking, interception and capture (Milestones 2–3) should give a slower thinker ways to
  win by position rather than by covering ground.
- **Stronger strategic AI** (interception and defence) to measure the true ceiling of positional play.
