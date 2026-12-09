import type { ArcadeState } from "@valen/engine";

/**
 * The score line under a match result. A time result under held scoring carries square-ticks held,
 * so it is shown as square-seconds; every other result carries square counts, shown as board shares.
 */
export function resultScoreText(
  s: Pick<ArcadeState, "rules" | "owner">,
  result: { counts: readonly [number, number] },
  reason: string,
): string {
  const [a, b] = result.counts;
  if (s.rules.scoring === "held" && reason === "time") {
    const secs = (n: number) => Math.round((n * s.rules.tickMs) / 1000);
    return `${secs(a)} – ${secs(b)} square-seconds held`;
  }
  const share = (n: number) => `${((100 * n) / s.owner.length).toFixed(1)}%`;
  return `${share(a)} – ${share(b)}`;
}
