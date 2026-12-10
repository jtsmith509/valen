# 0023: A board-first match screen with one display face

Date: 2026-12-10. Status: proposed (awaiting Josh's review).

## Context

A design critique Josh shared: the match "looks like a developer dashboard wrapped around a board game". At
1280 × 720 the board was 270 × 270 px in a 728 px column. The live screen showed `MICRO · ONE PANEL · PROTOTYPE`,
`Plateau I of X · 300 ms per square`, board shares as decimals (`37.5`) and five boxed stats. The CSS named Inter
but never loaded it, the wordmark was 15 px with 0.42 em tracking, labels were 10–11 px uppercase, and every
control had the same rounded-box look.

## Decision

1. **The board has first claim on the height.** The play screen is a fixed-height grid on every size: top bar,
   score strip, board (all the remaining height), pad, one row of match buttons. The render loop publishes the
   board's size as `--board`, so the strip and the button row line up with the board's edges. Wide landscape
   screens (≥ 1000 px wide, aspect ≥ 5:4) put the pad, the match stats and the rules in a 260 px column beside the
   board. At 1280 × 720 the board is now 533 px; at 393 × 659 (iPhone with Safari bars) 369 px.
2. **The live HUD is Blue squares, the clock and Amber squares**, plus the territory bar with its dominance marks.
   Under the clock: ten small pips for the speed steps, "Speed up" (the one glow outside the board) for 1.6 s when
   the pieces get faster, or "You win in 2 s" / "Amber wins in 2 s" during dominance.
3. **Developer readouts moved off the live screen.** Rule names and ids, plateau and ms per square, combined
   traversals and the board seed are under Settings → Match details. The result shows squares (`24 – 40 squares`)
   and the player's crossings, longest run and collisions. The "prototype" label and the tagline are gone.
4. **Type.** Barlow Semi Condensed SemiBold (self-hosted with `@fontsource`, latin subset only) for the wordmark,
   the scores, the clock and the result title, with tabular numerals. The system sans at 14–16 px for everything
   else. No tracked uppercase labels. Bundling the font is the one exception to the no-third-party-assets rule in
   `AGENTS.md`; Josh approved it on 2026-12-10 after Codex flagged the rule. The font is under the SIL Open Font
   License.
5. **Three control styles.** Text links for How to play, Lessons and Settings; solid, tactile keys for the moments
   that start play (Resume, New board, Same board again); dividers for stats and the match button row.
6. **The mark** is the favicon's drawing (Blue's and Amber's paths meeting at a junction) beside the wordmark.

## Consequences

- `pnpm e2e` checks the 1280 × 720 board size, that the live screen has no rule ids, decimals, speeds or
  traversal counts, and that the Speed up cue appears. The phone and desktop fit checks are unchanged and pass.
- The rules paragraph is now beside the board on wide screens and in Match details elsewhere.
- Not yet done: the lessons screen (the coach still squeezes the board on phones) and the How to play splash keep
  their layouts; they pick up the new wordmark and type sizes only.
