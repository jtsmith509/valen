# Territory weakness: supply lines, open trails, enclosure (2026-12-09)

## Question

Josh, after playing: "Aggressive expansion should create openings or weaknesses for the other player … there
should be a tension between grabbing territory and allowing your opponent an opening." Under the standard rules
every square is worth the same and nothing links them, so grabbing more never costs anything; the only risk of a
long run is being out of position. Which rule makes expansion create exploitable weaknesses, without turning the
game into noise or into a race of reflexes?

## Rules tested (all experimental, opt-in; decision 0012)

| Ruleset | Rule |
| --- | --- |
| `micro-supply@0.1.0` | Supply lines: your squares count only while a path of your own squares links them to your home square. Cut-off squares turn neutral at once. Home squares cannot be taken. |
| `micro-supply-delay@0.1.0` | As above, but cut-off squares last 1 s, so you can relink them. |
| `micro-supply-piece@0.1.0` | As above (instant), but a link to your piece also counts, so only branches cut off from both home and piece are lost. |
| `micro-trail@0.1.0` | Open trails: squares you claim away from your banked territory are provisional until your piece is back on a banked square of yours. If the opponent's piece enters your provisional trail first, the whole trail turns neutral. |
| `micro-trail-revert@0.1.0` | As above, but a cut trail goes back to each square's previous owner. |
| `micro-trail-steal@0.1.0` | As above, but the cutter takes the whole trail. |
| `micro-enclose@0.1.0` | Enclosure: a group of up to 12 neutral squares walled off by your squares (no opposing piece inside) becomes yours. |
| `micro-enclose-all@0.1.0` | As above, for any squares, the opponent's included. |

All eight pass the engine's mirrored-fairness property and the AI's mirrored-decision test. The AI was taught each
rule: it values squares it would cut off from the opponent's supply (and, since full review 3, discounts claims of
its own that would be cut off where its plan ends, and credits relinking), squares it would enclose, cutting the
opponent's trail (valuing each square by where the rule sends it), and banking its own trail. It does not defend
its own weak points deliberately.

**Revision (full review 3, 2026-12-09).** The first version of this report used an AI that credited claims the
engine erases at once under supply lines and valued every trail-cut rule alike. With those forecasts corrected
the ranking changed: piece-anchored supply now comes out ahead of open trails on advanced boards. The comeback
measure was also tightened (below). A further fix from Codex's review of the fix branch (a claimed enemy square
that ends up cut off keeps its denial value) changed the supply figures again, mostly for delayed supply. All
figures here are from that final run.

## Method

- `pnpm sim:compare <seeds> <complexity> --rules=…` (`packages/sim/src/compare-rules.ts`), same round robin as the
  earlier experiments: planners at 0, 100, 240 and 500 ms reaction time, greedy and random players, sides swapped,
  intervals by bootstrap over seeds. 40 seeds per pairing on advanced boards, 30 on beginner and expert (fewer than
  earlier experiments because nine rulesets were compared; intervals are correspondingly wider).
- New measures: squares lost to cuts and gained by enclosure per game; **comebacks**: of the decided games that
  reached half time with one side ahead, the share won by the side behind then (games that ended before half
  time are reported separately, not counted as non-comebacks); and of decided games with any cut, the share lost
  by the side that suffered the first cut.
- Raw tables: [advanced](territory-weakness-advanced.md), [beginner](territory-weakness-beginner.md),
  [expert](territory-weakness-expert.md).

## Results

Score-equivalent Elo; higher means that factor decides more games. "Reflex edge" is the 100 ms planner against
the 240 ms planner (the human-range gap); "judgement" is planner against greedy, both 240 ms; "route sense" is
greedy against random, both 240 ms.

**Advanced boards (40 seeds)**

| Ruleset | Reflex edge | Judgement | Route sense | Draws | Comebacks (of games led at half time) | Ended by dominance | Ended before half time | Cut first, then lost | Swing per game |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| standard | 759 | 70 | 920 | 3.2% | 10.3% (416 of 4022) | 43% | 32% | n/a | – |
| supply | 127 | 168 | 215 | 25.2% | 23.7% (854 of 3602) | 5% | 2% | 61.1% | 1,042 lost |
| supply-delay | 407 | 35 | 35 | 3.9% | 23.9% (1334 of 5592) | 5% | 3% | 60.1% | 742 lost |
| supply-piece | 127 | 215 | 191 | 2.4% | 27.4% (1540 of 5626) | 10% | 6% | 57.6% | 482 lost |
| trail | 203 | 98 | 255 | 2.9% | 23.7% (1292 of 5462) | 12% | 8% | 65.6% | 914 lost |
| trail-revert | 382 | 191 | 407 | 0.4% | 8.4% (226 of 2706) | 76% | 56% | 69.2% | 325 lost |
| trail-steal | 382 | 301 | 301 | 0.3% | 7.3% (162 of 2222) | 78% | 64% | 78.4% | 265 lost |
| enclose | 920 | 137 | 920 | 1.6% | 11.2% (436 of 3878) | 44% | 35% | n/a | 24 enclosed |
| enclose-all | 636 | 179 | 920 | 1.1% | 14.1% (378 of 2690) | 62% | 55% | n/a | 283 enclosed |

**Beginner and expert boards (30 seeds each)**

| Ruleset | Reflex edge (beg. / exp.) | Judgement | Route sense | Draws | Comebacks |
| --- | --- | --- | --- | --- | --- |
| standard | 382 / 920 | 0 / 207 | 920 / 920 | 4.0% / 1.7% | 9.7% / 13.9% |
| supply | 12 / 147 | 70 / 176 | 120 / 301 | 33.0% / 18.4% | 26.3% / 20.3% |
| supply-delay | 176 / 352 | 23 / 23 | 83 / 120 | 4.8% / 3.8% | 27.4% / 20.4% |
| supply-piece | -12 / 325 | 147 / 382 | 207 / 241 | 2.4% / 1.9% | 31.5% / 23.4% |
| trail | -47 / 223 | 134 / 176 | 147 / 382 | 3.8% / 2.2% | 32.9% / 20.0% |
| trail-revert | 176 / 920 | 83 / 207 | 325 / 920 | 0.4% / 0.6% | 5.9% / 8.8% |
| trail-steal | 301 / 585 | 134 / 458 | 280 / 585 | 0.3% / 0.3% | 5.4% / 10.9% |
| enclose | 585 / 920 | 58 / 120 | 585 / 920 | 2.1% / 1.4% | 8.5% / 14.5% |
| enclose-all | 301 / 920 | 58 / 301 | 920 / 920 | 3.1% / 0.6% | 11.4% / 16.1% |

Paired per-seed changes against the standard rules (advanced), in the 100 ms planner's score against the 240 ms
planner: supply −31.3 pts [−43.8, −18.8], supply-delay −7.5 [−17.5, +0.0], supply-piece −31.3 [−46.3, −17.5],
open trails −22.5 [−35.0, −11.3], revert −8.8 [−20.0, +0.0], steal −8.8 [−18.8, +0.0]. Steal raises the planner's
score against the greedy player by 25.0 points [+10.0, +40.0]. Full paired tables are in the raw files.

## Interpretation

1. **Supply to home or piece is now the strongest candidate.** It cuts the reflex edge on every board type
   (759 → 127 on advanced boards, 382 → −12 on beginner, 920 → 325 on expert, where open trails do better at 223), keeps judgement and route sense
   meaningful (215 and 191 on advanced), keeps draws low and roughly triples comebacks (10% → 27% of games led at
   half time). The weakness it creates is a long branch: once its link back to your home or your piece is cut, it
   is gone.
2. **Open trails still help, but less than the first run showed.** With the corrected AI the reflex edge on
   advanced boards is 203 (paired change −22.5 points), comebacks 24%, judgement 98. On beginner boards it does
   best of all (−47, no edge), on expert boards 223. The earlier 108 on advanced boards came partly from the AI
   misvaluing trail cuts.
3. **Instant supply cuts the edge too, at a cost; delayed supply barely does.** Instant supply matches the reflex
   edge of piece-anchored supply (127) but leaves 25% draws (about half before the AI stopped making claims it
   would lose at once). With the 1 s delay the reflex edge is 407 on advanced boards (paired change −7.5 points,
   not significant) and the planner is barely better than the greedy player (judgement 35). Piece-anchored supply
   keeps the most of both.
4. **Revert and steal make cuts too decisive.** Most games end by dominance (76–78%), over half before half time,
   and the side cut first loses 69–78% of games with a cut (against 58–66% under the other cut rules; games where both sides were first cut on the same tick are left out). Steal
   rewards judgement most, but comebacks fall below the standard rules.
5. **Enclosure adds a goal, not a weakness.** It barely moves the reflex edge.
6. These are bots with simple, attack-minded heuristics and no deliberate defence, at 30–40 seeds. They show which
   rules create swings and whether skill still decides games; they cannot say whether the tension feels good.

## Next (not decided)

- Hands-on play of `micro-supply-piece` and `micro-trail` (all variants are in the playable build's Rules menu),
  and Codex playtests through `pnpm agent` (`docs/agents/play-valen.md`).
- Trail variations: lose only the part of the trail beyond the cut; bank only on home or on squares held for a few
  seconds; open trails combined with slower pieces.
- Teach the AI to defend (return home earlier when the opponent is near its trail) so bot results reflect stronger
  play under these rules.
