# Playing Valen as an agent

`pnpm agent` lets an outside agent (Codex, another model, or a person at a terminal) play a Micro match against
the built-in AI, one decision at a time. The game pauses at each of your decision points, so thinking time is
unlimited: this tests **judgement under a ruleset**, not reflexes. The whole game is a small JSON file (setup plus
your actions with their ticks) that re-simulates deterministically, so a finished file is also a replay.

## Commands

```sh
pnpm install
pnpm -s agent new game.json --rules=micro-trail@0.1.0 --opponent=intermediate --seed=7 [--board=advanced] [--time=120|none]
pnpm -s agent show game.json
pnpm -s agent move game.json e        # n, e, s, w, stop, wait [ticks], resign
```

Every command prints the position: time, square counts, both pieces, the board, and the active rules in plain
words. You are always Blue (`@`, squares `c`); the AI is Amber (`%`, squares `a`).

## When you are asked to move

- **Stopped** (at the start, at a junction without a queued turn, or after a collision): give the direction to
  start moving.
- **A grace hold has just begun** (rulesets with a junction grace pause): the piece waits at the junction for the
  hold; a direction now is taken when the hold ends.
- **Sliding toward a new junction or stop**: right after you start moving, pass a junction or take a turn, the
  output names the next junction ahead. A direction now is the turn to take there (it is queued); this is the
  earliest moment that turn can be given. The opposite of your heading reverses at once. `wait` lets the piece
  carry on.

`wait [ticks]` lets time pass (50 ticks = 1 s; default 25) and then asks again at the next decision point.

## Live mode

`pnpm -s agent new game.json --live=10 ...` starts a live game: the clock keeps running while you think, 10 times
slower than real time (10 s of your time = 1 s of game time), and each command lands at the tick the clock shows
when you send it. `show` shows the position now. `wait` does nothing in a live game (time passes by itself).
Command start-up time counts too, so a slowdown of 10 to 20 suits an agent that takes a few seconds per move.
At 10x, a square takes 1.2 s of your time under the standard rules and 2.4 s under slower pieces.

## Rulesets worth comparing

`micro@0.1.0` (baseline), `micro-supply@0.1.0`, `micro-supply-delay@0.1.0`, `micro-supply-piece@0.1.0`,
`micro-trail@0.1.0`, `micro-trail-revert@0.1.0`, `micro-trail-steal@0.1.0`, `micro-enclose@0.1.0`,
`micro-enclose-all@0.1.0`. Opponents: beginner, novice, improver, club, intermediate, advanced, expert.

## Playtest prompt (for Codex)

> In the Valen repository, read `docs/agents/play-valen.md` and `docs/canonical-rules.md`. Play at least two full
> games with `pnpm -s agent` for each of these rulesets: micro@0.1.0, micro-supply@0.1.0, micro-trail@0.1.0,
> micro-trail-steal@0.1.0, micro-enclose-all@0.1.0, against the intermediate opponent on advanced boards (use
> seeds 11 and 12). Play to win: think about each decision before moving. Keep each game's JSON file under
> `docs/playtests/games/`. Then write `docs/playtests/<today>-codex.md` with, per ruleset: results and final
> squares; where expanding aggressively created openings for the opponent or for you, with tick numbers; whether
> there was a real tension between grabbing territory and staying safe; any degenerate strategy or exploit (for
> example stalling, or a way to win without engaging); what was confusing; and your ranking of the rulesets by
> how interesting the decisions were. Do not change game code. Open a pull request with the report and game files.

## Live playtest prompt (for Codex)

> In the Valen repository, read `docs/agents/play-valen.md` and `docs/canonical-rules.md`. Play live games with
> `pnpm -s agent new <file> --live=10 ...`: the clock runs while you think, so keep each decision quick and send a
> command as soon as you have one. Play two games each against the novice opponent on advanced boards (seeds 21
> and 22) under micro@0.1.0, micro-slow@0.1.0, micro-trail@0.1.0 and micro-supply-delay@0.1.0. Keep the game files
> under `docs/playtests/games/`. Then write `docs/playtests/<today>-codex-live.md`: for each ruleset, results; how
> often you felt rushed versus had time to plan; moments of tension (a risky grab, a near cut, a comeback) with
> tick numbers; anything that felt like button-mashing, stalling or a dead position; what was confusing; and an
> honest rating from 1 to 5 of how engaging the decisions were, with reasons. You cannot feel fun the way a person
> does, so describe the decisions and tension concretely rather than guessing at enjoyment. Do not change game code.
> Open a pull request with the report and game files.
