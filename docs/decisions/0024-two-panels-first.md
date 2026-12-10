# 0024: Multi-panel Arcade starts with two separate panels and a shared score

Date: 2026-12-10. Status: accepted (Josh).

## Context

Milestone 3 in the spec is three panels with gateways and several pieces. Josh: "It's going to take a lot to move
from one panel to three. Maybe we start by going to two, at least because you have two hands?" The plan in
`docs/plans/2026-12-multi-panel-arcade.md` compared starting with two separate panels, two panels with gateways,
and going straight to three.

## Decision

Josh chose two panels, separate, with one shared score (2026-12-10):

1. Two panels side by side. Each player has one piece on each panel, steered by one hand (WASD and arrows; one
   thumb per half of a landscape phone; one stick per piece on a gamepad).
2. Pieces never leave their panel. The score is squares owned across both panels; dominance keeps Micro's share.
3. Next steps follow the plan: engine (field of panels, piece slots, an experimental ruleset), the AI attention
   model and the first sims, then an early prototype for hands-on.
4. Gateways, linked squares and three panels stay later experiments.

## Consequences

- One-panel play stays the default and must stay bit-for-bit unchanged.
- Every sim result in two-panel mode depends on the AI's attention model, so hands-on decides.
