# 0014: Attack and defence lessons, hub boards and defence experiments

Date: 2026-12-09. Status: accepted for the prototype (all rules experimental).

## Context

Josh wants players to understand attack and defence, with the intent that pure defence (passing up expansion to
guard) beats only weaker players while strong players attack and defend at once. He chose guided turn-based
lessons (design: `docs/superpowers/specs/2026-12-09-attack-defense-lessons-design.md`).

## Decisions

- **Concepts.** Swing (a neutral square moves the margin by 1, an enemy square by 2), reach (who gets to each
  square first), walls (a piece blocks a corridor), and **marking**: defence means staying close to the opposing
  piece, blocking it and retaking behind it, not guarding your own squares.
- **Coach package** `@valen/coach`: reach map, exposed and target squares, decision points (moved from the agent
  CLI), option forecasts played out on the real engine (with a clone of the actual opponent AI in lessons),
  lessons, objectives, demos. The coach states only engine-computed numbers.
- **AI styles** (not menu opponents): defender, raider, balanced, interceptor; optional `defendWeight` and
  `chaseWeight` default to 0, so existing profiles play exactly as before (golden digests pinned).
- **Lessons**: six positions from real AI games (board seed + AI prelude to a tick, pinned by state hash), each
  with an engine-checked objective; tests check the intended choice meets it, a worse one fails, and following
  the coach's top option meets it. Two demos plus one showing marking beat pure raiding.
- **Experimental rules and boards** added while searching for a rule where defence pays: hub boards
  (`hubs-sym180@1`), guard zones (`micro-guard`, `micro-guard2`, `micro-guard3`, `micro-guard-still`), and
  time-held scoring (`micro-held`, `micro-held-guard2`). None made guarding squares pay; none is adopted.

## Why

`docs/experiments/2026-12-attack-defense-styles.md`: across thirteen rulesets and two board styles, guarding
squares never helped a strong attacker, but marking the opposing piece did (raider + marking beats the pure
raider 56–71%) under the standard rules. That matches Josh's intent once defence means marking.
