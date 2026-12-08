# Full review 2 (Codex), 2026-12-08

Review of `main` at `c890081` (merged PRs 3–6) against `docs/canonical-rules.md`, run with the standard prompt
in `docs/reviews/codex-review-prompt.md`. Recorded as received (file links shortened to repository paths). The
response, with what changed for each finding, is in [`2026-12-full-review-2-response.md`](2026-12-full-review-2-response.md).

**Verification.** `pnpm install && pnpm check` passed on Node 22.23.5 with the pinned pnpm 10.28.0. Typecheck,
lint, all 85 tests, and the production build passed. The initial attempts failed on the sandbox's default store
path and then because pnpm 11 treated the ignored `esbuild` build script as an error. The pinned runner still
warned about that script and completed the build. The lockfile was current and unchanged. The reviewer also ran a
worker smoke test, reproduced the five advanced-board decision-density headline matchups, and checked keyboard,
touch, and layout in headless Chromium. Every round robin was not rerun and no physical phones were tested.

## Critical

None found.

## High

- **H1. Published replays break under the same version identifiers.** A format-1 `micro@0.1.0` timed draw
  recorded at `219d244` verified there and failed on current `main`. The digest changed under the same replay
  format, and the resignation fix also changed simulation semantics under the same ruleset key. New resignation
  replays work, but the loader has no way to distinguish old and new recordings. Version the digest format
  separately, assign a new ruleset version to changed behavior, and add a baseline replay fixture. Existing
  recordings have been in-memory only, which limits immediate impact. (`packages/engine/src/replay.ts:15`,
  `packages/engine/src/arcade.ts:228`)
- **H2. `stop` bypasses the grace hold.** On board seed 3, a piece entered a junction at tick 12. A legal turn
  alone reached the next square at tick 32. Sending `stop` then the same turn reached it at tick 18 because
  `stopPiece` clears `grace`. Both keyboard and pad can issue those commands, and the AI never uses `stop`, so the
  grace experiment omits a legal way to avoid most of the penalty. A buffered turn also advances one traversal tick
  on the release tick. Define the exact hold boundary, preserve the countdown when `stop` clears the buffered turn
  if the hold is intended to be mandatory, and rerun grace and flow. (`packages/engine/src/arcade.ts:163,213,247`)
- **H3. The slowdown result is real for the tested bots and sensitive to the timing model.** The reviewer
  reproduced the 99.0% → 61.3% score change. Both bots start a fixed countdown when a junction becomes their next
  target. The second queued decision starts only after the first command lands, so the queue comparison also tests
  that serial scheduling policy. On 60 additional advanced seeds, the slow-ruleset score for the faster bot was
  66.7% with fixed delays and 86.7% after adding the same seeded 0–60 ms jitter to both profiles. Report the result
  as policy-specific, measure queue use and missed deadlines, and rerun with latency distributions, earlier route
  planning, and human play before treating decision density as the established cause or slowdown as a balance fix.
  (`packages/ai/src/index.ts:157,196`, `docs/experiments/2026-12-decision-density.md:64`)

## Medium

- **M1. Keep-straight AI can get stuck reusing a decision after a full lap.** A pending decision is keyed only by
  cell. If a loop returns to the same junction and the piece can continue straight, the old `fired` decision
  survives and the bot never chooses a fresh turn for that visit. Reproduced: nine laps without a new command on
  beginner seed 16. Key decisions by junction visit as well as cell and add a loop regression before rerunning the
  comparison. (`packages/ai/src/index.ts:167`)
- **M2. The anti-snowball planner misprices the mechanics being compared.** Travel estimates omit raid delays when
  deciding how soon the next junction or current route square will be reached. Fortification is valued at the
  current tick, and the planner marks a first breach as a hypothetical claim, preventing it from valuing a later
  pass that would capture the square. This makes "fortify flattens judgement" a result about this planner as well
  as the rule. Use engine timing and claim transitions in the rollout, then rerun shield, fortify, and the combined
  rules. (`packages/ai/src/index.ts:162,259,299`)
- **M3. The headline calls score share a win rate.** The advanced slow matchup was 134 wins, 100 draws and 66
  losses for the faster planner. The reported 61.3% and 38.7% are score shares; the actual win rates are 44.7% and
  22.0%. The Elo conversion is correct for score share. Publish win/draw/loss alongside score and use paired
  seed-level effect intervals to support claims that planning value is preserved or that the queue helps only on
  some boards. (`packages/sim/src/compare-rules.ts:191`, `docs/experiments/2026-12-decision-density.md:8`)
- **M4. A single swipe can fill both turn slots.** Chromium registered three commands during one straight touch
  drag: every 24 px of travel can send another direction even when the gesture has not turned. The pad also issues
  moves on right-click because it accepts every `pointerdown`. Emit once per direction change within a swipe,
  accept only the intended pointer button on the pad, and add a browser regression. (`apps/web/src/App.tsx:236,249`)
- **M5. The mobile layout can collapse the board or widen the page.** At 480×320, `100svh - 325px` produced a
  zero-height canvas with the pad visible. At 320×568, the Rules selector widened the layout to about 394 CSS
  pixels. Give the board a usable minimum height, allow vertical overflow on short screens, and constrain the
  selector and its label. (`apps/web/src/styles.css:284,395`)
- **M6. Ruleset lookup and runtime immutability are incomplete.** `?rules=constructor` blanked the app because the
  registry returns an inherited property. Exported rules are only TypeScript-readonly, and experimental variants
  share the stable ruleset's `plateauThresholds` array. Use an own-key resolver for the web, replay loader and CLI,
  deep-freeze published configurations, and pin their values with version fixtures.
  (`packages/engine/src/rules.ts:83,133`, `apps/web/src/game/controller.ts:56`)
- **M7. The all-rules fairness property does not guarantee a run for each ruleset.** It samples the registry 120
  times in total, and resignations can end cases early. The AI mirror test gives each ruleset one board seed and
  silently omits any ruleset added past its range. Parameterize both over the registry with explicit collision,
  grace, queue and territory cases, and add a slot-specific AI legality assertion (the current one can accept a
  second-slot command because it is legal at the first junction). (`packages/engine/test/arcade.test.ts:325`,
  `packages/ai/test/ai.test.ts:30,93`)

## Low

- **L1. Selectors can leave gameplay keys inactive.** After changing Rules, focus stays on the selector and WASD is
  ignored. Preserve native keyboard navigation and return focus to the game after pointer-driven selection.
  (`apps/web/src/App.tsx:190,452`)
- **L2. The renderer duplicates territory rule predicates** for shields and fortification instead of using
  `squareStatus`; expose engine-derived status and remaining shield time. Also qualify the footer's unconditional
  "Every square your piece passes through becomes yours." (`apps/web/src/game/render.ts:207`, `apps/web/src/App.tsx:492`)
- **L3. Censoring and interval reporting edge cases.** A budget-limited game is flagged censored but also counted
  as a draw and a half-point. The field bootstrap can still return a point interval for a sweep, and its test uses
  two entrants. Report incomplete games separately, label the one-sided sweep bound, and test the joint bootstrap
  with at least three entrants. (60–150 distinct seeds per comparison are reasonable for the large effects seen.)
  (`packages/sim/src/index.ts:149`, `packages/sim/src/round-robin.ts:145`, `packages/sim/test/harness.test.ts:59`)
- **L4. Input validation still accepts malformed data.** `generateBoard(-1)` keeps `-1` as board provenance and
  `compatibilityProblems` accepts a fractional start and a negative grace interval. Validate integer starts, uint32
  seeds at generator and replay boundaries, and experimental timing values.
  (`packages/engine/src/generator.ts:60`, `packages/engine/src/arcade.ts:79`)
- **L5. Several docs retain superseded claims.** Decision 0006 cites 920 → 691 and 117 → 24 where the revised
  report gives 727 → 552 and 96 → 3; canonical rules name the old Junctions selector; known issues say settings
  never persist though touch pad visibility does; planning value is called a lower bound without evidence.
- **L6. The design doc still references the original inspiration in generic terms** (section 2). No named source,
  license file or third-party assets were found. Remove the origin references. (`docs/game-design.md:47,81`)

## Previous review and verdict

The prior fixes (current-format resignation, simultaneous terminal resolution, forced-corner latency, AI
orientation, key repeat, swipe pointer ownership, paused resignation, difficulty fallback, tick budget) are present.
The findings above are partial closures around replay compatibility, fairness coverage, AI legality tests,
censoring, validation and keyboard access. The all-rules AI legality test took 7.9 s and checks canonical state on
every tick; move assertions out of that hot loop. No flakiness surfaced.

**Overall verdict.** The stable movement and scoring paths look sound. No gameplay processing-order advantage was
found, and the AI submits the same normalized commands as the human client through the same engine. The build is
green. The experimental balance claims need narrower wording and another round of validation before they justify a
stable ruleset change.

**Top five fixes, in priority order**

1. Make the grace hold enforceable and pin its exact tick boundary.
2. Version replay digests and rules behavior, with a legacy replay fixture.
3. Fix AI junction-visit tracking and territory forecasting, then rerun the balance comparisons with latency
   sensitivity and paired effects.
4. Fix swipe duplication, selector focus, and short-screen layout, with browser regression tests.
5. Harden the registry and guarantee mirror coverage for every registered ruleset.
