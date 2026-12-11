# 0033: Ratings and titles, with practice ratings against the AI ladder

Date: 2026-12-10. Status: proposed (awaiting Josh's review).

## Context

The master spec (§23–25) asks for chess-style Elo pools, lifetime titles with three degrees, and norms. Josh added a
rule of his own (2026-12-09): **upsets should swing harder than chess Elo.** Losing to a lower-rated player should
cost more, and beating a higher-rated player should gain more, than standard Elo, because the higher-rated player is
strongly expected to win. The spec also says AI games must not count toward human competitive ratings, and there is
no multiplayer yet, so the only games to rate today are against the AI ladder.

## Decision

1. **A new package, `@valen/rating`**: pure, deterministic rating math, titles and records. No clocks, randomness or
   storage. The web app (and later a server) supplies game ids, times and storage.
2. **Steeper expected-score curve (`valen-elo@1`).** Same formula as chess, `E = 1 / (1 + 10^((Rb − Ra) / s))`, with
   the scale `s` = 200 instead of chess's 400. The favourite's expected score is closer to 1, so:

   | 1400 vs 1200, K 20 | Chess (s = 400) | Valen (s = 200) |
   | --- | --- | --- |
   | Favourite expected to score | 0.76 | 0.91 |
   | Favourite wins | +4.8 | +1.8 |
   | Favourite loses (upset) | −15.2 | −18.2 |
   | Underdog wins (upset) | +15.2 | +18.2 |

   Between equal ratings it is exactly chess Elo. Because it is a curve rather than a bonus added to upsets, the
   expected change is still zero for a player whose results match their rating, so ratings do not drift. The cost is
   a compressed scale: a skill gap that chess would call 400 points is about 200 here, so title thresholds copied from
   chess are harder to reach. They were already marked provisional. Rejected: an extra multiplier on upsets with the
   chess curve, which makes favourites drift downward on average (their wins and losses no longer balance at their
   true strength).
3. **K-factors and records as the spec says:** start 1200; K 40 for the first 30 games, 20 after, 10 once the peak
   reaches 2400. Records keep rating, peak, games, W/D/L, the last 200 games, applied game ids (a game id is applied at
   most once), titles, pool and rating-system version. A published rating system is never changed; add a new version.
4. **Titles (§24):** Candidate Master and Master by rating alone once established (30 games); International Master
   and Grandmaster also need 1/2/3 norms for degrees III/II/I, Grandmaster norms counting towards International
   Master. Degrees are permanent. `performanceRating` (§25) is built and tested, with bounded conventions for
   perfect and zero scores (half a point off, clamped to two scales beyond the opposition). Norm qualification
   itself waits for multiplayer.
5. **Practice pool `arcade-practice` for games against the computer.** Its own pool, never mixed with a competitive
   one; titles earned there are shown as *practice* titles ("Practice Candidate Master III"). Each AI level has a
   fixed rating from the measured ladder (`docs/experiments/2026-12-opponent-ladder.md`, each level's win share
   against the one below turned into a gap with the `valen-elo@1` curve, Club anchored at 1200): Beginner 600,
   Novice 850, Improver 1000, Club 1200, Intermediate 1450, Advanced 1650, Expert 1800. Only the player's rating
   moves. With no norms possible against the computer, practice titles stop at Master.
6. **What is rated in the web app:** one-panel matches on the default rules (`micro-ramp@0.3.0`) against a menu
   level, any time limit and board style. Other rules and two panels are unrated, and the result screen says so.
   Resigning is a loss. **Leaving a rated match once play has started** (Restart, New board, a setting change, a
   reload, closing the tab) **counts as a loss**, so a losing match cannot be restarted away: the match is written down
   as pending under its tab when play starts and settled as a loss when that tab starts another match (a reload keeps
   the tab's id) or when another tab finds it silent for 3 minutes (closed). Hidden tabs keep a 20-second heartbeat,
   so two open tabs never forfeit each other's matches. Kept in this browser's
   local storage only; Settings > Practice rating shows the record and can reset it.

## Consequences

- Ratings show in the score strip (You · 1220, Club · 1200), the result screen shows the change and any new
  practice title, and Settings has the record.
- The AI ratings come from bot-vs-bot games on `micro-ramp@0.2.0` one-minute matches; the default is now
  `micro-ramp@0.3.0`. They are a starting point; re-measure (and add a new table, not edit this one) if the AI or
  default rules change, or once real players' results exist.
- Competitive pools, norms, leaderboards and server-side records come with multiplayer (roadmap milestone 7).
