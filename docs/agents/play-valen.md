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
words. You are always Cyan (`@`, squares `c`); the AI is Amber (`%`, squares `a`).

## When you are asked to move

- **Stopped** (at the start, at a junction without a queued turn, or after a collision): give the direction to
  start moving.
- **Just entered a junction while sliding**: the output names the next junction ahead. A direction now is the turn
  to take there (it is queued). The opposite of your heading reverses at once. `wait` lets the piece carry on.

`wait [ticks]` lets time pass (50 ticks = 1 s; default 25) and then asks again at the next decision point.

## Rulesets worth comparing

`micro@0.1.0` (baseline), `micro-supply@0.1.0`, `micro-supply-delay@0.1.0`, `micro-supply-piece@0.1.0`,
`micro-trail@0.1.0`, `micro-trail-revert@0.1.0`, `micro-trail-steal@0.1.0`, `micro-enclose@0.1.0`,
`micro-enclose-all@0.1.0`. Opponents: beginner, novice, intermediate, advanced, expert.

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
