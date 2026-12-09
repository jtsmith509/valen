# 0019: A legal-board standard, and a random board every game

Date: 2026-12-09. Status: accepted.

## Context

Josh wants to say Valen deals "a random board every time", in the way Chess960 shuffles the back rank within
fixed rules. Boards already came from a seed with mirrored fairness, connectivity and no dead ends, but the
styles overlapped widely (a beginner board could have 4 or 32 junctions, an advanced one up to 50), starts could
be 6 steps apart, and the web app kept the seed in the address bar, so a reload replayed the same board.

## Decision

- **Board standard 2** (docs/canonical-rules.md, "Legal boards"): standard 1's rules plus per-style junction and
  loop ranges, a minimum start distance of 8, and each start in its own half. The ranges keep roughly the 5th to
  95th percentile of what each style produced, so every style keeps its character and loses only its outliers.
- Enforced by rejection in `generateBoard`: the same deterministic candidate sequence, with the stricter
  `complexityLimits`. A seed whose first candidate met standard 2 keeps its board. Generator versions move to
  `braid-sym180@2` and `hubs-sym180@2`.
- Standard 1 stays available (`standard: 1`). Lesson and demo positions are hand-picked, so they stay on it.
- Web app: a new game deals a new seed by default (first open, New board, Play from How to play, reload). Same
  board again is a separate choice; the board link is in Settings.

## Consequences

- About 4–15% of seeds (by style) give a different board than before, so some old shared links change board.
  Replays store the full board and are unaffected.
- Tests: `legal-boards.test.ts` checks each rule independently of the validator (its own bridge count), on random
  and swept seeds, and that 1,000 seeds per style give 1,000 different boards.
