# Known issues and limitations

## Balance (Milestone 1 observations from AI-vs-AI runs)

- **Dominance wins are rare.** In AI-vs-AI testing no match ended by the 58/64 threshold; almost all are decided
  on time. This may be correct for equal opponents, but needs human playtesting.
- **Trail-chasing loops.** Equal expert AIs sometimes chase each other around the outer ring, re-claiming each
  other's squares while interior squares stay neutral. The AI under-values safe neutral territory.
- **Reverse vs queued turn ambiguity.** Pressing the direction opposite to the current heading always reverses
  immediately; it cannot be used to queue a turn at a later junction that happens to point that way.
- **Reaction speed snowballs (measured).** In `docs/experiments/2026-12-skill-vs-speed.md`, any consistent
  reaction-time edge at junction stops (even 100 ms) wins almost every game between players of equal judgement.
  Anticipation (queuing turns) and route choice outweigh reflexes, but deeper planning is only a modest edge.
  Design options are listed in the experiment write-up. The keep-straight junction rule did not fix it
  (`docs/experiments/2026-12-junction-rule.md`); the next candidates target the snowball itself.

## Technical

- No browser/UI tests in CI yet (Playwright planned with Milestone 5 UI work).
- No audio yet; no settings persistence; no key rebinding; no gamepad support.
- The AI runs on the main thread inside the game loop (cheap today: a few hundred path evaluations per decision).
- The on-screen direction pad appears only on touch devices (`pointer: coarse` / `hover: none`).
- Replays are recorded in memory but there is no export/import or viewer yet.
- `docs/game-design.md` lists many documents (balance, networking, hardware, security, IP audit) that will be
  created when their milestones begin.
