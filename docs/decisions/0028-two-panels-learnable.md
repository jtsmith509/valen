# 0028: Make two panels learnable

Date: 2026-12-10. Status: proposed (awaiting Josh's hands-on).

## Context

Josh played the two-panel prototype (`duo@0.2.0`, half speed) and found it "impossible". He named two causes:
"concentrating on both sides, back and forth, is hard", and "the right hand controls are fine. It's the left hand
controls that are tough." The sims agreed with the first: at half speed a Club bot's pieces stand still 29% of a
game, because every junction asks for a decision and the decisions on two panels pile up.

## Decision

1. **Easier two-panel rules, easiest first.** Three new experimental rulesets, offered with `duo@0.2.0` in the
   two-panel Rules menu:
   - `duo-easy@0.1.0` (the two-panel default): slower (1 s per square, speeding up to 240 ms over ten plateaus)
     and pieces keep going straight at a junction unless told otherwise (`junctionDefault: "straight"`), so an
     unwatched piece keeps claiming and only stops where it can't go straight.
   - `duo-straight@0.1.0`: keep going at junctions, at `duo@0.2.0`'s half speed.
   - `duo-slow@0.1.0`: the slower curve only.
2. **Left-hand layout.** Settings > Left hand: W A S D (Space or Q stops) or E S D F (A or Space stops; the fingers
   rest on the home row). Space and Left Shift stop the left piece in either layout. The choice is kept per device
   (localStorage `valen.leftKeys`) and applies to one-panel play too.
3. **Gamepad, two panels.** The left stick or D-pad steers the left piece, the right stick the right one; the left
   bumper or trigger stops the left piece, the right bumper or trigger the right one. A still stops the left piece.

## Evidence

`pnpm sim:duo easy 40` (Club bots with one focus, 8x8 panels, 1-minute games): time stopped falls from 29% at half
speed to 6% with `duo-easy`; watching both panels still beats watching one 100% of games (+50 squares); the edge of
80 ms over 160 ms reactions falls from 91% to 55%, within noise of even. See docs/experiments/2026-12-two-panels.md.

## Consequences

Two-panel play now tests attention and route planning more than reflexes. Whether it is fun is for Josh's hands-on;
the half-speed version stays one menu step away.
