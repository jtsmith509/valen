/**
 * Turn-by-turn play for outside agents (docs/agents/play-valen.md). The game lives in a JSON file.
 *
 *   pnpm agent new game.json [--rules=micro-trail@0.1.0] [--opponent=novice] [--seed=7] [--board=advanced] [--time=120|none]
 *                            [--live=10]   (live: the clock runs while you think, 10x slower than real time)
 *   pnpm agent show game.json
 *   pnpm agent move game.json <n|e|s|w|stop|wait [ticks]|resign>
 *
 * When the match is over, game.replay.json holds it as an engine replay (board topology, both sides' commands).
 */
import { readFileSync, writeFileSync } from "node:fs";
import type { BoardComplexity, Direction } from "@valen/engine";
import {
  type AgentGame,
  act,
  agentReplay,
  currentState,
  DIR_BY_LETTER,
  describe,
  newAgentGame,
  parseAgentGame,
} from "./agent-game.js";

const [cmd, file, ...rest] = process.argv.slice(2);
const flag = (name: string) => rest.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
function fail(msg: string): never {
  console.error(msg);
  process.exit(2);
}
if (!cmd || !file) fail("usage: agent <new|show|move> <game.json> [...]");
const load = (): AgentGame => {
  try {
    return parseAgentGame(JSON.parse(readFileSync(file as string, "utf8")));
  } catch (e) {
    return fail((e as Error).message);
  }
};
const save = (g: AgentGame) => writeFileSync(file as string, `${JSON.stringify(g, null, 1)}\n`);

let game: AgentGame;
if (cmd === "new") {
  const time = flag("time");
  game = newAgentGame({
    rules: flag("rules"),
    opponent: flag("opponent"),
    seed: flag("seed") === undefined ? undefined : Number(flag("seed")),
    complexity: flag("board") as BoardComplexity | undefined,
    durationTicks: time === undefined ? undefined : time === "none" ? null : Math.round(Number(time) * 50),
    live:
      flag("live") === undefined
        ? undefined
        : { slowdown: Math.max(1, Number(flag("live")) || 10), startedAtMs: Date.now() },
  });
  save(game);
} else if (cmd === "show") {
  game = load();
} else if (cmd === "move") {
  game = load();
  const [what, n] = rest;
  const w = (what ?? "").toLowerCase();
  if (w in DIR_BY_LETTER) game = act(game, { kind: "move", dir: DIR_BY_LETTER[w] as Direction });
  else if (w === "stop") game = act(game, { kind: "stop" });
  else if (w === "resign") game = act(game, { kind: "resign" });
  else if (w === "wait") game = act(game, { kind: "wait", ticks: Math.max(1, Number(n ?? 25) || 25) });
  else fail(`unknown move "${what}": use n, e, s, w, stop, wait [ticks] or resign`);
  save(game);
} else fail(`unknown command ${cmd}`);

const state = currentState(game);
console.log(describe(game, state));
if (state.result) {
  // A finished game is also written as an engine replay with both players' commands, verifiable later.
  const replayFile = (file as string).replace(/(\.json)?$/, ".replay.json");
  writeFileSync(replayFile, `${JSON.stringify(agentReplay(game, state.tick))}\n`);
  console.log(`\nReplay (both players' commands, verifiable with the engine) written to ${replayFile}.`);
}
