# Full review 2: response

Response to [`2026-12-full-review-2.md`](2026-12-full-review-2.md). Each finding was reproduced or checked against the
code first. Status: **fixed** (changed and tested), **partial** (main risk addressed, remainder tracked in
`docs/known-issues.md`), **declined** (reason given).

| # | Finding | Status | What changed |
| --- | --- | --- | --- |
| H1 | Old replays break under the same identifiers | fixed | Replays carry `format: 2` and `digest: "fnv1a64-canonical-v2"`; other formats are rejected with a clear error rather than re-simulated. One pinned replay per registered ruleset (`packages/engine/test/fixtures/replays.json`) must keep verifying, and ruleset values are pinned too. Decision 0009. See disagreement 1. |
| H2 | `stop` bypasses the grace hold | fixed | During a hold, stop withdraws the buffered turn but leaves the countdown. The piece makes no progress on any hold tick, so a turn given during the hold leaves exactly G ticks later than under the standard rules (pinned by test). Behaviour change, so `micro-grace@0.2.0` and `micro-flow@0.2.0`; `@0.1.0` is withdrawn. Grace and flow re-run. |
| H3 | Slowdown result depends on the timing model | fixed (wording and evidence) | Re-ran with 0, 60 and 120 ms per-decision jitter, win/draw/loss, paired effects, missed decisions and queue use. The reviewer's sensitivity reproduces: with jitter the faster bot still wins 87–90% under slower pieces (44% with fixed latency). The write-up and decision 0008 now call the effect model-dependent and decision density a partial explanation. The serial two-turn decision policy is stated as such. |
| M1 | Keep-straight AI reuses a decision after a lap | fixed | Decisions are keyed by junction visit (the traversal count on arrival), not cell alone. Regression test on a ring with one junction (fails on the old code). Also fixed: a bot that never plans ahead never turned under keep-straight; it now reacts on reaching a junction. Junction comparison re-run: conclusion unchanged. |
| M2 | Anti-snowball planner misprices the mechanics | fixed | Travel and arrival times use the engine's `ticksToEnter` (raid delays included). Square states are judged at the arrival tick via `squareStatus(…, atTick)`, so shields expire and fortification starts as they will. A fortified square's first pass in a plan is a breach and a second pass can take it. Fortify forecast test. Anti-snowball comparison re-run (below). |
| M3 | Score share reported as win rate | fixed | Every head-to-head shows wins–draws–losses; win rates are reported as win rates; paired per-seed effect intervals between rulesets. |
| M4 | One swipe fills both queue slots; right-click presses | fixed | Superseded by the anchored swipe (below): a gesture sends a direction once and re-arms only near its starting point. The pad ignores non-primary mouse buttons. Browser checks. |
| M5 | Mobile layout collapses or widens | fixed | Board has a 200 px minimum and the page scrolls on very short screens; selectors and labels shrink to fit. Browser checks at 480×320, 320×568, 375×667. |
| M6 | Registry lookup and immutability | fixed | `getRuleset` uses own keys only (web, replay loader, sim CLI); published rulesets and the registry are deep-frozen; no shared arrays; values pinned by a fixture. |
| M7 | Fairness coverage not guaranteed per ruleset | fixed | The engine mirror property runs per registered ruleset (no resignations, generated and open-grid boards). The AI mirror test runs per ruleset over three boards and three profile pairs. The AI legality predicate is slot-specific. The mutation check is sampled, cutting that test's time. |
| L1 | Selectors keep focus from the game | fixed | After a pointer choice the board takes focus; keyboard use of a menu keeps native behaviour. Browser check. |
| L2 | Renderer re-derives territory rules; footer text | fixed | The renderer uses `squareStatus` and `shieldTicksLeft`; the footer is qualified when fortify or shields are on. |
| L3 | Censoring and interval edge cases | fixed | Unfinished games are excluded from scores and counts and reported apart; sweeps show the exact one-sided bound (marked ≥ or ≤) in head-to-heads and field standings; the joint bootstrap is tested with three entrants (each replicate's field scores sum exactly). |
| L4 | Validation gaps | fixed | `generateBoard` rejects non-uint32 seeds and unknown complexities; `compatibilityProblems` checks integer starts, non-negative integer experimental timings, `turnQueue`, and plateau thresholds; the replay loader checks seed, input records and order. |
| L5 | Superseded claims in docs | fixed | Decision 0006 figures updated; canonical rules name the Rules menu; known issues on settings persistence and the planning-value "lower bound" corrected; historical sections labelled. |
| L6 | Design doc references the inspiration | fixed | Section 2 is now "Design goals and evolution", with the goals kept and the origin references removed. |
| — | 7.9 s legality test | fixed | Sampled state checks; the whole suite runs in about 9 s with 129 tests. |

## Re-run results, in brief

- **Decision density** (`docs/experiments/2026-12-decision-density.md`): with fixed latencies the first run's
  numbers reproduce exactly. With 60 ms jitter the 140 ms edge goes 869 → 352 score-equivalent Elo under slower
  pieces (faster bot wins 87% rather than 99%); with 120 ms jitter 920 → 395 (90%). The two-turn queue is the most
  jitter-robust option on advanced boards. The fixed grace pause still makes the edge larger. Planning value is
  unchanged by any ruleset within the intervals.
- **Junction rule** (`docs/experiments/2026-12-junction-rule.md`): conclusion unchanged; planning under
  keep-straight is worth 49 rather than 3 Elo on advanced boards after the loop fix.
- **Anti-snowball rules** (`docs/experiments/2026-12-anti-snowball.md`): with the planner pricing the mechanics
  correctly, the conclusion holds: the 140 ms edge stays 512–748 on advanced boards, and fortify and the combined
  ruleset still make planning worth less (combined: −15 points of planner score against greedy, interval
  −25 to −5). "Fortify flattens judgement" is therefore not an artifact of the old pricing.

## Where I disagree, or would put it differently

1. **New version for `micro@0.1.0`.** The resignation fix changed the engine's terminal phase for every ruleset,
   not one ruleset's rules, and no format-1 replay exists outside memory. Bumping the replay format separates old
   and new recordings, which was the failure. From now on engine-wide changes bump the replay format and
   single-ruleset changes bump that ruleset's version (decision 0009).
2. **"Earlier route planning" for the queue.** Kept the one-decision-at-a-time policy, because it models a person
   deciding one turn and then the next, and stated it as the policy under test rather than adding a second
   policy now.
3. **Decision density as the cause.** Agreed that it is not established. The missed-decision counts show it
   accounts for part of the edge; with latency variation the edge stays large while missed decisions barely
   change, so the bots lose time in other ways too.

## Also in this change

- Josh's request after hands-on play: **anchored swipe controls**. Where the finger lands becomes the centre of a
  virtual joystick; flicking up, down, left or right sends that direction once, another direction while still
  held sends that one, and coming back near the centre re-arms it. It works on the board and on a new swipe pad
  under the board (the default touch control; buttons or none are options). A tap on the pad stops.
- Browser checks (`pnpm e2e`) run in CI.
- New known issue: equal expert bots can settle into trading the same squares forever on some boards.

## Codex review of PR 8

- **P2: collision stops counted as missed decisions.** Correct: a piece blocked at a junction stops, and the
  harness counted that as a missed decision. `missedDecisions()` now skips stops that come with a `blocked` event
  for the same piece (unit test fails on the old counting). All decision-density, junction-rule and anti-snowball
  runs were repeated: the missed-decision counts fell slightly (for example 150 → 149 for the 240 ms planner on
  advanced boards, 8.5 → 5.6 for the 100 ms planner) and every other figure is unchanged.

## Addendum (Codex, 2026-12-09)

Codex followed up on the original Milestone 1 review against `c890081`, received as:

> - Medium · Finding 11 is partially fixed. Repeated movement keys are filtered, but focused buttons bypass that
>   filter for Enter and Space. In Chromium, holding Enter on Pause paused and then resumed the match. Handle
>   repeated activation before delegating to native button behavior, while preserving the first press.
>   (`apps/web/src/App.tsx`)
> - Low · Reduced effects still misses live system changes. Chromium picked up a switch to
>   `prefers-reduced-motion: reduce`, but the app's checkbox stayed off until reload. The checkbox also leaves
>   collision flashes and movement interpolation active. Use the system preference until the player explicitly
>   overrides it, and make the setting label match which effects it controls. (`apps/web/src/App.tsx`,
>   `apps/web/src/game/render.ts`)
> - Dominance correctly won when it qualified on the timeout tick, and a failed simulation job rejected with its
>   job ID and error cause. Both behaviors merit permanent regression tests.

Both web issues were still present on `main` at `fc123d4` and are fixed:

| Finding | Status | What changed |
| --- | --- | --- |
| Enter/Space repeat on focused buttons | **fixed** | The key handler cancels repeated Enter/Space on a focused button and keeps the first press. Browser check: holding Enter on Pause leaves the match paused (fails on the old code). |
| Reduced effects and live system changes | **fixed** | The setting follows the system preference, live, until the player sets it. It now also removes collision flashes and is labelled "Reduce effects (ripples, glow, flashes)". Piece movement stays interpolated on purpose: jumping square to square would make the game harder to read without reducing on-screen motion much. Three browser checks. |
| Regression tests | **fixed** | `arcade.test.ts`: dominance that qualifies on the final timed tick wins by dominance. `harness.test.ts`: a failing job rejects with `job 0:1 failed:` and the worker's error. |
