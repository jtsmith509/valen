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

/** The "Your commands" statistic, read after a couple of frames so the display has caught up. */
const commands = async (page: Page) =>
  (await page.waitForTimeout(250)) ??
  Number((await page.locator(".stat", { hasText: "Your commands" }).locator(".v").textContent())?.replace(/\D/g, ""));
/** Wait for the pre-match countdown (it starts on every new match) to show and then finish. */
async function afterCountdown(page: Page) {
  await page
    .locator(".overlay .count")
    .waitFor({ state: "visible", timeout: 5000 })
    .catch(() => {});
  await page.locator(".overlay .count").waitFor({ state: "detached", timeout: 10000 });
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

    // M4: right-clicking the touch pad does nothing.
    const before = await commands(page);
    for (const label of ["Move north", "Move east", "Move south", "Move west", "Stop"]) {
      const b = page.getByRole("button", { name: label, exact: true });
      if (await b.count()) await b.click({ button: "right" });
    }
    check((await commands(page)) === before, "right-clicks on the touch pad send no commands");
    await page.close();
  }

  {
    // L1: after choosing Rules with the pointer, movement keys work straight away.
    const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
    await page.goto(url("micro@0.1.0"));
    const select = page.locator("select").nth(2);
    await select.click();
    await select.selectOption("micro-slow@0.1.0");
    await afterCountdown(page);
    for (const k of ["w", "d", "s", "a"]) await page.keyboard.press(k);
    check((await commands(page)) > 0, "movement keys work after choosing Rules with the pointer");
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
try {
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
