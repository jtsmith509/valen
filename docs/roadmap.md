# Roadmap

Milestones follow section 43 of `docs/game-design.md`. The full specification describes the eventual product,
not a requirement to build everything at once. Each milestone must leave `main` working.

| # | Milestone | Status |
| --- | --- | --- |
| 0 | Repository, architecture, canonical docs, testing infrastructure | Done |
| 1 | One-panel Arcade proof of concept (8×8, 1 piece each, AI, playable renderer) | Done, awaiting playtest |
| 2 | Arcade depth and balancing: stronger AI, route planning, collision tuning, scoring experiments (model B), simulation harness, playtest tools | Next |
| 3 | Full-size Arcade: three panels, gateways, multiple pieces, plateau unlocks, experimental capture, full presentation | Planned: two panels first ([plan](plans/2026-12-multi-panel-arcade.md)) |
| 4 | Standard: turn-based three-panel ruleset, meaningful actions (rotation validated or omitted), control meters, strong AI, replay | |
| 5 | Product experience: navigation, onboarding, tutorials, puzzles, solo progression, coach analysis, profiles, accessibility, tablet/mobile | |
| 6 | Multiplayer: accounts, private/casual/ranked matches, reconnect, correspondence, spectating, integrity | |
| 7 | Competitive progression: Elo pools, titles and degrees, norms, leaderboards, accomplishments | Started: rating math, titles and practice ratings vs the AI (decision 0033) |
| 8 | Organized competition: seasons, leagues, tournaments, Swiss, circuit points, championships, broadcast | |
| 9 | Organizations: clubs, teams, academies, coaching, scouting, voluntary commitments, transfers | |
| 10 | Specialized hardware: Micro hardware, external controllers, hand tracking, 3D and spatial renderers, exhibition mode | |
| 11 | Production hardening: security, privacy, performance, observability, deployment, IP audit, release checklist | |

## Milestone 2 plan (proposed)

1. ~~Simulation harness~~ (started: `packages/sim`, skill-vs-speed experiment). Next: test the junction-rule options from that experiment.
2. Measure first-mover/spawn-side bias per board complexity; tune generator constraints.
3. Stronger AI: opponent-position prediction, interception, defensive coverage; personalities as weight sets.
4. Scoring model B prototype behind a flag, compared against model A in the harness.
5. Playtest tooling: replay export/import and a replay viewer with scrubbing.
6. Optional: synthetic audio cues with mute and volume controls.
