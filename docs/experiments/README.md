# Experiments

Designer simulation results (spec 37). Each experiment is reproducible from the command listed.

| Date | Experiment | Summary |
| --- | --- | --- |
| 2026-12-09 | [Speeding up all game](2026-12-blitz-ramp.md) | A ramp from 180 to 60 ms per square (`micro-blitz`, with the two-turn queue) brings the reflex race back: the faster bot wins every game on advanced boards and planning value disappears. |
| 2026-12-09 | [Fast speed ramp](2026-12-fast-ramp.md) | A ramp from 200 ms to full speed (120 ms) brings the full reflex race back; with the two-turn queue (`micro-rushqueue`) the edge drops to 120 / 301 Elo (beginner / advanced) and planning value is the highest tested. |
| 2026-12-09 | [Slower pieces + neutral enclosure](2026-12-slow-enclose.md) | Building on the rules that played best by hand. With the two-turn queue, adding neutral enclosure keeps the reflex edge low (70 Elo on advanced boards) and keeps planning value; without the queue, enclosure brings part of the reflex race back (269 → 512). Leading candidate: `micro-slowqueue-enclose`. |
| 2026-12-09 | [Territory weakness](2026-12-territory-weakness.md) | Revised after full review 3 (corrected AI forecasts): supply to home or piece cuts the reflex edge from 759 to 127 Elo on advanced boards (−12 on beginner) and nearly triples comebacks while keeping judgement and route sense; open trails help less (203); revert/steal trails make one cut decisive; instant supply leaves many draws and delayed supply barely helps; enclosure adds little. Leading candidate: supply to home or piece. |
| 2026-12-09 | [Speed sweep](2026-12-speed-sweep.md) | 160–200 ms per square barely dent the reflex edge; it collapses only at 240 ms. Slower pieces with the two-turn queue reduce it further, most clearly on advanced boards and also with matched-mean jitter (follow-up after full review 3), though not everywhere. A speed ramp by plateau brings the reflex race back. |
| 2026-12-08 | [Decision density](2026-12-decision-density.md) | Slower pieces (240 ms per square) cut the human-range reflex edge from 798 to 80 Elo while keeping planning value; a two-turn queue helps on simpler boards; a grace pause does not help (it backfires with fixed latency). Leading candidate, not yet adopted. |
| 2026-12-08 | [Junction rule](2026-12-junction-rule.md) | Keep-straight junctions reduce the reflex edge only modestly and dilute route skill; not adopted. The snowball from any speed edge is the core issue. |
| 2026-12-08 | [Skill vs speed](2026-12-skill-vs-speed.md) | One-panel Arcade rewards anticipation and route choice, but any reaction-time gap at junctions is decisive between otherwise equal players. |
| 2026-12-08 | [Anti-snowball rules](2026-12-anti-snowball.md) | Fortify, shields and slower raids trim small speed edges between fast players but not the 140 ms human-range edge, and some flatten planning; not adopted. Decision density looks like the cause. |
