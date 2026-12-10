# Ten timed plateaus: bot simulations (decision 0022)

Date: 2026-12-09. Command, per board style:
`pnpm -s exec tsx packages/sim/src/compare-rules.ts 30 <advanced|beginner> --rules=micro@0.1.0,micro-ramp@0.2.0,micro-ramp@0.3.0 --jitter=60`
(30 board seeds per pairing, sides swapped, 60 ms latency jitter, the rulesets' default 120 s time limit, so each
plateau of `micro-ramp@0.3.0` lasts 12 s). Raw tables: `timed-plateaus-advanced.md`, `timed-plateaus-beginner.md`.

| Measure | standard | ramp 0.2 (240→120) | ten plateaus (300→60) |
| --- | ---: | ---: | ---: |
| Advanced: Elo of 140 ms faster reflexes | 920 | 585 | 920 |
| Advanced: Elo of better judgement (planner vs greedy, both 240 ms) | 0 | −23 | **223** [95, 417] |
| Advanced: games ended before half time | 33.8% | 25.8% | 14.4% |
| Advanced: comebacks (behind at half time, won) | 13.0% | 14.0% | 15.9% |
| Beginner: Elo of 140 ms faster reflexes | 585 | 458 | 920 |
| Beginner: Elo of better judgement | −23 | 58 | −12 |
| Beginner: games ended before half time | 17.1% | 11.8% | 6.9% |
| Slow (500 ms) planner vs instant random bot, advanced | 55% | 60% | **20%** |
| Slow (500 ms) planner vs instant random bot, beginner | 78% | 93% | **23%** |

Findings:

- Games last longer and are decided later: far fewer end by dominance before half time, and comebacks rise a
  little. The slow early plateaus give room; the late ones decide.
- The fast late plateaus are a reflex race. At 60–100 ms per square a 500 ms reactor misses most junctions and
  loses to a bot that turns at random but instantly. Against human players this means slow reactors will feel the
  end of a game as chaotic, which matches the intended "Tetris" pressure but is the clearest risk of the curve.
- On advanced boards judgement pays more than under any earlier speed rule (+223 Elo at equal reflexes); on
  beginner boards it makes no measurable difference.
- Caveats: bots do not tire or panic and their latency does not grow with speed; the web default is a one-minute
  game (6 s plateaus), which these runs did not cover. Hands-on play decides.
