# Two panels: speed (raw tables)

Command: `pnpm sim:duo speed 100`. See [the report](2026-12-two-panels.md).

part speed: 100 seeds x 2 sides per row, board styles mixed, 1-minute games (13 s)

| Setup | A | B | A's score [95% CI] | Mean square margin | Time stopped A / B | Junction stops per min A / B | Focus switches A |
|---|---|---|---|---|---|---|---|
| two 8x8 panels, 1x slower | club | club | 61% [52%–70%] | +2.5 | 63% / 62% | 88.3 / 88.1 | 62 |
| two 8x8 panels, 1x slower | club, 80 ms reactions | club, 160 ms reactions | 100% [97%–100%] | +59.5 | 35% / 48% | 109.3 / 106.3 | 132 |
| two 8x8 panels, 1x slower, two-turn queue | club | club | 55% [45%–64%] | +2.9 | 62% / 62% | 87.8 / 87.8 | 63 |
| two 8x8 panels, 1x slower, two-turn queue | club, 80 ms reactions | club, 160 ms reactions | 98% [95%–100%] | +57.1 | 34% / 48% | 105.9 / 104.5 | 143 |
| two 8x8 panels, 1.5x slower | club | club | 54% [44%–63%] | +2.3 | 45% / 45% | 71.2 / 70.3 | 64 |
| two 8x8 panels, 1.5x slower | club, 80 ms reactions | club, 160 ms reactions | 100% [97%–100%] | +38.7 | 20% / 31% | 71.9 / 74.8 | 120 |
| two 8x8 panels, 2x slower | club | club | 52% [42%–62%] | +0.5 | 35% / 35% | 56.6 / 56.3 | 63 |
| two 8x8 panels, 2x slower | club, 80 ms reactions | club, 160 ms reactions | 91% [85%–96%] | +28.8 | 13% / 22% | 49.0 / 56.1 | 108 |
| two 8x8 panels, 2x slower, two-turn queue | club | club | 56% [47%–67%] | +1.8 | 34% / 34% | 53.8 / 54.9 | 69 |
| two 8x8 panels, 2x slower, two-turn queue | club, 80 ms reactions | club, 160 ms reactions | 94% [89%–98%] | +32.8 | 12% / 21% | 41.9 / 51.4 | 125 |
| two 6x6 panels, 1x slower | club | club | 47% [38%–57%] | -1.1 | 65% / 65% | 88.0 / 88.0 | 62 |
| two 6x6 panels, 1x slower | club, 80 ms reactions | club, 160 ms reactions | 100% [97%–100%] | +42.0 | 38% / 51% | 111.0 / 106.1 | 134 |
| two 6x6 panels, 1.5x slower | club | club | 64% [55%–73%] | +1.7 | 48% / 48% | 71.3 / 71.3 | 65 |
| two 6x6 panels, 1.5x slower | club, 80 ms reactions | club, 160 ms reactions | 99% [98%–100%] | +31.1 | 22% / 33% | 72.9 / 75.8 | 125 |
| two 6x6 panels, 2x slower | club | club | 48% [38%–57%] | -1.1 | 38% / 37% | 57.4 / 58.0 | 64 |
| two 6x6 panels, 2x slower | club, 80 ms reactions | club, 160 ms reactions | 97% [93%–100%] | +26.8 | 15% / 24% | 50.6 / 57.5 | 114 |

Time stopped by plateau (both players, club vs club):

| Setup | P1 | P2 | P3 | P4 | P5 | P6 | P7 | P8 | P9 | P10 |
|---|---|---|---|---|---|---|---|---|---|---|
| two 8x8 panels, 1x slower | 31% | 40% | 48% | 54% | 63% | 68% | 72% | 78% | 83% | 88% |
| two 8x8 panels, 1x slower, two-turn queue | 31% | 39% | 48% | 55% | 63% | 67% | 72% | 78% | 82% | 88% |
| two 8x8 panels, 1.5x slower | 17% | 16% | 23% | 36% | 44% | 47% | 55% | 62% | 73% | 78% |
| two 8x8 panels, 2x slower | 14% | 7% | 14% | 20% | 28% | 36% | 43% | 52% | 61% | 71% |
| two 8x8 panels, 2x slower, two-turn queue | 14% | 5% | 11% | 19% | 28% | 35% | 43% | 51% | 63% | 72% |
| two 6x6 panels, 1x slower | 36% | 45% | 51% | 58% | 65% | 70% | 74% | 80% | 84% | 89% |
| two 6x6 panels, 1.5x slower | 19% | 19% | 25% | 37% | 47% | 51% | 58% | 65% | 75% | 80% |
| two 6x6 panels, 2x slower | 15% | 11% | 14% | 20% | 31% | 40% | 48% | 56% | 65% | 74% |
