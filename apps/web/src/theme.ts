/** Visual identity tokens (spec 15): graphite, electric cyan, warm amber, neutral gray paths. */
export const THEME = {
  background: "#0b0e12",
  panel: "#11161c",
  panelEdge: "#1e2630",
  cellNeutral: "#151b22",
  path: "#3b4552",
  pathJunction: "#566273",
  text: "#d8e0ea",
  textDim: "#7d8a99",
  player: ["#36d6ff", "#ffb13b"] as const,
  playerSoft: ["rgba(54, 214, 255, 0.16)", "rgba(255, 177, 59, 0.16)"] as const,
  playerPath: ["rgba(54, 214, 255, 0.85)", "rgba(255, 177, 59, 0.85)"] as const,
  /** A queued turn the next junction cannot take (drawn with a cross, so it does not rely on colour alone). */
  blocked: "#ff5470",
} as const;
