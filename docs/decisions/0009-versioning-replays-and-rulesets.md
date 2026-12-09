# 0009: Replay formats, digest schemes and withdrawn ruleset versions

Date: 2026-12-08. Status: accepted.

## Context

Full review 2 (H1, H2) found that a format-1 replay recorded before the resignation fix no longer verifies,
although it names the same ruleset key and format, and that `micro-grace@0.1.0` let a stop command end the grace
hold. Fixing the hold changes the behaviour of a published version.

## Decision

1. **Replays carry a format and a digest scheme.** `REPLAY_FORMAT` is bumped whenever engine behaviour that is not
   a ruleset parameter (such as the terminal phase) or the state digest changes. Format 2 with digest
   `fnv1a64-canonical-v2` is current. The loader rejects any other format with an explicit message instead of
   re-simulating it under different rules. Format 1 replays existed only in memory, so none are converted.
2. **Ruleset keys identify rule behaviour.** Published versions are deep-frozen and pinned by a fixture
   (`packages/engine/test/fixtures/rulesets.json`), and one fixture replay per registered ruleset must keep
   verifying. A behaviour change needs a new version.
3. **A version whose behaviour has to change is withdrawn**, not edited: `micro-grace@0.1.0` and
   `micro-flow@0.1.0` are withdrawn in favour of `@0.2.0`. Withdrawn keys cannot be played or replayed and report
   why.

## Where this differs from the review's suggestion

The review suggested also giving `micro@0.1.0` a new version for the resignation change. The resignation fix
changed the engine's terminal phase for every ruleset, not one ruleset's parameters, and no replay of the old
behaviour exists outside memory. The replay format bump distinguishes old and new recordings, which was the
actual failure, so `micro@0.1.0` keeps its key. Future engine-wide behaviour changes bump the replay format;
changes to one ruleset bump that ruleset's version.

## Consequences

Regenerating the fixtures is only for adding a new version or format; a fixture that stops verifying means a
published version changed and is a bug (`packages/engine/scripts/make-fixtures.ts` says so).
