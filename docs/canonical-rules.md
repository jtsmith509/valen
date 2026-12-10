# Canonical rules (as implemented)

This file describes the rules the code actually enforces. The machine-readable source of truth is
`packages/engine/src/rules.ts`; behaviour is in `packages/engine/src/arcade.ts`.

## Ruleset `micro@0.1.0` (one-panel Arcade / Valen Micro)

| Setting | Value |
| --- | --- |
| Panel | 8×8, one panel |
| Pieces | 1 per player (Blue = player 0, Amber = player 1) |
| Simulation tick | 20 ms |
| Square traversal | 6 ticks (120 ms) |
| Match length | 6,000 ticks (120 s) by default; each match can choose its own limit or none (see "Time limit") |
| Decisive dominance | 58 of 64 squares held for 150 consecutive ticks (3 s) |
| Scoring | Model A: score = 100 × owned squares / 64 |
| Plateaus | Telemetry only: thresholds 40, 100, 200, 400, 800, 1600, 3200 combined traversals |

### Board

- Each square has a path mask: N = 1, E = 2, S = 4, W = 8. Connections are reciprocal.
- Boards are generated from a numeric seed (generator `braid-sym180@2`; hub boards `hubs-sym180@2`). Every
  board is a **random board every time**: each new game deals a fresh seed, and every seed of every style gives a
  board that meets the legal-board standard below. See "Legal boards".
- Complexity levels change topology only: *beginner* (long winding corridors, ~16 junctions),
  *advanced* (~24 junctions), *expert* (~32 junctions).
- Each start square begins owned by its player. All other squares start neutral.

### Commands

`move(direction)`, `stop`, `resign`. Each tick first runs the **terminal phase**: if either player's
commands for that tick include `resign`, the match ends on that tick (see End of match) and none of that
tick's movement commands are applied. Otherwise movement commands are applied before movement resolution. A
movement command affects only its issuer's piece, so the order the two players' commands are applied cannot
matter.
Illegal commands (no path in that direction while stopped) are ignored and change nothing.

- **Stopped piece + move:** starts travelling that way if a path exists.
- **Moving piece + same direction:** queues "go straight at the next junction".
- **Moving piece + opposite direction:** reverses immediately; progress toward the next square resets.
- **Moving piece + perpendicular direction:** queues that turn (the buffer holds one turn).
- **stop:** halts the piece on its current square and clears any queued turn.

### Movement and assisted sliding

A moving piece accumulates one tick of progress per tick; at 6 ticks it attempts to enter the next square.
After entering a square:

1. If the square has two or more onward exits (not counting the way back), it is a **junction**:
   take the queued turn if it is one of those exits, otherwise stop. The queued turn is consumed either way.
2. If there is exactly one onward exit (corridor or forced corner), keep following it. A queued turn is kept.
3. If there is no onward exit (dead end), stop.

### Simultaneous resolution (per tick, from a shared snapshot)

1. Two pieces trying to enter the same square both fail.
2. Two pieces trying to swap squares both fail.
3. A piece may enter an occupied square only if the occupant successfully leaves it in the same tick.
4. A failed move does not change ownership; the piece stops (queued turn cleared) and awaits input.

### Territory

Entering a square claims it for the mover: neutral squares become theirs, opposing squares are reclaimed,
friendly squares are unchanged. Ownership persists after the piece leaves. Start squares are claimed at setup.

### End of match

1. **Resignation (terminal phase, before movement):** a resignation consumes its tick: the tick counter
   advances, no piece moves, and the match ends in the opponent's favour. If both players resign in the same
   tick, the match is a **draw**. The result's tick is the tick after the resignation (like every other result).

Then, after movement on every tick, in this order:

2. **Dominance:** a player holding at least 58 squares for 150 consecutive ticks wins. Dropping below 58
   resets the count. (Under a valid ruleset only one player can qualify; if both ever did, neither leads.)
3. **Time:** at tick 6,000 the player with more squares wins; equal squares is a draw.

A finished match accepts no further ticks or commands.

A ruleset must fit its board: `createMatch` rejects combinations where the dominance threshold is not a
strict majority of the board's squares, the start squares are not two distinct integer cell indices, timing
values are not positive integers, experimental timing values (shield, raid delay, grace) are negative or
fractional, `turnQueue` is not 1 or 2, or plateau thresholds are not increasing.

### Ruleset versions

Rulesets are looked up by their exact `id@version` key (`getRuleset`). Published versions are frozen at run time
and pinned by a test fixture; a behaviour change gets a new version. A version whose behaviour had to change
after publication is **withdrawn**: it can no longer be played or replayed, and the reason is reported
(`micro-grace@0.1.0`, `micro-flow@0.1.0`; decision 0009).

### Time limit

The time limit is a **match option**, not part of the ruleset: `createMatch(rules, board, { durationTicks })`
takes a positive whole number of ticks or `null` (no limit), and defaults to the ruleset's `durationTicks`.
The match keeps it as `state.durationTicks`; the timer, the time result and the canonical state use it. A
match on the default limit has exactly the canonical state it had before this option existed, so existing
replays keep verifying. The web client offers 1 (default since decision 0016), 2, 3 and 5 minutes and no limit.

### Replays

A replay stores its format (currently 2) and state-digest scheme (`fnv1a64-canonical-v2`), the ruleset key, the match time limit (`durationTicks`; absent in older recordings, meaning the ruleset default), the full board topology (with seed and generator version), and every
command with the tick it was issued for. Commands recorded at tick *t* are applied by the step from *t* to
*t*+1, and the replay runs until the recorded final tick, so every ending, resignation included, is
reproduced. Verification compares a digest of the canonical state (`canonicalState`): ruleset identity and
parameters, board topology, tick, ownership, counts, every piece field, all player statistics, dominance and
the result. The digest detects divergence; it is not a cryptographic integrity check. Replays in another
format or digest scheme (format 1 predates the resignation terminal phase) are rejected rather than
re-simulated under different rules. A fixture replay per registered ruleset must keep verifying.

Before simulating, a replay is validated: every command must be `move` with a single compass direction, `stop`
or `resign`, at a non-negative integer tick before the final tick, in tick order. Full verification also
requires the match to end exactly at the recorded final tick having consumed every recorded command; seeking
to an earlier tick does not.

Board seeds are unsigned 32-bit integers (0 to 4,294,967,295) everywhere: generator, URLs and replays.

## Legal boards (board standard 2, decision 0019)

Like a shuffled chess start position, a Valen board is random, but only within fixed rules. Every board the
generator deals, for every seed and every style, is an 8×8 panel that meets all of these:

1. **Every square is on the paths.** No empty squares.
2. **No dead ends.** Every square has at least two paths.
3. **One network.** Every square can be reached from every other.
4. **Mirrored.** Turned 180° about the centre, the board is the same board, and Blue's start lands on Amber's.
   So each side has exactly the same paths, distances and choices as the other.
5. **Fair starts.** Blue starts in the southern half and Amber in the northern half. Neither start is a dead
   end, and they are at least 8 path steps apart.
6. **Style ranges.** The number of junctions (squares with three or more paths) and of independent loops
   (paths minus squares plus one) falls inside the style's range:

   | Style | Junctions | Loops | Bottleneck paths at most |
   | --- | --- | --- | --- |
   | Beginner | 8–24 | 5–13 | 20% |
   | Advanced | 16–34 | 9–19 | 15% |
   | Expert | 24–44 | 15–27 | 10% |
   | Hub paths | 14–34 | 9–19 | 15% (plus exactly two gates per quadrant) |

7. **Few bottlenecks.** A bottleneck path is one whose loss would split the board. At most the share above.

How it is enforced: the generator draws candidates from the seed (each attempt from `deriveSeed(seed, attempt)`)
and keeps the first that passes `validateBoard` with `complexityLimits(style)`. The result is still a pure
function of the seed. Tests check every rule independently of the validator on 400 random seeds per run plus a
fixed sweep, and a 200,000-board offline sweep (seeds 0–49,999, all four styles) found no failures and no repeated
board. Each style has 4,294,967,296 seeds.

Standard 1 (`braid-sym180@1`, `hubs-sym180@1`) had rules 1–5 with a 6-step start distance and no style ranges.
It stays available as `generateBoard(seed, { standard: 1 })` and is used for the hand-picked lesson positions and for agent game files written before
standard 2 (`boardStandard` absent). A
seed whose standard-1 board already met standard 2 gives the same board under both; about 4% (beginner) to 15%
(expert) of seeds moved to their next candidate, so an old shared link with one of those seeds now shows a
different board. Replays store the full board, so they are unaffected.

In the web app a new game always deals a new random seed: on opening the app, New board, and Play from How to
play. Same board again (R) replays the board you just played. The address bar keeps your settings but not the
board, so reloading deals a new one. The Settings panel shows the board number and a link to that exact board.

## Experimental ruleset `micro-straight@0.1.0`

Identical to `micro@0.1.0` except at junctions: a piece with no usable queued turn **carries straight on** if
a straight exit exists, and stops only where there is none (for example the stem of a T). Maturity:
experimental, not recommended (see decision 0006). Selectable in the prototype's Rules menu.

## Experimental anti-snowball rulesets (@0.1.0)

Each is `micro@0.1.0` plus the rules below; `micro-antisnowball` has all three. Experimental, not adopted
(decision 0007). Every square records the tick it was claimed (start squares: 0).

- **Fortify (`micro-fortify`, `fortify.afterTicks` = 100):** a square its owner has held for at least 100
  ticks is fortified. An enemy piece entering it only **breaches** it (ownership unchanged). Entering a square
  you have breached takes it. The owner entering a breached square **repairs** it (the breach is cleared and
  the hold time keeps counting from the original claim).
- **Shield (`micro-shield`, `shieldTicks` = 75):** for 75 ticks after a square is claimed, an enemy piece
  entering it does not take it.
- **Slower raids (`micro-slowraid`, `enemyExtraTicks` = 2):** entering a square the opponent owns takes
  8 ticks instead of 6. Entering neutral or own squares is unchanged.

Claim, breach and repair are resolved per entering piece after the simultaneous movement step, so they cannot
depend on processing order (covered by the mirrored-fairness property test over every registered ruleset).

## Experimental decision-density rulesets

`micro-slow@0.1.0`, `micro-grace@0.2.0`, `micro-queue2@0.1.0`, `micro-flow@0.2.0`. Each is `micro@0.1.0` plus the
rules below; `micro-flow` has grace and queue together. Experimental, not adopted
(decision 0008).

- **Slower pieces (`micro-slow`, `traversalTicks` = 12):** a square takes 12 ticks (240 ms) instead of 6.
- **Grace pause (`micro-grace`, `junctionGraceTicks` = G = 15):** a piece that stops at a junction because it
  has no usable buffered turn holds there. If it entered the junction on the step ending at tick *T*, the steps
  ending at *T*+1 … *T*+G are the hold: the piece makes no progress. A move to any legal exit during the hold is
  buffered (a later one replaces it); a stop command withdraws it but does not end the hold. On the hold's last
  step the buffered turn becomes the heading, and progress starts on the next step, so a turn given at any
  point during the hold leaves exactly G ticks later than the same turn under `micro@0.1.0` would have when
  given on the first tick. If the hold ends with nothing buffered, the piece is an ordinary stopped piece.
  (0.1.0 let a stop end the hold and started progress on its last tick; withdrawn.)
- **Two-turn queue (`micro-queue2`, `turnQueue` = 2):** while a turn is already buffered, a further turn
  command fills a second slot for the junction after next. When the first turn is taken the second moves up;
  if the first turn is not used at its junction, the second is dropped. A reversal clears both. With the
  standard queue of 1 a new turn replaces the buffered one.

The mirrored-fairness property test covers each of these rulesets.

## Experimental speed rulesets (decision 0011)

`micro-pace160@0.1.0`, `micro-pace180@0.1.0`, `micro-pace200@0.1.0` (`traversalTicks` 8, 9, 10: 160, 180,
200 ms per square), `micro-slowqueue@0.1.0` (12 ticks and the two-turn queue) and `micro-ramp@0.1.0`
(`plateauTraversalTicks` [12, 12, 11, 10, 9, 8, 8, 8]: ticks per square in plateaus I to VIII, shared by both
pieces because plateaus come from combined traversals).

## Ten timed plateaus (decision 0022)

A ruleset may set `timedPlateaus { count, untimedTicks }`. Then the plateau comes from the match clock, not from
traversals: in a timed game it is `floor(tick × count / durationTicks)`, capped at `count − 1`; with no time limit it
is `floor(tick / untimedTicks)`, with the same cap. `plateauTraversalTicks` must have exactly `count` entries.

`micro-ramp@0.3.0` is `micro@0.1.0` with ten timed plateaus (`untimedTicks` 18000, i.e. 6 minutes, as if the game ran the 60-minute maximum) and
`plateauTraversalTicks` [15, 13, 11, 9, 8, 7, 6, 5, 4, 3]: 300, 260, 220, 180, 160, 140, 120, 100, 80 and 60 ms per
square in plateaus I to X. Both pieces always move at the current plateau's speed. It is the web app's default
against every opponent (fortified squares were added on top for a day, decision 0021, and turned off again on
2026-12-10; see below).

## Earlier default ruleset (decision 0018)

`micro-ramp@0.2.0` is `micro@0.1.0` with `traversalTicks` 12 and `plateauTraversalTicks` [12, 11, 9, 7, 6, 6, 6, 6]:
240, 220, 180 and 140 ms per square in plateaus I to IV, then the standard 120 ms from plateau V on.

## Ten timed plateaus with fortified squares (decision 0021; no longer the default)

`micro-ramp-fortify@0.1.0` (stable) was the web app's default on 2026-12-10 until Josh turned it off after playing
it ("Fortress mode does not work in practice"). It stays registered and opens from a `rules=` link, but the Rules
menu no longer offers it. It is `micro-ramp@0.3.0` (the
same ten timed plateaus, 300 → 60 ms per square) plus the fortify rule of `micro-fortify` (`fortify.afterTicks` =
100): a square held for 2 s takes two passes to capture, and the owner repairs a breached square by entering it. Fortified squares are
drawn brighter with corner marks in the owner's colour; a breached square's corner marks turn the breaker's colour.

## Experimental territory-weakness rulesets (decision 0012)

Each is `micro@0.1.0` plus a `territory` rule. After each tick's movement and claims:

- **Supply lines (`micro-supply`, `-supply-delay`, `-supply-piece`):** for each player, every owned square not
  linked to an anchor by a path of that player's own squares is cut off. Anchors: the home (start) square, plus
  the player's piece for `-supply-piece`. Cut-off squares turn neutral at once, or for `-supply-delay` once they
  have been cut off continuously for 50 ticks (1 s); relinking resets the timer. Both players are judged from the
  same snapshot. A home square cannot be taken by the opponent (entering it claims nothing).
- **Open trails (`micro-trail`, `-trail-revert`, `-trail-steal`):** a square a piece claims is provisional for its
  owner (remembering its previous owner). When the piece enters a square of its own that is not provisional, all
  its provisional squares become ordinary (banked). When a piece moves into a square in the opponent's provisional
  trail, the whole trail is lost before the tick's claims: to neutral, to each square's previous owner
  (`-revert`), or to the cutter (`-steal`). Simultaneous cuts both apply.
- **Enclosure (`micro-enclose`, `-enclose-all`):** for each player, a group of at most 12 squares connected by
  paths that the player has walled off becomes theirs. For `micro-enclose` the group is neutral squares whose
  neighbours along paths are all the player's; for `-enclose-all` it is any squares the player does not own. A
  group holding the opposing piece is never enclosed; a square both players would enclose stays as it is.

Territory state is part of the canonical state for these rulesets only. The mirrored-fairness property covers
each of them.

## Experimental defence rules and hub boards (decision 0014)

- **Guard zones (`micro-guard`, `micro-guard2`, `micro-guard3`: `guardRadius` 1, 2, 3):** an opponent entering one
  of your squares within that many path steps of your piece does not take it (a `shielded` event). Neutral squares
  are unaffected. Judged from where the pieces stood before the tick's moves, the same for both players.
  `micro-guard-still` (`guardRadius` 2, `guardWhileStopped`): only while your piece is stopped.
- **Time-held scoring (`micro-held`, `micro-held-guard2` with a 2-step guard):** every tick adds each player's square
  count to `held`; at the time limit the player with more held square-ticks wins (equal is a draw). Dominance is
  unchanged. `held` is part of the canonical state for these rulesets only.
- **Hub boards (`complexity: "hubs"`, generator `hubs-sym180@2`, standard 1: `hubs-sym180@1`):** four quadrants, each carved and braided on its
  own, joined by exactly one gate edge between north-west and north-east, one between north-west and south-west,
  and their 180-degree images, so every quadrant has two gates. Players start in opposite quadrants. Other
  complexities generate exactly the boards they did before.

## Experimental rulesets `duo@0.1.0` and `duo@0.2.0`: two panels (decision 0024)

`duo@0.2.0` is the web client's two-panel mode (Settings > Panels, plan step 3.3). It is `duo@0.1.0` with every
speed plateau twice as slow: 600, 520, 440, 360, 320, 280, 240, 200, 160, 120 ms per square (Josh's pick after the
two-panel sims, 2026-12-10), and without fortify (Josh turned fortress mode off in the live game the same day).
Everything else below applies to both.

- **Field:** two panels side by side, each a legal 8x8 board (board standard 2) drawn from its own seed, derived
  from the field seed (`generateField`). Squares are numbered across the whole 16x8 field; no path crosses the
  seam. Each panel is 180-degree symmetric on its own, and the mirror used by fairness tests rotates each panel in
  place.
- **Pieces:** each player has one piece per panel, starting on that panel's start square. A piece's slot is its
  panel (0 = left). `move` and `stop` take an optional `piece` slot; no slot means slot 0; a slot the player
  doesn't have is ignored like any other illegal command. Pieces never leave their panel, so pieces on
  different panels never meet. Collision rules are unchanged.
- **Score and end:** squares owned across both panels; at the time limit the larger total wins. Dominance keeps
  Micro's share: 116 of 128 squares for 3 s.
- **Speeds and squares:** `duo@0.1.0` as `micro-ramp@0.3.0` (ten timed plateaus, 300 to 60 ms per square);
  `duo@0.2.0` half that speed (600 to 120 ms). `duo@0.1.0` fortifies squares held for 2 s (two passes to take);
  `duo@0.2.0` does not.
- **Statistics:** a player's current chain is the longest current chain of their pieces, so it doesn't depend
  on the order pieces are processed in.
- **Replays:** format 2 unchanged; the replay's board carries the panels and its commands carry the slots.

## Experimental rulesets `duo-easy@0.1.0`, `duo-straight@0.1.0`, `duo-slow@0.1.0`: easier two panels (decision 0028)

All three are `duo@0.2.0` (two panels, ten timed plateaus, no fortify) with one or both of these changes:

- **Slower** (`duo-slow`, `duo-easy`): 1000, 880, 760, 640, 560, 480, 400, 320, 280, 240 ms per square.
- **Keep going at junctions** (`duo-straight`, `duo-easy`): `junctionDefault: "straight"`, as in
  `micro-straight@0.1.0`. A piece with no queued turn goes straight through a junction where it can, and stops
  only where it can't go straight (or at a dead end).

`duo-easy@0.1.0` has both and is the web client's two-panel default; `duo-straight` keeps half speed.

## Chains of turns (`turnQueue` 3 or 4) and `duo-chain@0.1.0` (decision 0029)

With `turnQueue` 3 or 4 a sliding piece carries that many turns: the first for the next junction, each further one
for the junction after the one before. A move adds a turn at the end of the chain; once the chain is full, a move
replaces the last turn (as the two-turn queue replaces its second). Stop and an immediate reversal clear the whole
chain. At a junction the first turn is taken if that exit exists and the rest move up; if it can't be taken, the
whole chain is dropped and the junction rule applies (stop, or straight on). `duo-chain@0.1.0` is
`duo-easy@0.1.0` with `turnQueue` 4.

## Not yet implemented

Standard (turn-based three-panel) rules, three-panel Arcade, gateways, multiple pieces per panel, deployment,
entrapment/capture, scoring model B, untimed-exhibition UI. See `docs/roadmap.md`.
