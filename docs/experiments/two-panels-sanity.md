# Two panels: sanity (raw tables)

Command: `pnpm sim:duo sanity 100`. See [the report](2026-12-two-panels.md).

part sanity: 100 seeds x 2 sides per row, board styles mixed, 1-minute games (7 s)

| Setup | A | B | A's score [95% CI] | Mean square margin | Time stopped A / B | Junction stops per min A / B | Focus switches A |
|---|---|---|---|---|---|---|---|
| two 8x8 panels | club | club, watches one panel | 80% [73%–87%] | +7.7 | 60% / 63% | 96.6 / 86.7 | 56 |
| two 8x8 panels | club, 100 ms switch | club, 400 ms switch | 99% [97%–100%] | +38.4 | 54% / 64% | 106.1 / 84.4 | 63 |
| two 8x8 panels | club, unlimited attention | club | 100% [97%–100%] | +102.1 | 24% / 56% | 166.3 / 94.5 | 0 |
| two 8x8 panels | club | club | 48% [38%–56%] | -1.6 | 58% / 58% | 99.0 / 98.2 | 56 |
| two 8x8 panels, 2x slower | club | club, watches one panel | 99% [96%–100%] | +25.5 | 33% / 54% | 59.2 / 30.9 | 59 |
| two 8x8 panels, 2x slower | club, 100 ms switch | club, 400 ms switch | 95% [91%–99%] | +29.1 | 27% / 39% | 60.6 / 54.1 | 66 |
| two 8x8 panels, 2x slower | club, unlimited attention | club | 100% [97%–100%] | +68.8 | 8% / 32% | 64.3 / 58.3 | 0 |
| two 8x8 panels, 2x slower | club | club | 50% [40%–59%] | -2.1 | 31% / 31% | 59.2 / 59.0 | 60 |
