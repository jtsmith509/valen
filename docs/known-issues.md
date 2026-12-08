# Known issues and limitations

## Balance (Milestone 1 observations from AI-vs-AI runs)

- **Dominance depends on the opponents.** Between equal AIs on the Milestone 1 ladder (16 games per pairing)
  no match ended by the 58/64 threshold. In the skill-vs-speed round robin, which pits very unequal
  competitors against each other, 67% of games did. Needs human playtesting between similar players.
- **Trail-chasing loops.** Equal expert AIs sometimes chase each other around the outer ring, re-claiming each
  other's squares while interior squares stay neutral. The AI under-values safe neutral territory.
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

- No browser/UI tests in CI yet (Playwright planned with Milestone 5 UI work).
- No audio yet; no settings persistence; no key rebinding; no gamepad support.
- The AI runs on the main thread inside the game loop (cheap today: a few hundred path evaluations per decision).
- The on-screen touch pad is shown on every device by default (it can be hidden with the "Touch pad" box).
- Accessibility is partial: the board has a text description of your piece and its exits, the pad and all
  buttons work from the keyboard, and only results/pause are announced. There is no full non-visual way to
  follow the opponent yet.
- AI planning simplifications (review findings 08, 09): while sliding, the AI values its next junction using
  the ownership it sees now (not after its current slide), treats the opponent as stationary, and its
  "distance to unclaimed territory" hint ignores squares claimed earlier in the same hypothetical route. These
  make the AI a weaker strategist than it could be, so measured planning value is a lower bound.
- AI perception: the latency model delays when a decision lands and plans from what was visible when the
  decision began, but there is no separate perception lag or execution jitter by default
  (`reactionJitterTicks` exists, unused in experiments so far).
- Replays are recorded in memory but there is no export/import or viewer yet.
- `docs/game-design.md` lists many documents (balance, networking, hardware, security, IP audit) that will be
  created when their milestones begin.
