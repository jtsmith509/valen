# Attack and defense lessons: design (2026-12-09)

Status: draft for Josh's approval. Approach chosen by Josh: guided turn-based lessons.

## Why

Josh wants players, himself included, to understand tactics in Valen Micro, and attack and defense in
particular. Recent experiments found that reaction speed dominates; anticipation and planning should matter more.
Teaching what to anticipate is part of fixing that. His design intent: a purely defensive strategy (passing up
obvious expansion to guard) should beat only weaker players. A skilled player attacks and defends at once.

## Concepts (the vocabulary the lessons teach)

Under the standard rules (`micro@0.1.0` and its timing variants):

- **Swing.** Claiming a neutral square changes the score margin by 1. Retaking an opponent square changes it by 2.
- **Reach.** For each square, which piece can enter it first, from the current position (including progress into
  the current square, heading and reversal cost), at the ruleset's square time. Squares split into *your reach*,
  *their reach* and *contested* (equal, within one square's time).
- **Exposed squares.** Your squares inside their reach. **Targets**: their squares inside your reach.
- **Walls.** A piece cannot enter an occupied square, so a piece holding a corridor blocks it.
- **Attack**: a choice that reduces the opponent's squares or reach: raids (double swing), getting to a region
  first, stepping between them and where they are heading.
- **Defense**: a choice that protects your squares' future: shrinking your exposed set, blocking a corridor into
  your territory, retaking a raid quickly.
- **Dual-purpose move**: a choice that is both, measured as gaining swing while not growing the exposed set.

## Goals

1. A **Lessons** menu in the web client with six short lessons, each on a fixed position, turn-based:
   1. Swing: raid versus expand (retaking is worth double).
   2. Reach: read the reach map and take the region you get to first.
   3. Walls: block a corridor so their raid fails.
   4. Raid or guard: the same position played both ways, with the coach showing the result of each.
   5. Doing both: find the dual-purpose route.
   6. Demo: a slowed-down match where a defender beats a weak raider, then loses to a balanced player.
2. **Turn-based play**: the clock stops at each of your decision points (same rule as the agent CLI). The
   opponent AI acts normally between them. A "Resume live" button continues the position in real time.
3. **Coach panel** at each pause: the reach map overlay, exposed squares and targets highlighted, and each legal
   option with its forecast (squares gained, retaken, lost, and margin after N seconds), from the real engine and AI.
   Plain-language lines generated from those numbers, never hand-written claims about a live position.
4. **Objectives** per lesson checked by the engine (for example "be ahead by 4 after 8 s", "Amber takes none of
   your north squares for 6 s"), with retry and one hint.
5. **AI styles** for the demo and the design check: defender (values keeping its own squares out of the opponent's
   reach, low raid value), raider (high raid value, ignores exposure), balanced. Same commands as a human.
6. **Design check (experiment)**: round robin of the three styles against beginner/greedy and against each other.
   Question: does pure defense beat weak players and lose to balanced ones under the standard rules? Report in
   `docs/experiments/`, with the same run under `micro-enclose@0.1.0` (neutral-square enclosure, which Josh preferred) for comparison. Supply lines and open trails are left out: Josh found them not fun (2026-12-09), so defense has to matter through geometry (hub boards) or enclosure, not through those rules. Run on `micro@0.1.0`
   and `micro-slow@0.1.0`. All three styles share one skill level (intermediate reaction time, horizon and blunder
   rate), so the round robin measures style, not speed. "Weak" opponents are the beginner and novice AI profiles
   and the sim's greedy agent.
7. **Hub boards (Josh's idea, 2026-12-09).** Josh suspects board geometry is part of why defense is weak: on a
   braided board every region has many ways in. An experimental board style, **hubs**, with a few key hub
   junctions joining otherwise separate regions, so that guarding a hub protects a region and two hubs can't be
   guarded at once. Built as a new generator version (existing boards and replays unchanged), still fully
   connected, dead-end free and 180-degree symmetric. The design check (goal 6) runs every style pairing on
   standard and hub boards. If hubs create the tension, lesson 3 becomes "Walls and hubs" on a hub board, and hubs
   join the board menu as an experiment.

## If the design check disagrees with the intent

The experiment runs before the demo is built. The demo shows only what the experiment supports. If pure defense
does not beat weak players, or also beats balanced ones, Claude reports that to Josh with the numbers before
tuning anything, because it is a finding about the rules, not a bug in the demo. Style weights may be tuned only
within reason (one round), and the tuned values are recorded.

## Non-goals

- No change to any published ruleset. Lessons use existing rulesets.
- No general coach for every match yet (that was option 3; the coach module makes it cheap later).
- No puzzle archive, ratings, or lesson editor.

## Anti-goals

- The coach must never state a tactical claim the engine did not verify.
- Lessons must not become walls of text: one or two sentences per step; the board does the teaching.
- Must not hand the player one exact input sequence: an objective is met by any choice that achieves it.

## Constraints

- Engine stays pure and deterministic; lessons and forecasts are deterministic (seeded AI).
- No new way to place pieces or ownership by hand: a lesson position is a **board seed + ruleset + a prelude of
  commands for both players up to a tick**, so every lesson position is a real, legal, replayable position.
- Web client renders; it does not implement rules. Coach logic lives in a package with tests.
- Workflow: feature branch, PR, `@codex review`, Josh approves merge. Docs, decision record, CHANGELOG updated.
  Playable build republished to the private artifact.

## Approaches considered

1. **Guided turn-based lessons** (chosen by Josh): hands-on, and it builds the reach map and forecasts that the
   other two options also need.
2. Watch-only annotated demo: quicker, but passive.
3. Coach mode in any match: flexible, but no structure for a newcomer, and claims would be about arbitrary positions.

## How (decided by Claude, correctable)

- New package `packages/coach` (`@valen/coach`): `reachMap`, `exposed`/`targets`, `decisionPoint` (moved from
  `packages/sim/src/agent-game.ts`, which then imports it), `forecastOptions(state, horizonTicks)` (each legal
  choice played out with the player continuing by the AI planner and the opponent by its AI), lesson definitions
  and objective checks.
- AI: add optional profile weights (`defendWeight`, existing `enemyWeight`) and three style profiles; existing
  profiles unchanged so the AI mirror test and earlier experiments are unaffected.
- Lesson positions found by a curator script (`pnpm sim:lessons`) that plays AI games on candidate seeds and picks
  ticks where the lesson's choice matters (the best and worst options differ by a clear margin). The chosen seed,
  prelude and tick are frozen in the lesson definition.
- Tests: each lesson's position reproduces; the intended choice meets the objective and a clearly wrong one does
  not; forecasts are deterministic; reach map unit tests on small hand-made boards.
- Lesson opponent: the novice profile's timing with the lesson's style. Forecasts continue both sides with the
  advanced planner, so the coach ranks options as a competent player would.
- Options at a decision point: each legal direction (a turn, straight on, or reversing) and stop. Waiting is
  shown as "keep going" when sliding. At most five forecasts per pause.
- Lessons run on `micro-slow@0.1.0` (240 ms per square), which Josh liked for learning; the demo is a real-time
  `micro-slow@0.1.0` match with pause and step controls.
- Web: a Lessons entry beside the match menu; lesson screen = board with overlay + coach panel + objective bar.
  Works with keyboard, swipe pad and touch pad. Republished to the private playable build (artifact
  c1bbba18-bc64-4545-8aaa-6469da50e6f9).

## Left to the builder

Exact forecast horizon (start at 3 s), overlay colours (from `theme.ts`), lesson wording, how many candidate seeds
the curator searches, and whether lesson 3 needs a beginner-complexity board to have a clean corridor.
