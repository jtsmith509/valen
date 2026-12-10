# Plan: multi-panel Arcade, two panels first

Status: **accepted in part** (2026-12-10): Josh chose two separate panels with a shared score as the first version
(decision 0024). Nothing here is built yet. This plan covers Milestone 3 of `docs/roadmap.md`
("Full-size Arcade: three panels, gateways, multiple pieces"). It proposes getting there in steps, starting with
two panels, and says what to measure before each step.

## The recommendation in one paragraph

Build **two panels with one piece on each, one hand per piece** as the next mode. Keep the panels separate at first
(no travel between them) and add the two panels' squares into one score. Model the opponent AI's **attention** as
one shared resource before trusting any sim, because that is the thing two panels changes. Get a rough playable
version in front of Josh early, since hands-on feel has decided every rule so far. Treat three panels as a later
question, and if it comes, make it **three panels with two pieces and gateways**, not three pieces. People have two
hands; keyboards, phones and gamepads all give two directional inputs. The number of *pieces* is a question about
hands. The number of *panels* is a question about the board, and a third panel earns its place only if moving
between panels turns out to be fun.

## Why two panels may fix what one panel could not

The sims so far found two root problems with one piece on one panel:

1. **Reaction speed at junctions dominates.** Whoever turns first at each junction wins the race, and the faster
   bot wins whatever its strategy (skill vs speed, decision density, timed plateaus).
2. **One piece leaves nothing to choose but where that piece is.** Every square is worth the same and any square can
   be retaken, so the greedy player already spends its only resource (the piece's time) about as well as it can be
   spent. Cognitive flooding "can't work as described: with one piece you cannot run skirmishes on two edges at once"
   (`2026-12-advanced-strategies.md`). Fortress lock lost because refusing to attack hands over all the tempo.

Two panels change both:

- **The scarce resource moves from reflexes to attention.** With a piece on each panel, a player cannot be looking
  at both junctions at once. A piece that stops at a junction on the panel you are not watching sits there until you
  notice. The winner is the player who keeps both pieces moving, which is closer to planning (turn buffering on both
  panels, choosing routes that don't need you soon) than to raw reaction time. The ladder sim already showed that
  planning the next junction ahead is the biggest single skill step (Novice to Intermediate); two panels reward it
  twice.
- **Cognitive flooding becomes a real strategy.** Pressure on one panel costs the opponent attention on the other.
  Raiding where the opponent is *not looking* is a new kind of move, and only exists with two pieces.
- **Holding becomes worth something.** With fortify (default from PR 30), squares you leave behind on the panel you
  are neglecting keep their value for a while. "Anchor one panel, raid the other" is a plausible strategy that the
  one-panel fortress lock never was, because the anchor costs no attention while it holds.
- **Each panel is still a duel you know.** Blue's left piece meets Amber's left piece; nothing about movement,
  claiming, collisions or fortify changes. New players already know how one panel works.

The risk is the opposite failure: two panels could feel like **two unrelated games played at once**, or simply
**too much** (double the junction rate at the same speed). The sims and the first prototype should check both.

## What the mode is

### Field

- Two panels side by side, each a legal board from the existing generator (standard 2), drawn independently.
  Each panel is 180°-symmetric on its own, so the whole field is fair for both sides.
- Each player has one piece on each panel: **left piece** on the left panel, **right piece** on the right panel.
  Starts are per panel, as today.
- Panel size is a test variable: **8×8** (128 squares, the spec's size) against **6×6** (72 squares, half the
  junctions to watch). The spec already allows smaller panels "if simultaneous 8×8 fields prove too difficult to
  read".
- No gateways in the first version: a piece never leaves its panel, so the hand-to-panel mapping never changes.

### Scoring and winning

- **Score:** squares owned across both panels (model A), shown as one total plus a small per-panel bar.
- **Time:** the player with more squares in total when time runs out wins; equal totals draw.
- **Dominance:** the same share as Micro (58/64 is 90.6%), so 116 of 128 on 8×8 panels or 66 of 72 on 6×6, held
  for 3 s. Make it configurable as today.
- **Not proposed:** "win each panel" or panel majorities. With two panels, majority ties at 1–1 too often, and it
  throws away a big lead on one panel. If panels later need weight of their own, try a small panel-control bonus as
  an experiment, not as the base rule.
- The speed ramp (ten timed plateaus) applies to both panels together, from the match clock. The two-panel ruleset
  will very likely need a **slower curve** than `micro-ramp@0.3.0`, because each piece now gets at most half of a
  player's attention. The sims below pick the curve.

### How the panels interact

In order of how much they add and how much they cost:

1. **Shared score and shared attention (first version).** The panels don't touch; the link is that both feed one
   total and both compete for the same pair of eyes. Cheapest to build and easiest to learn.
2. **Linked squares (experiment).** A few squares are paired across the panels (the same position on both). Owning
   both of a pair fortifies both at once, or counts them double. A reason to coordinate the hands without moving
   pieces between panels. Only worth trying if version 1 feels like two separate games.
3. **Gateways (experiment, needed for three panels).** Marked squares on facing edges that carry a piece to the
   other panel (spec 7.6). Both of your pieces can then gang up on one panel, or abandon a losing one. Costs: the
   left hand may end up steering a piece on the right panel, so pieces need a clear hand marking (shape and a small
   L/R badge, not just position); collision and gateway-occupancy rules need care; fairness checks must cover the
   whole field.

## Controls

The engine already turns every input into the same `Command`s. Two pieces add a **piece slot** to each command
(left = 0, right = 1); everything below is client-side mapping.

### Keyboard (WASD plus arrows)

| | Left piece (left hand) | Right piece (right hand) |
| --- | --- | --- |
| Steer | W A S D | ↑ ← ↓ → |
| Stop | Space (left thumb) or Left Shift | Right Shift, Enter or Numpad 0 |

- Today WASD and arrows both steer the single piece. In two-panel mode they split. One-panel mode keeps both.
- Some cheap keyboards drop keys when several are held at once (ghosting). Valen uses taps, not holds, so this
  mostly won't bite, but the browser checks should cover two simultaneous taps, and How to play should say which
  hand does what.
- Settings: a "swap hands" option and remappable keys (the spec asks for configurable bindings; two-panel mode is
  where it starts to matter).

### Phone, two thumbs

- **Landscape** is the natural layout: the panels side by side, each thumb on its own half of the screen. The left
  half of the screen is the left piece's swipe zone and the right half is the right piece's, using the anchored
  swipe Josh chose (finger stays down, flick). The swipe zone covers the panel as well as the space beside it, so
  a thumb never has to land on a small target.
- Two thumbs means **multi-touch**: each pointer is tracked by its id and stays bound to the half where it landed,
  even if it drifts across the middle.
- Fit: on a 659×393 landscape iPhone with Safari bars, two 8×8 panels at about 300 px each fit beside a thin score
  strip. 6×6 panels get bigger squares (about 50 px).
- **Portrait** (393×659): stack the panels, top panel = left piece, bottom = right piece, and swipe on the panel
  itself. Workable but cramped and awkward for two thumbs, so the first version asks phone players to turn the
  phone, with a one-tap "play one panel instead" fallback.
- Stop: a short tap in a thumb's zone, as the board gesture does today.

### Gamepad

- Left stick or d-pad: left piece. Right stick: right piece. A/B/X/Y as a second set of directions for the right
  piece, for players who prefer buttons to a stick.
- L1/R1 (or L2/R2): stop the left or right piece.
- Sticks map to four directions with a dead zone and a little hysteresis, and only a new push counts as a command,
  so a held stick does not spam turns.
- Uses the browser Gamepad API (polled each frame). It isn't needed for the first prototype; add it once the mode
  is worth keeping.

### Three panels

With two pieces and gateways, the controls above stay exactly the same, which is the main reason to prefer that
shape. Three independently steered pieces would need a "select piece" step (spec 7.8) on keyboard, phone and
gamepad alike, which brings back the input overhead the anchored swipe removed.

## Opponent AI

1. **Several pieces.** The AI controls one piece per panel with the existing planner, which works on one panel at
   a time. It must still emit only commands a human could send (now with a piece slot).
2. **An attention model, before any sim result is trusted.** Today each bot decision takes `reactionTicks`. With two
   pieces, a bot that decides for both pieces in parallel has a superhuman edge, and every result would just say
   "more junctions favour the bot". Proposal: the bot has **one focus**. Decisions are served one at a time; a piece
   waiting at a junction on the other panel waits for the current decision to finish, plus a **switch cost** when
   focus moves panels. Levels then differ in reaction time, switch cost, how far ahead they buffer turns on each
   panel, and how well they choose which panel to look at next.
3. **Focus choice.** Which panel needs attention most: a stopped piece, an enemy raid on your ground, a junction
   coming up soon. This is the new skill, and also what cognitive flooding attacks.
4. **Calibration from human play.** Record Josh's first two-panel games (replays already store every command) and
   measure how long his pieces sit stopped on each panel and how long a switch takes. Fit the attention model to
   those numbers so the bots feel human, not just fair in the sims.
5. **Re-measure the ladder** in two-panel mode. The seven levels will probably need retuning; the menu stays the
   same.

## Engine work

Per the CLAUDE.md rules: new ruleset versions only (never edit a published one), tests for every engine change, the
mirror and invariant property tests kept passing.

- **Field model.** A field is a list of panels, each an ordinary `Board`. Squares get a global index
  (panel × panel size + local), so `owner`, `claimedAt`, fortify and the rest stay flat arrays. Board functions keep
  working per panel. Gateways, when they come, are extra edges between panels.
- **Pieces.** `piecesPerPlayer` in the ruleset; each piece has a panel and a slot. `pieceOf` becomes
  `piecesOf(state, player)`. Collisions already use one shared snapshot for all pieces, so the rules don't change;
  pieces on different panels simply never meet.
- **Commands.** `move` and `stop` gain an optional `piece` slot (absent = 0, so one-panel replays and agent games
  keep working). A command only ever touches the issuing player's own piece in that slot.
- **Rulesets.** A new family, for example `duo@0.1.0` (two panels, two pieces each, dominance share, slower ramp,
  fortify), experimental until hands-on. `micro` and everything already published stay untouched.
- **Generator.** Deal one legal board per panel from a field seed (each panel's seed derived from it), so "same
  board again" and board links still work.
- **Territory rules.** Enclosure and supply are computed per panel; fortify is per square and works unchanged.
- **Replay format 3** (field, piece slots); formats older than 2 stay rejected, format 2 still replays.
- **Tests.** Mirror property on the whole field (swap sides and rotate each panel); a new **panel-swap** property
  (swapping the two panels and the two piece slots gives the same result); invariants per panel and in total;
  golden digests proving one-panel games are bit-for-bit unchanged.

## Web client work

- **Layout.** Two boards side by side on desktop and landscape phones; stacked on portrait. The renderer draws a
  panel today, so it draws two, each with its own canvas region and the same theme.
- **Score strip.** One total per side (as now), the clock and speed cue, and a split territory bar (left panel,
  right panel).
- **"Waiting" cue.** The commonest failure will be a piece left stopped on the panel you are not watching. A stopped
  piece gets a pulse and its panel's edge lights up after a short delay. Settings can turn it off for experts.
- **Hand labels.** A small "WASD" / "Arrows" (or left/right thumb) label under each panel for the first few games.
- **Input.** Key map to (slot, direction); per-pointer swipe tracking; later the Gamepad API.
- **Mode switch.** "One panel / Two panels" in the setup menu. One panel stays the default until two panels has
  passed hands-on.
- **How to play and Lessons.** One new step: "two panels, one hand each". Lessons can wait.
- **Fit checks.** The existing e2e screen sizes, plus landscape phone sizes (659×393, 568×320).

## Sim experiments to run first

All with the attention model, ten timed plateaus and fortify unless noted, paired boards with sides swapped, as the
existing harness does. The first three decide whether the mode is worth building UI for.

1. **Attention model sanity.** A bot that ignores one panel must lose heavily to one that plays both; a bot with a
   faster switch must beat a slower one at equal reaction time. If neglecting a panel is cheap, two panels add
   nothing.
2. **Reflex edge vs attention edge.** Repeat skill vs speed: does a 40 ms faster reaction still decide games, or does
   planning ahead (buffering on both panels) now matter more? This is the main question two panels is meant to
   answer.
3. **Speed and size sweep.** Ramp curves from today's (300 to 60 ms per square) to about half as fast, on 8×8 and
   6×6 panels. Measure how often pieces sit stopped and for how long. Pick the curve where a Club-level bot keeps
   both pieces moving most of the time early on and starts to slip in the last plateaus.
4. **Strategy re-run.** Josh's strategies under two panels: cognitive flooding (pressure on the panel the opponent
   isn't watching), anchor and raid (fortify one panel, attack the other), and all-in (two-panel version of fortress
   lock). Success is at least one non-greedy strategy that wins in some situations, which one panel never had.
5. **Fortify on and off** in two-panel mode.
6. **Later: linked squares and gateways**, each against version 1, only if hands-on says the panels feel separate.

Caveat carried from earlier work: sim effects have depended on the latency model (jitter changed the slow-piece
result from 44% to 87–90%). The attention model is a bigger assumption than latency, so the sims rank options and
hands-on decides.

## First sim results (step 3.2, 2026-12-10)

From [the two-panel experiment](../experiments/2026-12-two-panels.md), with one focus per bot:

- Today's speed curve is too fast for two panels: pieces stand still 58% of the time and watching both panels
  beats watching one by under 8 squares. At half speed (600 to 120 ms per square) watching both wins 99% (+26).
- Two panels do not remove the reflex race; they turn it into decision throughput (reaction time plus focus
  switches). At half speed an 80 ms bot beats a 160 ms bot 96% (one panel: 90%).
- Panel size (6x6 or 8x8) and a two-turn queue make little difference.
- Recommended prototype ruleset: half-speed curve, 8x8 panels, one-turn queue. Josh chose half speed
  (2026-12-10): `duo@0.2.0`, played by the step 3.3 prototype (Settings > Panels).

## Milestone order

Each step is its own PR with green CI, a Codex review and Josh's approval to merge (main deploys to the dev site).

| Step | What | Done when |
| --- | --- | --- |
| 3.0 | This plan, then a decision record once Josh has chosen | Josh has picked the first version |
| 3.1 | Engine: field of panels, piece slots, `duo@0.1.0` experimental, replay format 3, tests | One-panel digests unchanged; mirror and panel-swap properties pass |
| 3.2 | AI: several pieces, attention model; sim harness support; experiments 1–3 | Report in `docs/experiments/` with a recommended speed curve and panel size |
| 3.3 | Web prototype: two panels, keyboard and landscape two-thumb, waiting cue, behind a mode switch | Josh plays it on desktop and phone |
| 3.4 | Tune from hands-on and sims: speed, size, fortify; recalibrate the attention model from Josh's replays; re-measure the ladder; gamepad; How to play step | Josh says it's fun enough to keep |
| 3.5 | Panel interaction experiments: linked squares, gateways on two panels; strategy re-run | Report and Josh's pick |
| 3.6 | Three panels, two pieces each, with gateways, if 3.5 found gateways fun | Sim report, then hands-on |

3.1 and 3.2 can start while other work is in flight; neither changes what the dev site shows.

## Decisions for Josh

1. **Two panels, one piece each, one hand each, as the next mode; three panels later and only as three panels
   with two pieces.** Chosen by Josh, 2026-12-10 (decision 0024).
2. **First version: separate panels, one shared score.** Chosen by Josh, 2026-12-10 (decision 0024). Gateways and
   linked squares come later as experiments.
3. **Playable prototype early** (step 3.3 right after the first sims), keyboard plus landscape phone, rather than
   waiting for the full sim programme. (Recommended: hands-on has decided every rule so far.)
4. **Phones play two panels in landscape**, with portrait falling back to one panel. (Recommended.)
5. Panel size 8×8 or 6×6: **let the sims and the first hands-on decide**; the prototype can offer both.
