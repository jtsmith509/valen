# Full-review prompt for Codex

Use this for a full, milestone-level review of the repository. Routine per-PR checks stay as an
`@codex review` comment on each PR (see `AGENTS.md`).

How to use: open a Codex task on this repository, replace the `SCOPE` line, and paste the prompt. Save the
review and the response to it as `docs/reviews/YYYY-MM-<topic>-code-review.md`
(example: `2026-12-m1-code-review.md`).

```text
You are reviewing the Valen repository. Read AGENTS.md first, then docs/implementation-status.md,
docs/canonical-rules.md, docs/decisions/, docs/experiments/, docs/known-issues.md and the latest file in
docs/reviews/. Judge code against docs/canonical-rules.md, not against unbuilt parts of
docs/game-design.md.

SCOPE: <everything merged since the last review in docs/reviews/, plus any open PR branches named here>

Run: pnpm install && pnpm check. Report anything that fails.

Do not change code. Report findings by severity (Critical / High / Medium / Low), each with file:line,
what is wrong, why it matters, and a suggested fix. Say when a finding is a guess you could not verify.

1. Previous review: were the findings in the latest docs/reviews/ file actually fixed? Any regressions?
2. Rules and rulesets: does the engine match docs/canonical-rules.md? Are experimental rulesets cleanly
   isolated so the stable ruleset is unchanged, and are published ruleset versions never mutated? Any
   shared-state or processing-order bugs? Is everything deterministic and fair to both sides (the
   mirrored-fairness property tests must cover every registered ruleset)?
3. Experiment methodology (packages/sim, docs/experiments/): is the AI's reaction-time and planning model
   realistic enough for the claims made? Are sample sizes, bootstrap intervals and score-equivalent Elo
   conversions sound? Is each headline conclusion supported, or could it be an artifact of the harness?
4. AI: does it only issue commands a human could, within the same movement and timing limits, under
   every ruleset?
5. Web client: keyboard, touch pad, swipe and the settings selectors. Any missed or wrong inputs, state
   bugs between matches, or mobile layout problems? The client must render engine state and never
   implement rules.
6. Tests: coverage gaps for recent changes; flaky, slow or tautological tests.
7. Docs accuracy against the code, CI config, dependency and lockfile hygiene, and IP hygiene (no
   third-party assets, no license file, no references to the project's original creative inspiration).

End with a short overall verdict and the top 5 fixes in priority order.
```
