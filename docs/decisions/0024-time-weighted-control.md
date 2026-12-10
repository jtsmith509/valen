# 0024: Time-weighted control as an experiment (not adopted)

Date: 2026-12-10. Status: experimental; not the default.

## Context

Josh (2026-12-10) asked to test control of a square based on a time-weighted score rather than only the last pass,
with decay so early control loses value, so that players could choose between locking squares down and quick
passes.

## Decision

1. New optional ruleset field `control { cap, fadePerSecond, holdPerSecond?, holdCap?, presencePerSecond?,
   presenceRadius? }` and state `strength[]` (fixed point, `CONTROL_UNIT` = 1000 per pass). A claim gives strength
   1; an own pass adds 1 up to `cap`; an opposing pass removes 1 and takes the square at 0. Strength drifts to a
   rest level (1, or `holdCap` under hold) at `fadePerSecond` (rising at `holdPerSecond` under hold); presence adds
   to own squares near the piece. Integer arithmetic only, part of the canonical state and of `mirrorState`.
   Cannot be combined with fortify, shields, territory rules or guard zones. `squareStatus` maps strength onto the
   existing fortified and breached states, so the AI and other callers need no new cases;
   `controlPassesToTake` gives the exact count.
2. Three experimental rulesets on the default speed curve: `micro-control-pass@0.1.0`,
   `micro-control-hold@0.1.0`, `micro-control-presence@0.1.0`. Playable by link (`?rules=`), not in the Rules menu.
3. AI: under control rules a square needing n passes is worth 1/n per pass; strategy terms `lockWeight` and
   `lockThreatened` (experiment only) value locking own squares. New experiment players `lockdown` and
   `lockdown-threat`.
4. Web: locks and damage are drawn as corner wedges, which leave the paths clear (Josh found fortify's frame hid
   them).
5. A two-sided score (each side's control per square, exponential decay, larger owns) was tried first and dropped:
   a pass swings it by two, so a double lock decays to "one pass" almost at once and the board cannot show a
   readable count.

## Consequences

Simulation (docs/experiments/2026-12-time-weighted-control.md): no version makes lockdown or quick passes a clear
choice. "Passes" barely changes the game; "time held" freezes the board and punishes raiding; "time nearby" cuts
decisive games. Nothing changes for the defaults.
