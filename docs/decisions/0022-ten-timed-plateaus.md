# 0022: Ten timed plateaus, each a tenth of the game, as the default

Date: 2026-12-09. Status: proposed (awaiting Josh's hands-on).

## Context

Josh, after playing the slow-start ramp of decision 0018: "Let's assume that, in a time limit game, there are ten
plateaus, and they represent 10% of the game. As a result, the difficulty of the game will be in some part a
function of time. In a long game, a player might lose before they ever reach the fourth plateau, but in a minute
long game, it might happen frequently. But that also means the speed difference between the plateaus needs to be
more noticeable and dramatic."

Until now plateaus rose with combined traversals (thresholds 40, 100, 200, 400, ...), so their timing depended on
how the players moved, and `micro-ramp@0.2.0` only went from 240 to 120 ms per square.

## Decision

1. New optional ruleset field `timedPlateaus { count, untimedTicks }`. When set, the plateau is
   `floor(tick × count / durationTicks)` (capped at the last plateau) in a timed game, and
   `floor(tick / untimedTicks)` in a game with no time limit. Traversals no longer move the plateau.
   `plateauTraversalTicks` must then list one speed per plateau. Rulesets without the field are unchanged.
2. New ruleset `micro-ramp@0.3.0` (stable): ten plateaus at 300, 260, 220, 180, 160, 140, 120, 100, 80 and 60 ms
   per square. Each step is about 15% faster than the one before (the first steps are 40 ms, the last 20 ms), and
   the last plateau is five times as fast as the first and twice the old top speed. Both pieces always share the
   current speed. Untimed games (agent CLI, replays) climb one plateau every 6 minutes (18000 ticks), as if they ran 60 minutes.
3. It is the web app's default against every opponent and replaces `micro-ramp@0.2.0` in the Rules menu.
   `micro-ramp@0.2.0` stays registered for links and replays.
4. The clock line shows "Plateau III of X · 220 ms per square". How to play says pieces get faster every tenth of
   the game.

## Consequences

- A one-minute game has a new plateau every 6 s; a five-minute game every 30 s, so games that end by dominance
  often end before the fast plateaus. Game length now sets part of the difficulty, as Josh intended.
- Simulations (docs/experiments/2026-12-timed-plateaus.md) show the late fast plateaus reward reaction speed more
  than the old ramp did, and also reward better judgement more: at equal 240 ms reflexes a planner scores
  ~223 Elo above a greedy bot on advanced boards (≈0 under the old ramp). Fewer games end before half time.
- Josh: "Assume a maximum game length of 60 minutes." The web Time menu's "No limit" is replaced by "60 min" (an old
  `time=none` link opens a 60-minute game), so every web game has ten plateaus of a tenth of its length.
