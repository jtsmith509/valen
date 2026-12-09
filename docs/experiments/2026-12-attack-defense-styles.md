# Attack and defence styles (2026-12-09)

## Update: the right kind of defence pays

Defence that **marks the opposing piece** pays, under the standard rules, with no new rule. A raider that also
stays close to Amber's piece (the "chase" term: shadow it, block it, retake right behind it) beats the pure
raider 56–71% on every ruleset and board style tested, and an "interceptor" (balanced attack plus marking) is
level with the pure raider. Defence that guards *squares* (stay near your own ground) still only beats weak
players. So Josh's intent holds once defence means marking the attacker, not guarding territory: pure defence
of territory beats only weaker players, while the strongest players raid and mark at the same time. See
"Follow-up: marking the opposing piece" at the end.

## First answer (defence as guarding your own squares)

Under every ruleset and board style tested, **pure attack wins**. The raider style (high value on retaking enemy
squares, no defence term) beats every other style, including attack-first players with a small defence term. Pure
defence behaves as Josh intends against weak players (it beats Beginner 85–100% and Novice 55–89%), but "doing
both" is not rewarded: adding any defence to a strong attacker makes it weaker. Hub boards and slower pieces
narrow the gap (raider vs raider-with-a-little-guard is about even on hub boards with slower pieces) but never
reverse it. So the current rules do not yet support the intent that skilled players attack and defend at once.

## Question

Josh (2026-12-09): a defensive strategy that passes up obvious expansion should work only against weaker players;
a skilled player should be offensive and defensive at the same time. Does that hold under the current rules, and
do hub boards (decision 0014) help?

## Method

`pnpm sim:styles 40 <advanced|hubs> --tune --rules=…` (`packages/sim/src/styles.ts`): full round robin, 40 board
seeds per pairing, sides swapped, 95% bootstrap intervals over seeds. Competitors:

- **Defender** (`enemyWeight` 1.0, `defendWeight` 1.5), **Raider** (2.5, 0), **Balanced** (1.4, 0.6), all at the
  intermediate skill level (160 ms decision latency, three-segment planning, 3% blunders).
- **Raider + guard** 0.15 / 0.3 / 0.6: the raider with a small defence term (the one round of tuning the design
  allows).
- Reference players: the Intermediate, Novice and Beginner menu AIs and a greedy one-segment player at 240 ms.

The defence term charges a plan `defendWeight / 8` per own square the opponent's piece would be strictly closer to
(in path steps) than this piece at the plan's end. It is a proximity heuristic: a smarter defender could do
better, but no tested setting of it helped.

## Results (score of the row player, 40 seeds × 2 sides)

| Rules, boards | Raider vs Balanced | Raider vs Raider+guard 0.15 / 0.3 | Defender vs Beginner / Novice | Defender vs Greedy |
| --- | ---: | ---: | ---: | ---: |
| standard, advanced | 96% | 63% / 71% | 93% / 64% | 14% |
| standard, hubs | 88% | 68% / 59% | 100% / 75% | 18% |
| slower pieces, advanced | 99% | 64% / 68% | 85% / 55% | 0% |
| slower pieces, hubs | 90% | 53% / 51% | 93% / 70% | 4% |
| enclosure (neutral), advanced | 100% | – | 94% / 66% | 13% |
| enclosure (neutral), hubs | 95% | – | 93% / 80% | 5% |
| fortify, advanced | 90% | 56% / 58% | 99% / 73% | 18% |
| fortify, hubs | 98% | 65% / 64% | 99% / 89% | 23% |
| slower raids, advanced | 100% | 66% / 73% | 89% / 73% | 0% |
| slower raids, hubs | 95% | 70% / 76% | 98% / 78% | 5% |
| shield, advanced | 100% | 59% / 75% | 89% / 50% | 0% |
| shield, hubs | 91% | **44%** / 70% | 90% / 69% | 3% |

The one exception in bold: with fresh-claim shields on hub boards, the raider with the lightest guard beat the pure
raider 56% to 44%, an edge within the interval's noise at 40 seeds.

Raw tables: [advanced](attack-defense-styles-advanced.md), [hubs](attack-defense-styles-hubs.md),
[anti-snowball rules, advanced](attack-defense-styles-antisnowball-advanced.md),
[anti-snowball rules, hubs](attack-defense-styles-antisnowball-hubs.md). The enclosure rows come from the first
run without `--tune` (same seeds and competitors otherwise).

## Why

Every square is worth the same and can be retaken any number of times, and retaking an enemy square is worth
double. A piece that guards claims nothing while it guards, and whatever it saves the attacker can come back for
later, so time spent guarding is simply time not spent scoring. Nothing in the rules makes a square safer because
your piece is near it, so defence has no value of its own beyond being in the right place to retake.

## What would make defence pay

A rule where your piece's position protects squares, so that a good route both raids and shields. One candidate:
a **guard zone**, in which the opponent cannot claim squares within one step of your piece. Every route then
defends something, and the skill is choosing routes that raid while keeping the guard where it matters. This is a
proposal, not tested.

## Follow-up: guard zones (Josh chose to try them, 2026-12-09)

`micro-guard@0.1.0` (radius 1) and `micro-guard2@0.1.0` (radius 2): an opponent entering one of your squares within
that many path steps of your piece does not take it. The AI knows the rule (it does not value guarded enemy squares,
and counts its own squares inside its guard as safe). Same round robin, 40 seeds:

| Rules, boards | Raider vs Balanced | Raider vs Raider+guard 0.15 / 0.3 | Defender vs Beginner / Novice | Defender vs Greedy |
| --- | ---: | ---: | ---: | ---: |
| guard 1, advanced | 99% | 69% / 80% | 91% / 64% | 3% |
| guard 1, hubs | 88% | 58% / 64% | 95% / 74% | 6% |
| guard 2, advanced | 90% | 49% / 76% | 86% / 75% | 3% |
| guard 2, hubs | 96% | 63% / 60% | 94% / 73% | 5% |

Guard zones do not change the picture: pure attack still wins, and pure defence still beats only Beginner and
Novice. Part of the reason is that the raider's piece guards whatever it passes for free, so it already attacks
and defends at once without trying; a deliberate defence term adds nothing on top. Raw tables:
[advanced](attack-defense-styles-guard-advanced.md), [hubs](attack-defense-styles-guard-hubs.md).

## Follow-up: stronger defence rules (Josh chose to keep searching, 2026-12-09)

| Ruleset | Rule |
| --- | --- |
| `micro-guard3@0.1.0` | Guard zone of 3 path steps. |
| `micro-guard-still@0.1.0` | Guard zone of 2 steps, only while your piece is stopped (guarding is a choice that costs movement). |
| `micro-held@0.1.0` | Score by time held: the time result goes to more square-ticks over the match, so a raid that is soon taken back is worth little and keeping squares longer counts. |
| `micro-held-guard2@0.1.0` | Time held plus a 2-step guard zone. |

| Rules, boards | Raider vs Balanced | Raider vs Raider+guard 0.15 / 0.3 | Defender vs Beginner / Novice | Defender vs Greedy |
| --- | ---: | ---: | ---: | ---: |
| guard 3, advanced | 95% | 58% / 70% | 83% / 46% | 3% |
| guard 3, hubs | 91% | 53% / 75% | 90% / 50% | 3% |
| guard while still, advanced | 98% | 65% / 73% | 85% / 58% | 6% |
| guard while still, hubs | 88% | 53% / 59% | 91% / 60% | 8% |
| time held, advanced | 100% | 63% / 73% | 98% / 78% | 10% |
| time held, hubs | 90% | 70% / 60% | 100% / 83% | 8% |
| time held + guard 2, advanced | 100% | 63% / 88% | 93% / 75% | 0% |
| time held + guard 2, hubs | 100% | 60% / 75% | 95% / 83% | 0% |

Still no rule where adding defence helps a strong attacker. Across thirteen rulesets and two board styles the
answer is the same. Two explanations remain: one piece cannot block a board full of loops, so where the attacker
goes decides what the defender loses (the lesson curator found that holding still rarely saves anything); or the
bots' defence (stay close to your own squares) is the wrong kind of defence. Raw tables:
[advanced](attack-defense-styles-search-advanced.md), [hubs](attack-defense-styles-search-hubs.md).

## Follow-up: marking the opposing piece

A different kind of defence: the AI's plans are charged `chaseWeight / 8` per path step between the plan's end and
the opposing piece, so it shadows the other piece (blocking it in corridors and retaking right behind it).
**Interceptor**: balanced attack (`enemyWeight` 1.4) with `chaseWeight` 1.0. **Raider + chase**: the raider with
`chaseWeight` 0.3 or 0.6. `pnpm sim:styles 40 <advanced|hubs> --chase --rules=micro@0.1.0,micro-slow@0.1.0`.

| Rules, boards | Raider+chase 0.3 vs Raider | Raider+chase 0.6 vs Raider | Interceptor vs Raider | Interceptor vs Beginner / Novice |
| --- | ---: | ---: | ---: | ---: |
| standard, advanced | 56% | 59% | 50% | 100% / 100% |
| standard, hubs | 65% | 71% | 43% | 100% / 100% |
| slower pieces, advanced | 59% | 65% | 39% | 100% / 100% |
| slower pieces, hubs | 56% | 56% | 58% | 100% / 100% |

This is the first defence that adds to a strong attack. Raw tables:
[advanced](attack-defense-styles-chase-advanced.md), [hubs](attack-defense-styles-chase-hubs.md).
