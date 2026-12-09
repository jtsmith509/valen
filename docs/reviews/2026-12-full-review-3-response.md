# Full review 3: response

Response to [`2026-12-full-review-3.md`](2026-12-full-review-3.md). Each finding was reproduced or checked against the
code first. Status: **fixed** (changed and tested), **partial** (main risk addressed, remainder tracked in
`docs/known-issues.md`), **declined** (reason given).

| # | Finding | Status | What changed |
| --- | --- | --- | --- |
| H1 | Agent CLI skips buffering and grace moments | **fixed** | The CLI now also stops on the first tick the piece is sliding toward a junction or stop it was not heading for a tick before (just after starting, passing a junction or turning), so a turn can be queued as early as the engine accepts it, and at the first tick of a grace hold. Tests: a turn given while sliding is queued before the first junction (seed 7), and a turn given at the start of a grace hold is taken when it ends; both fail on the old code. `wait N` remains the exact-tick step. Guide updated. |
| H2 | Territory forecasts credit claims the engine erases | **fixed** | Supply: the plan's own claims that would be cut off where the plan ends earn nothing, and relinking currently cut-off squares is credited, with the piece anchor at the plan's end under `supply-piece`. Trails: a cut values each square by where the rule sends it (revert returns the cutter's former squares), and claims of the cut squares count at their post-cut value. Tests on corridors fail on the old code. **The territory comparison was re-run and the ranking changed**: supply to home or piece now leads (reflex edge 127 on advanced boards against 203 for open trails, after the follow-up fix below); see the revised report. |
| M1 | Replay verification accepts inconsistent endings and malformed commands | **fixed** | Replays are validated before simulation (command type, single compass direction, integer tick before the final tick, order). `verifyReplay` requires the final tick to be reached and every input consumed; `runReplay` seeking is unchanged. Rules in `docs/canonical-rules.md`. All pinned fixtures still verify. |
| M2 | Agent game files depend on the current AI | **fixed** | `parseAgentGame` validates the file (format, ruleset, seed, board, opponent, limit, live settings, actions) and the CLI uses it. A finished game is also written as `<game>.replay.json`: an engine replay with full board topology and both players' commands, which verifies independently of later AI changes (test). |
| M3 | "Slow + Queue removes the edge" is too broad | **fixed** | Added `--centered` jitter (same mean latency) and a direct paired comparison of `micro-slowqueue` against `micro-slow` on advanced (0–60 ms and ±40 ms), beginner (both) and expert (±40 ms) boards. The queue's reduction is significant on advanced boards under both models (−28.0 and −18.5 points) and on beginner boards with centered jitter (−26.3), but not on beginner boards with 0–60 ms jitter (−8.8 [−22.5, +6.3]) or expert boards. The speed-sweep report now says "reduces, most clearly on advanced boards". |
| M4 | Comeback and "one cut usually wins" overstate the telemetry | **fixed** | Comebacks are now the share of decided games that reached half time with a leader, with the counts; games that ended before half time are reported separately. New telemetry: of decided games with a cut, the share lost by the side cut first. The "one cut usually wins" wording is replaced by those figures (69–78% for revert and steal against 58–66% for the other cut rules; same-tick first cuts on both sides are left out). |
| M5 | Shield and fortify forecasts one tick late | **fixed** | The AI forecasts a square at the tick the engine judges the entry (the arrival step's own tick). A test compares the AI's forecast with the engine's outcome for start ticks on both sides of the shield and fortify thresholds; it fails at tick 69 (shield) and 94 (fortify) on the old code. The anti-snowball comparison was re-run (see the report). |
| M6 | Engine mirror property skips territory state | **fixed** | The per-tick comparator now checks `provisional`, `prevOwner` and `cutAt`. Directed cases on an open 4×4 grid have both pieces cross into each other's territory on the same tick under every trail, supply and enclosure variant, mirrored every tick. |
| L1 | Withdrawn share links pin the wrong rules; help text | **fixed** | A withdrawn or unknown ruleset in a link shows a notice with the reason and falls back to the opponent's default without marking the rules as chosen. The help text follows the time limit (including no limit) and territory rules. Four browser checks. |
| L2 | Review-2 addendum issues still reproduce | **fixed earlier** | Fixed in PR 12 (merged after the reviewed commit): Enter repeat on focused buttons, live reduced-motion preference. |
| L3 | Statistical and documentation claims | **fixed** | Empty paired comparisons print "n/a (no matched seeds)". Ruleset-comparison rates use finished games only. The decision-density report qualifies the grace result by latency model. The implementation-status ruleset list is complete. Reports no longer end with extra blank lines. |
| L4 | Two tests dominate the suite | **fixed** | The all-rules legality test plays 30-second matches, one case per ruleset (8.5 s → about 2.5 s); the agent round-trip plays 12-second matches. Boundary checks moved into small directed fixtures (H1, M1, M5, M6 tests above). |

## Codex review of PR 13

Two follow-up findings on the fix branch, both fixed before merge: (1) when a trail cut sends a square to
neutral, a plan that enters it still claims it, so its value is now the neutral claim value rather than nothing
(regression test); (2) when both sides suffer their first cut on the same tick, no side is "cut first", so those
games are left out of that statistic rather than attributed to Cyan by event order. The territory comparison was
re-run with both fixes (open trails: reflex edge 203 on advanced boards, supply to home or piece unchanged at 147).

A third round found two more, also fixed: (3) under supply lines, a claimed enemy square that ends up cut off was
discounted by its full value, which also cancelled the opponent's loss; now only its ownership value (1) is
cancelled and the denial value (w − 1) stays (regression test on Codex's corridor example); (4) `--centered`
lowers each base latency by half the range but not below 0, so the 0 ms bots' latency is 0–80 ms with a 40 ms
mean, not ±40 ms. The report text and the speed-sweep note now say so; the 100 ms vs 240 ms comparisons the
conclusions rest on are unaffected, so those runs were not repeated. The territory comparison was re-run after
(3): supply to home or piece 127 on advanced boards, instant supply 127 with 25% draws, delayed supply 407
(paired change no longer significant); the report figures are from this final run.

## Re-run experiments

- Territory weakness (40/30/30 seeds): [report](../experiments/2026-12-territory-weakness.md), revised.
- Slower pieces with and without the queue: follow-up section in the
  [speed-sweep report](../experiments/2026-12-speed-sweep.md).
- Anti-snowball (150/60/60 seeds): [report](../experiments/2026-12-anti-snowball.md), re-run after the M5 fix.
