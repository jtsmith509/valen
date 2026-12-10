/// <reference types="node" />
/**
 * Browser regressions for input and layout (review 2, findings M4, M5, L1). Builds nothing: run after
 * `pnpm build`. Starts `vite preview`, drives Chromium with Playwright and exits non-zero on failure.
 *
 * Run: pnpm e2e   (set PW_CHROMIUM to a Chromium binary to skip Playwright's own download)
 */
import { type ChildProcess, spawn } from "node:child_process";
import { exits, generateBoard } from "@valen/engine";
import { type Browser, chromium, type Page } from "playwright";

const PORT = 4317;
const BASE = `http://localhost:${PORT}/`;
const SEED = 7;

const failures: string[] = [];
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) failures.push(what);
};

async function startPreview(): Promise<ChildProcess> {
  const proc = spawn("pnpm", ["exec", "vite", "preview", "--port", String(PORT), "--strictPort"], {
    cwd: new URL("..", import.meta.url),
    stdio: "ignore",
  });
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(BASE)).ok) return proc;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  proc.kill();
  throw new Error("vite preview did not start");
}

/** The "Your moves" statistic (commands sent), read after a couple of frames so the display has caught up. */
const commands = async (page: Page) =>
  (await page.waitForTimeout(250)) ??
  Number((await page.locator(".stat", { hasText: "Your moves" }).locator(".v").textContent())?.replace(/\D/g, ""));
/** Open the Settings panel unless it is already open. */
async function openSettings(page: Page) {
  if (await page.locator(".settings-panel").isVisible()) return;
  await page.getByRole("button", { name: /Settings/ }).click();
  await page.locator(".settings-panel").waitFor({ state: "visible" });
}
async function closeSettings(page: Page) {
  if (await page.locator(".settings-panel").isVisible())
    await page.getByRole("button", { name: "Close", exact: true }).click();
}
/**
 * A settings menu by its visible name (the select sits inside a label that starts with that name). The menus live in
 * the Settings panel: each use opens it, and choosing or reading a value closes it again, as a player would.
 */
const menu = (page: Page, name: string) => {
  const select = () => page.locator(".controls label", { hasText: new RegExp(`^${name}`) }).locator("select");
  return {
    click: async () => {
      await openSettings(page);
      await select().click();
    },
    selectOption: async (value: string) => {
      await openSettings(page);
      await select().selectOption(value);
      await closeSettings(page);
    },
    inputValue: async () => {
      await openSettings(page);
      const v = await select().inputValue();
      await closeSettings(page);
      return v;
    },
    optionValues: async () => {
      await openSettings(page);
      const v = await select()
        .locator("option")
        .evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
      await closeSettings(page);
      return v;
    },
  };
};
/** Wait for the pre-match countdown (it starts on every new match) to show and then finish. */
async function afterCountdown(page: Page) {
  await page
    .locator(".overlay .count")
    .waitFor({ state: "visible", timeout: 5000 })
    .catch(() => {});
  await page.locator(".overlay .count").waitFor({ state: "detached", timeout: 10000 });
}

/** The controls plate (decision 0027): shown before the first match, fits the screen, lights up the method used. */
async function controlsPlate(newPage: Browser["newPage"]) {
  const matchUrl = `${BASE}?seed=${SEED}&board=advanced&ai=beginner&rules=micro@0.1.0`;
  const plateFits = (page: Page) =>
    page.evaluate(() => {
      const plate = document.querySelector(".plate");
      const r = plate?.getBoundingClientRect();
      return (
        !!plate &&
        !!r &&
        r.top >= 0 &&
        r.bottom <= innerHeight &&
        r.right <= innerWidth &&
        plate.scrollHeight <= plate.clientHeight + 1 &&
        (document.scrollingElement?.scrollHeight ?? 0) <= innerHeight + 1
      );
    });

  {
    const page = await newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(matchUrl);
    await page.locator(".plate").waitFor({ state: "visible" });
    check(true, "the controls plate opens before the first match");
    check(await plateFits(page), "1280x800: the controls plate fits without scrolling");
    check((await page.locator(".plate-method").count()) === 4, "the plate shows keyboard, touch, mouse and gamepad");
    check(
      (await page.locator(".plate-method").first().getAttribute("data-method")) === "keys",
      "a desktop lists the keyboard first",
    );
    check((await page.locator(".plate-method.used").count()) === 0, "nothing is highlighted before any input");
    const countBefore = await page.locator(".overlay .count").textContent();
    await page.waitForTimeout(1200);
    check(
      (await page.locator(".overlay .count").textContent()) === countBefore,
      "the countdown waits while the plate is open",
    );
    await page.keyboard.down("ArrowUp");
    check(
      (await page.locator('.plate-method[data-method="keys"]').getAttribute("class"))?.includes("used") === true,
      "an arrow key lights up the keyboard tile",
    );
    check((await page.locator(".plate kbd.lit", { hasText: "↑" }).count()) === 1, "the pressed key cap lights up");
    await page.keyboard.up("ArrowUp");
    await page.waitForTimeout(400); // the ↑ cap goes dark again
    await page.keyboard.down("a");
    check(
      (await page.locator(".plate kbd.lit").allTextContents()).join() === "A" &&
        (await page.locator('.plate-method[data-method="keys"] kbd.lit').count()) === 1,
      "A lights the keyboard A cap only, not the gamepad A",
    );
    await page.keyboard.up("a");
    await page.keyboard.press(" ");
    check(await page.locator(".plate").isVisible(), "trying Space does not close the plate");
    await page.mouse.click(640, 30);
    check(
      (await page.locator('.plate-method[data-method="mouse"]').getAttribute("class"))?.includes("used") === true,
      "a mouse press lights up the mouse or trackpad tile",
    );
    await page.getByRole("button", { name: "Play", exact: true }).click();
    check((await page.locator(".plate").count()) === 0, "Play closes the plate");
    await afterCountdown(page);
    check(true, "the match counts down and starts after the plate closes");
    await page.goto(matchUrl);
    await page.waitForTimeout(300);
    check((await page.locator(".plate").count()) === 0, "the plate does not open by itself again");
    await page.getByRole("button", { name: "Controls", exact: true }).click();
    check(await page.locator(".plate").isVisible(), "the Controls link opens the plate");
    await page.keyboard.press("Escape");
    check((await page.locator(".plate").count()) === 0, "Escape closes the plate");
    await page.close();
  }

  for (const [w, h] of [
    [393, 659],
    [320, 568],
  ] as const) {
    const page = await newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    await page.goto(matchUrl);
    await page.locator(".plate").waitFor({ state: "visible" });
    check(await plateFits(page), `${w}x${h}: the controls plate fits without scrolling`);
    check(
      (await page.locator(".plate-method").first().getAttribute("data-method")) === "touch",
      `${w}x${h}: a phone lists touch first`,
    );
    await page.locator(".plate-head").tap();
    check(
      (await page.locator('.plate-method[data-method="touch"]').getAttribute("class"))?.includes("used") === true,
      `${w}x${h}: a tap lights up the touch tile`,
    );
    const play = (await page.getByRole("button", { name: "Play", exact: true }).boundingBox())!;
    check(play.y + play.height <= h, `${w}x${h}: Play is on screen`);
    await page.getByRole("button", { name: "Play", exact: true }).click();
    const nav = (await page.locator(".topnav").boundingBox())!;
    check(nav.height < 40 && nav.x + nav.width <= w, `${w}x${h}: the top bar stays on one line`);
    await page.getByRole("button", { name: /Settings/ }).click();
    await page.getByRole("button", { name: "See all controls" }).click();
    check(await page.locator(".plate").isVisible(), `${w}x${h}: Settings opens the controls plate`);
    await page.close();
  }

  {
    // How to play links to the plate without starting a match.
    const page = await newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(`${BASE}?view=intro`);
    await page.getByRole("button", { name: "How to play →" }).click();
    await page.getByRole("button", { name: "All controls" }).click();
    check(await page.locator(".plate").isVisible(), "How to play's All controls link opens the plate");
    check(
      await page.evaluate(() => !!document.querySelector(".intro")?.closest("[inert]")),
      "How to play behind the plate takes no focus or clicks",
    );
    await page.getByRole("button", { name: "Close", exact: true }).click();
    check((await page.locator(".intro").count()) === 1, "closing it returns to How to play");
    await page.close();
  }
}

async function run(browser: Browser) {
  // The human player's start square and its exits on this board, from the engine itself.
  const board = generateBoard(SEED, { complexity: "advanced" });
  const startExits = exits(board, board.starts[0]);
  const url = (rules: string) => `${BASE}?seed=${SEED}&board=advanced&ai=beginner&rules=${rules}`;

  {
    // M4: one long straight swipe is one command, even under the two-turn queue.
    const page = await browser.newPage({ viewport: { width: 800, height: 900 }, hasTouch: true });
    await page.goto(url("micro-queue2@0.1.0"));
    await afterCountdown(page);
    const box = (await page.locator(".board-wrap").boundingBox())!;
    const horizontal = startExits.includes(2) || startExits.includes(8);
    const sign = startExits.includes(2) || startExits.includes(4) ? 1 : -1;
    const x0 = box.x + box.width / 2;
    const y0 = box.y + box.height / 2;
    await page.mouse.move(x0, y0);
    await page.mouse.down();
    for (let k = 1; k <= 12; k++)
      await page.mouse.move(horizontal ? x0 + sign * k * 20 : x0, horizontal ? y0 : y0 + sign * k * 20);
    await page.mouse.up();
    check((await commands(page)) === 1, "a long straight swipe sends one command");

    // M4: right-clicking the button pad does nothing.
    await menu(page, "Touch").selectOption("buttons");
    const before = await commands(page);
    for (const label of ["Move north", "Move east", "Move south", "Move west", "Stop"]) {
      const b = page.getByRole("button", { name: label, exact: true });
      if (await b.count()) await b.click({ button: "right" });
    }
    check((await commands(page)) === before, "right-clicks on the touch pad send no commands");
    await page.close();
  }

  {
    // Anchored swipe pad (the default touch control): hold, flick, come back to re-arm, flick again; tap stops.
    const page = await browser.newPage({ viewport: { width: 800, height: 1000 }, hasTouch: true });
    await page.goto(url("micro@0.1.0"));
    await afterCountdown(page);
    const pad = (await page.locator(".swipepad").boundingBox())!;
    const cx = pad.x + pad.width / 2;
    const cy = pad.y + pad.height / 2;
    const vec: Record<number, [number, number]> = { 1: [0, -1], 2: [1, 0], 4: [0, 1], 8: [-1, 0] };
    const first = startExits[0] as number;
    const side = first === 1 || first === 4 ? [2, 8] : [1, 4];
    const flickTo = async (d: number) => {
      const [vx, vy] = vec[d] as [number, number];
      for (const k of [10, 20, 30, 40, 50]) await page.mouse.move(cx + vx * k, cy + vy * k);
    };
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await flickTo(first);
    check((await commands(page)) === 1, "swipe pad: a held flick sends one command");
    await page.mouse.move(cx + 2, cy + 2);
    await flickTo(side[0] as number);
    await page.mouse.move(cx, cy);
    await flickTo(side[1] as number);
    await page.mouse.up();
    check((await commands(page)) === 3, "swipe pad: returning to the centre re-arms, without lifting");
    // Wait until the piece is stopped, flick it along one of its paths, then tap at once: the tap is a stop.
    await page.waitForFunction(
      () => document.querySelector("canvas.board")?.getAttribute("aria-label")?.includes("stopped"),
      null,
      { timeout: 5000 },
    );
    const text = (await page.locator("canvas.board").getAttribute("aria-label")) ?? "";
    const names: Record<string, number> = { north: 1, east: 2, south: 4, west: 8 };
    const path = names[/Paths from here: (\w+)/.exec(text)?.[1] ?? "north"] as number;
    const c0 = await commands(page);
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await flickTo(path);
    await page.mouse.up();
    await page.mouse.click(cx, cy);
    check((await commands(page)) === c0 + 2, "swipe pad: a tap stops");
    await page.close();
  }

  {
    // L1: after choosing Rules with the pointer, movement keys work straight away.
    const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
    await page.goto(url("micro@0.1.0"));
    const select = menu(page, "Rules");
    await select.click();
    await select.selectOption("micro-slow@0.1.0");
    await afterCountdown(page);
    for (const k of ["w", "d", "s", "a"]) await page.keyboard.press(k);
    check((await commands(page)) > 0, "movement keys work after choosing Rules with the pointer");
    await page.close();
  }

  {
    // Lessons (decision 0014, step by step in 0017): opening them from a link must not let the match play itself
    // in the background. The Basics wait for you; a key moves your piece; a finished step offers the next one.
    const page = await browser.newPage({ viewport: { width: 800, height: 1300 } });
    await page.goto(`${url("micro@0.1.0")}&view=lessons`);
    await page.waitForTimeout(3000);
    check((await page.locator(".coach .ask").count()) === 1, "the first step waits for your move");
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(2500);
    check((await page.locator(".coach .result.met").count()) === 1, "one key slides the piece to the star");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(300);
    check((await page.getByText("Step 2 of 6").count()) === 1, "Enter moves on to the next step");
    await page.getByRole("button", { name: "Attack and defence" }).click();
    await page.waitForTimeout(3000);
    check((await page.locator(".coach .options").count()) === 0, "the coach's numbers stay hidden until asked for");
    check(
      (await page.getByRole("button", { name: "■ Hold (Space)" }).count()) === 1,
      "a Hold button stays available for touch players with the numbers hidden",
    );
    await page.getByRole("button", { name: "Play live (L)" }).click();
    await page.waitForTimeout(300);
    check(
      (await page.getByRole("button", { name: "■ Stop (Space)" }).count()) === 1,
      "live lessons keep a Stop button for touch players",
    );
    await page.getByRole("button", { name: "Back to play" }).click();
    await page.waitForTimeout(500);
    const clock = (await page.locator(".time").textContent())?.trim();
    check(clock === "1:00", `the match did not play itself while the lessons were open (clock ${clock})`);
    await page.close();
  }
  // Lessons fit on one screen (decision 0017): no page scrolling, and the whole board is visible, on a laptop,
  // a short laptop window, a tablet and phones, for the biggest Basics board and an attack-and-defence lesson.
  for (const [w, h] of [
    [1440, 800],
    [1280, 680],
    [820, 1180],
    [390, 844],
    [375, 667],
  ] as const) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(`${url("micro@0.1.0")}&view=lessons`);
    await page.waitForTimeout(800);
    for (const target of ["6. How to win", "Attack and defence"]) {
      await page.getByRole("button", { name: target }).click();
      await page.waitForTimeout(target === "Attack and defence" ? 2500 : 600);
      const fit = await page.evaluate(() => {
        const c = document.querySelector("canvas.board")?.getBoundingClientRect();
        return {
          scroll: document.scrollingElement?.scrollHeight ?? 0,
          inner: window.innerHeight,
          top: c?.top ?? -1,
          bottom: c?.bottom ?? 1e9,
          height: c?.height ?? 0,
        };
      });
      check(
        fit.scroll <= fit.inner + 1 && fit.top >= 0 && fit.bottom <= fit.inner + 1 && fit.height >= 140,
        `${w}x${h} ${target}: fits without scrolling (page ${fit.scroll}/${fit.inner}, board ${Math.round(fit.top)}–${Math.round(fit.bottom)})`,
      );
    }
    await page.close();
  }
  // Phones (decision 0025): the lesson board is full width within the margins and stays that size. Below it the
  // coach's key lines (title, task, your turn) and the step buttons are on screen; the rest of the coach (intro,
  // the coach's numbers, Hint) opens as a sheet over the lower board and closes again.
  for (const [w, h] of [
    [393, 659],
    [375, 667],
    [390, 844],
    [320, 568],
  ] as const) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    await page.goto(`${url("micro@0.1.0")}&view=lessons`);
    await page.waitForTimeout(800);
    await page.getByRole("button", { name: "Attack and defence" }).click();
    await page.waitForTimeout(2500);
    const measure = () =>
      page.evaluate(() => {
        const c = document.querySelector("canvas.board")?.getBoundingClientRect();
        const task = document.querySelector(".coach .task")?.getBoundingClientRect();
        const b = [...document.querySelectorAll("button")]
          .find((x) => x.textContent === "Skip")
          ?.getBoundingClientRect();
        const sheet = document.querySelector(".coach-panel.open")?.getBoundingClientRect();
        return {
          scroll: document.scrollingElement?.scrollHeight ?? 0,
          inner: window.innerHeight,
          board: Math.round(c?.width ?? 0),
          boardTop: Math.round(c?.top ?? -1),
          boardBottom: Math.round(c?.bottom ?? 1e9),
          taskTop: Math.round(task?.top ?? -1),
          taskBottom: Math.round(task?.bottom ?? 1e9),
          skipBottom: Math.round(b?.bottom ?? 1e9),
          sheetTop: Math.round(sheet?.top ?? -1),
          sheetBottom: Math.round(sheet?.bottom ?? 1e9),
        };
      });
    const closed = await measure();
    check(
      closed.scroll <= closed.inner + 1 &&
        closed.board >= w - 32 &&
        closed.boardTop >= 0 &&
        closed.taskTop >= closed.boardBottom &&
        closed.taskBottom <= closed.inner &&
        closed.skipBottom <= closed.inner,
      `${w}x${h} lesson: full-width board, then the task and the buttons, all on screen (${JSON.stringify(closed)})`,
    );
    await page.getByRole("button", { name: "More from the coach" }).click();
    await page.getByRole("button", { name: "Show the coach's numbers" }).click();
    await page.getByRole("button", { name: "Hint (H)" }).click();
    await page.waitForTimeout(300);
    const open = await measure();
    check(
      (await page.locator(".coach .options").count()) === 1 &&
        open.board === closed.board &&
        open.sheetTop > open.boardTop &&
        open.sheetBottom <= open.inner + 1 &&
        open.scroll <= open.inner + 1,
      `${w}x${h} lesson: the coach sheet opens over the lower board without shrinking it (${JSON.stringify(open)})`,
    );
    await page.getByRole("button", { name: "Close", exact: true }).click();
    check((await page.locator(".coach-panel.open").count()) === 0, `${w}x${h} lesson: Close puts the sheet away`);
    await page.close();
  }

  {
    // Time limit: the menu sets the clock, the longest game is 60 minutes, and the URL keeps the choice.
    const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
    await page.goto(url("micro@0.1.0"));
    check((await page.locator(".time").textContent())?.trim() === "1:00", "default time limit is 1 minute");
    await menu(page, "Time").selectOption("300");
    await page.waitForTimeout(250);
    check((await page.locator(".time").textContent())?.trim() === "5:00", "choosing 5 min sets the clock to 5:00");
    check(page.url().includes("time=300"), "the chosen time limit is kept in the URL");
    check(
      !(await menu(page, "Time").optionValues()).includes("none"),
      "the Time menu has no No limit (60 minutes is the longest)",
    );
    await menu(page, "Time").selectOption("3600");
    await page.waitForTimeout(250);
    check((await page.locator(".time").textContent())?.trim() === "60:00", "choosing 60 min sets the clock to 60:00");
    check(!new URL(page.url()).searchParams.has("seed"), "the address keeps settings but not the board");
    await page.reload();
    check((await menu(page, "Time").inputValue()) === "3600", "60 min survives a reload (not reset to the default)");
    await page.goto(`${url("micro@0.1.0")}&time=none`);
    check((await menu(page, "Time").inputValue()) === "3600", "an old No limit link opens a 60-minute game");
    await page.close();
  }

  {
    // A random board every time (decision 0019): reload, New board and Play deal new seeds; Same board again keeps it.
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const boardNo = async () => {
      await openSettings(page);
      const text = (await page.locator(".settings-panel .seed").textContent()) ?? "";
      const href = (await page.locator(".settings-panel .seed a").getAttribute("href")) ?? "";
      await closeSettings(page);
      await page.waitForTimeout(150);
      return { n: Number(/#(\d+)/.exec(text)?.[1]), href };
    };
    await page.goto(`${BASE}?board=advanced`);
    const first = await boardNo();
    check(Number.isInteger(first.n), "Settings shows the random board's number");
    check(first.href.includes(`seed=${first.n}`), "Settings links to this exact board");
    await page.reload();
    const second = await boardNo();
    check(second.n !== first.n, "reloading the page deals a new random board");
    await page.keyboard.press("n");
    await page.waitForTimeout(150);
    const third = await boardNo();
    check(third.n !== second.n, "New board (N) deals a new random board");
    await page.keyboard.press("r");
    await page.waitForTimeout(150);
    check((await boardNo()).n === third.n, "Same board again (R) keeps the board");
    await page.goto(`${BASE}${first.href}`);
    check((await boardNo()).n === first.n, "the board link replays that exact board");
    check(!new URL(page.url()).searchParams.has("seed"), "a board link leaves no seed in the address once opened");
    await page.reload();
    check((await boardNo()).n !== first.n, "reloading after a board link deals a new random board");
    await page.close();
  }

  {
    // Decision 0014: every opponent defaults to the slow-start ramp; the menu offers three rulesets.
    const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
    const rules = menu(page, "Rules");
    await page.goto(`${BASE}?seed=${SEED}&board=advanced&ai=novice`);
    check(
      (await rules.inputValue()) === "micro-ramp-fortify@0.1.0",
      "Novice opponent defaults to the ramp with fortify",
    );
    check(
      JSON.stringify(await rules.optionValues()) ===
        JSON.stringify(["micro-ramp-fortify@0.1.0", "micro-ramp@0.3.0", "micro@0.1.0", "micro-slow@0.1.0"]),
      "the Rules menu offers the ramp with fortify, the ramp, standard and slower pieces",
    );
    await menu(page, "Opponent").selectOption("expert");
    await page.waitForTimeout(250);
    check((await rules.inputValue()) === "micro-ramp-fortify@0.1.0", "Expert opponent uses the same rules");
    await rules.selectOption("micro-slow@0.1.0");
    await menu(page, "Opponent").selectOption("beginner");
    await page.waitForTimeout(250);
    check(
      (await rules.inputValue()) === "micro-slow@0.1.0",
      "rules the player chose are kept when the opponent changes",
    );
    // A link to a ruleset the menu no longer offers still opens it.
    await page.goto(`${BASE}?seed=${SEED}&board=advanced&ai=novice&rules=micro-trail@0.1.0`);
    check((await rules.inputValue()) === "micro-trail@0.1.0", "a link to a hidden ruleset still opens it");
    // An explicit choice that equals some opponent's default is still a choice (Codex review, PR 9).
    await page.goto(`${BASE}?seed=${SEED}&board=advanced&ai=novice`);
    await rules.selectOption("micro@0.1.0");
    for (const ai of ["expert", "novice"]) {
      await menu(page, "Opponent").selectOption(ai);
      await page.waitForTimeout(250);
    }
    check((await rules.inputValue()) === "micro@0.1.0", "a chosen standard ruleset survives Novice, Expert, Novice");
    await page.reload();
    check((await rules.inputValue()) === "micro@0.1.0", "a chosen ruleset is kept in the link across a reload");
    await page.close();
  }

  {
    // Review addendum: holding Enter on the focused Pause button pauses once; repeats do not resume.
    const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
    await page.goto(url("micro@0.1.0"));
    await afterCountdown(page);
    const pause = page.locator(".actions button", { hasText: /^(Pause|Resume)$/ });
    await pause.focus();
    await page.keyboard.down("Enter");
    for (let k = 0; k < 5; k++) await page.keyboard.down("Enter"); // operating-system repeats
    await page.keyboard.up("Enter");
    await page.waitForTimeout(100);
    check((await pause.textContent())?.trim() === "Resume", "holding Enter on Pause pauses once (repeats ignored)");

    // Review addendum: Reduce effects follows a live system change until the player sets it.
    await openSettings(page);
    const box = page.locator(".controls label", { hasText: /^Reduce effects/ }).locator("input");
    check(!(await box.isChecked()), "Reduce effects starts off without the system preference");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(100);
    check(await box.isChecked(), "Reduce effects follows a live switch to the system preference");
    await box.uncheck();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(100);
    check(!(await box.isChecked()), "the player's own choice overrides later system changes");
    await page.close();
  }

  {
    // Review 3, L1: a withdrawn ruleset in a link is not an explicit choice of standard rules.
    const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
    await page.goto(`${BASE}?seed=${SEED}&board=advanced&ai=novice&rules=micro-grace@0.1.0`);
    const rules = menu(page, "Rules");
    check((await page.locator(".lag", { hasText: "withdrawn" }).count()) === 1, "a withdrawn link says why");
    check(
      (await rules.inputValue()) === "micro-ramp-fortify@0.1.0",
      "a withdrawn link falls back to the default rules",
    );
    await menu(page, "Opponent").selectOption("expert");
    await page.waitForTimeout(250);
    check(
      (await rules.inputValue()) === "micro-ramp-fortify@0.1.0",
      "after a withdrawn link, the rules stay on the default",
    );
    // The footer describes the actual time limit.
    await menu(page, "Time").selectOption("3600");
    await page.waitForTimeout(250);
    const help = (await page.locator("footer.help").textContent()) ?? "";
    check(help.includes("60 minutes") && !help.includes("two minutes"), "the help text follows the time limit");
    await page.close();
  }

  {
    // How to play: a first visit without a match link opens it; its boards animate; Play starts a match, and
    // later visits go straight to the game.
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(BASE);
    check((await page.locator(".intro.overview").count()) === 1, "a first visit opens How to play, page 1");
    check((await page.locator(".overview-panel svg").count()) === 1, "page 1 shows the board diagram");
    check((await page.locator(".overview-panel canvas").count()) === 1, "page 1 shows the match animation");
    const fits1 = await page.evaluate(
      () => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth,
    );
    check(fits1, "How to play page 1 fits a 1280x800 screen without scrolling");
    await page.getByRole("button", { name: "How to play →" }).click();
    check((await page.locator(".intro-step canvas").count()) === 5, "page 2 shows five steps");
    await page.getByRole("button", { name: "← Back" }).click();
    check((await page.locator(".intro.overview").count()) === 1, "Back returns to page 1");
    await page.getByRole("button", { name: "How to play →" }).click();
    // Each loop fades in from transparent, so wait (up to 3 s) for every board to show pixels.
    const drawn = await page
      .waitForFunction(
        () =>
          [...document.querySelectorAll<HTMLCanvasElement>(".intro-step canvas")].every((c) => {
            const d = c.getContext("2d")?.getImageData(0, 0, c.width, c.height).data;
            return !!d && d.some((v, i) => i % 4 === 3 && v > 0);
          }),
        undefined,
        { timeout: 3000 },
      )
      .then(() => true)
      .catch(() => false);
    check(drawn, "every step's board is drawn");
    await page.getByRole("button", { name: "Play", exact: true }).first().click();
    check((await page.locator("canvas.board").count()) === 1, "Play opens the game");
    check((await page.locator(".overlay .count").count()) === 1, "Play starts with a fresh countdown");
    await page.goto(BASE);
    check((await page.locator(".intro").count()) === 1, "How to play opens again on the next visit");
    const fits = await page.evaluate(
      () => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth,
    );
    check(fits, "How to play fits a 1280x800 screen without scrolling");
    await page.getByLabel("Don't show this again").check();
    await page.goto(BASE);
    check(
      (await page.locator(".intro").count()) === 0,
      "after Don't show this again, a visit goes straight to the game",
    );
    await page.getByRole("button", { name: "How to play" }).click();
    check((await page.locator(".intro").count()) === 1, "How to play opens from the game");
    await page.close();
  }

  {
    // Play-test (Codex, 2026-12-09): reopening How to play during a match and pressing its button goes back to the
    // same match, paused, instead of dealing a new board. How to play gives the chosen game length.
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(url("micro@0.1.0"));
    await afterCountdown(page);
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(1500);
    const before = await page.locator(".time").textContent();
    await page.getByRole("button", { name: "How to play" }).click();
    const back = page.getByRole("button", { name: "Back to the match" });
    check((await back.count()) === 1, "How to play offers Back to the match while a match is under way");
    await back.click();
    // The clock can tick once between reading it and the click that pauses the match; a new match would read 1:00.
    const secs = (t: string | null) => {
      const [m, sec] = (t ?? "").split(":").map(Number);
      return (m ?? 0) * 60 + (sec ?? 0);
    };
    const after = await page.locator(".time").textContent();
    const kept = secs(before) - secs(after);
    check(kept === 0 || kept === 1, `the match is kept (clock ${before}, then ${after})`);
    check((await page.locator(".overlay .title", { hasText: "Paused" }).count()) === 1, "the match waits, paused");
    await menu(page, "Time").selectOption("3600");
    await page.getByRole("button", { name: "How to play" }).click();
    await page.getByRole("button", { name: "How to play →" }).click();
    const intro = (await page.locator(".intro").textContent()) ?? "";
    check(intro.includes("Each match lasts 60 minutes"), "How to play gives the 60-minute length");
    await page.close();
  }

  // Play-test (Codex, 2026-12-09): with a mouse and the button pad, New board / Restart / Pause / Resign stay on
  // screen without scrolling.
  for (const [w, h] of [
    [1280, 900],
    [1280, 720],
    [1024, 768],
  ] as const) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.addInitScript(() => window.localStorage.setItem("valen.touchpad", "on"));
    await page.goto(url("micro@0.1.0"));
    const pad = await page.locator(".dpad").count();
    const actions = (await page.locator(".actions").boundingBox())!;
    check(
      pad === 1 && actions.y + actions.height <= h,
      `${w}x${h} button pad: the match buttons stay on screen (bottom at ${actions.y + actions.height})`,
    );
    await page.close();
  }

  {
    // Settings: one button opens the menus, the match waits while they are open, Escape closes them and resumes.
    const page = await browser.newPage({ viewport: { width: 1408, height: 815 } });
    await page.goto(url("micro@0.1.0"));
    await afterCountdown(page);
    await page.getByRole("button", { name: /Settings/ }).click();
    check(await page.getByRole("dialog", { name: "Settings" }).isVisible(), "the Settings button opens the settings");
    const t1 = await page.locator(".time").textContent();
    await page.waitForTimeout(1200);
    check((await page.locator(".time").textContent()) === t1, "the match waits while the settings are open");
    await page.keyboard.press("Escape");
    check((await page.locator(".settings-panel").count()) === 0, "Escape closes the settings");
    check((await page.locator(".actions button", { hasText: "Pause" }).count()) === 1, "closing resumes the match");
    // Codex review (PR 20): keyboard focus stays in the panel, so nothing behind it (Resign, Restart) can be used.
    await page.getByRole("button", { name: /Settings/ }).click();
    let inside = true;
    for (let k = 0; k < 12; k++) {
      await page.keyboard.press(k < 6 ? "Shift+Tab" : "Tab");
      inside &&= await page.evaluate(() => !document.activeElement?.closest(".app"));
    }
    check(inside, "keyboard focus never reaches the match behind the open Settings panel");
    await page.keyboard.press("Escape");
    // Codex review (PR 20): a match the player paused stays paused after changing Touch in Settings.
    await page.locator(".actions button", { hasText: "Pause" }).click();
    await menu(page, "Touch").selectOption("buttons");
    check(
      (await page.locator(".actions button", { hasText: "Resume" }).count()) === 1,
      "changing Touch keeps a paused match paused",
    );
    await menu(page, "Touch").selectOption("swipe");
    await page.locator(".actions button", { hasText: "Resume" }).click();
    // Desktop: the board, pad, buttons and stats fit on one screen (nothing cut off at the bottom).
    const stats = (await page.locator(".telemetry").boundingBox())!;
    check(stats.y + stats.height <= 815, `the stats fit on a 1408x815 screen (bottom at ${stats.y + stats.height})`);
    await page.close();
  }

  {
    // Match screen (design pass): the board gets most of a 1280x720 screen, the live screen shows square counts and
    // the clock without developer readouts, and a "Speed up" cue shows when the pieces get faster.
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(`${BASE}?seed=${SEED}&board=advanced&ai=beginner&time=60`);
    await afterCountdown(page);
    const board = (await page.locator("canvas.board").boundingBox())!;
    check(board.height >= 480, `1280x720: the board is at least 480 px (${board.height})`);
    // biome-ignore lint/performance/useDomNodeTextContent: the rendered text is what the player sees
    const live = await page.evaluate(() => (document.querySelector(".app.play") as HTMLElement).innerText);
    check(
      !/prototype|ms per square|Plateau|\d\.\d|traversals/i.test(live),
      "the live screen shows no rule ids, decimals, speeds or traversal counts",
    );
    const counts = await page.locator(".strip .count").allInnerTexts();
    check(
      counts.length === 2 && counts.every((c) => /^\d+\s*squares$/.test(c)),
      `the strip shows whole squares (${counts})`,
    );
    const cue = await page
      .locator(".clock-sub.cue", { hasText: "Speed up" })
      .waitFor({ state: "visible", timeout: 8000 })
      .then(() => true)
      .catch(() => false);
    check(cue, "a Speed up cue shows when the pieces get faster");
    await page.close();
  }

  {
    // How to play on a phone: one step at a time, fits without scrolling, the arrows move between steps.
    const page = await browser.newPage({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });
    await page.goto(BASE);
    const fits = await page.evaluate(
      () => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth,
    );
    check(fits, "375x667: How to play page 1 fits without scrolling");
    await page.getByRole("button", { name: "How to play →" }).click();
    const fits2 = await page.evaluate(
      () => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth,
    );
    check(fits2, "375x667: How to play page 2 fits without scrolling");
    check((await page.locator(".intro-step:not(.off)").count()) === 1, "375x667: one step at a time");
    await page.getByRole("button", { name: "Next step" }).click();
    check(
      ((await page.locator(".intro-step:not(.off) h2").textContent()) ?? "").startsWith("Steer"),
      "375x667: Next shows step 2",
    );
    const play = (await page.getByRole("button", { name: "Play", exact: true }).boundingBox())!;
    check(play.y + play.height <= 667, "375x667: Play is on screen");
    await page.close();
  }

  // The play screen fits phones and tablets without scrolling: the whole board, pad, buttons and stats are on screen,
  // with the swipe pad or the button pad, and touch screens get the countdown hint without the keyboard help.
  for (const [w, h] of [
    [393, 852],
    [393, 659],
    [375, 667],
    [320, 568],
    [820, 1180],
  ] as const) {
    for (const touch of ["swipe", "buttons"] as const) {
      const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
      await page.goto(url("micro@0.1.0"));
      if (touch === "buttons") await menu(page, "Touch").selectOption("buttons");
      // The render loop sizes the canvas on its first frame; before that it is the default 300x150.
      await page.waitForFunction(() => {
        const c = document.querySelector("canvas.board")?.getBoundingClientRect();
        return !!c && c.height > 0 && Math.abs(c.width - c.height) < 1;
      });
      await page.waitForTimeout(300);
      const fit = await page.evaluate(() => {
        // Plain calls only: a helper function here would be renamed by the TypeScript loader and fail in the page.
        const c = document.querySelector("canvas.board")?.getBoundingClientRect();
        const pad = document.querySelector(".swipepad, .dpad")?.getBoundingClientRect();
        const tel = document.querySelector(".telemetry")?.getBoundingClientRect();
        const actions = document.querySelector(".actions")?.getBoundingClientRect();
        return {
          scroll: document.scrollingElement?.scrollHeight ?? 0,
          wide: document.scrollingElement?.scrollWidth ?? 0,
          inner: innerHeight,
          board: Math.round(c?.height ?? 0),
          boardTop: Math.round(c?.top ?? -1),
          last: Math.round(
            Math.max(pad?.bottom ?? 1e9, actions?.bottom ?? 1e9, tel && tel.height > 0 ? tel.bottom : 0),
          ),
        };
      });
      check(
        fit.scroll <= fit.inner + 1 && fit.wide <= w && fit.boardTop >= 0 && fit.last <= fit.inner && fit.board >= 180,
        `${w}x${h} ${touch}: play screen fits without scrolling (${JSON.stringify(fit)})`,
      );
      if (touch === "swipe")
        check(
          (await page.locator(".overlay .hint .keys").isHidden()) &&
            ((await page.locator(".overlay .hint").textContent()) ?? "").includes("Hold and flick"),
          `${w}x${h}: the countdown hint leaves out the keyboard help on a touch screen`,
        );
      await page.close();
    }
  }

  {
    // Codex review (PR 28): where the smallest board and the controls cannot all fit (820x480 with the button pad),
    // the screen scrolls instead of clipping the bottom controls.
    const page = await browser.newPage({ viewport: { width: 820, height: 480 }, hasTouch: true, isMobile: true });
    await page.goto(url("micro@0.1.0"));
    await menu(page, "Touch").selectOption("buttons");
    const app = await page.evaluate(() => {
      const el = document.querySelector(".app.play") as HTMLElement;
      return { overflow: getComputedStyle(el).overflowY, content: el.scrollHeight, box: el.clientHeight };
    });
    check(
      app.content <= app.box || app.overflow === "auto" || app.overflow === "scroll",
      `820x480 buttons: controls below the screen can be scrolled to (${JSON.stringify(app)})`,
    );
    await page.close();
  }

  {
    // A board that comes out exactly 300 px wide on a 1x screen (the canvas's default width) is still sized square.
    const page = await browser.newPage({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });
    await page.goto(url("micro@0.1.0"));
    await page.addStyleTag({ content: "body .app.play .board-wrap { flex: none; height: 300px; }" });
    await page.waitForTimeout(400);
    const c = (await page.locator("canvas.board").boundingBox())!;
    check(c.width === 300 && c.height === 300, `a 300 px board is square (${c.width}x${c.height})`);
    await page.close();
  }

  // M5: short and narrow screens keep a playable board and no sideways scrolling.
  for (const [w, h] of [
    [480, 320],
    [320, 568],
    [375, 667],
  ] as const) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    await page.goto(url("micro-flow@0.2.0"));
    const canvas = (await page.locator("canvas.board").boundingBox())!;
    check(canvas.height >= 150, `${w}x${h}: board is at least 150 px tall (${canvas.height.toFixed(0)})`);
    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    check(scrollW <= w, `${w}x${h}: no horizontal overflow (${scrollW} px wide)`);
    await page.close();
  }
}

const preview = await startPreview();
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
// The controls plate opens by itself before the first match on a device. Pages from browser.newPage behave as a
// device that has already closed it; controlsPlate() uses fresh pages that have not.
const freshPage = browser.newPage.bind(browser);
browser.newPage = async (options) => {
  const page = await freshPage(options);
  await page.addInitScript(() => window.localStorage.setItem("valen.seenControls", "1"));
  return page;
};
try {
  await controlsPlate(freshPage);
  await run(browser);
} finally {
  await browser.close();
  preview.kill();
}
if (failures.length > 0) {
  console.error(`${failures.length} browser check(s) failed`);
  process.exit(1);
}
console.log("all browser checks passed");
