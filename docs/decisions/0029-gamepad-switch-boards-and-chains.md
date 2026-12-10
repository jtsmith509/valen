# 0029: Gamepad "switch boards" mode, and chains of turns

Date: 2026-12-10. Status: proposed (awaiting Josh's hands-on).

## Context

Josh plays with an Xbox controller and proposed: "use the two joysticks to chain a number of moves together, and
then use the shoulder buttons to tab back and forth between which board they are controlling at any one moment, or
they can keep one joystick on each board." The engine could hold at most two turns ahead.

## Decision

1. **Chains of turns (engine).** `turnQueue` may be 3 or 4. Each move while sliding adds the turn for the junction
   after the last one given; once the chain is full, a move replaces the last turn. Stop and reversal clear the whole
   chain; a turn that can't be taken drops the rest. Pieces carry the turns past the second in `later`, which is
   in the canonical state only for rulesets with `turnQueue` above 2, so every pinned replay is unchanged.
2. **`duo-chain@0.1.0`**: `duo-easy@0.1.0` (slower, keep going at junctions) with a four-turn chain. In the
   two-panel Rules menu, second.
3. **Gamepad, two panels: two modes** (Settings > Gamepad, two panels; localStorage `valen.padMode`):
   - *One stick per board* (default): left stick or D-pad steers the left piece, right stick the right; bumpers or
     triggers stop each side.
   - *Switch boards*: LB picks the left board, RB the right; the D-pad and both sticks steer the picked board's
     piece (each push adds a turn to the chain); A stops the picked piece; LT and RT stop the left and right piece.
     The picked board gets a white frame while a gamepad is connected.
4. **Every queued turn is drawn** on the junction where it will be tried, each fainter than the one before.

## Consequences

The AI still plans at most two junctions ahead; under a chain ruleset it simply leaves the rest of the chain empty.
