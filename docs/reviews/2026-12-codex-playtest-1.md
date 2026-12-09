# Codex play-test 1 (dev site, 2026-12-09)

Codex played the dev site in a browser and reported back; Josh pasted the report on 2026-12-09. It was played
before PR 26 deployed, so it still saw all 34 Rules presets (the menu now offers three). Screenshots stayed on
Josh's machine and are not copied here. The response is in
[2026-12-codex-playtest-1-response.md](2026-12-codex-playtest-1-response.md).

---

Valen is easy to understand and hard to learn at match speed. Stealing a long Amber lane is satisfying. Losing most
of the board while trying to read the next junction is frustrating. Even Beginner felt like a test I was supposed to
have practiced for.

I played seven matches to a result across all five opponent levels and all four board types. I used arrow keys,
WASD, directional buttons, and swipe-pad gestures. The phone tests used a **390 × 844 browser viewport with pointer
input**. Thumb comfort and physical touch latency are still untested.

## Onboarding and controls

The five splash cards taught the goal, auto-slide, stealing, and the early-win threshold. The first three Basics
drills made those rules click. In **Junctions**, pressing Right and then Down early sent me around the corner without
stopping. That was the moment the game made sense.

I still went into live play unsure how early I could queue a turn, what happened to a direction the next junction
couldn't accept, and how collisions affected movement. **Steal first** helped explain where to go, but its coach
opened with four forecasts, a three-second horizon, and several overlay conventions. I would have learned faster
from one highlighted route and a chance to repeat it at speed. The live HUD also gives **Plateau V** and **37.5**
prominent space without telling me at a glance what changed or that the number is a percentage.

Keyboard felt crisp. In the first Standard match, the game registered all 95 arrow inputs I sent. The difficulty was
reading and choosing the next turn. At 240 ms per square I had more time to plan. The grace pause helped at
junctions. On the phone layout, I preferred the directional buttons because I could issue a turn with one tap. The
swipe pad registered flicks, and a tap stopped my piece, but repeatedly flicking felt like extra work on boards with
short links.

## Match results and board feel

| Amber | Board and rules | Viewport and controls | Blue–Amber at finish |
|---|---|---|---|
| Beginner | Beginner paths, Standard | 1280 × 900, arrows | 24–40, time expired |
| Novice | Same board and rules | 1280 × 900, WASD | 15–49, time expired |
| Intermediate | Advanced paths, 240 ms | 390 × 844, buttons | 3–61, dominance with 0:30 left |
| Advanced | Expert paths, grace + two-turn queue | 390 × 844, swipe pad | 1–63, dominance with 0:32 left |
| Expert | Same Expert board and rules | 1280 × 900, arrows | 3–61, dominance with 0:36 left |
| Beginner | Hub paths, slow + queue + enclosure | 1280 × 900, arrows | 25–39, time expired |
| Beginner | New Beginner board, Score by time held | 1280 × 900, arrows | 31–33 in squares, 1,480–1,980 on the scoring rule |

**Beginner** gave me room to recover. I still lost despite making 415 traversals to Amber's 248 because I spent too
many of them on ground I already owned. **Novice** punished those loops more on the same board. **Intermediate** was
the first big jump. Once Amber took most of the board, I struggled to get out of the outside lanes and mount a
comeback. **Advanced** and **Expert** both shut me down quickly. Expert ended four seconds sooner, though the input
method also changed, so that gap is a weak measure of difficulty.

The boards felt distinct. **Beginner paths** had long sweeps that let me look ahead. **Advanced paths** made my
lower-left start feel boxed in until I found an inward route. **Expert paths** offered more short links and more ways
to redirect through the middle. **Hub paths** had the clearest geography. Local loops and links between clusters made
raiding feel like a deliberate choice. I saw plausible routes for both sides, but spawn fairness is still open. I
sampled a small number of seeds and played Blue throughout.

## Layout issues

**390 × 844, Lessons.** Open **Attack and defence → Steal first → Show the coach's numbers → Hint**. The 8×8 board
shrinks to **140 × 140 px**, and **Start over** and **Skip** disappear below the edge of the independently scrolling
lesson pane. I had to scroll the text pane to reach them while the board stayed pinned.

**390 × 844, Settings.** Select **Score by time held, guard zone 2 steps**. The closed Rules field displays "Score by
time held, guar…". The part that distinguishes the preset is cut off, and the match header at this width hides the
active rules name.

**1280 × 900, match screen.** Set **Touch → Buttons**. The pad fits, but the **New board / Restart / Pause /
Resign** row starts at **y=902 px**. I had to scroll to reach Pause.

## Reproducible bugs

1. **Reopening How to play wipes the live match.** Start a match, claim a few squares, open **How to play**, then
   click **Play**. My 8–6 game at 0:59 reset to 1–1 at 1:00 and generated a new board seed without a warning.
   **Lessons → Back to play** preserved the match and returned me to it paused.
2. **Score by time held gives the wrong win instructions.** Select it under **Settings → Rules** and play to time
   expiry. The footer says the larger territory at the end wins. The result actually uses accumulated
   square-seconds, and the live HUD shows only current territory. In my match the deciding score of **1,480–1,980**
   first appeared on the end screen.
3. **No limit still teaches a timeout win.** Set **Time → No limit**, open **How to play**, and go to card five. The
   intro says "Play as long as you like," while card five still starts with "When time runs out."

I tried all five clock choices, all three Touch modes, and Reduce effects. All **34 Rules presets** could be
selected and produced distinct board links. The matches exercised a subset of those mechanics.

## Top five changes I'd make

1. **Give Beginner a short, winnable first match.** Use a readable fixed board, 240 ms movement, and an Amber that
   leaves a clear route to steal back territory. Teach the comeback before asking the player to survive a
   full-speed raid.
2. **Draw the queued turn on the next junction.** Show a bright exit arrow as soon as the input registers, and make
   it obvious if the turn can't be taken. I'd spend more time planning and less time wondering where my next
   keypress went.
3. **Make the directional buttons the phone default.** Put them and Pause within reach while keeping the clock,
   score, and full board visible. Keep flicking available for players who prefer it.
4. **Group the rules into a few named presets.** Give each a one-line description of what changes and how you win.
   Put the 34-way picker under an experimental section and show the active scoring metric during play.
5. **Make the rematch teach one thing.** Show where Amber gained the most territory or where I kept looping over my
   own squares, then let me replay the same opening. The traversal count told me I was busy. A short replay would
   tell me what to do differently.
