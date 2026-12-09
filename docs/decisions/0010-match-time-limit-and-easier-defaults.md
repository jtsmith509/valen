# 0010: Per-match time limits and slower pieces against easier opponents

Date: 2026-12-09. Status: accepted; the slower-pieces default is superseded by decision 0018 (one default ramp for every opponent).

## Context

Josh asked to change the time limit on games. The limit lived only in the ruleset (`durationTicks`), and
published rulesets are never edited, so a new limit would have needed a new ruleset version per length.
After playing the prototype he also found slower pieces (`micro-slow@0.1.0`) good, especially at the easier
difficulties, and chose to make them the default against the Beginner and Novice opponents.

## Decision

1. **The time limit is a match option.** `createMatch` takes `{ durationTicks }` (a positive whole number of
   ticks or null), defaulting to the ruleset's value. The state keeps it; the timer, the time result and the
   canonical state read it from the match, not the ruleset. Replays record it; a replay without it (all
   recordings made before this change) uses the ruleset default, so no replay format bump is needed and every
   pinned replay still verifies.
2. **Presets in the client:** 1, 2 (default), 3 and 5 minutes, and no limit. Untimed matches still end by
   dominance or resignation.
3. **Easier defaults:** against Beginner and Novice the default rules are `micro-slow@0.1.0`; other opponents
   default to `micro@0.1.0`. The Rules menu still offers every ruleset, and a choice the player made (in the menu or the link)
   is kept when the opponent changes, even when it equals some opponent's default. The client tracks that
   choice explicitly and only puts `rules=` in the link when the player picked them. `micro-slow` stays labelled experimental: the default is a product choice for
   easy play, not a ruling on competitive balance.

## Consequences

- A ruleset no longer fully determines match length; anything comparing matches (ratings, future multiplayer)
  must compare the time limit too.
- Experiments keep using ruleset defaults unless a harness option is added.
