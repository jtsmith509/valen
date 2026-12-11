# Implementation status

Last updated: 2026-12-10 (ratings and titles, decision 0033; handoff drill, decision 0032).

## Implemented and tested

| Area | Where | Tests |
| --- | --- | --- |
| Seeded RNG, direction masks, board model, BFS/bridge analysis, validation | `packages/engine/src/{rng,directions,board}.ts` | `generator.test.ts` |
| Procedural board generator: symmetric, connected, braided, 3 complexity levels, retries deterministic; legal-board standard 2 with per-style junction/loop ranges (decision 0019) | `packages/engine/src/generator.ts` | `legal-boards.test.ts`: independent checks of every rule on 400 random seeds and a sweep per style, no repeats in 1,000 seeds per style (200,000-board offline sweep passed) |
| Ruleset registry: `micro@0.1.0` stable plus experiments; own-key lookup, deep-frozen versions, withdrawn versions | `packages/engine/src/rules.ts` | `rules.test.ts` (pinned values fixture, freezing, lookup, validation) |
| Arcade one-panel simulation: commands, assisted sliding, input buffer, reversal, collisions, territory, scoring model A, dominance, timer (per-match time limit), resignation (terminal phase), ruleset/board validation, canonical state | `packages/engine/src/arcade.ts`, `mirror.ts` | `arcade.test.ts`: swapped-and-rotated mirror property tests (independent schedules, full length, collision-heavy, every registered ruleset), invariants, grace-hold timing |
| Deterministic replay recording, re-simulation, verification, seek to tick; format 2 with a named digest scheme, older formats rejected | `packages/engine/src/replay.ts` | `replay.test.ts`; `rules.test.ts` (a pinned replay per ruleset, legacy and malformed replays) |
| AI opponent, 5 difficulty levels (beginner → expert), segment look-ahead planning, collision memory, one decision-latency model (optional jitter), decisions keyed by junction visit, timed square states forecast at arrival | `packages/ai/src/index.ts` | `ai.test.ts` (slot-specific legality check, no state mutation, mirrored decisions under every ruleset, latency, forced-corner and loop regressions, fortify forecast, strength ordering, determinism) |
| Web client: canvas renderer with interpolation, claim ripples, keyboard, swipe and always-on touch pad, board-first match screen with a score strip and Speed up cue (decision 0023), dominance meter, countdown, pause, rematch, new board (a fresh random board each game, decision 0019), difficulty and board selectors, reduced effects, shareable board links | `apps/web` | `pnpm e2e` in CI (swipe, touch pad, settings focus, small screens) |
| Simulation harness: paired seeds, swapped sides, parallel workers with failure handling, tick budget with unfinished games reported apart, seed-clustered bootstrap intervals (one-sided bounds for sweeps), win/draw/loss, paired effects between rulesets, missed-decision and queue-use counts, latency jitter | `packages/sim` | `harness.test.ts` |
| Territory-weakness rules (supply lines, open trails, enclosure), experimental | `packages/engine/src/territory.ts`, `arcade.ts` | `territory.test.ts`; mirror properties per ruleset |
| Agent play: turn-by-turn and live (slowed clock) CLI for outside agents, deterministic game files | `packages/sim/src/agent-game.ts`, `agent-play.ts` | `agent-game.test.ts` |
| Coach: hand-drawn lesson boards (`sketchBoard`), Basics step runner; reach map, exposed/target squares, decision points, option forecasts on the real engine; six attack-and-defence lessons and three demos (decision 0014) | `packages/coach` | `sketch.test.ts`, `basics.test.ts`, `reach.test.ts`, `forecast.test.ts`, `lessons.test.ts` (pinned positions, objectives, following the coach) |
| Play screen fits phones and tablets without scrolling (board takes the remaining height; shorter pad; no keyboard hint on touch) | `styles.css`, `App.tsx` | `pnpm e2e` (393x852, 393x659, 375x667, 320x568, 820x1180, swipe and button pads) |
| How to play: a welcome page (board diagram + one animated match), then five scripted, animated rule illustrations, splash on every visit until "Don't show this again", fits the screen (`?view=intro` or How to play); Settings panel; 1-minute default time limit (decision 0016) | `apps/web/src/intro`, `App.tsx` | `intro-scenes.test.ts` (each scene obeys sliding, junction and claiming rules), `pnpm e2e` |
| Lessons screen (phones: full-width board, coach sheet, decision 0025): Basics chapter (six one-idea steps on hand-drawn boards, decision 0017), then turn-based coach panel, reach overlay, live toggle, demos (`?view=lessons` or the Lessons button) | `apps/web/src/lessons` | browser-checked |
| AI styles: defender, raider, balanced, interceptor (`defendWeight`, `chaseWeight`); `ArcadeAi.clone` | `packages/ai` | `styles.test.ts` (golden digests for existing profiles, mirror per style) |
| Strategy experiment players (scaffolding, counter-trap, flooding, fortress) and human-limits model, experiment only (decision 0021) | `packages/ai`, `packages/sim/src/strategies.ts` | `strategies.test.ts` (menu profiles untouched, mirror per strategy, behaviour checks, clone) |
| Time-weighted control (strength per square, locks, fade, hold and presence variants), experimental (decision 0026) | `packages/engine/src/arcade.ts`, `packages/sim/src/control-score.ts` | `control.test.ts` (engine and sim); mirror properties and pinned replays per ruleset |
| Hub boards (`hubs-sym180@2`), guard zones, time-held scoring: experimental | `packages/engine` | `hubs.test.ts`, `guard.test.ts`, `defence-rules.test.ts`; mirror properties |
| Two-panel fields (decision 0024), engine only: `combinePanels`, `generateField`, `generateMatchBoard`, per-panel rotation, one piece per player per panel, piece slots on commands, experimental `duo@0.1.0` | `packages/engine/src/{board,generator,arcade,rules}.ts` | `field.test.ts` (field checks, slots, pieces stay on their panel, panel-swap property, replay); mirror property under `duo@0.1.0` |
| Two-panel AI (plan step 3.2): `FieldAi`, one decider per panel with one shared focus and a switch cost (or unlimited attention), `ArcadeAi.interrupt`; `pnpm sim:duo` | `packages/ai/src/field.ts`, `packages/sim/src/duo.ts` | `field.test.ts` (identical to `ArcadeAi` on one panel, legal slot commands, no mutation, mirror, neglect, switch cost) |
| Two-panel web prototype (plan step 3.3): Settings > Panels, `duo@0.2.0` (half speed, no fortify), panels side by side with a gap, one hand per piece (WASD + Space / Left Shift, arrows + Right Shift / Enter), one thumb per half with multi-touch (flick steers, tap stops), a pad per piece, waiting cue (pulse + lit panel edge), landscape-phone layout, "turn your phone" note on upright phones, `FieldAi` opponent | `apps/web/src/{App.tsx,game/*}` | `two-panels.test.ts`; browser checks for fit at four sizes, keys, two thumbs, upright phone |
| Ratings (decision 0033): Elo with a steeper curve so upsets swing harder (`valen-elo@1`), K policy, records, duplicate protection, lifetime titles and degrees, performance rating; practice pool against fixed AI level ratings, shown in the score strip, result screen and Settings, leaving a started match counts as a loss | `packages/rating`, `apps/web/src/rating` | `elo.test.ts` (upset properties vs chess, zero-sum, no drift), `titles.test.ts`, `pool.test.ts`, `practice-ratings.test.ts`, `pnpm e2e` |
| Controls plate (keyboard, touch, mouse or trackpad, gamepad; opens before the first match and from Controls; lights up the method used) and gamepad steering (decision 0027) | `apps/web/src/controls`, `apps/web/src/game/gamepad.ts` | `gamepad.test.ts`, `controls-methods.test.ts`, `pnpm e2e` |
| Easier two panels (decision 0028): `duo-easy` (default), `duo-straight`, `duo-slow`; two-panel Rules menu; Settings > Left hand (WASD or ESDF); gamepad right stick and bumpers in two panels; `pnpm sim:duo easy` | `packages/engine/src/rules.ts`, `apps/web/src/game/{left-hand,gamepad,controller}.ts`, `App.tsx` | `two-panels.test.ts` (each menu ruleset), `gamepad.test.ts`; browser checks for Q, ESDF, the menu |
| Chains of turns (decision 0029): `turnQueue` 3–4, `duo-chain@0.1.0`, every queued turn drawn; gamepad "switch boards" mode (bumpers pick the board, sticks steer it) | `packages/engine/src/arcade.ts`, `apps/web/src/game/{gamepad,turn-preview,render}.ts`, `App.tsx` | `arcade.test.ts` (chain, clear on stop/reversal; mirror over every ruleset), `turn-preview.test.ts`, `gamepad.test.ts` |
| Two-panel readability (decision 0030): numbered queued turns, `skipped`/`reversed` events with on-board notes, per-panel squares and piece status, LB/RB label, Controls plate per settings, click-to-stop on halves, sticky Settings heading | `packages/engine/src/arcade.ts`, `apps/web/src/game/{render,controller}.ts`, `apps/web/src/controls/*` | `arcade.test.ts` (events), `two-panels.test.ts` (notes); browser checks at 844x390 and for the plate |
| Handoff drill (decision 0032): four steps on a practice match (Amber idle), first two-panel visit and Settings | `apps/web/src/game/handoff.ts`, `App.tsx`, `controller.ts` (`practice`) | `two-panels.test.ts` (practice); browser checks for steps 1–2, Skip, seen once |
| CI: install, typecheck, lint, tests, build, browser checks | `.github/workflows/ci.yml` | |

Test count: 584 passing (`pnpm test`), plus 203 browser checks (`pnpm e2e`).

Experiments: see `docs/experiments/` (skill vs speed; junction rule; anti-snowball rules; decision density;
speed sweep; territory weakness; slower pieces with neutral enclosure; fast speed ramp; speeding up all game;
attack and defence styles; advanced strategies; time-weighted control).

Experimental rulesets (opt-in in the web prototype's Rules selector): `micro-straight`, `micro-fortify`,
`micro-shield`, `micro-slowraid`, `micro-antisnowball`, `micro-slow`, `micro-queue2`, `micro-pace160`,
`micro-pace180`, `micro-pace200`, `micro-slowqueue`, `micro-ramp`, `micro-supply`, `micro-supply-delay`,
`micro-supply-piece`, `micro-trail`, `micro-trail-revert`, `micro-trail-steal`, `micro-enclose`,
`micro-enclose-all`, `micro-slow-enclose`, `micro-slowqueue-enclose`, `micro-rush`, `micro-rushqueue`, `micro-blitz`,
`micro-guard`, `micro-guard2`, `micro-guard3`, `micro-guard-still`, `micro-held`, `micro-held-guard2`, `micro-control-pass`, `micro-control-hold`, `micro-control-presence` (all @0.1.0), `micro-grace` and `micro-flow` (@0.2.0; @0.1.0 withdrawn, decision 0009).
`micro-ramp@0.3.0` (ten timed plateaus, each a tenth of the game, 300 → 60 ms per square; decision 0022) is the default
against every opponent, and the Rules menu offers only it, `micro` and `micro-slow` (decision 0018; `micro-ramp@0.2.0`
stays registered).
`micro-guard`, `micro-guard2`, `micro-guard3`, `micro-guard-still`, `micro-held`, `micro-held-guard2` (all @0.1.0), `micro-grace` and `micro-flow` (@0.2.0; @0.1.0 withdrawn, decision 0009).
`micro-ramp-fortify@0.1.0` (the plateaus plus fortified squares, decision 0021) was the default for a day and is off
again (Josh, 2026-12-10); it opens only from a link.

Play-test 1 (Codex, 2026-12-09) fixes are in: How to play keeps a match under way, untimed and time-held rule text,
the desktop button pad and the phone lesson layout (`docs/reviews/2026-12-codex-playtest-1-response.md`).
- Camera hand steering prototype (decision 0031): opt-in front-camera fingertip flicks steer, open hand or pinch
  stops; gesture logic unit-tested with synthetic hands (`apps/web/test/hand-gesture.test.ts`).

## Measured AI ladder (`pnpm sim:ladder`: ramp rules, 1-minute matches, 320 games per pairing)

Seven menu levels (decision 0020). Each level against the one below it, win share and mean final square margin:
Novice beats Beginner 95% (+32.6); Improver beats Novice 86% (+18.6); Club beats Improver 89% (+20.4); Intermediate
beats Club 95% (+29.8); Advanced beats Intermediate 90% (+19.6); Expert beats Advanced 83% (+10.3).

## Hosting

The web app deploys from `main` to https://valen.jtsmith509.workers.dev via Cloudflare Workers Builds
(`docs/deployment.md`, decision 0015).

## Not implemented yet

Everything from Milestone 2 onward (see `docs/roadmap.md`), including: two-panel AI and web client (engine done), three panels, gateways,
deployment, capture, scoring model B, Standard ruleset, audio, tutorials, accounts, networking, competitive rating pools and norms (practice ratings are in),
competitions, organizations, hardware adapters, 3D/spatial rendering.

## Playtesting questions for Milestone 1

1. Is one-piece, one-panel Arcade fun for a full minute (the default since decision 0016), or two? When does it get boring?
2. Does stopping at junctions feel like meaningful decisions or like friction? Is queueing turns intuitive?
3. Is 120 ms per square the right speed? Too twitchy or too slow?
4. Can territory be defended at all, or is it pure racing? Does chasing the opponent's trail dominate?
5. Which board complexity feels best? Do beginner boards read clearly?
6. Which AI level is a fair match for a new player? For you after ten games?
7. Is the 58/64 dominance win ever reachable against a competent opponent? Should it be?
