# 0027: A controls plate, and gamepad steering

Date: 2026-12-10. Status: proposed (awaiting Josh's review).

## Context

The game cannot know what a first-time player is holding: a keyboard, a phone, a laptop trackpad, a mouse or a
gamepad. The only hints were a line at the bottom of How to play (hidden on phones) and the countdown hint. Josh
asked for a plate that quickly shows every option.

## Decision

1. **One plate, every method.** A "Controls" dialog with one tile per device: Keyboard (arrows steer, or W up, A left, S down, D right;
   Space stops, P pauses), Touch (hold a finger on the board or pad and flick; keep holding to flick again; tap
   the pad to stop), Mouse or trackpad (press on the board and drag; click the pad to stop) and Gamepad (D-pad or
   left stick steers, A stops, Start pauses). Keys are drawn as key caps. Content lives in
   `apps/web/src/controls/methods.ts`.
2. **When it shows.** By itself the first time the match screen appears on a device (localStorage
   `valen.seenControls`), holding the match and its countdown until Play. Any time from a Controls link in the top
   bar (in Settings on phones, where the bar has no room: "See all controls"), and from an "All controls" link on
   How to play page 2 (How to play is not lengthened).
3. **It works before any input, and answers the first one.** Before input, touch-first devices (coarse pointer,
   no hover) list Touch first; others list Keyboard first. Nothing is highlighted until the player acts. Then the
   tile they used lights up in Blue ("You're using this") and pressed key caps light while held. Trying keys never
   closes the plate: only Play, Escape or Start on a gamepad do.
4. **Gamepad steering is new.** Standard-layout pads are polled each frame on the match screen
   (`apps/web/src/game/gamepad.ts`). Like the keyboard, input is edge-triggered; the stick works like the anchored
   swipe (push to send, push another way to send that, back to centre to re-arm). It sends the same `Command`s as
   every other input.
5. **Look.** Fits phones (320 × 568 up) and desktops without scrolling: a 2 × 2 grid on wide screens, a single
   column on phones. Simple line glyphs; the "used" state is a border and tint, not glow (glow stays for pieces and
   queued turns, decision 0023). System sans; Barlow stays on the wordmark and scores.

## Two panels later

Two-panel play (decision 0024) keeps one tile per device and adds lines per hand to each tile (for example "Left
hand: WASD · Right hand: arrows", or "left stick / right stick"). `ControlMethod.lines` is a list, so this needs no
new layout; the single-column phone layout has room for one extra line per tile at 393 × 659.

## Consequences

- Returning players on a new device see the plate once more; players who already closed it never see it again
  unless they open it.
- `pnpm e2e` checks the plate at 1280 × 800, 393 × 659 and 320 × 568 (fit, order, highlight, countdown held,
  Space doesn't close it, Controls and Escape), and the How to play link. `gamepad.test.ts` covers the pad mapping.
- Gamepads are only tested through the pure reader; no browser check can attach a real pad.
