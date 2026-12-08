# 0008: Slower pieces lead the decision-density fixes; all stay experimental for now

Date: 2026-12-08. Status: accepted.

## Context

Decision 0007 left the reflex snowball unsolved and pointed at decision density: junctions arrive about every
240 ms on advanced boards, faster than human decisions. Four rulesets were tested: slower pieces
(`micro-slow`, 240 ms per square), a 300 ms grace pause at junctions (`micro-grace`), a two-junction turn queue
(`micro-queue2`), and grace plus queue (`micro-flow`), all @0.1.0.

## Decision

Slower pieces become the leading candidate for the stable ruleset, but no ruleset changes yet. `micro@0.1.0`
stays stable; all four new rulesets stay experimental and selectable in the prototype. The grace pause is not
pursued on its own.

## Reasons

`docs/experiments/2026-12-decision-density.md`: slower pieces cut the 140 ms edge from 798 to 80
score-equivalent Elo on advanced boards (and from 920 to 120 on expert boards) while better planning keeps its
value. The two-turn queue helps on beginner and advanced boards only. The grace pause makes the edge larger.

## Consequences

Before changing the stable ruleset: sweep piece speed (8 to 12 ticks per square), test slower pieces with the
two-turn queue, and play `micro-slow` by hand for feel. Any adoption is a new ruleset version, never an edit
to `micro@0.1.0`.
