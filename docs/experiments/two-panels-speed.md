# Two panels: speed (raw tables)

Command: `pnpm sim:duo speed 100`. See [the report](2026-12-two-panels.md).

part speed: 100 seeds x 2 sides per row, board styles mixed, 1-minute games (13 s)

| Setup | A | B | A's score [95% CI] | Mean square margin | Time stopped A / B | Junction stops per min A / B | Focus switches A |
|---|---|---|---|---|---|---|---|
| two 8x8 panels, 1x slower | club | club | 48% [38%–56%] | -1.6 | 58% / 58% | 99.0 / 98.2 | 56 |
| two 8x8 panels, 1x slower | club, 80 ms reactions | club, 160 ms reactions | 99% [97%–100%] | +61.3 | 31% / 44% | 110.7 / 110.5 | 122 |
| two 8x8 panels, 1x slower, two-turn queue | club | club | 50% [40%–59%] | +0.8 | 58% / 58% | 98.5 / 97.6 | 58 |
| two 8x8 panels, 1x slower, two-turn queue | club, 80 ms reactions | club, 160 ms reactions | 100% [97%–100%] | +61.3 | 30% / 44% | 102.6 / 107.7 | 128 |
| two 8x8 panels, 1.5x slower | club | club | 48% [38%–57%] | -0.8 | 41% / 41% | 75.5 / 75.3 | 60 |
| two 8x8 panels, 1.5x slower | club, 80 ms reactions | club, 160 ms reactions | 99% [97%–100%] | +41.4 | 18% / 28% | 69.3 / 76.0 | 113 |
| two 8x8 panels, 2x slower | club | club | 50% [40%–59%] | -2.1 | 31% / 31% | 59.2 / 59.0 | 60 |
| two 8x8 panels, 2x slower | club, 80 ms reactions | club, 160 ms reactions | 96% [91%–99%] | +27.4 | 12% / 20% | 45.8 / 55.3 | 104 |
| two 8x8 panels, 2x slower, two-turn queue | club | club | 55% [46%–65%] | +2.0 | 30% / 30% | 54.8 / 55.6 | 64 |
| two 8x8 panels, 2x slower, two-turn queue | club, 80 ms reactions | club, 160 ms reactions | 94% [89%–98%] | +26.8 | 10% / 18% | 34.2 / 49.1 | 112 |
| two 6x6 panels, 1x slower | club | club | 53% [44%–63%] | +0.1 | 60% / 60% | 98.5 / 98.3 | 56 |
| two 6x6 panels, 1x slower | club, 80 ms reactions | club, 160 ms reactions | 100% [99%–100%] | +42.1 | 34% / 47% | 112.6 / 110.5 | 125 |
| two 6x6 panels, 1.5x slower | club | club | 45% [36%–55%] | -1.0 | 44% / 44% | 76.3 / 75.9 | 61 |
| two 6x6 panels, 1.5x slower | club, 80 ms reactions | club, 160 ms reactions | 99% [97%–100%] | +30.7 | 20% / 31% | 71.2 / 77.2 | 119 |
| two 6x6 panels, 2x slower | club | club | 49% [39%–57%] | -0.2 | 33% / 34% | 58.1 / 59.9 | 61 |
| two 6x6 panels, 2x slower | club, 80 ms reactions | club, 160 ms reactions | 97% [93%–100%] | +24.3 | 14% / 22% | 47.4 / 57.4 | 109 |

Time stopped by plateau (both players, club vs club):

| Setup | P1 | P2 | P3 | P4 | P5 | P6 | P7 | P8 | P9 | P10 |
|---|---|---|---|---|---|---|---|---|---|---|
| two 8x8 panels, 1x slower | 28% | 36% | 41% | 51% | 55% | 62% | 67% | 74% | 79% | 85% |
| two 8x8 panels, 1x slower, two-turn queue | 28% | 35% | 43% | 50% | 57% | 62% | 67% | 73% | 79% | 85% |
| two 8x8 panels, 1.5x slower | 17% | 16% | 22% | 31% | 38% | 42% | 50% | 57% | 67% | 73% |
| two 8x8 panels, 2x slower | 14% | 8% | 14% | 19% | 21% | 31% | 37% | 46% | 56% | 67% |
| two 8x8 panels, 2x slower, two-turn queue | 13% | 4% | 11% | 18% | 20% | 29% | 37% | 45% | 56% | 67% |
| two 6x6 panels, 1x slower | 33% | 40% | 44% | 52% | 58% | 64% | 69% | 75% | 81% | 86% |
| two 6x6 panels, 1.5x slower | 19% | 19% | 23% | 33% | 41% | 44% | 54% | 60% | 69% | 76% |
| two 6x6 panels, 2x slower | 15% | 11% | 14% | 20% | 25% | 34% | 40% | 50% | 58% | 69% |
