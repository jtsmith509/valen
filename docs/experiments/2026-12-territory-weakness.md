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
rule: it values squares it would cut off from the opponent's supply, squares it would enclose, cutting the
opponent's trail, and banking its own trail. It does not defend its own weak points deliberately.

## Method

- `pnpm sim:compare <seeds> <complexity> --rules=…` (`packages/sim/src/compare-rules.ts`), same round robin as the
  earlier experiments: planners at 0, 100, 240 and 500 ms reaction time, greedy and random players, sides swapped,
  intervals by bootstrap over seeds. 40 seeds per pairing on advanced boards, 30 on beginner and expert (fewer than
  earlier experiments because nine rulesets were compared; intervals are correspondingly wider).
- New measures: squares lost to cuts and gained by enclosure per game, and **comebacks**: decided games won by the
  side that was behind at half time.
- Raw tables: [advanced](territory-weakness-advanced.md), [beginner](territory-weakness-beginner.md),
  [expert](territory-weakness-expert.md).

## Results

Score-equivalent Elo; higher means that factor decides more games. "Reflex edge" is the 100 ms planner against
the 240 ms planner (the human-range gap); "judgement" is planner against greedy, both 240 ms; "route sense" is
greedy against random, both 240 ms.

**Advanced boards (40 seeds)**

| Ruleset | Reflex edge | Judgement | Route sense | Draws | Comebacks | Ended by dominance | Swing per game |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| standard | 759 | 70 | 920 | 3.2% | 6.9% | 43% | – |
| supply | 9 | 70 | 26 | 52.6% | 25.0% | 2% | 1,383 lost |
| supply-delay | 436 | -44 | 80 | 5.4% | 21.3% | 4% | 861 lost |
| supply-piece | 255 | 80 | 564 | 3.4% | 20.0% | 8% | 471 lost |
| **trail** | **89** | 127 | 319 | 2.8% | **22.0%** | 12% | 910 lost |
| trail-revert | 382 | 89 | 407 | 0.3% | 3.3% | 75% | 325 lost |
| trail-steal | 382 | 301 | 301 | 0.2% | 2.5% | 78% | 263 lost |
| enclose | 920 | 137 | 920 | 1.6% | 7.2% | 44% | 24 enclosed |
| enclose-all | 636 | 179 | 920 | 1.1% | 6.2% | 62% | 283 enclosed |

**Beginner and expert boards (30 seeds each)**

| Ruleset | Reflex edge (beg. / exp.) | Judgement | Route sense | Draws | Comebacks |
| --- | --- | --- | --- | --- | --- |
| standard | 382 / 920 | 0 / 207 | 920 / 920 | 4.0% / 1.7% | 8.0% / 7.9% |
| supply | -12 / 58 | 0 / 0 | -47 / -12 | 56.7% / 40.0% | 23.6% / 22.8% |
| supply-delay | 134 / 382 | 83 / -95 | 70 / 301 | 7.9% / 4.1% | 27.6% / 19.3% |
| supply-piece | 280 / 301 | 120 / 241 | 280 / 585 | 3.2% / 2.9% | 23.1% / 16.7% |
| **trail** | **47 / 191** | 108 / 147 | 147 / 458 | 3.8% / 2.0% | **31.3% / 16.9%** |
| trail-revert | 280 / 920 | 70 / 207 | 325 / 920 | 0.6% / 0.4% | 3.2% / 3.4% |
| trail-steal | 585 / 458 | 161 / 458 | 280 / 585 | 0.3% / 0.3% | 3.0% / 3.3% |
| enclose | 585 / 920 | 58 / 120 | 585 / 920 | 2.1% / 1.4% | 6.8% / 7.5% |
| enclose-all | 301 / 920 | 58 / 301 | 920 / 920 | 3.1% / 0.6% | 7.0% / 5.1% |

Paired per-seed changes against the standard rules (advanced): open trails cut the 100 ms planner's score against
the 240 ms planner by 36.3 points [−51.2, −22.5]; steal raises the planner's score against the greedy player by
25.0 points [+8.8, +41.3] (revert +2.5, not significant). Full paired tables are in the raw files.

These figures are from the re-run after the Codex review of PR 11, which fixed two AI planner errors: under open
trails it credited banking value to claims made after returning to a banked square, and under supply lines it
valued taking the opponent's protected home. The conclusions did not change; the main shifts were open trails'
reflex edge 108 → 89 with judgement 80 → 127, supply-piece's reflex edge 407 → 255, and fewer draws under instant
supply (65% → 53% on advanced boards).

## Interpretation

1. **Open trails (cut trail goes neutral) is the best fit.** On every board type it cuts the reflex edge sharply
   (759 → 89 on advanced boards), roughly triples comebacks (7% → 22%, 31% on beginner boards), keeps draws low,
   and keeps judgement and route sense meaningful. It produces exactly the tension Josh described: a long run grabs
   more but is exposed until you get home, and crossing the opponent's open trail is a real opening.
2. **Revert and steal make cuts too decisive.** Steal rewards judgement the most (planning value 161–458), but one
   successful cut usually wins: three quarters of games end by dominance and comebacks drop below the standard
   rules. Tension, but no recovery.
3. **Instant supply lines break the game.** A cut-off piece loses each new square the moment it claims it, so cut
   players are helpless: 40–57% draws and route sense near zero. The 1 s delay keeps comebacks but still flattens
   route sense. **Supply to home or piece** is the healthy supply variant: comebacks ×2–3 and route sense kept,
   though the reflex edge is still 255–301.
4. **Enclosure adds a goal, not a weakness.** Neutral-only enclosure barely changes play; enclosing any squares
   makes games shorter and more decisive without more comebacks.
5. These are bots with simple, attack-minded heuristics and no deliberate defence, at 30–40 seeds. They show which
   rules create swings and whether skill still decides games; they cannot say whether the tension feels good.

## Next (not decided)

- Hands-on play of `micro-trail` and `micro-supply-piece` (all variants are in the playable build's Rules menu),
  and Codex playtests through `pnpm agent` (`docs/agents/play-valen.md`).
- Trail variations: lose only the part of the trail beyond the cut; bank only on home or on squares held for a few
  seconds; open trails combined with slower pieces.
- Teach the AI to defend (return home earlier when the opponent is near its trail) so bot results reflect stronger
  play under these rules.
