# Full review 3 (Codex), 2026-12-09

Review of `main` at `fc123d4` (merged PRs 7–11) against `docs/canonical-rules.md`, run with the standard prompt
in `docs/reviews/codex-review-prompt.md`. Recorded as received (file links shortened to repository paths). The
response, with what changed for each finding, is in [`2026-12-full-review-3-response.md`](2026-12-full-review-3-response.md).

Reviewed Valen at `fc123d4`, covering PRs #7–#11 against `docs/canonical-rules.md` and checking the
full-review-2 response. The checkout is clean.

**Verification.** `pnpm install && pnpm check` passed on Node 22.23.5 and pnpm 10.28.0. Typecheck, lint, all 195
tests, and the production build passed. All 22 browser checks passed with system Chromium. Installation warned
that the `esbuild` lifecycle script was skipped. The lockfile was current and its scoped change is the pinned
Playwright development dependency. `git diff --check` separately flagged extra blank lines at EOF in 11 generated
experiment reports. I reran selected paired matchups and boundary cases. The full round robins and
physical-device testing were outside those verification runs.

## Critical

None found.

## High

- **H1. Turn-by-turn agent play skips the decisions it is meant to test.** After the opening move in a
  stop-at-junction ruleset, the CLI advances to the first stop. It offers no command while the piece is sliding
  toward that junction. From that stop the same pattern repeats, so the player cannot use turn buffering through
  the normal CLI while the built-in AI can. The CLI also skips grace holds. On seed 7, it advanced past the entire
  hold from tick 6 to tick 21. This biases agent playtests of anticipation, queues, and grace. Pause at the first
  usable input opportunity after leaving a square and at the start of a grace hold, or provide an exact-tick step
  command. Verify that a player can queue a turn before the first junction and buffer a move during grace.
  (`packages/sim/src/agent-game.ts:92`, `packages/sim/src/agent-game.ts:114`)
- **H2. The territory planner gives credit for claims the engine immediately erases.** The supply rollout adds
  the player's hypothetical claims, then checks only the opponent's supply. On a corridor with Cyan cut off from
  home, the planner gave an eastward route the same positive value under instant supply and piece-anchored
  supply. The engine left the target neutral under instant supply and owned under piece-anchored supply. The
  trail heuristic also gives `revert` the same cut bonus as `neutral` regardless of which squares revert to which
  player. These shortcuts directly affect the variants being ranked. The size and direction of the ranking change
  are unverified. Roll out supply loss for both players and resolve trail cuts, claims, and banking in engine
  order before rerunning the territory comparison. (`packages/ai/src/index.ts:363`,
  `packages/ai/src/index.ts:408`, `packages/engine/src/arcade.ts:439`)

## Medium

- **M1. Replay verification accepts inconsistent endings and malformed commands.** A valid one-tick replay still
  verified after I changed `finalTick` to 100 and appended an unknown command at tick 1. The loop stops as soon as
  it sees a result, and verification compares only the resulting hash. A malformed move on a tick that was
  processed instead threw inside `delta()`. Validate command discriminants, directions, and tick bounds. On full
  verification, require the simulation to reach the declared final tick and consume every input. Keep the
  existing early-seek behavior separate. (`packages/engine/src/replay.ts:76`, `packages/engine/src/replay.ts:111`)
- **M2. Agent game files do not preserve the opponent's moves or the engine that produced them.** The file stores
  the human actions, board seed, and opponent profile ID. Loading it regenerates the board and reruns the current
  AI, and the loader does not enforce the agent file's format field. The round-trip test proves determinism
  within one build. A later planner change can silently change the history or winner of a saved playtest.
  Validate the schema and export completed games with full board topology and both players' commands through the
  engine replay format. (`packages/sim/src/agent-game.ts:44`, `packages/sim/src/agent-game.ts:114`,
  `packages/sim/src/agent-play.ts:20`)
- **M3. Slow + Queue reduces the speed edge, but the claim that it removes the edge is too broad.** I reproduced
  the advanced 60 ms jitter comparison. Adding the queue to Slow reduced the faster planner's score by 28 points,
  with a paired 95% interval of −39 to −17. With fixed latency the same comparison was −3 points [−13, +7]. With
  up to 60 ms of jitter on the 40 beginner seeds, the faster planner still scored 72.5% with Slow + Queue. The
  published jitter sweep covers advanced boards only. The jitter model also raises both players' mean latency
  near the 240 ms traversal boundary. Adding 40 ms to both fixed latencies, without jitter, raised the faster
  planner's advanced Slow + Queue score to 72.0%. Compare against Slow directly, test jitter at matched mean
  latencies, and limit the conclusion to the tested policies and boards. The ramp result does hold for the tested
  matchup. My advanced sample spent about 80% of its time in 200 ms or faster plateaus.
  (`docs/experiments/2026-12-speed-sweep.md:22`, `docs/experiments/2026-12-speed-sweep.md:50`,
  `packages/ai/src/index.ts:249`)
- **M4. The comeback and "one cut usually wins" headlines overstate the telemetry.** I reproduced the strong
  advanced Open Trails result, a 36.3-point reduction in the faster planner's score, with a paired interval of
  −51.2 to −22.5. The comeback metric, however, includes only decisive games with a non-tied halfway score. Early
  finishes substitute the final score for the halfway score and enter the denominator as non-comebacks. That
  penalizes rulesets with many early dominance wins, including Revert and Steal. Dominance frequency also cannot
  establish that the first cut usually decided the match. Report rates conditional on reaching halftime with a
  leader, give the denominators, and log first cuts and subsequent outcomes separately. Instant Supply's draw rate
  and Enclosure All's shorter games are supported observations for this bot population.
  (`packages/sim/src/index.ts:95`, `packages/sim/src/compare-rules.ts:240`,
  `docs/experiments/2026-12-territory-weakness.md:83`)
- **M5. Anti-snowball arrival forecasting is still one tick off at the boundary.** Starting a six-tick move at
  tick 69, the AI valued an enemy square as unshielded at tick 75. The engine resolves the claim on the step
  ending at 75 but checks shield age at tick 74, so the square stayed shielded. That can reverse the planner's
  valuation near shield expiry or fortification onset. Use the engine's claim-check tick in the forecast and add
  tests on either side of both thresholds. The effect on aggregate rankings is unverified. The existing re-run
  supports a planning penalty for the combined ruleset. Fortify alone remains inconclusive because its paired
  interval includes zero. (`packages/ai/src/index.ts:363`, `packages/engine/src/arcade.ts:503`,
  `docs/experiments/2026-12-anti-snowball.md:24`)
- **M6. The engine mirror property skips the new territory state.** Both mirror suites enumerate all 23
  registered rulesets. The engine comparator checks ownership, claim age, and breach, but never compares
  `provisional`, `prevOwner`, or `cutAt`. The AI test covers those through canonical state every tenth tick and
  at the end. A short-lived asymmetric cut timer or trail state could escape both checks. Compare those fields
  every engine tick and add directed cases for simultaneous trail cuts, relinking at the last tick, and contested
  enclosure. I found no actual side advantage in the movement or territory resolution.
  (`packages/engine/test/arcade.test.ts:235`, `packages/engine/test/arcade.test.ts:338`,
  `packages/ai/test/ai.test.ts:99`)

## Low

- **L1. A withdrawn share link silently pins the wrong rules.** Chromium opened
  `?ai=novice&rules=micro-grace@0.1.0` with standard rules and kept standard after switching to Beginner. The
  fallback preserves `rulesChosen`, so the retired link becomes an explicit choice of standard rules. Show the
  withdrawal reason and replacement. For an unknown key, clear the explicit-choice flag and use the opponent
  default. The footer also says "two minutes" with No limit selected and promises every entered square under
  Supply. Render that copy from the actual match setup. (`apps/web/src/App.tsx:46`,
  `apps/web/src/game/controller.ts:82`, `apps/web/src/App.tsx:627`)
- **L2. The two input and accessibility issues from the review-2 addendum still reproduce.** Holding Enter on
  focused Pause paused and then resumed the match. Changing the system reduced-motion preference left Reduced
  effects off until reload. Filter repeated native button activation while preserving the first press, and
  follow the system preference until the player overrides it. (`apps/web/src/App.tsx:125`,
  `apps/web/src/App.tsx:244`)
- **L3. Some statistical and documentation claims still need tightening.** The paired bootstrap prints `[0, 0]`
  even with zero matched seeds, and public summary rates can still mix censored games into denominators. These do
  not affect the timed matchups I reproduced. The decision-density write-up also says Grace backfires with
  jitter, even though its own advanced 60 ms paired result shows a 2-point reduction [−4.3, −0.3]. Report empty
  comparisons as unavailable, use consistent denominators, qualify Grace by condition, and update the
  implementation-status ruleset list. (`packages/sim/src/index.ts:249`, `packages/sim/src/compare-rules.ts:199`,
  `docs/experiments/2026-12-decision-density.md:70`, `docs/implementation-status.md:23`)
- **L4. Two tests dominate the suite and leave gaps at the boundaries.** The all-rules legality test took 8.7 s
  and the agent round-trip test took 8.0 s in a 22.8 s run. The former plays every profile under every ruleset on
  one board, and the latter repeatedly replays the entire action history. Keep the end-to-end smoke cases and
  move more checks into small deterministic fixtures for queue slots, grace, and replay-format boundaries. No
  flake surfaced in the runs I performed. (`packages/ai/test/ai.test.ts:50`, `packages/sim/test/agent-game.test.ts:13`)

## Previous review and verdict

The grace bypass is fixed in `@0.2.0`. Format 2 rejects legacy recordings as designed, all ten prior pinned
replay payloads were preserved, and all 23 current fixtures verify. The ruleset registry is frozen, the stable
ruleset parameters match the baseline, and the slower defaults are a web setup choice. The loop-decision fix,
right-click rejection, anchored swipe, pointer-driven settings focus, and short-screen fixes are present.
Win/draw/loss reporting, seed clustering, and the score-equivalent Elo transform are sound for the reproduced
matchups. I found no license file, identifiable third-party creative asset, or reference identifying the original
creative inspiration in the tracked tree. (`docs/reviews/2026-12-full-review-2-response.md:8`)

**Overall verdict.** The stable engine and ordinary web play look sound. The built-in AI uses ordinary commands
through the same engine as the player. Keep the new rules experimental: Open Trails and Slow + Queue have
measurable effects in the tested matchups, but the planner and agent interface still limit what those results say
about human play.

**Top five fixes, in priority order**

1. Give turn-by-turn agents access to buffering, grace, and the other timing-sensitive commands.
2. Make territory forecasts follow engine transitions, then rerun the territory comparison.
3. Validate complete replay records and export agent matches with both sides' commands.
4. Test Slow + Queue across boards and matched-mean latency models, and correct the comeback metric.
5. Extend per-tick engine mirror assertions to all territory state and add directed simultaneous cases.
