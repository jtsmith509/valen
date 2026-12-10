# 0024: Lessons on phones: a full-width board and a coach sheet

Date: 2026-12-10. Status: proposed (awaiting Josh's review).

## Context

The design critique behind decision 0023 also measured the lessons: on a phone, opening the coach shrank the
lesson board (to 140 × 140 px before PR 24's fix, still about 300 px at 393 × 659 afterwards). The coach's numbers
pushed the title and the task out of sight, so the lesson text had to be scrolled inside its own column. Josh
asked for the next pass: keep the board full width and put the coach behind an expandable panel.

## Decision

On phones, tablets and tall windows (anything but the wide two-column layout, which is unchanged):

1. **Board first, at full width** within the 12 px margins: 369 px at 393 × 659, 351 px at 375 × 667. Only on the
   smallest screens does it give way, down to 180 px, so the coach's key lines are never cut off.
2. **Below the board, the coach's key lines only:** the lesson's title, its task, "Your turn", the result and the
   hint after a miss. A "More from the coach" link opens the rest as a sheet over the lower board: the lesson's
   intro, Hint, and the coach's numbers. Close (or Escape) puts it away; it closes by itself on a new step. The
   board keeps its size either way, and the coach's dots stay drawn on it after the sheet closes.
3. **One compact row of step buttons** split by dividers, like the match buttons: Hold or Stop, Play live,
   Start over, Skip. Next and Try again are solid keys. Touch screens leave the key names off the labels.

## Consequences

- `pnpm e2e` checks, at 393 × 659, 375 × 667, 390 × 844 and 320 × 568, that the board is full width, the task and
  the buttons are on screen below it, and the sheet opens without shrinking the board. The earlier check that the
  lesson text scrolled above the board is replaced.
- Hold or Stop and Play live moved from the coach panel to the step buttons on every layout.
