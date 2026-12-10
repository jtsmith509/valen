# Time-weighted control (2026-12-10)

## Answer

**Not as tested.** A control strength per square does not turn "deep lockdown" and "quick passes" into a real
strategic choice. Of the three versions built, the best (`micro-control-pass`, strength from passes only, fading)
leaves the game almost exactly as it is: locking your own ground and raiding fast both come out within about 3
points of a plain player, and either way round depending on game length. The other two versions break something:

| Version | What it does to the game | Lockdown vs plain player | Quick passes vs plain player | Verdict |
| --- | --- | --- | --- | --- |
| **Passes** (`micro-control-pass@0.1.0`) | Barely changes it: squares change hands 10–12% less than now | +0.0 to +3.0 pts | +0.7 to +3.4 pts | Harmless, but not a choice: neither style clearly pays |
| **Passes + time held** (`micro-control-hold@0.1.0`) | Freezes the board: squares change hands 92% less; whoever claims a square first keeps it | −2 to +4 pts | **−6 to −13 pts** | Lockdown wins only because raiding stops working. Skill matters less (Control loses to Novice) |
| **Passes + time nearby** (`micro-control-presence@0.1.0`) | Games rarely end early (7–12% by dominance, against 21–28% now) | +0.8 to +3.1 pts | +0.3 to +2.2 pts | Same as passes, with fewer decisive games |
| *Fortify (for comparison)* | Squares change hands 55% less; the marking fortress gains in 2 min games | – | −0.6 to +0.8 pts | Still the rule that makes defence pay most |

Two things stand out. Under every version the head-to-head between a lockdown player and a raider stays near even
(40–57%) except "time held" (56–72% for lockdown), so no version gives a rock-paper-scissors fork. And the marking
fortress, the one defensive style fortify rewards, loses 8 to 22 points under all three: a player who follows the
opposing piece around has no time left to lock its own squares, so this rule and fortify reward opposite habits.

**Why:** one piece per side. Every pass you spend locking your own square is a pass not spent taking a square, and
a lock only matters if the opponent comes back to that exact square before it fades. With 64 squares and one
opposing piece, that rarely happens soon enough. Fortify works better because it protects every held square at
once for free, rather than asking you to pay for each one.

**Recommendation:** keep fortify on the ten plateaus (`micro-ramp-fortify`, the new default in PR 30) rather than this. If you want to feel it by hand,
`micro-control-pass` is the one to try: it keeps the game moving and the corner wedges show the locks without
hiding paths. If time-weighted control is to become a real choice, the next thing to test is cheaper locks
(standing still on a square locks it, or one lock covers a whole corridor) so locking costs less than a pass per
square.

## Question

Josh (2026-12-10): "What about testing a rule change where control of a square is based not only on did you pass
it most recently, but a time-weighted control score. That means you could spend a bunch of time locking down
certain squares securely, or do quick passes. Recently can mean something, and maybe there can be a decay function
where early control loses its value over time."

## The rule (decision 0026)

Each owned square has a **strength**, counted in passes:

- Claiming a square (neutral or the opponent's) gives it strength 1, exactly as now.
- Passing your own square again adds 1, up to 3: a **lock**.
- An opposing pass removes 1, and takes the square when nothing is left. So a square of strength 2 takes two
  passes, strength 3 takes three. A pass that weakens without taking is a **breach**.
- Strength drifts back toward 1 by 0.2 passes per second: a triple lock needs three passes now, two after 5 s and
  one after 10 s. Damage from a breach heals at the same rate. That is the decay Josh asked for: early control loses
  value, recent control counts most.

Three versions, all on the default speed curve (`micro-ramp@0.3.0`, ten timed plateaus):

- **Passes** (`micro-control-pass@0.1.0`): only passes build strength.
- **Passes + time held** (`micro-control-hold@0.1.0`): a held square also builds to strength 2 by itself in 2 s
  (half a pass per second), and breach damage heals back to 2 in 2 s. Like fortify, but gradual, and a breach must
  be followed up fast.
- **Passes + time nearby** (`micro-control-presence@0.1.0`): your piece also builds your squares within one step of
  it by one pass per second, up to 3. Hovering near ground locks it.

I first tried a two-sided version (each side keeps its own control score per square, halving every 5 s, the larger
owns the square). It failed on readability and in play: a pass moves control by two (yours up, theirs down), so a
double lock decays below "needs two passes" within a fraction of a second and only a triple lock means anything.
One strength per square with integer thresholds is what a player can read off the board.

## Method

`pnpm sim:control 100 --minutes=1|2 [--human]` (`packages/sim/src/control-score.ts`). Advanced boards, 100 random
legal boards per pairing, sides swapped, 13,400 games per ruleset. Players at the style players' skill (160 ms
decisions, three-segment plans, 3% blunders), against the five menu levels and the raider with marking:

- **Control**: the plain player (no strategy terms).
- **Lockdown**: values passing its own squares by `0.6 × (1 − strength / 3)`, so it detours to lock ground.
  **Lockdown (threatened)** values it double for squares the opposing piece is closer to.
- **Raider (quick passes)**: values enemy squares at 2.5× a neutral one.
- The strategy players of decision 0021 (fortress with marking, scaffolding, counter-trap, flooding, compression).

The AI plans with the rule: a square that needs n passes is worth 1/n of its value per pass. The lockdown player
does pass its own squares about 20% more often than the control player (`packages/sim/test/control.test.ts`).
Each player is compared with the control on the same boards against the same opponent (a paired effect, all six
opponents pooled). Ruleset "Fortify" is `micro-fortify` on the same speed curve (simulation only).

## Results

Full tables: [1 minute](time-weighted-control-1min.md), [2 minutes](time-weighted-control-2min.md),
[2 minutes with the human-limits model](time-weighted-control-2min-human.md).

### What each style adds over the plain player (percentage points, all six opponents pooled)

| Rules | Game | Lockdown | Lockdown (threatened) | Raider (quick passes) | Fortress (marking) |
| --- | --- | ---: | ---: | ---: | ---: |
| Plain | 1 min | – | – | −1.2 [−3.9, +1.4] | −8.9 [−12.0, −6.0] |
| | 2 min | – | – | −0.5 [−3.3, +2.3] | −3.0 [−6.1, −0.0] |
| Fortify | 1 min | – | – | +0.8 [−2.5, +4.2] | −4.4 [−7.7, −1.2] |
| | 2 min | – | – | +0.6 [−2.2, +3.3] | **+3.7 [+0.8, +6.6]** |
| Passes | 1 min | −0.0 [−2.0, +1.8] | −0.5 [−2.7, +1.8] | +0.7 [−2.0, +3.2] | −11.2 [−14.3, −8.3] |
| | 2 min | +1.3 [−1.6, +4.2] | +2.8 [+0.0, +5.7] | **+3.4 [+0.7, +6.2]** | −9.3 [−12.3, −6.1] |
| | 2 min, human limits | +3.0 [−0.3, +6.2] | +2.6 [−0.6, +5.5] | +1.0 [−2.4, +4.6] | −8.0 [−11.2, −4.8] |
| Time held | 1 min | −1.6 [−4.7, +1.7] | −2.0 [−5.3, +1.3] | **−12.5 [−17.2, −7.8]** | −10.8 [−14.8, −6.9] |
| | 2 min | **+4.0 [+0.8, +7.2]** | −2.3 [−5.7, +1.2] | **−6.3 [−10.3, −2.5]** | −15.3 [−19.7, −11.2] |
| Time nearby | 1 min | **+3.1 [+0.6, +5.7]** | **+2.7 [+0.2, +5.2]** | +2.2 [−0.7, +5.1] | −21.8 [−24.2, −19.3] |
| | 2 min | +0.8 [−2.2, +3.6] | +1.3 [−1.7, +4.2] | +1.4 [−1.5, +4.3] | −18.2 [−20.7, −15.8] |

Under plain and fortify the lockdown players are the control player (there is nothing to lock), so they show "–".

### How each rule changes the game (2 min games)

| Rules | Ended by dominance | Squares changing hands per min | Passes that only weakened a square per min | Lockdown vs Raider | Advanced vs Intermediate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Plain | 28.5% | 609 | 0 | 52.5% | 99.0% |
| Fortify | 34.4% | 269 | 205 | 47.0% | 100.0% |
| Passes | 27.5% | 537 | 42 | 42.5% | 99.0% |
| Time held | 17.7% | 46 | 494 | 56.0% | 94.5% |
| Time nearby | 12.1% | 425 | 128 | 54.0% | 96.5% |

In 1 minute games (the web default) "time held" ends only 5.5% of games by dominance and "time nearby" 6.9%, against
21% now. Under "time held" the plain player scores 48.5% against Novice and 62% against Intermediate (100% and 65%
under the plain rules): with raids blocked, the opening land grab decides most games, and planning matters less.

## Showing a partial score on the board

Josh found that fortify's inner frame hid the paths. The control wedges stay out of the paths' way: paths run
through the middle of each square to the middle of its edges, so the corners are free.

- **Lock:** a wedge in the owner's colour in the top-left corner for the second pass, and in the bottom-right for
  the third. Each wedge grows with its share of a pass, so a fading lock visibly shrinks.
- **Damage:** after a breach, wedges in the attacker's colour in the other two corners, sized by the damage and
  shrinking as it heals.

Screenshot: `micro-control-hold` against Advanced, 50 s into a one-minute game (most held squares show one wedge).
Try it: `?rules=micro-control-pass@0.1.0` (or `-hold`, `-presence`) on the preview link.

## Limits

- The lockdown players are simple: a fixed value per missing pass. A player that locks only the squares the
  opponent is about to cross (a real "lockdown when threatened") might do better than the 2–3 points seen here.
  The "threatened" version is a first approximation (squares the opposing piece is closer to).
- The fortify rows were run before PR 30 started applying strategy terms to fortified enemy squares (its
  commit 89e9d9c), so they slightly understate strategy players under fortify; PR 30's re-run has current numbers.
  The control rules are unaffected.
- The AI forecasts a lock's fade but not presence or hold build-up while it travels. Within one planned route it
  counts at most two passes per square, so a square locked three deep looks taken after two passes (Codex review of
  PR 34). Triple locks are rare and fade below two within 5 s; a per-route pass count would fix it.
- One parameter set per version (fade 0.2 passes/s, cap 3). Faster fade makes locks matter less; slower fade
  pushes "passes" toward "time held".
