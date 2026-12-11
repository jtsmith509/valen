# Known issues and limitations

## Practice ratings (decision 0033)

- The AI levels' ratings come from bot-vs-bot games under the previous default (`micro-ramp@0.2.0`, one-minute
  matches) and assume each level plays the same at every time limit and board style.
- Kept in one browser's storage: no account, no sync, cleared with site data. A rated match in a tab that is closed
  counts as left after 3 minutes without its heartbeat; a phone browser that freezes a hidden tab for that long can
  have its match counted as left by another tab.
- Two tabs that finish rated matches within the same few milliseconds can overwrite each other's save (no lock
  across tabs; Codex review on PR 48). Server-side records with multiplayer replace this.
- Title thresholds are copied from the chess-style spec while the steeper curve compresses the scale; they need
  recalibrating once real players' ratings exist.

## Camera hand steering prototype (decision 0031)

- Not yet tried with a real hand on an iPhone or iPad; thresholds (flick ring 0.45 hand lengths, 350 ms to re-home)
  are first guesses. Latency on a device is unmeasured until Josh reads the preview's numbers.
- The hand model (about 7.5 MB) downloads from Google's model bucket the first time the camera is turned on.
- The controls plate has no camera tile yet. The preview covers a corner of the board on upright phones.

## Two-panel prototype (plan step 3.3)

- Gamepad two-panel steering (both modes) is checked only in unit tests. The AI plans at most two junctions ahead,
  so it never fills a chain.
- Left hand offers two layouts (WASD, ESDF); full key remapping is not built.
- Right Shift as the right-hand stop and both gamepad modes need a check on real hardware (browser automation cannot
  press a distinct right Shift or move sticks).
- The handoff drill's wording names keyboard keys and halves of the board; gamepad players follow the same steps
  without gamepad-specific text.
- Not yet built: swap hands, a split territory bar per panel, a How to play step for two
  panels, hand labels under each panel (the countdown and rules text name the keys instead). Planned for step 3.4.
- The opponent's attention model (one focus, 200 ms switches) is uncalibrated; Josh's replays will tune it.
- The two-panel sims (docs/experiments/2026-12-two-panels.md) ran with fortify on; the prototype's `duo@0.2.0` has
  it off since Josh turned fortress mode off. The speed choice should carry over, but it is not re-measured.
- Portrait phones don't play two panels: they ask to turn the phone, or switch to one panel.

## Balance (Milestone 1 observations from AI-vs-AI runs)

- **Guarding territory does not pay (measured, decision 0014).** No tested rule (guard zones, time-held scoring,
  hub boards, anti-snowball rules) made staying near your own squares help a strong attacker. Marking the
  opposing piece does. Lessons teach marking; a two-pieces-each experiment could test territorial guarding again.
- **Strategy needs something to hold (measured, decision 0021).** Scaffolding, counter-trap, cognitive flooding and
  a fortress lock all lose to a plain greedy player of the same skill: with one piece and equal, retakeable squares,
  no position is worth more over time. Under fortify the fortress that marks the opposing piece pays against a stronger attacker
  only, and fortify itself didn't work in play (Josh, 2026-12-10), so it is off by default. The
  human-limits model used to test them is uncalibrated.
- **Locking squares does not pay either (measured, decision 0026).** Under time-weighted control, spending passes to
  lock your own squares gains at most ~3 points; letting held squares build strength by themselves freezes the
  board (squares change hands 92% less) and makes the opening land grab decide games.
- **Lesson objectives depend on the AI.** Lesson positions and objectives are pinned to the current AI; an AI
  change that moves a position fails the lesson tests and needs the curator re-run.

- **Dominance depends on the opponents.** Between equal AIs on the Milestone 1 ladder (16 games per pairing)
  no match ended by the 58/64 threshold. In the skill-vs-speed round robin, which pits very unequal
  competitors against each other, 67% of games did. Needs human playtesting between similar players.
- **Trail-chasing loops.** Equal expert AIs sometimes chase each other around a loop, re-claiming each other's
  squares while other squares stay neutral (for example beginner board 16: 14–14 after two minutes, both
  pieces cycling). Enemy squares are worth more than neutral ones to the planner, so trading can look better
  than expanding. The AI under-values safe neutral territory.
- **Territory AI does not defend.** Under the territory rules the AI attacks weak points (cuts, enclosures,
  trails) and banks its trail when a route passes home, but does not deliberately protect its own weak points.
  Bot results under those rules understate defensive play.
- **Untimed matches can run on.** With "No limit" a match ends only by dominance or resignation. Against a
  human this is the point; two bots that trade squares forever (above) would never finish, so the harness and
  experiments keep the ruleset's timed default.
- **Reverse vs queued turn ambiguity.** Pressing the direction opposite to the current heading always reverses
  immediately; it cannot be used to queue a turn at a later junction that happens to point that way.
- **Reaction speed snowballs (measured).** In `docs/experiments/2026-12-skill-vs-speed.md`, any consistent
  reaction-time edge (even 100 ms) wins almost every game between players of equal judgement. Deciding the next
  turn while still sliding beats a 140 ms faster player who waits, and route choice matters, but deeper
  planning is only a modest edge. (Re-measured after the review fixes with one decision-latency model and
  seed-clustered intervals; the conclusion held.) Anti-snowball territory rules did not fix it either
  (`docs/experiments/2026-12-anti-snowball.md`). Slower pieces (`micro-slow`) largely fix it in simulation
  (`docs/experiments/2026-12-decision-density.md`, 798 → 80 Elo for a 140 ms edge); the stable ruleset is
  unchanged until a speed sweep and hands-on play (decision 0008).
  Design options are listed in the experiment write-up. The keep-straight junction rule did not fix it
  (`docs/experiments/2026-12-junction-rule.md`); the next candidates target the snowball itself.

## Technical


- Browser checks in CI cover swipe, touch pad, settings focus and small-screen layout only (`pnpm e2e`); there is
  no broader UI test suite yet.
- No audio yet; only the touch pad setting persists between visits; no key rebinding. Gamepads: standard layout only, single pad, no rebinding, checked only in unit tests (decision 0027).
- The AI runs on the main thread inside the game loop (cheap today: a few hundred path evaluations per decision).
- The on-screen touch pad is shown on every device by default (it can be hidden with the "Touch pad" box).
- Accessibility is partial: the board has a text description of your piece and its exits, the pad and all
  buttons work from the keyboard, and only results/pause are announced. There is no full non-visual way to
  follow the opponent yet.
- AI planning simplifications (review findings 08, 09): while sliding, the AI values its next junction using
  the ownership it sees now (not after its current slide), treats the opponent as stationary, and its
  "distance to unclaimed territory" hint ignores squares claimed earlier in the same hypothetical route. It does
  forecast timed square states (shields, fortification) for when it would arrive and uses the engine's entry
  timing. Measured planning value is the value of *this* planner; a stronger planner could change it either way.
- AI perception: the latency model delays when a decision lands and plans from what was visible when the
  decision began. Latency is fixed per decision unless `reactionJitterTicks` is set (the decision-density
  experiment reports both). Under a two-turn queue the AI decides one turn at a time.
- Replays are recorded in memory but there is no export/import or viewer yet.
- Play-test 1 (Codex, `docs/reviews/2026-12-codex-playtest-1.md`): the match header shows "Plateau V" and the
  territory percentage without saying what they mean; under time-held
  scoring (`micro-held*`, links only) the live score is not shown until the end screen.
- `docs/game-design.md` lists many documents (balance, networking, hardware, security, IP audit) that will be
  created when their milestones begin.
