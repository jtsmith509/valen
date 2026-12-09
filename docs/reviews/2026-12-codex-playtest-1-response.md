# Response to Codex play-test 1

Checked against main 23158f0 (after PR 26, three rule presets in the menu; PR 28 is fitting the phone play screen).

| Finding | Status |
|---|---|
| Bug 1: How to play → Play wipes a live match | Fixed. While a match is under way the button reads **Back to the match** and returns to it, paused (as Lessons → Back to play does). Otherwise Play still deals a fresh board. |
| Bug 2: Score by time held footer says the larger territory wins | Footer fixed: it now says the total of squares × seconds held wins. The preset is no longer in the Rules menu (decision 0018), so this only shows from old links; a live held-score HUD is not built. |
| Bug 3: No limit, card five says "When time runs out" | Fixed. With no limit, card five says the match goes on until someone holds 58 of 64 squares for 3 seconds. |
| Layout: 1280 × 900 button pad pushes the match buttons to y = 902 | Fixed. On wide screens with a mouse the button pad is compact and the board leaves room for it; the buttons end at y = 882 (also checked at 1280 × 720 and 1024 × 768). Wide touch screens get matching board limits. |
| Layout: phone lesson with numbers + hint, 140 px board, Start over / Skip off screen | Fixed. On phones the board keeps at least min(45 % of the height, the width) and only the lesson text scrolls; Start over and Skip stay on screen. Found on the way: a board exactly 300 px wide drew at half height (canvas default size); both canvases now resize on width or height. |
| Layout: Rules field truncates "Score by time held, guard…" | No longer applies: those presets are not in the menu. |
| HUD: "Plateau V" and "37.5" unexplained | Open; noted in known issues. |
| Top five suggestions | Product choices for Josh; see the PR and the project thread. |

Browser checks for each fix are in `apps/web/e2e/input.e2e.ts`.
