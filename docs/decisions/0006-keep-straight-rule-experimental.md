# 0006: Keep-straight junction rule stays experimental

- **Status:** accepted (2026-12-08)
- **Context:** The skill-vs-speed experiment showed that reaction speed at junction stops dominates games
  between equally skilled players. We tested a rule where pieces carry straight through junctions unless a turn
  is queued (`micro-straight@0.1.0`).
- **Decision:** Keep `micro@0.1.0` (stop at junctions) as the stable rule. Register `micro-straight@0.1.0` with
  maturity `experimental` and expose it as an opt-in toggle in the prototype. The rule is implemented through a
  `junctionDefault` field on `ArcadeRules`.
- **Why:** Keep-straight reduced the reflex advantage only modestly and cut the value of route planning and route
  sense. Latest figures (re-run after full review 2, advanced boards, score-equivalent Elo): reflex edge 798 → 524,
  planning 95 → 49, route sense 869 → 335. The first run's figures (920 → 691, 117 → 24) are superseded. See
  `docs/experiments/2026-12-junction-rule.md`.
- **Next:** test anti-snowball mechanics.
