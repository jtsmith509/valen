# 0020: Two opponent levels between Novice and Intermediate

Date: 2026-12-09. Status: accepted (Josh chose "add two levels in between").

## Context

Codex's play-test and Josh's own play both found Intermediate a big jump from Novice. The ladder sim
(`pnpm sim:ladder`, docs/experiments/2026-12-opponent-ladder.md) traced it to one habit: Novice decides a turn only on
reaching a junction, Intermediate always plans the next junction while still sliding. Against a Novice-strength
probe, Intermediate ended 50 squares of 64 ahead and won by dominance in 54% of games. Softening Intermediate's speed
or accuracy barely changed that.

## Decision

- New AI profile field `bufferChance`: with `buffersTurns`, the chance that a given junction visit is planned ahead
  (rolled once per visit, also for the second slot of a two-turn queue). Absent means 1, so existing profiles play
  exactly as before.
- Two menu levels at Novice speed and accuracy: **Improver** plans half its junctions ahead, **Club** plans all of
  them. The menu now has seven: Beginner, Novice, Improver, Club, Intermediate, Advanced, Expert.

## Consequences

- Head-to-head steps (mean final square margin): Novice→Improver +18.6, Improver→Club +20.4, Club→Intermediate
  +29.8, Intermediate→Advanced +19.6, Advanced→Expert +10.3 (was Novice→Intermediate +50.2).
- The default opponent stays Novice; Intermediate stays the fallback for unknown ids.
- Bots stand in for people here; the names and spacing should be checked by play.
