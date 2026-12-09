# Attack and Defense Lessons Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Teach attack and defense in Valen Micro through six guided turn-based lessons with an engine-grounded coach, backed by an experiment on defender/raider/balanced AI styles and an experimental hub-board style.

**Architecture:** A new pure package `@valen/coach` (reach map, decision points, option forecasts, lesson definitions and objective checks) sits on `@valen/engine` and `@valen/ai`. The AI gains an optional defence term and three style profiles. The generator gains a `hubs` board style under a new generator version. The web app adds a Lessons screen that renders coach output. Phase A (Tasks 1–4) ends with the experiment; Phase B (Tasks 5–7) builds the lessons on what Phase A found.

**Tech Stack:** TypeScript (strict), pnpm workspace, Vitest + fast-check, Vite + React + Canvas 2D, Biome.

**Spec:** `docs/superpowers/specs/2026-12-09-attack-defense-lessons-design.md`

## Global Constraints

- No published ruleset in `packages/engine/src/rules.ts` changes. Existing generator output for `beginner`/`advanced`/`expert` and every existing replay fixture must stay byte-identical.
- Engine and coach: no DOM, no `Math.random`, no wall-clock time; deterministic from seeds.
- AI emits only `Command`s a human can. Existing `AI_PROFILES` behave exactly as before (defence term defaults to 0).
- Mirrored-fairness, AI mirror and invariant property tests keep passing, and cover the hub boards and style profiles.
- The coach states only numbers the engine produced; lesson text is fixed copy about the concept, never a claim about a live position that was not computed.
- Lessons and the demo run on `micro-slow@0.1.0`. Lesson opponent timing: novice profile (`reactionTicks` 14). Forecasts continue both sides with the advanced profile's planner (horizon 3, no blunders) over 150 ticks (3 s).
- Branch `claude/project-thread-79r05e`; `pnpm check` before each commit; PR → `@codex review` → Josh approves the merge.
- No references to the project's original creative inspiration; no licence file; no public deploy.

## Review Focus

1. A lesson position whose prelude no longer reproduces after an engine or AI change: lesson tests must fail loudly, not show a different position (Task 5).
2. Decision points under a grace hold or a two-turn queue ruleset: `isDecisionPoint` behaviour must be unchanged after the move (Task 1 keeps the agent-game tests green).
3. Hub-board seeds where generation fails: must fall back the same way other complexities do (derived seeds), never throw in the web app (Task 3).
4. Coach forecasts on a finished match or a stopped piece with one exit: return an empty or single-option list, never throw (Task 1).
5. Touch/swipe input during a lesson pause: a swipe at a pause is the choice, exactly like a key (Task 6).

---

### Task 1: `@valen/coach` package: reach map, decision points, forecasts

**Files:**
- Create: `packages/coach/package.json`, `packages/coach/tsconfig.json`, `packages/coach/src/index.ts`, `packages/coach/src/reach.ts`, `packages/coach/src/decision.ts`, `packages/coach/src/forecast.ts`
- Modify: `packages/sim/src/agent-game.ts` (import `isDecisionPoint`, `nextSite` from `@valen/coach`), root `tsconfig.json`, `vitest.config.ts` if it lists packages
- Test: `packages/coach/test/reach.test.ts`, `packages/coach/test/forecast.test.ts`

**Interfaces:**
- Produces:
  - `reachTicks(s: ArcadeState, player: PlayerId): number[]` — ticks until that player's piece could enter each cell (its own cell = 0), Dijkstra over paths with `ticksToEnter` costs, starting from the piece's cell with remaining progress credited along its heading and a reversal allowed at any time.
  - `type ReachOwner = 0 | 1 | "contested"`; `reachMap(s): ReachOwner[]` — contested when the two times differ by less than one square's traversal (`traversalTicksNow(s)`).
  - `exposed(s, player): number[]` (cells the player owns that the opponent reaches strictly first) and `targets(s, player): number[]` (opponent cells the player reaches strictly first).
  - `nextSite(s, player): number`, `isDecisionPoint(s, previousSite?, player = 0): boolean` (moved verbatim, generalised to a player).
  - `interface OptionForecast { choice: Direction | "stop"; gained: number; retaken: number; lost: number; margin: number; exposedAfter: number }`; `forecastOptions(s, player, opts: { horizonTicks: number; opponent: AiProfile; seed: number }): OptionForecast[]` — for each legal choice (each exit of the decision site, plus `"stop"`), clone the state, apply it, then step `horizonTicks` with the player continued by an advanced-profile `ArcadeAi` and the opponent by `opts.opponent`; report squares gained from neutral, retaken from the opponent, lost to the opponent, final margin minus current margin, and `exposed().length` at the end. Sorted by `margin` descending, ties by `exposedAfter` ascending.

- [ ] **Step 1: Write failing tests**: `reachTicks` on a hand-made 4×4 board (corridor) gives exact multiples of 6 at `micro@0.1.0`; a piece halfway into a square reaches it in 3 ticks; `reachMap` is mirror-symmetric on a symmetric start (rotate 180° and swap players → same map); `forecastOptions` is deterministic (two calls equal), returns one entry per legal choice, and returns `[]` for a finished match.
- [ ] **Step 2: Run** `pnpm vitest run packages/coach` — expect FAIL (module missing).
- [ ] **Step 3: Implement** the package and move `isDecisionPoint`/`nextSite`.
- [ ] **Step 4: Run** `pnpm vitest run packages/coach packages/sim` — PASS (agent-game tests unchanged).
- [ ] **Step 5: Commit** `Coach: reach map, decision points and option forecasts`.

### Task 2: AI defence term and style profiles

**Files:**
- Modify: `packages/ai/src/index.ts`
- Test: `packages/ai/test/ai.test.ts`

**Interfaces:**
- Consumes: nothing from Task 1 (the AI must not depend on the coach; it gets its own BFS distance like `distanceToUnowned`).
- Produces: `AiProfile.defendWeight?: number` (default 0); `STYLE_PROFILES: readonly AiProfile[]` with ids `defender`, `raider`, `balanced`, all at intermediate timing (`reactionTicks` 8, horizon 3, `blunderRate` 0.03, `buffersTurns` true); `styleProfile(id: string, timing?: Pick<AiProfile, "reactionTicks" | "reactionJitterTicks" | "blunderRate">): AiProfile`.
  - defender: `enemyWeight` 1.0, `defendWeight` 1.5; raider: `enemyWeight` 2.5, `defendWeight` 0; balanced: `enemyWeight` 1.4, `defendWeight` 0.6. (Starting values; Task 4 may tune once, recorded.)
- Defence term, added once per evaluated plan end: `- defendWeight * E / 8`, where E = own squares (after the plan's claims) the opponent reaches strictly sooner (BFS steps from the opponent's cell) than this piece from the plan's end cell. Applied after the rate division, so it does not scale with plan time.

- [ ] **Step 1: Write failing tests**: existing profiles produce identical commands to before on 20 seeded games (golden digests recorded before the change); the AI mirror test passes for each style profile; on a fixed position where a raid leaves the home area open, `defender` chooses the guarding exit and `raider` the raiding one.
- [ ] **Step 2: Run** `pnpm vitest run packages/ai` — FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `pnpm vitest run packages/ai` — PASS.
- [ ] **Step 5: Commit** `AI: optional defence term and defender/raider/balanced styles`.

### Task 3: Hub board style

**Files:**
- Modify: `packages/engine/src/board.ts` (`BoardComplexity` adds `"hubs"`), `packages/engine/src/generator.ts`, places that list complexities (web menu, URL parsing, replay validation)
- Test: `packages/engine/test/generator.test.ts`, mirrored-fairness test parameter lists

**Interfaces:**
- Produces: `generateBoard(seed, { complexity: "hubs" })` returning a board with `generatorVersion: "hubs-sym180@1"`; `HUB_GENERATOR_VERSION` export.
- Algorithm: split the 8×8 into four 4×4 quadrants. Carve each quadrant pair (NW with its 180° image SE, NE with SW) with the existing symmetric DFS restricted to edges inside quadrants, plus extra loops at the advanced rate (0.15), then braid. Open exactly one symmetric pair of gate edges between NW–NE (mirror SE–SW) and one between NW–SW (mirror SE–NE), chosen at random among boundary edges, so every quadrant has exactly two gates. Starts: Cyan in SW or SE quadrant's southern rows (existing `chooseStarts` rule), Amber at the image. Validation: existing limits with `maxBridgeFraction` 0.15; gates lie on a 4-cycle of quadrants, so they are not bridges.

- [ ] **Step 1: Write failing tests**: 200 hub seeds generate valid, symmetric, dead-end-free boards; each quadrant connects to the rest by exactly two edges; the existing generator golden fixtures are unchanged; mirrored-fairness property runs on hub boards.
- [ ] **Step 2: Run** `pnpm vitest run packages/engine` — FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `pnpm vitest run packages/engine` — PASS.
- [ ] **Step 5: Commit** `Generator: experimental hub boards (hubs-sym180@1)`.

### Task 4: Design check experiment

**Files:**
- Create: `packages/sim/src/styles.ts`, `docs/experiments/2026-12-attack-defense-styles.md` (+ raw tables), `docs/decisions/0014-attack-defense-lessons-and-hub-boards.md`
- Modify: root `package.json` (`"sim:styles": "tsx packages/sim/src/styles.ts"`), `docs/experiments/README.md`

**Interfaces:**
- Consumes: `STYLE_PROFILES`, `styleProfile` (Task 2), `complexity: "hubs"` (Task 3), `roundRobin` (existing).
- Run: `pnpm sim:styles 40 advanced` and `pnpm sim:styles 40 hubs`, each under `micro@0.1.0`, `micro-slow@0.1.0`, `micro-enclose@0.1.0`. Competitors: defender, raider, balanced (intermediate timing), plus weak players: beginner and novice profiles and the sim's greedy brain at 240 ms.
- Question answered in the report: does defender beat the weak players and lose to balanced? Does the gap grow on hub boards? Also report how often each style's piece stands on a gate cell.

- [ ] **Step 1:** Write `styles.ts` on the `compare-rules.ts` pattern (same output tables, bootstrap intervals).
- [ ] **Step 2:** Run both complexities; write the report with the answer first.
- [ ] **Step 3:** If the result contradicts the intent, one round of weight tuning (record values), re-run, then **stop and report to Josh** before Phase B.
- [ ] **Step 4: Commit** `Experiment: attack and defense styles on normal and hub boards`.

### Task 5: Lessons and curator (Phase B)

**Files:**
- Create: `packages/coach/src/lessons.ts`, `packages/sim/src/curate-lessons.ts`
- Test: `packages/coach/test/lessons.test.ts`

**Interfaces:**
- Produces: `interface Lesson { id: string; title: string; intro: string; rules: string; board: { seed: number; complexity: BoardComplexity }; prelude: readonly { tick: number; player: PlayerId; command: Command }[]; startTick: number; opponent: AiProfile; objective: Objective; hint: string }`; `type Objective = { kind: "marginAfter"; ticks: number; atLeast: number } | { kind: "holdRegion"; cells: readonly number[]; ticks: number } | { kind: "blockEntry"; cells: readonly number[]; ticks: number }`; `startLesson(l): ArcadeState`; `checkObjective(l, s0, s): "pending" | "met" | "failed"`; `LESSONS: readonly Lesson[]` (Swing, Reach, Walls/Walls and hubs, Raid or guard, Doing both) and `DEMO` (two style matchups, from Task 4's findings).
- Curator: plays AI games on candidate seeds, at each Cyan decision point runs `forecastOptions`, keeps positions where the best and worst option differ by ≥ 4 margin and the lesson's concept is the reason (for example, Swing: best option's `retaken` ≥ 2), prints `{seed, prelude, startTick}`.

- [ ] **Step 1: Write failing tests**: each lesson's `startLesson` reproduces a pinned state hash; playing the curator-recorded good choice then the advanced planner meets the objective; the recorded bad choice fails it.
- [ ] **Step 2–4:** Run, implement, pass.
- [ ] **Step 5: Commit** `Coach: five lessons and a demo, with objectives`.

### Task 6: Lessons screen in the web app

**Files:**
- Create: `apps/web/src/lessons/LessonView.tsx`, `apps/web/src/lessons/lesson-controller.ts`
- Modify: `apps/web/src/App.tsx` (Lessons entry), `apps/web/src/game/render.ts` (reach overlay, exposed/target marks), `apps/web/src/theme.ts`
- Test: `apps/web/e2e/` browser check (open lesson 1, choose an option by key and by swipe, see the coach panel update)

**Interfaces:**
- Consumes: `startLesson`, `checkObjective`, `forecastOptions`, `reachMap`, `exposed`, `targets`, `isDecisionPoint`.
- Lesson controller: steps the match until a Cyan decision point, then pauses; shows the coach panel (each option: arrow, "+gained / +retaken / −lost, margin ±n", exposed count) and the overlay; the player's key/swipe/touch choice resumes; "Resume live" runs in real time; objective bar with Retry and Hint. Demo: plays a style matchup with pause/step.

- [ ] **Steps:** browser check fails → implement → passes → `pnpm check` → commit `Web: Lessons screen with coach panel and reach overlay`.

### Task 7: Docs, PR, review, publish

- [ ] Update `docs/canonical-rules.md` (hub boards), `docs/implementation-status.md`, `docs/known-issues.md`, `CHANGELOG.md`, README/AGENTS (coach package, `sim:styles`).
- [ ] `pnpm check` and `pnpm e2e` green; push; open PR with the attribution header; assign Josh; comment `@codex review`; address findings.
- [ ] Build `apps/web/dist` and republish the private artifact `c1bbba18-bc64-4545-8aaa-6469da50e6f9`.
- [ ] Ask Josh to approve the merge.
