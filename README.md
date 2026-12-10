# Valen

*Master the field.*

Valen is an original competitive strategy game about claiming territory through movement. Every square your
piece travels through becomes yours. This repository contains the game engine, AI, and web client.

**Status:** Milestone 1 prototype: a one-panel real-time match against an AI on an 8×8 path network.
See [docs/implementation-status.md](docs/implementation-status.md).

## Play online

The latest `main` is live at https://valen.jtsmith509.workers.dev (see [docs/deployment.md](docs/deployment.md)).

## Play locally

Requires Node 22+ and pnpm 10.

```sh
pnpm install
pnpm dev
```

Open http://localhost:5173.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move / queue a turn | Arrow keys or WASD | Swipe on the board or the on-screen pad |
| Stop | Space | ■ button |
| Pause | P or Esc | Pause button |
| New random board | N | New board |
| Same board again | R | Restart |

Every game deals a new random board (see docs/canonical-rules.md, "Legal boards"). Useful URL parameters:
`?seed=1234` (replay that exact board), `&board=beginner|advanced|expert&ai=beginner|novice|intermediate|advanced|expert`,
`&rules=<ruleset key>` and `&time=60|120|180|300|none` (seconds, or no limit). The Time menu sets the limit;
the default rules against every opponent are ten plateaus, each a tenth of the game, going from 300 to 60 ms per square,
with fortified squares (`micro-ramp-fortify@0.1.0`).

## How a match works

- The board is an 8×8 network of paths. You are Blue; the AI is Amber. Both move at the same time and speed.
- Pieces slide along a path automatically and stop at junctions. Press a direction early to take that turn at the
  next junction; press the opposite direction to reverse.
- Every square you pass through becomes yours, including squares the opponent owned. Under the default rules a
  square held for 2 seconds is fortified: it takes two passes to take it.
- Hold 58 of 64 squares for 3 seconds to win outright; otherwise the larger territory when time runs out (1 minute by default in the web client) wins.

Full rules: [docs/canonical-rules.md](docs/canonical-rules.md).

## Development

```sh
pnpm test        # engine, generator, AI, replay and property-based tests
pnpm typecheck
pnpm lint
pnpm build
pnpm check       # all of the above, as run by CI
```

Project documentation lives in [docs/](docs/). Contributors and coding agents should read
[AGENTS.md](AGENTS.md) first.

No license has been granted for this code. All rights reserved by the project owner.
