# 0030: Two panels readable at a glance

Date: 2026-12-10. Status: proposed (awaiting Josh's hands-on).

## Context

A Codex playthrough of two panels with four-turn chains (2026-12-10) found the mode fun "when I can send one piece
down a route and turn my attention to the other", and that the main problem is "being able to tell, at a glance,
whether the route I entered will actually happen". It ranked: clear next and skipped turns, per-board score and
status, a handoff drill, a Controls plate that matches the settings, and dependable stopping in landscape.

## Decision

1. Queued turns carry numbers when more than one is queued; turn 1 is a solid badge. The engine emits `skipped`
   when a junction can't take a queued turn and `reversed` on an immediate reversal; the web shows "Turn skipped" or
   "Reversed" over that square for 1.4 s (Blue's pieces only). These are events, not rules: canonical state and
   replays are unchanged.
2. A status line under each panel: that board's squares (Blue, bar, Amber) and the piece's state. The drawn board's
   aspect grows by 0.7 squares of height to fit it.
3. The Controls plate takes the current settings (`ControlContext`) and lists each hand's keys in two panels.
4. A mouse click on a board half stops that half's piece, like a tap; Settings scrolls inside itself with a sticky
   heading.

The handoff drill (rank 3) follows in its own change. Not changed: a turn that can't be taken still drops the chain
(it does not wait for the next junction with that exit); reversal stays immediate. Both are rule questions for Josh.
