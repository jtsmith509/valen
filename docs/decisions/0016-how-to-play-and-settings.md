# 0016 — How to play landing page, Settings panel, one-minute default

Date: 2026-12-09. Status: accepted.

## Context

Josh found the Lessons screen unhelpful as a first contact: dense and numeric ("8 retaken, 4 lost → lead +4")
before a newcomer knows the basics. He asked for a landing page that shows at a glance, step by step and
animated, how the game works and what the objective is. On the live site he also found the bottom stats cut off,
could not find the settings (they sat below the fold under a tall swipe pad on desktop), and wanted a 1-minute
default time limit.

## Decision

- A How to play page (`apps/web/src/intro`) opens on a first visit. It shows five small boards side by side, each
  looping one rule, with a one-line caption, then a Play button and a "Learn step by step" link to the Lessons.
  It is remembered in `localStorage` (`valen.introSeen`); a link that names a board seed skips it, so shared
  matches and the browser checks open the match directly. `?view=intro` and the How to play button reopen it.
- The illustrations are scripted (`scenes.ts`), not engine matches: tiny 5×3 and 5×5 boards read better than an
  8×8 board at card size, and a script can show a key press and a queued turn at the exact moment. To keep
  them honest, `intro-scenes.test.ts` checks every scripted move against the sliding rules: moves follow drawn
  paths, corridors are followed, junctions are passed only with a queued turn, pieces stop only at a junction
  or dead end (or when the clock runs out), and each square taken back is a two-square swing.
- Plateaus and speed-ups are left off the page: under the default rules plateaus are telemetry only and pieces
  do not speed up (that is the experimental `micro-ramp`/`rush`/`blitz` rules).
- Wording matches the step-by-step lessons: your piece, Amber, paths, junction, claim, take back.
- Settings move into a panel opened from the top bar. The match pauses while it is open and resumes on close; a
  setting that starts a new match holds its countdown until the panel closes. Match actions stay under the board.
- On fine-pointer devices the swipe pad is a 72 px strip and the board is sized so everything fits on one screen.
- The web client's default time limit is 60 s. The ruleset's `durationTicks` (120 s) is unchanged, so no
  ruleset version changes and existing replays verify as before.

## Consequences

- The browser checks open Settings before using a menu, and include first-visit, settings and fit checks.
- The Lessons can now be simplified to follow the landing page's steps.

## Addendum (2026-12-09): splash on every visit, fits the screen

After trying it, Josh asked for How to play to be a top-level splash page with a "Don't show this again" option, fitting
the display without scrolling. It now opens on every visit (shared match links with a seed still skip it) until that
box is ticked (`localStorage` `valen.hideIntro`; the old first-visit flag is no longer read). The page is exactly
one screen tall: the step cards share the space left by the headline and buttons, and below 760 px wide the steps
are shown one at a time, advancing after two loops, with arrows and dots to move between them.

## Addendum (2026-12-10): a simpler first page

Josh found the five-step page too much as a first contact and asked for a simpler first page: that it is a game and
the very basics, with one main diagram and one main animation. How to play is now two pages. Page 1 (welcome) says
in two sentences what Valen is and how it is won, and shows a labelled board diagram (SVG, `Overview.tsx`) and one
looping scripted match (`MATCH_SCENE` in `overview.ts`, checked against the rules like the other scenes). Page 2 is
the five steps. Each page fits the screen without scrolling; "Don't show this again" and Skip to Play / Back to the
match are on both.
