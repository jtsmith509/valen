# 0017: Lessons step by step, Basics first

Date: 2026-12-09. Status: accepted.

## Context

Josh found the first lessons screen unhelpful: it opened on a full board with forecasts, reach dots and score
arithmetic. He asked for lessons that go step by step, "like teaching a child how to play chess": one idea at a
time, from the very basics. A separate landing page (another branch) explains the rules at a glance and links here.

## Decision

- A **Basics** chapter comes first: six steps (your piece, claim squares, junctions, meet Amber, Amber moves too,
  how to win). Each step is one idea, on a tiny hand-drawn board (`sketchBoard`), with one thing to do, no numbers,
  and a plain sentence when it is done. The game only moves while your piece is moving, so a stopped piece always
  waits for you.
- The attack-and-defence lessons follow, with plain-words copy. The coach's play-outs, reach dots and lead figures
  are hidden behind "Show the coach's numbers". Demos come last under "Watch".
- The screen shows one step at a time with numbered step dots and chapter tabs; a finished step focuses "Next step".

## Consequences

- Hand-drawn lesson boards use generator version `sketch@1`; they are for lessons only (not symmetric, may have
  dead ends and squares without paths, which the renderer leaves out).
- Wording matches the landing page: your piece, Amber, paths, junction, claim, take back (counts double).
- Every lesson screen fits the display without scrolling (Josh, 2026-12-09): the board takes the height left
  over; on wide screens the lesson text sits left of the board. Browser checks cover laptop, short laptop,
  tablet and phone sizes.
