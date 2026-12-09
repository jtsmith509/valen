# Advanced strategies (2026-12-09)

## Answer

None of the four strategies beats a plain player of the same skill under the default rules (speed ramp, random
legal boards). Three of them (scaffolding, counter-trap, cognitive flooding) cost a little: 1 to 8 points of score
against a mixed field of opponents. The fortress lock costs a lot (23 to 52 points). That holds on every board
style tested, in 1 and 2 minute games, with and without a model of human limits. Board shape changes how much
each strategy costs and how big the reflex edge is, but on no board style does any strategy come out ahead.

The common reason: Valen gives each player **one piece**, every square is worth the same, and any square can be
taken back at any time. So the only resource is where your piece spends its time, and the plain greedy player
already spends it about as well as it can be spent. Each strategy asks the piece to spend time on something
other than taking squares now (compactness, distance from the enemy piece, spreading out, repairs), and nothing
in the rules pays that time back later.

| Strategy | Verdict | Why, in one line |
| --- | --- | --- |
| Architectural scaffolding | **Doesn't work** (−1 to −7 pts) | Compact early territory is not easier to hold: a border is crossed by one piece, so its length barely matters. |
| Counter-trap | **Doesn't work** (−1 to −6 pts; level on expert boards) | Every square you own is already "bait", and the plain player already raids where the enemy isn't. |
| Cognitive flooding | **Can't work as described** (−1 to −8 pts) | With one piece you cannot run skirmishes on two edges at once; the plain player already raids all over the board. |
| Fortress lock | **Doesn't work, even with superior stamina** (−23 to −52 pts) | Refusing to attack hands the opponent the whole tempo; stamina helps a fortress, but helps an attacker far more. |

Board shape (Josh's follow-up question) is answered at the end.

## Question

Josh (2026-12-09) proposed four strategies for skilled play:

1. **Architectural scaffolding.** In the slow opening plateaus, don't chase points; build compact, redundant
   networks that need little movement to maintain once speed ramps up.
2. **Counter-trap.** Present attractive avenues; when the opponent commits to them, flip a higher-value zone.
3. **Cognitive flooding.** In the fast plateaus, start low-grade skirmishes across opposite edges to exceed the
   opponent's processing speed until they misclick.
4. **Fortress lock.** Repair your perimeter and refuse every offensive opening; a short-term stall, unless you
   have vastly superior stamina.

Do these work in Valen as it is now, and does the board's shape change which one works?

## How each idea maps onto Valen

Each strategy is a set of extra terms on the same planner as the menu AI (`packages/ai`, `STRATEGY_PROFILES`,
decision 0020). A **control** player has exactly the same skill and no strategy terms: 160 ms decision latency,
three-segment planning, 3% blunders (the style players' level). Every strategy is compared with the control on the
same boards against the same opponent, so the number that matters is what the strategy *adds*.

- **Scaffolding.** While pieces are slower than full speed (ramp plateaus I to IV), each plan pays for every square
  it adds to its own border (own squares with a path into ground it doesn't own), so the player fills in rather
  than reaching out. At full speed it pays for every junction decision per unit of time, preferring routes with
  fewer decisions ("minimal finger movement"). Checked: it ends the slow phase with a shorter border per square
  than the control (test `strategies.test.ts`).
- **Counter-trap.** In Valen the opponent's only resource is its piece's time, and the plain AI already values
  your squares at 1.3 to 1.5 times a neutral one, so every square you own is already an "attractive avenue". The
  trap is the counter: enemy squares count for more the farther they are from the opposing piece (up to double),
  and twice as much again while that piece stands on your ground (it has committed to a raid).
- **Cognitive flooding.** At 140 ms per square or faster, enemy squares at least 4 steps from anything it raided
  in the last 5 s count double, and after two enemy squares in one plan each further one counts half: hit many
  places lightly, not one place deeply. **Caveat:** with one piece there is no "simultaneous"; the closest is
  alternating quick raids between far-apart places.
- **Fortress lock.** Enemy squares are worth nothing unless the player owned them before (repairs only), and it only
  travels toward neutral ground or its own lost squares. Two versions: guarding (stay closer to your own squares
  than the opponent is) and marking (shadow the opposing piece, the one defence that has paid before).

### The human-limits model

The ideas lean on human limits that bots don't have, so the experiment adds an **uncalibrated** model of them
(`HumanLimits`, off for every menu opponent). Each decision's latency grows by:

- **bandwidth:** 40 ms per decision per second above a comfortable 3 per second (at full speed on advanced boards
  players face about 5 a second);
- **fatigue:** 10 ms per 100 decisions made so far (a 2 minute game is about 250 decisions);
- **attention:** 40 ms per extra separate place (3+ squares apart on screen) where it lost squares in the last 3 s;
- **misclicks:** each decision goes a random wrong way with chance 0.5% + 0.5% per 20 ms of extra latency.

In a 2 minute game this adds about 80 ms per decision and 7 misclicks per player. With the model on, *every* player
has it (strategies, control and opponents), unless a run says otherwise.

## Method

`pnpm sim:strategies 100 --part=<main|boards|flood|fortress>` (`packages/sim/src/strategies.ts`). Rules
`micro-ramp@0.2.0` (the default: 240 ms per square speeding up to 120 ms from plateau V). 100 random legal boards
(standard 2) per pairing, each played twice with sides swapped: 200 games per cell. Opponents: the five menu levels
and the raider with marking (the strongest style found so far). Intervals are 95% bootstraps over boards; the
"what it adds" numbers are paired over boards against the same opponent. About 117,000 games in all.

## Results

### What each strategy adds over the control, advanced boards (points of score, all six opponents pooled)

| Strategy | 1 min | 2 min | 1 min, human limits | 2 min, human limits |
| --- | ---: | ---: | ---: | ---: |
| Scaffolding | −4.7 [−8.1, −1.2] | −3.9 [−7.3, −0.4] | −3.5 [−6.8, −0.2] | −0.8 [−4.8, +2.8] |
| Counter-trap | −3.5 [−6.8, −0.2] | −5.6 [−9.1, −2.3] | −4.7 [−8.0, −1.5] | −4.1 [−7.5, −0.8] |
| Cognitive flooding | −7.6 [−10.4, −4.8] | −6.7 [−9.9, −3.3] | −5.7 [−8.9, −2.5] | −3.5 [−7.0, +0.1] |
| Fortress lock (guarding) | −33.0 [−36.5, −29.5] | −30.6 [−33.4, −27.8] | −32.1 [−35.2, −29.0] | −27.2 [−30.7, −23.8] |
| Fortress lock (marking) | −11.4 [−14.8, −8.0] | −6.5 [−9.5, −3.5] | −7.3 [−10.5, −4.2] | −1.2 [−4.4, +1.9] |

For scale, the control's own scores (2 min, no human limits): Beginner and Novice 100%, Intermediate 87%, Advanced
15%, Expert 6%, raider with marking 38%. The Advanced and Expert bots react in 80 and 40 ms, so they beat a 160 ms
player on reflexes whatever its strategy. Full tables: [main](advanced-strategies-main.md).

### Scaffolding

It does what it says (shorter, fuller borders when the speed ramps up) and it gains nothing from it. A compact
territory and a sprawling one are both crossed by one opposing piece, and the piece takes one square per step
either way; a short border just means the opponent takes the same squares from one side instead of another. The
fast-phase half (fewer decisions) lowers its own extra latency only slightly (81 vs 83 ms), because on a braided
board almost every square is a junction whichever route you pick. With human limits in 2 minute games the cost
shrinks to about zero, which is the direction Josh's intuition predicts, but it never turns into a gain.

### Counter-trap

Small loss everywhere, level on expert boards (+0.4 [−2.3, +3.3] with human limits). The plain greedy planner
already prefers enemy squares it can reach before the opposing piece can interfere, because those are the ones its
own plan can actually collect; weighting "far from the enemy piece" harder pulls it onto longer routes. And the
"bait" half can't be built: there is nothing to set besides your own squares, and the opponent already wants them.
Against bots this is the fairest test of the idea, since the bots are exactly the rational optimisers it targets.

### Cognitive flooding

The decisive check is whether flooding raises the opponent's load. It doesn't: opponents of the flooder carry the
same extra latency (84 ms) and misclicks (7.1 a game) as opponents of the control (85 ms, 6.8). A piece at full
speed crosses about 25 squares in 3 s, so *any* aggressive player already leaves losses in several places at
once; deliberately spreading out adds nothing and wastes travel. The sensitivity run makes attention much more
costly (up to 200 ms per extra trouble spot, which slows everyone down a great deal): flooding goes from −2.8 to
+0.8 points [−3.4, +4.7], never a gain. Raw: [flood](advanced-strategies-flood.md).

**What a simulation can't capture:** real tunnel vision and the feeling of being swarmed. The model only sees
where you lost squares; a human may also be distracted by the opposing piece's movement or by flashing claims. If
those matter, they would reward any fast attacker, not flooding in particular, because one piece can only be in
one place.

### Fortress lock

Refusing to attack is the most costly strategy tested, on every board and at every length. Marking instead of
guarding cuts the cost to a few points, which says the marking part is doing the work, not the refusal.

Stamina test: the opponents tire 4× faster than the default model (40 ms extra per 100 decisions), and the strategy
players never tire. Raw: [fortress](advanced-strategies-fortress.md).

| Against (score) | Fortress, 2 min | Control, 2 min | Fortress, 5 min | Control, 5 min |
| --- | ---: | ---: | ---: | ---: |
| Intermediate | 24.0% | 94.0% | 65.5% | 100% |
| Advanced | 7.0% | 77.0% | 46.0% | 99.0% |
| Expert | 2.5% | 52.0% | 46.5% | 97.0% |
| Raider with marking | 16.0% | 90.0% | 59.0% | 100% |

So Josh's description is half right. Superior stamina does turn the fortress from hopeless (2.5% against Expert)
into an even fight in a long game (46.5%): a siege does pay off as the opponent tires. But the same stamina makes
an ordinary attacking player win almost every game, so a player with that stamina should attack, not lock up.
The fortress also makes the opponent more tired than the control does (167 vs 151 ms extra latency in 5 min),
because a fortress game is long and contested; it is not enough to make up for the squares given away.

**Not tested:** the "stall until they overextend out of impatience" phase. Bots don't get impatient, and a
switch from fortress to attack needs a trigger for "overextended" that we haven't defined.

## Does board shape decide the strategy? (Josh's follow-up)

1 minute games on each board style, all six opponents pooled, points added over the control:

| Strategy | Beginner (long winding paths) | Advanced | Expert (many junctions) | Hub paths |
| --- | ---: | ---: | ---: | ---: |
| Scaffolding | −5.3 / −2.2 | −4.7 / −3.5 | −5.0 / −0.3 | −6.3 / −6.8 |
| Counter-trap | −2.8 / −1.3 | −3.5 / −4.7 | −0.7 / +0.4 | −4.8 / −4.4 |
| Cognitive flooding | −5.8 / −3.2 | −7.6 / −5.7 | −4.4 / −1.1 | −4.5 / −6.1 |
| Fortress (guarding) | −41.8 / −31.4 | −33.0 / −32.1 | −22.9 / −23.3 | −29.1 / −30.8 |
| Fortress (marking) | −7.0 / −1.7 | −11.4 / −7.3 | −8.7 / −8.9 | −8.9 / −9.2 |

Each cell is human limits off / on. Intervals are about ±3.5 points; raw: [boards](advanced-strategies-boards.md).

Board shape matters, but not enough to flip any strategy:

- **The fortress hurts least on expert boards** (−23) and most on beginner boards (−42). Long corridors let an
  attacker sweep many squares per decision, so whoever refuses to attack falls behind fastest there; on a dense
  board every route is short and the attacker's sweep is broken up.
- **The counter-trap is level on expert boards** and costs more on hub and advanced boards. On hub boards the gates make
  "far from the enemy piece" mean "on the other side of a gate", which is expensive to reach.
- **Scaffolding costs most on hub boards**, where filling in a quadrant leaves the gates to the opponent.
- **Board shape changes the reflex edge more than any strategy does.** The 160 ms control scores 37% against the
  80 ms Advanced bot on beginner boards and 9% on expert boards. Dense boards mean more decisions per second, which
  rewards fast reactions.

So yes, the board's shape shapes play, but in the current game its main effect is how much speed matters, not
which plan is best. A board where strategy choices separate would need the rules to make some squares or some
positions worth more than others (for example gates that are worth holding), which is a rules question, not a
strategy question.

## What would make these strategies pay

All four strategies assume that some positions are worth more than others over time: a compact network that is
easier to hold, a zone that is worth more than the bait, a wall that protects what is behind it. Valen's current
scoring makes every square equal and instantly re-takeable, so none of that exists yet. The earlier experiments
point the same way (guarding never paid; only marking the opposing piece did). Rules that would give these ideas
something to work with, none tested here: squares that grow in value the longer they're held, enclosure of neutral
ground (already playable as `micro-enclose`, and Josh liked it), or more than one piece per player, which is the
only way "skirmishes on opposite edges" can exist.

## Limits of this experiment

- The human-limits model is invented, not measured. Its numbers are plausible orders of magnitude, and the flood
  and stamina runs vary them to show how strong an effect would have to be; real play testing would settle it.
- One round of hand-set weights per strategy. A smarter implementation might do better, but every strategy's cost
  is spread across opponents and boards rather than one bad matchup, which suggests the idea, not the tuning.
- All strategy players play at one skill level (160 ms, three-segment planning).
- Nothing here changes the game: the strategies and the human-limits model are experiment-only and are not offered
  as opponents.
