# 0032: A handoff drill before the first two-panel match

Date: 2026-12-10. Status: proposed (awaiting Josh's hands-on).

## Context

The Codex playthrough (2026-12-10) ranked "teach one handoff before the first match" third: queue turns on one
board, steer the other while they execute, then swap. "That's the satisfying part of the mode, and it deserves its own
drill."

## Decision

- Four steps, shown in place of the score strip: (1) start the left piece and queue two turns; (2) steer the right
  piece while the left still carries its route; (3) queue two turns on the right; (4) steer the left while the right
  carries its route. Each step is checked from the match state and needs a fresh move on the named board, counted
  from the player's move commands (`GameController.moves`), so a queue moving up at a junction or one input can't
  finish a step.
- The drill is a practice match: `duo-chain@0.1.0` (slower, keep going, four-turn chains), 5 minutes, Amber's pieces
  idle (`GameController.practice`, cleared by every restart).
- It runs the first time two panels are chosen on a device (localStorage `valen.seenHandoff`) and from "Practice the
  handoff" in Settings. Skip or Play a match starts the match the player chose; Again repeats the drill.
