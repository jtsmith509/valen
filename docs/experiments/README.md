# Experiments

Designer simulation results (spec 37). Each experiment is reproducible from the command listed.

| Date | Experiment | Summary |
| --- | --- | --- |
| 2026-12-09 | [Territory weakness](2026-12-territory-weakness.md) | Open trails (a cut trail goes neutral) cut the reflex edge from 759 to 89 Elo on advanced boards and triple comebacks while keeping skill meaningful; revert/steal trails make one cut decisive; instant supply lines break the game; enclosure adds little. Leading candidate: open trails. |
| 2026-12-09 | [Speed sweep](2026-12-speed-sweep.md) | 160–200 ms per square barely dent the reflex edge; it collapses only at 240 ms. Slower pieces with the two-turn queue remove it on every board and with latency jitter. A speed ramp by plateau brings the reflex race back. |
| 2026-12-08 | [Decision density](2026-12-decision-density.md) | Slower pieces (240 ms per square) cut the human-range reflex edge from 798 to 80 Elo while keeping planning value; a two-turn queue helps on simpler boards; a grace pause does not help (it backfires with fixed latency). Leading candidate, not yet adopted. |
| 2026-12-08 | [Junction rule](2026-12-junction-rule.md) | Keep-straight junctions reduce the reflex edge only modestly and dilute route skill; not adopted. The snowball from any speed edge is the core issue. |
| 2026-12-08 | [Skill vs speed](2026-12-skill-vs-speed.md) | One-panel Arcade rewards anticipation and route choice, but any reaction-time gap at junctions is decisive between otherwise equal players. |
| 2026-12-08 | [Anti-snowball rules](2026-12-anti-snowball.md) | Fortify, shields and slower raids trim small speed edges between fast players but not the 140 ms human-range edge, and some flatten planning; not adopted. Decision density looks like the cause. |
