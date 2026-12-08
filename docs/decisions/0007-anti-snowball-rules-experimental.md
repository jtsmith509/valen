# 0007: Anti-snowball territory rules stay experimental

Date: 2026-12-08. Status: accepted.

## Context

Experiments showed a consistent speed edge snowballs between equally skilled players (skill vs speed, junction
rule). Three rules aimed at territorial consolidation were implemented as experimental rulesets: fortified
squares, shields on fresh claims, and slower movement into enemy squares, plus all three combined.

## Decision

Keep `micro-fortify`, `micro-shield`, `micro-slowraid` and `micro-antisnowball` (all @0.1.0) as experimental,
opt-in rulesets selectable in the prototype. `micro@0.1.0` stays the stable ruleset. Do not adopt any of them.

## Reasons

`docs/experiments/2026-12-anti-snowball.md`: none of them materially reduces the value of a 140 ms
decision-speed edge (798 → 538–748 score-equivalent Elo on advanced boards, still a clean sweep on expert boards), and fortify and the combined
ruleset make better planning worth less. The evidence points at decision density (junctions arriving faster
than human-speed decisions) rather than territory rules.

## Consequences

The next experiments target decision density and junction timing. These rulesets remain available for
playtesting and as building blocks; any future version that changes their parameters gets a new version.
