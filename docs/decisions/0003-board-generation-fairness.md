# 0003: Board fairness through 180° rotational symmetry

- **Status:** accepted (2026-12-08)
- **Decision:** The generator opens grid edges in pairs with their 180° images, so the whole network and both
  start squares are symmetric. Beginner and advanced boards start from a symmetric depth-first carve (long
  corridors); expert boards from symmetric randomized Kruskal (branchier). Extra loops are added by complexity,
  dead ends are removed ("braiding"), and boards must pass validation (connectivity, reciprocity, symmetry,
  no dead ends, bridge fraction limit, start distance ≥ 6). Failed candidates are retried with derived seeds,
  so output stays a pure function of the seed.
- **Open:** whether symmetric boards still give a spawn-side bias in practice (to be measured in Milestone 2).
