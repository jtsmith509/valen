# Changelog

## Unreleased

### Ratings and titles, practice ratings against the AI (decision 0033)

- New package `@valen/rating`: Elo with a steeper expected-score curve (`valen-elo@1`, scale 200), so upsets swing
  harder than chess Elo; spec K-factors (40/20/10); records with peak, W/D/L, history and duplicate protection;
  lifetime titles and degrees (VCM, VM by rating; VIM, VGM also need norms); performance rating.
- Web: one-panel matches on the default rules against the AI are rated in a separate practice pool, against fixed
  ratings for each level (Beginner 600 to Expert 1800). Ratings show in the score strip, the change and any new
  practice title on the result screen, and the record in Settings > Practice rating. Leaving a started rated match
  counts as a loss.

### Two panels: handoff drill (decision 0032)

- Web: the first time two panels are chosen on a device, a four-step handoff drill runs first: a practice match on
  `duo-chain` with Amber idle. Queue two turns on the left, steer the right while they run, then swap. Steps are
  checked from the match state (any input). Skip or Play a match goes to the chosen match; "Practice the handoff" in
  Settings runs it again. Seen once per device (localStorage `valen.seenHandoff`).

### Camera hand steering prototype (decision 0031)

- Web: Settings > Camera steering (prototype), off by default: the front camera tracks a fingertip (MediaPipe Hand
  Landmarker, on the device) and a flick up, down, left or right turns the piece; an open hand or a pinch stops it.
  Flick size and stop shape are settings. Two panels: one hand per board. A small mirrored preview shows the tracked
  hand and live timing (fps, model ms, flick ms).

### Two panels: readable at a glance (Codex playthrough, decision 0030)

- Engine: `skipped` (a queued turn a junction could not take) and `reversed` events. Display only; no rule change.
- Web: queued turns are numbered (1 is the next, drawn solid); "Turn skipped" and "Reversed" flash where they happen.
- Web: under each panel, that board's squares (Blue, a small bar, Amber) and your piece's status: Moving, Moving · N
  queued, or Stopped. In switch-boards gamepad mode the picked board shows LB or RB.
- Web: the Controls plate follows the current settings (two panels per hand, ESDF, gamepad mode).
- Web: a click (not only a tap) on a board half stops that half's piece; Settings scrolls inside itself so Close
  stays in view on short screens.

### Gamepad "switch boards" mode and chains of turns (decision 0029)

- Engine: `turnQueue` 3 or 4 chains turns for the next junctions (each move adds the next turn; full chain: a move
  replaces the last). Experimental `duo-chain@0.1.0` is `duo-easy` with a four-turn chain. Pinned replays unchanged.
- Web: Settings > Gamepad, two panels: one stick per board, or bumpers switch boards (LB left, RB right) while both
  sticks and the D-pad steer the picked board, A stops it, triggers stop each side; the picked board is framed.
- Web: every queued turn of a chain is drawn on its junction.

### Two panels: easier rules, left-hand layout, two-stick gamepad (decision 0028)

- Engine: experimental `duo-easy@0.1.0` (slower, 1 s to 240 ms per square, and pieces keep going straight at
  junctions), `duo-straight@0.1.0` (keep going, half speed) and `duo-slow@0.1.0` (slower only).
- Web: two-panel play opens on `duo-easy`; its Rules menu offers the easier versions and half speed. Josh found
  half speed "impossible" (2026-12-10).
- Web: Settings > Left hand: W A S D (Space or Q stops) or E S D F (A or Space stops). Kept per device.
- Web: gamepad in two panels: left stick or D-pad steers the left piece, right stick the right one; left
  bumper/trigger stops the left piece, right bumper/trigger the right one.
- Sim: `pnpm sim:duo easy`.

### Two panels: web prototype (plan step 3.3)

- Engine: experimental `duo@0.2.0`, `duo@0.1.0` at half speed (600 to 120 ms per square) and without fortify
  (Josh turned fortress mode off in the live game).
- Web: Settings > Panels plays two panels side by side against an opponent with one focus (`FieldAi`). Left hand:
  WASD, Space or Left Shift stops. Right hand: arrows, Right Shift or Enter stops. Touch: one thumb per half of the
  board, multi-touch, one pad per piece. A piece of yours left stopped pulses and lights its panel's edge. Landscape
  phones get a compact layout; upright phones ask to turn the phone or play one panel.

### Fortified squares off by default

- Web: the default rules against every opponent are the ten timed plateaus without fortify (`micro-ramp@0.3.0`)
  again. Josh played fortress mode and turned it off ("does not work in practice"). The Rules menu offers the
  plateaus, standard and slower pieces; `micro-ramp-fortify@0.1.0` stays registered and opens only from a link.
  How to play no longer mentions fortified squares.

### Controls plate and gamepad steering (decision 0027)

- Web: a Controls plate shows every way to steer (keyboard, touch, mouse or trackpad, gamepad) on one screen. It
  opens by itself before the first match on a device, holding the countdown, and from Controls in the top bar or
  "All controls" on How to play. Touch screens list Touch first; the method the player tries lights up.
- Web: gamepad steering (standard layout): D-pad or left stick steers, A stops, Start pauses.

### Two panels: AI attention model and first sims (plan step 3.2)

- AI: `FieldAi` plays any number of panels: one `ArcadeAi` per panel and one shared focus (decisions one at a
  time, 200 ms to move focus by default), or unlimited attention for comparison. On one panel it is exactly
  `ArcadeAi`. `ArcadeAi.interrupt()` drops a decision that has not landed when attention moves away.
- Sim: `pnpm sim:duo <sanity|reflex|speed>`; report `docs/experiments/2026-12-two-panels.md`. Today's speed curve
  overloads two panels; half speed works; reflexes still matter, through decision throughput.

### Time-weighted control experiment (decision 0026)

- Engine: optional `control` ruleset field: each owned square has a strength in passes (own passes lock it deeper,
  opposing passes wear it down, locks fade and damage heals over time); `controlStrength`, `controlPassesToTake`.
  Experimental rulesets `micro-control-pass`, `micro-control-hold`, `micro-control-presence` (@0.1.0), all on the
  ten timed plateaus.
- AI: plans with lock strength; experiment-only `lockWeight` / `lockThreatened` terms and `lockdown` players.
- Sim: `pnpm sim:control`; capture, breach and own-pass counts per game.
- Web: locks and damage drawn as corner wedges that keep paths clear; rule text in the help footer.
- Result: no version makes lockdown or quick passes a clear choice (docs/experiments/2026-12-time-weighted-control.md).

### Advanced strategies experiment (decision 0021)

- AI: experiment-only strategy terms and a human-limits model (decision rate, fatigue, attention, misclicks); off
  for every menu opponent. `STRATEGY_PROFILES`: control, scaffolding, counter-trap, cognitive flooding, fortress lock.
- Sim: per-match time limit, plateau and load telemetry, `playPairings`; `pnpm sim:strategies`.
- Controlled compression (play safe ahead, chaos behind) as a score-dependent player; `pnpm sim:strategies
  --part=compression|rules` (the second re-runs every strategy under fortify, time-held, enclosure and slower raids
  with the ramp, simulation only).
- Result: none of the strategies beats a plain player of the same skill on any board style under the default
  rules; under fortify, the fortress that marks the opposing piece comes level overall, gaining against the strongest
  attacker and losing against an equal (docs/experiments/2026-12-advanced-strategies.md).
- AI fix (Codex review): strategy terms now also apply to fortified enemy squares, so the fortress no longer breaks
  into fortified ground it never owned; the fortify sims were re-run (`--only=` filter added to `sim:strategies`).
  Squares won by enclosure now count as the fortress's own, so it repairs them too; enclosure sims re-run.
  The strategy reports take speed thresholds from the ruleset (standard and top speed under the ten plateaus).
- Engine/web: new default ruleset `micro-ramp-fortify@0.1.0` (the ten timed plateaus of `micro-ramp@0.3.0` +
  fortified squares) against every opponent; the plateaus without fortify stay in the Rules menu. How to play mentions fortified squares.
  Fortified squares now show a brighter fill and corner marks instead of a frame, so paths and exits stay readable;
  a stopped piece's exit arrows are larger and brighter.

### Two panels: engine (decision 0024, step 3.1)

- Engine: multi-panel fields. `combinePanels` lays panels side by side with no path across the seams;
  `generateField(seed, panels)` deals one legal board per panel from one seed; `generateMatchBoard(rules, seed)`
  picks a panel or a field for the ruleset. `rotateCell180` rotates each panel in place on a field.
- Engine: one piece per player on each panel (piece id = slot × 2 + owner). `move` and `stop` take an optional
  `piece` slot (omitted = 0), so one-panel play, replays and agent games are unchanged. New `pieceInSlot`,
  `piecesOf`, `pieceSlot`, `panelCount`, `panelOf`, `homeSquares`.
- Engine: experimental `duo@0.1.0`: two 8x8 panels, ten timed plateaus, fortify, dominance 116 of 128.
- Web: links with two-panel rules fall back to the default rules until the two-panel client exists.

### Your queued turn, shown where it happens

- A turn pressed early is drawn on the junction where it will be tried: a bright blue ring and exit arrow as soon as
  the game takes the input. If that junction has no path that way, the ring and arrow turn red with a cross: your
  piece will stop there. Under a two-turn queue the second turn shows, fainter, on the junction after. It replaces the
  small chevrons beside the piece. A browser-free test checks the drawing's prediction against the engine on 300
  boards (Codex play-test 1, suggestion 2). Under keep-straight junction rules a turn that cannot be taken shows
  red without the cross, beside a fainter arrow straight on.

### Lessons on phones: full-width board, coach sheet (decision 0025)

- Web: on phones the lesson board is full width (369 px at 393 × 659, was about 300) and keeps its size. Below it
  are the title, the task and "Your turn"; "More from the coach" opens the intro, Hint and the coach's numbers as a
  sheet over the lower board.
- Web: Hold or Stop, Play live, Start over and Skip are one compact row on every layout; touch screens drop the key
  names. The coach's legend says "Dashed blue".

### Plan: multi-panel Arcade, two panels first

- Docs: `docs/plans/2026-12-multi-panel-arcade.md` proposes Milestone 3 in steps: two panels with one piece (and
  one hand) each, an attention model for the AI, sims and an early prototype, and three panels only later as three
  panels with two pieces and gateways. Nothing built yet.

### Match screen design pass (decision 0023)

- Web: the board takes all the height left after one score strip (Blue squares, clock, Amber squares, territory
  bar) and one row of match buttons; 533 px at 1280 × 720 (was 270). Wide screens put the pad, stats and rules
  beside the board.
- Web: "Speed up" shows under the clock when the pieces get faster; ten pips show the speed step. Rule ids,
  plateau and ms per square, traversals and the board seed moved to Settings → Match details; results show squares.
- Web: Barlow Semi Condensed for the wordmark, scores and clock (tabular numerals); 14–16 px system sans for
  controls; text links, solid keys and dividers instead of one rounded box for everything. Tagline removed.

### How to play: a simpler first page (decision 0016 addendum)

- Web: How to play now opens on a short welcome page: one line on what Valen is, a labelled board diagram (your
  piece, Amber's piece, paths, a junction, owned squares) and one animated few-second match. "How to play →" leads
  to the five-step page, which has a "← Back" button. Skip to Play and "Don't show this again" are on both pages.
  Both pages fit the screen without scrolling.

### Ten timed plateaus (decision 0022)

- Engine: optional `timedPlateaus` ruleset field: plateaus follow the match clock (each a tenth of a timed game,
  a fixed time each with no limit) instead of combined traversals.
- Engine: `micro-ramp@0.3.0`: ten plateaus at 300, 260, 220, 180, 160, 140, 120, 100, 80, 60 ms per square;
  untimed games step every 6 minutes (as if 60 minutes long).
- Web: the longest game is 60 minutes: the Time menu offers 1, 2, 3, 5 and 60 min ("No limit" removed; old
  `time=none` links open a 60-minute game).
- Web: it is the default against every opponent and replaces `micro-ramp@0.2.0` in the Rules menu. The clock line
  shows the plateau out of X and the current speed. How to play says pieces get faster every tenth of the game.

### Two opponent levels between Novice and Intermediate (decision 0020)

- AI: optional `bufferChance` (plan only some junctions ahead). New menu levels **Improver** and **Club** at Novice
  speed, planning half and all of their turns ahead. `pnpm sim:ladder` measures the steps
  (docs/experiments/2026-12-opponent-ladder.md).

### Play-test 1 fixes (Codex, docs/reviews/2026-12-codex-playtest-1.md)

- How to play no longer throws away a match under way: its button reads Back to the match and returns to it, paused.
- With no time limit, How to play step 5 says how an untimed match is won instead of "When time runs out".
- Time-held scoring (links only): the rules footer says squares × seconds decides, not the final territory.
- Wide screens with a mouse: the button pad is compact and the board leaves room, so New board / Restart / Pause /
  Resign stay on screen (1280 × 900: bottom at 882 px).
- Phone lessons: the board keeps a playable size and only the lesson text scrolls; Start over and Skip stay on
  screen with the coach's numbers and hint open. A board exactly 300 px wide no longer draws at half height.

### Play screen fits phones

- On phones and tablets the match screen fits the display without scrolling: the board takes the height left after
  the scores, a shorter swipe pad, the buttons and the stats. The rules summary under the stats is left out there
  (How to play covers it), and very short screens drop the stats. Landscape phones keep the scrolling layout.
- Touch screens get a shorter countdown hint without the keyboard help, on a backing so it reads over the board.

### Slow start speeding up to standard, as the default (decision 0018)

- Engine: `micro-ramp@0.2.0`: 240, 220, 180, 140 ms per square in plateaus I–IV, then the standard 120 ms.
- Web: it is the default against every opponent (replaces slower pieces against Beginner and Novice only). The
  Rules menu offers only the ramp, standard speed and slower pieces; links to other rulesets still open them.
- How to play mentions that pieces start slow and speed up.

### A random board every time (decision 0019)

- Legal-board standard 2: every seed of every style gives an 8×8 board that is fully on the paths, has no dead ends,
  is one network, is mirrored for both players, starts each player in their own half at least 8 steps apart, and
  keeps junctions, loops and bottlenecks inside the style's range (docs/canonical-rules.md, "Legal boards").
  Generators `braid-sym180@2`, `hubs-sym180@2`; standard 1 kept for the lessons.
- Web: every new game deals a new random board, including Play from How to play and reloading the page. The end
  screen offers New board first and Same board again second. Settings shows the board number and a link to it.

### Player name: Blue

- The player's side is called **Blue** everywhere it is named: game, How to play, lessons, agent CLI, sim output
  and the living docs (Josh, 2026-12-09). The colour is unchanged. Historical experiment reports and reviews keep
  the old name.

### Lessons fit on one screen

- Every lesson step fits the display without scrolling, on computers and phones; on wide screens the text sits
  beside the board.

### Lessons step by step (decision 0017)

- Lessons now start with a Basics chapter: six one-idea steps on tiny boards (your piece, claim squares,
  junctions, meet Amber, Amber moves too, how to win), with no numbers and a "Next step" after each.
- Attack-and-defence lessons rewritten in plain words; the coach's numbers are hidden unless you ask for them.
- `@valen/coach`: `sketchBoard` (hand-drawn lesson boards) and the Basics step runner.

### How to play, Settings and a one-minute default (decision 0016)

- How to play page: the first screen on a first visit (and from the new How to play button, or `?view=intro`).
  Five small animated boards, one rule each: sliding and stopping at junctions, steering ahead, claiming squares,
  taking back Amber's squares (a two-square swing), and the bigger territory winning. Then Play, or Learn step by
  step (the Lessons). Shared match links (with a board seed) still open the match directly.
- How to play is a splash page: it opens on every visit until you tick "Don't show this again", and fits the
  screen without scrolling (one step at a time on phones).
- Settings button in the top bar: Opponent, Board, Rules, Time, Touch and Reduce effects now live in a Settings
  panel. The match waits while it is open. Restart, New board, Pause and Resign stay under the board.
- On a computer with a mouse the swipe pad is a slim strip, so the board, buttons and stats fit on one screen.
- The default time limit in the web client is now 1 minute (the ruleset default stays 120 s).
- Settings panel (Codex review): the match behind it is inert, so the keyboard cannot reach Resign or Restart,
  and changing Touch keeps a match you paused paused.

### Dev site (decision 0015)

- The web app is hosted at https://valen.jtsmith509.workers.dev (Cloudflare Workers static assets), deployed by
  Cloudflare Workers Builds on every push to `main`. `wrangler.jsonc`, `pnpm run deploy`, docs/deployment.md.

### Attack and defence lessons (decision 0014)

- Lessons screen (Lessons button, or `?view=lessons`): six turn-based lessons (Swing, Reach, Walls, Raid or
  guard, Mark the raider, Doing both) and three demos. The game pauses at each of your decisions; the coach plays
  every option out on the real engine and shows the reach map, exposed and target squares.
- `@valen/coach` package; AI styles (defender, raider, balanced, interceptor) and `ArcadeAi.clone`;
  `pnpm sim:styles` with `--tune` and `--chase`; lesson curator.
- Experimental: hub boards (board menu "Hub paths"), guard zones, time-held scoring (Rules menu).
- Finding: guarding your own squares never pays against a strong attacker under any tested rule; marking the
  opposing piece does, under the standard rules.

### Speeding up all game

- Engine: experimental `micro-blitz` (180 → 60 ms per square, a level every 10–15 s, two-turn queue).
  Experiment: docs/experiments/2026-12-blitz-ramp.md.

### Fast speed ramp

- Engine: experimental `micro-rush` (200 ms per square, 20 ms faster each plateau, full speed from plateau V)
  and `micro-rushqueue` (the same with the two-turn queue). Experiment: docs/experiments/2026-12-fast-ramp.md.

### Slower pieces with neutral enclosure

- Engine: two experimental rulesets, `micro-slow-enclose` (240 ms per square + enclosure of neutral squares) and
  `micro-slowqueue-enclose` (the same with the two-turn queue), listed right after the standard rules in the
  Rules menu (decision 0013).
- Experiment: docs/experiments/2026-12-slow-enclose.md. With the queue the combination keeps the reflex edge low
  and planning meaningful; without it, enclosure brings part of the reflex race back.

### Full review 3 fixes

- Agent play: the turn-by-turn CLI now also asks for a move right after the piece starts toward a new junction
  (so a turn can be queued in advance, as the AI does) and at the start of a grace hold. Game files are
  validated on load, and a finished game is also written as an engine replay with both players' commands.
- AI: territory forecasts follow the engine: under supply lines, claims the plan would make while cut off are
  worth nothing (a claimed enemy square keeps its denial value) and relinking is valued; under open trails, a cut values each square by where the rule sends it
  (revert gives back the cutter's former squares). Shield and fortify forecasts use the tick the engine judges
  an entry at (they were one tick late).
- Engine: replays are validated (commands, directions, ticks) and full verification requires the recorded final
  tick and every input to be consumed.
- Tests: the engine mirror property compares trails, their previous owners and cut-off timers every tick, with
  directed same-tick territory cases; shorter all-rules AI legality matches.
- Sim: comeback rate only over games that reached half time with a leader, with denominators; first-cut
  telemetry; finished-game denominators; `--centered` jitter (same mean latency); empty paired comparisons
  print n/a.
- Web: a link with withdrawn or unknown rules says so and uses the opponent's default rules; the help text
  follows the time limit and territory rules.
- Experiments re-run with the corrected AI and metrics: territory weakness, anti-snowball, and slower pieces
  with and without the two-turn queue under centered jitter and on more boards.

### Review 2 addendum fixes

- Web: holding Enter on a focused button no longer re-clicks it with each key repeat (Pause no longer resumes).
- Web: "Reduce effects (ripples, glow, flashes)" follows the system reduced-motion setting, including live
  changes, until the player sets it; it now also removes collision flashes. Piece movement stays interpolated.
- Tests: dominance qualifying on the final timed tick wins by dominance; a failed simulation job rejects with
  its job key and the worker's error; four browser checks for the two web fixes.

### Territory weakness and agent play (decision 0012)

- Engine: eight experimental territory rulesets (supply lines, open trails, enclosure, three/three/two variants)
  with shared helpers in `territory.ts`; `cut` and `enclosed` events. Fixes `cloneState` sharing per-cell arrays.
- AI: values cuts, enclosures, cutting the opponent's trail and banking its own (only the claims made before it
  returns to a banked square; it never counts on taking a protected home under supply lines).
- Sim: squares lost to cuts, squares enclosed and comeback rate in `compare-rules`. Experiment write-up in
  `docs/experiments/2026-12-territory-weakness.md`.
- `pnpm agent`: turn-by-turn and live (slowed clock) play for outside agents, with a guide and Codex prompts in
  `docs/agents/play-valen.md`.
- Web: striped provisional trails, ringed home squares and dotted cut-off squares; labels and help text for the new
  rulesets.

### Speed sweep (decision 0011)

- Experimental `micro-pace160/180/200@0.1.0`, `micro-slowqueue@0.1.0` and `micro-ramp@0.1.0` (speed rises by
  plateau, `plateauTraversalTicks`). `make-fixtures` keeps existing pinned replays byte for byte. Results in
  `docs/experiments/2026-12-speed-sweep.md`.

### Time limits and easier defaults

- Engine: the time limit is a per-match option (`createMatch(rules, board, { durationTicks })`, null = none),
  kept in the match state and the canonical state and recorded in replays. Default-length matches and existing
  replays are unchanged (decision 0010).
- Web: a Time menu (1, 2, 3, 5 minutes or no limit; `?time=`). Slower pieces are the default rules against
  Beginner and Novice opponents (Josh's hands-on call); changing the opponent follows its default unless the
  player picked other rules. Browser checks find menus by name.

### Full review 2 (`docs/reviews/2026-12-full-review-2-response.md`)

- Engine: the grace hold can no longer be cut short by stop, and makes no progress on its last tick
  (`micro-grace@0.2.0`, `micro-flow@0.2.0`; `@0.1.0` withdrawn). Replay format 2 with a named digest scheme;
  older formats are rejected. `getRuleset` (own keys only), deep-frozen published rulesets, `WITHDRAWN_RULESETS`,
  stricter validation of seeds, starts and experimental timings. `squareStatus(…, atTick)` and `shieldTicksLeft`.
  Fixtures pin every ruleset's values and a replay per ruleset (decision 0009).
- AI: decisions keyed by junction visit; a bot that never plans ahead reacts at junctions under keep-straight;
  travel times include raid delays; shields and fortification are judged at the arrival tick; fortified squares
  take two passes in a plan.
- Sim: win/draw/loss beside every score, paired per-seed effects between rulesets, missed decisions and queue use,
  `--jitter=ms`, unfinished games reported apart, one-sided bounds for sweeps.
- Experiments re-run: decision density (with latency jitter), junction rule, anti-snowball rules.
- Web: anchored swipe on the board and a new swipe pad (default touch control; buttons or off in the Touch menu);
  a tap on the pad stops. Pad ignores right clicks; focus returns to the board after choosing a setting; small
  screens keep a playable board without sideways scrolling. The renderer uses engine square states.
- CI: browser checks (`pnpm e2e`, Playwright). Design doc section 2 rewritten as design goals.

### Process

- Standard full-review prompt for Codex: `docs/reviews/codex-review-prompt.md` (linked from `AGENTS.md`).

### Decision-density experiment

- Experimental rulesets `micro-slow`, `micro-grace`, `micro-queue2` and `micro-flow` (@0.1.0): slower pieces,
  a grace pause at junctions, a two-junction turn queue, and grace plus queue. New `ArcadeRules` fields
  `junctionGraceTicks` and `turnQueue`; pieces gain `queued` and `grace` (in canonical and mirrored state).
- AI: decides the junction after next while sliding when the queue allows, and holds its decision during a
  grace pause.
- `pnpm sim:density`. Results: `docs/experiments/2026-12-decision-density.md`, decision 0008 (slower pieces
  cut the 140 ms reflex edge from 798 to 80 Elo on advanced boards; leading candidate, not yet adopted).
- Web: the new rulesets in the Rules selector, a faint second chevron for a queued second turn and a ring that
  empties during a grace pause.

### Anti-snowball experiment

- Experimental rulesets `micro-fortify`, `micro-shield`, `micro-slowraid` and `micro-antisnowball` (@0.1.0):
  fortified squares with breach and repair, shields on fresh claims, slower entry into enemy squares.
  Engine state gains `claimedAt` and `breach`; new events `breach`, `repair`, `shielded`; `ticksToEnter`,
  `squareStatus`. The AI values squares by these states.
- `pnpm sim:compare` (renamed from the junction-rule script) compares any rulesets; `pnpm sim:antisnowball`.
  Results: `docs/experiments/2026-12-anti-snowball.md`, decision 0007 (not adopted, stays experimental).
- Web: a Rules selector (replacing Junctions; old `junctions=` URLs still work) with fortified, breached and
  shielded squares drawn on the board and the rules explained under it. Piece animation follows slower entry.

### Correctness fixes from the Milestone 1 code review (`docs/reviews/2026-12-m1-code-review.md`)

- Engine: resignation is a terminal phase that sees both players' inputs, consumes a tick, and blocks that
  tick's movement. Simultaneous resignation is a draw. Replays now reproduce resignations (they did not).
- Engine: `canonicalState` / `stateHash` cover all consequential state (statistics, counts, rules, board).
- Engine: `createMatch` validates that the ruleset fits the board; simultaneous dominance cannot favour player 0.
- Engine: `mirrorState` helper; mirrored-fairness tests now use independent schedules with stops and
  resignations, swapped players and a rotated panel, full-state comparison every tick, full-length matches
  and collision-heavy panels. Stronger slide-path, dead-end, reversal, stop and immutability tests.
- AI: one decision-latency model (`reactionTicks`) for moving and stopped pieces, replacing
  `anticipationTicks`; decisions keep their deadline through forced corners; orientation-relative
  tie-breaking (mirrored positions give mirrored decisions); optional `reactionJitterTicks`; unknown
  difficulty ids resolve to the profile actually used. Legality, non-mutation and mirror tests.
- Sim: seed-clustered bootstrap intervals (joint across the matrix for field standings, exact bound for
  sweeps), seed counts in reports, harness tick budget with censored games, AI seeds tied to competitors, worker
  error/exit handling, "score-equivalent Elo" naming. `skill-vs-speed` uses the shared round robin.
- Web: always-visible touch pad (can be hidden), swipe with single-pointer ownership and pointer capture,
  keyboard-activatable pad, Space/Enter keep working on focused buttons, key repeat ignored, pause on hidden
  page, bounded simulation debt with a lag notice, clamped interpolation, resign works while paused or counting
  down, seed 0 and the full uint32 seed range in URLs, safe board generation fallback, fewer live announcements.

- Experimental ruleset `micro-straight@0.1.0` (keep straight at junctions) behind a `junctionDefault` rules
  field and a "Junctions" selector in the web prototype. Rulesets now carry a feature maturity.
- `pnpm sim:junction` experiment and a reusable worker-thread round robin (`packages/sim/src/round-robin.ts`).

- `@valen/sim`: designer simulation harness (paired seeds, swapped sides, worker threads) and the
  skill-vs-speed experiment (`pnpm sim:skill`). Results in `docs/experiments/`.

## 0.1.0 — Milestone 0 and 1 (2026-12-08)

- Monorepo (pnpm, TypeScript strict, Vite, React, Vitest, fast-check, Biome) and CI.
- Master specification, canonical rules, roadmap, status, known issues, decision records, agent instructions.
- `@valen/engine`: seeded symmetric board generator with validation; deterministic one-panel Arcade
  simulation (assisted sliding, buffered turns, simultaneous collision resolution, territory, scoring model A,
  sustained dominance, timer, resignation); replay recording and verification.
- `@valen/ai`: five difficulty levels that obey the same movement rules as players.
- `apps/web`: playable one-panel match against the AI with keyboard, swipe and on-screen controls.
