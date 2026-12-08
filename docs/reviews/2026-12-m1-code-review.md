# Milestone 1 code review: response

An external review of `main` (after PRs 1 and 2) raised 25 findings plus documentation inconsistencies A–E.
Each finding was checked against the code. This file records what was changed, where, and what was not and why.
Status: **fixed** (changed and tested), **partial** (main risk addressed, remainder tracked in
`docs/known-issues.md`), **deferred** (accepted, scheduled later), **declined** (disagree, reason given).

| # | Finding | Status | What changed |
| --- | --- | --- | --- |
| 01 | Replays skip resignations | fixed | Resignation consumes a tick, so the step that applies it is replayed. Tests: resign at tick 0, mid-movement, one tick before time, simultaneous, tampered replay. |
| 02 | Simultaneous resignation favours player 0; movement after a result | fixed | Terminal phase reads both inputs: both resign = draw; no movement command in that batch is applied. |
| 03 | CIs treat correlated games as independent; zero-width intervals | fixed | Bootstrap over board seeds (a seed's games are one unit); field standings resample the same seeds across the whole matrix; sweeps get an exact seed-level bound (rule of three). Seed counts reported. |
| 04 | Anticipating AI plans instantly while moving | fixed | One latency model: every decision lands `reactionTicks` after it becomes visible, moving or stopped, planned from what was visible then. `anticipationTicks` removed. Deadlines survive forced corners (also the Codex finding on PR 3). Optional jitter. Experiments re-run. |
| 05 | Mirrored-fairness test too narrow; "swapped" test swapped nothing | fixed | Independent schedules with moves, stops and resignations; match B swaps players and rotates the panel; all state compared every tick; full-length and collision-heavy variants. Bogus test removed. |
| 06 | State hash covers a subset of state | fixed | `canonicalState` includes rules, board, all piece fields, counts, every statistic, dominance and result; `stateHash` is a 64-bit FNV digest of it, documented as non-cryptographic. |
| 07 | AI tie-breaking not rotation-invariant | fixed | Options ordered relative to the player's orientation. Test: swapping sides and seeds produces exactly the mirrored game, every tick. |
| 08 | AI values future junctions on stale ownership; opponent static | deferred | AI strength improvement, not a correctness bug. Tracked in known issues; it means measured planning value is a lower bound. |
| 09 | Distance heuristic ignores hypothetical claims | deferred | Same as 08. |
| 10 | Browser sim can run slower than real time | fixed | Auto-pause when the page is hidden; bounded per-frame work with the dropped time measured and shown; interpolation alpha clamped to 0..1. Online play will need authoritative timing outside the render loop (Milestone 6). |
| 11 | Key repeat re-queues turns and toggles controls | fixed | Repeats are ignored; movement is edge-triggered. |
| 12 | Swipe lacks pointer ownership | fixed | One owning pointer with pointer capture; only the owner ending, cancelling or losing capture clears it; reset on restart. |
| 13 | Resign button does nothing while paused or counting down | fixed | Resignation bypasses the pause/countdown input gate and is applied as a recorded tick. |
| 14 | AI legality test checks nothing | fixed | Every emitted command is checked by an independent predicate; `think` must not change the canonical state; latency and forced-corner tests. |
| 15 | Generator failure path unhandled in the client | fixed | The replacement match is built before the controller changes; derived-seed fallback; CI sweep (600 seeds + uint32 edges × 3 complexities); offline sweep of 60,000 boards found no failure. |
| 16 | Harness can run forever on untimed rules | fixed | Tick budget independent of the rules; such games are reported as censored, not silently as draws. |
| 17 | Same-profile 50% is by construction | fixed | AI seeds follow the competitor, not the side. For identical AIs the swapped game is now the mirror game, so side fairness rests on the engine and AI mirror tests; reports show Cyan's score separately. |
| 18 | Keyboard and assistive-technology gaps | partial | Pad and buttons are keyboard-activatable; Space/Enter keep working on focused buttons; the board has a text description of your piece and exits; only results and pause are announced. Full non-visual play is future work. |
| 19 | Seed 0 not shareable; seed domain unclear | fixed | Seeds are uint32 everywhere; URLs accept 0..4294967295 integers only; random seeds cover the full range. |
| 20 | Invalid `ai` id shows the wrong difficulty | fixed | `resolveAiProfileId`; the setup stores the profile actually used. |
| 21 | Tests do not test their names | fixed | Reversal half-way through a traversal; dead end with nothing in the way (separate occupied-square test); stop clears the queued turn; full immutability after a result; untimed match under sustained movement. |
| 22 | Slide-path property checks bounds only | fixed | Every step checked for a real reciprocal connection; the end compared with where the engine actually stops a lone piece. |
| 23 | Rules and board sizes not validated together | fixed | `compatibilityProblems` / `createMatch` validation; both-qualify dominance gives no leader. |
| 24 | "Elo vs field" misleading | fixed | Renamed "score-equivalent Elo", clamp documented, intervals carried through. |
| 25 | Worker failures not handled | fixed | Error, exit and job-failure handling with the job named; workers capped to job count and terminated. |

Documentation: **A** dominance statement qualified by population (`known-issues.md`); **B** AGENTS.md
describes the strengthened mirror tests; **C** and **D** `canonical-rules.md` defines the resignation terminal
phase, replay tick convention and state digest; **E** the experiment write-ups now describe the latency model
precisely and were re-run.

## Where I disagree, or would put it differently

- **04** is right about the M1 experiment, but the "planning while moving" model already existed on the
  junction-rule branch (PR 3) with a separate `anticipationTicks`. The fix here replaces that with a single
  model so the two cannot drift apart, and re-runs both experiments.
- **08/09** are real AI weaknesses, but they make the AI a weaker planner, which biases the experiments
  *against* finding strategic depth. They do not invalidate the "reflexes snowball" finding, and fixing them is
  AI work rather than correctness work, so they are deferred.
- **17**: there is no way for a same-profile harness test to "demonstrate" side fairness on its own. With
  competitor-tied seeds the swapped game is the mirror game, so the honest guarantee is the engine/AI mirror
  property, which is now tested directly.
