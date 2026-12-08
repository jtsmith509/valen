# 0002: Fixed-timestep simulation and symmetric collision resolution

- **Status:** accepted (2026-12-08)
- **Context:** Spec 7.3 and 7.9 require deterministic simultaneous movement with no processing-order advantage,
  and ask that movement into a square being vacated be defined explicitly.
- **Decision:** 20 ms ticks; a square takes 6 ticks. Commands for a tick are applied first (each touches only its
  own piece), then movement intents are resolved from a snapshot: same-target and swap attempts fail for both;
  entering an occupied square succeeds only if the occupant successfully leaves in the same tick (followers may
  move in lockstep). Failures stop the piece without changing ownership.
- **Verification:** property test drives mirrored inputs for both players on symmetric boards and requires
  mirrored territory and positions at every tick.
