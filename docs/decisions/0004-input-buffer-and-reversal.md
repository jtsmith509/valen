# 0004: Input buffer semantics

- **Status:** accepted, provisional (2026-12-08)
- **Decision:** A moving piece keeps one queued direction. It is used at the next junction (or discarded there if
  not a legal exit), ignored through corridors and forced corners, and cleared on stop or collision. Pressing
  the current heading queues "straight on". Pressing the opposite direction reverses immediately.
- **Why:** The spec asks the game to reward route selection over input repetition. Immediate reversal keeps
  defensive play responsive.
- **Trade-off:** the reverse key cannot queue a turn that happens to point backwards (see known issues).
