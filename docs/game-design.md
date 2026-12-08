# VALEN

## Master Game Design, Product Specification, and Engineering Instructions

**Project:** Valen\
**Genre:** Competitive abstract strategy, real-time tactical strategy, territorial control\
**Platforms:** Desktop, web, mobile, tablet, experimental spatial displays\
**Development target:** Complete, extensible competitive gaming platform\
**Business model:** No monetization initially\
**Development environment:** Claude Code

---

# 1. Your assignment

Act as the principal game designer, software architect, senior gameplay engineer, AI engineer, UX designer, and technical lead for Valen.

Build a complete, polished, strategically deep competitive game and the surrounding competitive ecosystem described in this specification.

This is not a request for a mockup, demonstration, landing page, or superficial MVP with nonfunctional buttons.

The ultimate goal is a fully functioning game that people can learn, play, master, compete in, spectate, analyze, and organize communities around.

However, development must be incremental. Establish a genuinely enjoyable and technically correct core game before expanding into large supporting systems.

If an existing repository is available:

- Inspect the entire relevant codebase.
- Identify working systems.
- Preserve good existing implementations.
- Identify contradictions between existing behavior and this specification.
- Document significant conflicts before resolving them.
- Avoid unnecessary rewrites.

If starting from an empty repository:

- Establish the architecture described below.
- Create the core simulation and automated tests first.
- Deliver a playable game before developing the broader platform.

Maintain a working application at every major milestone.

Do not attempt to implement the entire specification in one uncontrolled coding pass.

---

# 2. History and creative inspiration

Valen originated from an attempt to imagine a real, playable futuristic strategy game built around a handful of evocative ideas.

Those starting ideas were:

- Two players acting at very high speed.
- Simultaneous competitive action.
- Multiple spatial playing panels.
- Rapid finger-based controls.
- Intricate moving pathways.
- Changing territorial colors.
- Numerical scoring.
- Rapidly increasing move counters.
- Recognized competitive plateaus.
- Exceptional players capable of sustaining extremely long contests.
- Defensive strategies that could prevent an opponent from achieving victory indefinitely.
- A formal competitive culture involving masters and grandmasters.

No complete rules existed for those ideas.

Valen is an original game developed from these general concepts.

The project subsequently evolved through several design iterations:

1. A conventional turn-based abstract strategy game.
2. A three-panel territorial control game.
3. A simultaneous score-based arcade game.
4. A continuous path-sliding territorial game.
5. A miniature 8×8 adaptation for small electronic devices.
6. A potential spatial version using glasses-free light-field displays.
7. Experimental finger-based and optical hand-tracking control systems.
8. A complete competitive ecosystem inspired by chess and organized sports.

The resulting design should preserve the intellectual challenge, rapid tactical decision-making, visual spectacle, and competitive culture of the original inspiration without depending on third-party intellectual property.

---

# 3. Intellectual property and branding

The public-facing product name is **Valen**.

This name is provisional from a legal-clearance perspective. Do not claim that it has been legally cleared.

Create an original product identity.

Do not reproduce third-party:

- Fictional game names.
- Character names.
- Television or film imagery.
- Recognizable interface layouts.
- Logos.
- Prop designs.
- Proprietary sounds.
- Fictional organizations.
- Copyrighted audiovisual assets.
- Marketing language implying affiliation or authorization.

Do not market Valen publicly as a recreation of any existing game or fictional property.

Creative influences are not documented in this public repository and must not appear in distributed public assets.

Perform a preliminary intellectual-property hygiene audit before any public release.

Include:

- Trademark screening of Valen.
- Existing game and software names.
- Dependency licenses.
- Font licenses.
- Audio and artwork provenance.
- Public-facing marketing copy.
- Third-party assets.
- Potentially problematic visual similarities.

Document limitations and unresolved risks. Do not treat automated screening as legal clearance.

Centralize product branding so the application can be renamed without extensive refactoring.

Suggested tagline:

**Master the field.**

---

# 4. Product vision

Valen should be an intellectually demanding but immediately understandable competitive strategy game.

The fundamental experience is:

- Analyze a spatial position.
- Identify useful actions or routes.
- Execute decisions.
- Gain territory.
- Respond to the opponent.
- Exploit tactical opportunities.
- Protect advantageous positions.
- Establish dominance.

Valen should reward:

- Strategic foresight.
- Tactical recognition.
- Spatial reasoning.
- Adaptability.
- Efficient movement.
- Defensive intelligence.
- Competitive discipline.
- Reaction speed in real-time modes.
- Dexterity in experimental controller modes.

Valen should be easy to begin playing but exceptionally difficult to master.

A beginner should understand the basic objective in under one minute.

A serious player should be able to spend years improving.

## 4.1 Design pillars

### Accessibility

Rules should be understandable through play.

Every action should have clear visual consequences.

Beginners should not need to study an extensive rulebook before enjoying their first match.

### Strategic depth

The game must have genuinely meaningful decisions.

Avoid mechanics that merely create superficial complexity.

### Competitive integrity

Victory should primarily reflect skill.

Randomness should generate fresh positions rather than arbitrary outcomes.

### Visual identity

Valen should look distinctive, futuristic, precise, and sophisticated.

### Long-term mastery

Players should have opportunities to improve through training, puzzles, analysis, competition, ratings, titles, and organized play.

### Player respect

No predatory monetization, manipulative retention mechanics, artificial scarcity, or unnecessary grinding.

---

# 5. Product structure

Valen consists of several distinct but related rulesets.

## 5.1 Valen Standard

A traditional turn-based abstract strategy game played across three panels.

Designed for:

- Deliberate strategic thinking.
- Competitive play.
- Chess-like analysis.
- Correspondence matches.
- Accessibility for players who do not want real-time pressure.

## 5.2 Valen Arcade

A simultaneous real-time territorial strategy game.

Designed for:

- Rapid tactical decisions.
- Continuous path-based movement.
- Simultaneous scoring.
- Dexterity.
- Spectator appeal.
- Experimental physical controllers.
- Spatial displays.

Arcade should be treated as a major competitive ruleset, not merely a casual novelty.

## 5.3 Valen Micro

A compact 8×8 adaptation of Arcade designed for miniature hardware and small screens.

## 5.4 Valen Spatial

A rendering and input presentation mode for compatible 3D or light-field displays.

Spatial is not necessarily a separate ruleset.

It should support Arcade, Micro, and potentially Standard.

## 5.5 Shared services

All rulesets may share:

- Player accounts.
- Profiles.
- Match history.
- Replay infrastructure.
- Social features.
- Clubs.
- Tournaments.
- Leagues.
- Content tools.
- Analysis infrastructure.

Ratings and competitive titles must remain separate where rulesets measure materially different skills.

---

# 6. Valen Standard: core rules

The following is the initial Standard ruleset.

Treat balance values as provisional until validated.

## 6.1 Board

The board contains three independent 3×3 playing panels.

Each panel contains:

- Nine cells.
- Territorial or influence nodes.
- A control meter.
- A defined orientation where mechanically relevant.

The players are Cyan and Amber.

Each panel has a control meter ranging from −3 to +3.

- Positive values favor Cyan.
- Negative values favor Amber.
- Zero represents neutral alignment.

## 6.2 Objective

A player wins by fully aligning all three panels to their assigned color simultaneously.

## 6.3 Turn structure

Players alternate taking one legal action.

Supported actions:

- Deploy.
- Shift.
- Convert.
- Rotate, if redesigned to have meaningful mechanical consequences.

## 6.4 Deploy

Place a new influence node on an empty cell adjacent to an existing friendly node.

Adjacency may include diagonal cells according to the canonical rules configuration.

## 6.5 Shift

Move an existing friendly node to an adjacent empty cell.

## 6.6 Convert

Convert an enemy node when it is orthogonally adjacent to at least two friendly nodes.

## 6.7 Rotate

The initial design contemplated rotating an entire panel and its contents.

However, rotating a symmetrical panel without changing its relationship to external geometry may have no strategic effect.

Explicitly test this.

Do not preserve a meaningless action merely because it appeared in an earlier design.

Possible meaningful rotation mechanics include:

- Fixed external connections.
- Inter-panel gateways.
- Directional cell properties.
- Rotating path geometry without rotating all occupying pieces.
- Panel-specific directional effects.

Either implement a validated meaningful rotation mechanic or omit rotation from Standard until a satisfactory version exists.

## 6.8 Control meter resolution

Following each completed action:

- Calculate the node majority on each panel.
- Move each panel's control meter one step toward its majority owner.
- Leave tied panels unchanged.
- Clamp control meters to their permitted ranges.
- Evaluate terminal conditions.

Audit whether automatic movement of every panel after every action creates excessive snowballing or unavoidable tempo advantages.

## 6.9 Draws

Support:

- Threefold repetition.
- Configurable no-progress limit.
- Mutual draw agreement in eligible modes.
- Competition-specific draw handling.

Repetition keys must represent all state relevant to future legal outcomes, including the side to move.

The precise no-progress rule must be documented and tested.

---

# 7. Valen Arcade: core design

Arcade is the most distinctive version of Valen.

It should emphasize continuous spatial manipulation, simultaneous action, intricate paths, territorial changes, and rapid tactical decisions.

The central rule is:

**Every square a piece travels through becomes controlled by that piece's owner.**

Movement is therefore the mechanism of territorial acquisition.

Do not recreate Arcade as merely a faster version of Standard's turn-based actions.

Its underlying gameplay should be fundamentally real-time.

## 7.1 Playing field

Use three interconnected playing panels for the initial full-size Arcade design.

Recommended initial size:

- Three 8×8 panels.
- 64 squares per panel.
- 192 total squares.

Make panel dimensions configurable.

Experiment with smaller panels if three simultaneous 8×8 fields prove too difficult to read.

Each panel consists of an interconnected graph of pathways.

Each cell has:

- Coordinates.
- Panel identifier.
- Path connectivity.
- Current territorial owner.
- Occupying piece, if any.
- Optional gateway or spawn metadata.

## 7.2 Path representation

Use a compact direction-mask representation:

- North = 1.
- East = 2.
- South = 4.
- West = 8.

Support:

- Straight corridors.
- Corners.
- Three-way junctions.
- Four-way junctions.
- Dead ends.
- Inter-panel gateways.

All ordinary path connections must be reciprocal.

A four-way junction is a connected intersection unless a later ruleset explicitly introduces separate crossing layers.

## 7.3 Simultaneous movement

Both players act independently and continuously.

There are no alternating turns.

Use a deterministic fixed-timestep simulation.

Suggested initial values:

- Simulation tick: 20 milliseconds.
- Square traversal interval: 120 milliseconds.

These values are experimental and configurable.

No player should receive systematic priority because its actions happen to be processed first.

## 7.4 Assisted sliding

When the player issues a directional instruction, the selected piece moves along the connected route.

It automatically follows:

- Straight corridors.
- Forced corners.
- Other unambiguous continuations.

It stops at:

- Junctions requiring decisions.
- Occupied destinations.
- Dead ends.
- Collisions.
- Player-issued stop commands.
- Other explicit interruptions.

Support a short directional input buffer.

Do not require a separate command for every individual square.

The game should reward route selection and tactical decision-making rather than unnecessary input repetition.

## 7.5 Territorial ownership

Ownership persists after a piece leaves.

A successful traversal:

- Claims neutral territory.
- Reclaims opposing territory.
- Preserves friendly territory.

Ownership and occupancy are separate state properties.

Territory changes should be immediately visible.

## 7.6 Inter-panel movement

Investigate defined gateways connecting panels.

Requirements:

- Gateways must be visually identifiable.
- Their destinations must be predictable.
- Both players must have fair access.
- Transfers must obey occupancy and collision rules.
- Gateway movement must remain deterministic.

Inter-panel positioning should introduce meaningful strategic choices:

- Concentrating on one panel.
- Spreading control across all panels.
- Defending gateways.
- Intercepting opponents.
- Abandoning an unfavorable panel to contest another.

Do not introduce inter-panel travel until single-panel movement is validated.

## 7.7 Starting pieces

Initial prototype:

- One active piece per player.
- Symmetrical starting locations.
- Equal movement speed.

Full Arcade may support several active pieces per player through plateau progression.

Start with one piece. Add others only after confirming that basic movement and territory control are compelling.

## 7.8 Piece selection

When multiple pieces are available:

- Allow rapid cycling between pieces.
- Highlight the selected piece.
- Permit other pieces to finish their existing movement.
- Stop unattended pieces at their next decision point by default.
- Support direct selection on larger touchscreens.
- Support independent finger assignment experimentally.

## 7.9 Collision resolution

Use movement intents evaluated from a shared beginning-of-tick snapshot.

Initial rules:

- A piece cannot enter an occupied square.
- Simultaneous attempts to enter the same empty square fail for both.
- Simultaneous position swaps fail for both.
- Failed movements do not change ownership.
- Blocked pieces stop and await input.

Define movement into a square being vacated explicitly.

Test player-swapped and mirrored scenarios to verify that neither side receives arbitrary priority.

## 7.10 Deployment

Additional pieces may be deployed only when:

- The player's current plateau permits them.
- A reserve piece is available.
- The selected spawn location is eligible.
- The spawn location is unoccupied.
- The deployment cooldown has expired.

Avoid free placement anywhere on the board.

Deployment should create tactical commitments rather than constant administrative work.

## 7.11 Entrapment and capture

Experiment with indirect removal through entrapment.

A piece is trapped when it has no legal escape because its available neighboring destinations are blocked and at least one blocking piece belongs to the opponent.

If it remains trapped continuously for a configurable duration, return it to reserve.

Initial experimental values:

- Entrapment duration: two seconds.
- Respawn cooldown: three seconds.

Safeguards:

- Self-blocking alone cannot trigger capture.
- Escape cancels the capture timer.
- Spawn trapping must not create permanent helplessness.
- Captures should be clearly communicated.
- Players must have meaningful recovery opportunities.

Keep capture behind an experimental feature flag until tested.

---

# 8. Arcade scoring

Valen Arcade should use simultaneous scoring rather than alternating score resolution.

Both players' scores can change during the same simulation tick.

## 8.1 Design problem

A purely cumulative scoring race guarantees that repeated scoring eventually ends a game.

A purely exclusive territorial score cannot produce a result in which one player has 100 and the other has 81, because exclusive territorial shares cannot sum above 100.

The desired game should support:

- Simultaneous scoring.
- Numerical results such as 100–81.
- Complete territorial dominance.
- Defensive standoffs.
- Potentially very long matches.
- Scores that communicate actual strategic progress.

Therefore, implement and compare two scoring models rather than assuming one untested model is correct.

## 8.2 Model A: Dynamic territorial control

Each player's score is:

100 × controlled cells / total cells.

Scores can increase or decrease.

Advantages:

- Immediately understandable.
- Strong comeback potential.
- Naturally supports standoffs.
- Directly connected to movement.

Disadvantage:

- Cannot independently reproduce overlapping numerical scores.

This is the preferred model for the initial Micro prototype.

## 8.3 Model B: Independent field progress

Develop an experimental independent progress score for each player.

Each player may have a score between 0 and 100.

The scores do not need to sum to 100.

A proposed approach is to derive progress from three components:

- Current territorial control.
- Spatial coverage and access.
- Sustained strategic pressure.

Scores must be bounded and capable of decreasing when progress is reversed.

Do not make score accumulation irreversible merely because a player continues moving.

A player should not be able to obtain unlimited points through repetitive cycling.

Evaluate whether maximum progress can be reached through meaningful strategic achievements while the opponent retains substantial independent progress.

Any score based partly on historical achievements must include explicit anti-farming rules.

Do not introduce arbitrary hidden scoring bonuses.

Every material score change should be explainable.

## 8.4 Terminal territorial dominance

Complete control of all cells is the theoretical objective.

However, this can be impossible while an opponent remains active on an exclusively owned square.

For the initial real-time prototype, use decisive sustained dominance instead.

Suggested starting threshold:

- At least 90% of all territory.
- Maintained for three continuous seconds.

For Micro, use 58 of 64 squares.

For full-size Arcade, calculate the required count from the total number of cells.

Make this configurable.

Once capture mechanics are validated, experiment with absolute territorial victory.

## 8.5 Timed competition

Initial defaults:

- Micro: 120 seconds.
- Full Arcade: 300 seconds.

At expiration, resolve the match according to the configured scoring rules.

If scores are tied, the match is a draw unless the competition rules provide a different resolution.

## 8.6 Untimed exhibition

Support an untimed mode capable of sustaining very long matches.

Do not automatically terminate such matches simply because an ordinary timed competition would have ended.

Support:

- Resignation.
- Mutually agreed draws.
- Optional standoff detection.
- Configurable hard safety limits where technically necessary.

Long matches must not cause memory leaks, counter overflow, excessive storage growth, or rendering instability.

---

# 9. Plateaus

Plateaus are shared stages of match progression.

They are distinct from player ratings and titles.

The purpose of plateaus is to introduce or communicate increasing complexity and intensity.

Suggested provisional thresholds:

| Plateau | Combined successful square traversals | Maximum active pieces per player |
| ------- | ------------------------------------- | -------------------------------- |
| I       | 0–39                                  | 1                                |
| II      | 40–99                                 | 2                                |
| III     | 100–199                               | 2                                |
| IV      | 200–399                               | 3                                |
| V       | 400–799                               | 3                                |
| VI      | 800–1,599                             | 4                                |
| VII     | 1,600–3,199                           | 4                                |
| VIII    | 3,200+                                | 4                                |

Both players unlock plateau capabilities simultaneously.

Do not give one player an extra piece solely because that player issued inputs faster.

For the first prototype, plateaus should be telemetry and presentation only.

Introduce actual deployment unlocks later.

Possible plateau effects:

- Additional available pieces.
- Increased visual intensity.
- Richer telemetry.
- More complex tactical options.
- Optional gateway activation in experimental variants.

Avoid automatic scoring multipliers or speed advantages that create unfair snowballing.

Separate traversal counts from directional command counts.

Display both where useful.

---

# 10. Procedural board generation

Arcade and Micro should support procedurally generated path networks.

Randomness must create tactical variety, not unfairness.

## 10.1 Required constraints

Every competitive board must:

- Be fully connected.
- Have reciprocal path connections.
- Contain no inaccessible territory.
- Have equivalent starting conditions.
- Be reproducible from a numeric seed.
- Provide multiple viable routes.
- Avoid excessive bottlenecks.
- Avoid unavoidable spawn traps.
- Pass automated validation.

Use 180-degree rotational symmetry or another explicitly validated fairness model.

For three-panel layouts, verify symmetry across the entire combined field, including gateways.

## 10.2 Difficulty through topology

Beginner boards:

- Long corridors.
- Few junctions.
- Predictable routes.
- Limited bottlenecks.

Advanced boards:

- More junctions.
- Multiple alternative routes.
- Greater interception opportunities.
- More complicated positional choices.

Expert boards:

- Dense strategic networks.
- Frequent junction decisions.
- Complex gateway relationships.
- Greater opportunities for route planning and blocking.

Complexity and AI strength must be independently configurable.

## 10.3 Board pools

Support:

- Fixed tutorial boards.
- Procedural casual boards.
- Daily seeded boards.
- Curated ranked boards.
- Experimental boards.
- Event-specific boards.

Do not allow unvalidated procedural boards in official ranked competition.

Store the actual generated topology as well as the seed and generator version for historical replay compatibility.

---

# 11. Valen Micro

Micro is a separate compact ruleset derived from Arcade.

Target physical display:

- Approximately 1.25 × 1.25 inches.
- One 8×8 grid.

Initial implementation:

- One piece per player.
- Connected paths.
- Assisted sliding.
- Simultaneous movement.
- Dynamic territory scoring.
- 58-square victory threshold maintained for three seconds.
- 120-second timed matches.
- AI opponent.
- Procedural generation.
- Minimal telemetry.

Do not shrink the full three-panel interface onto the miniature display.

Design specifically for the physical constraints.

Use broad swipes, directional buttons, joystick input, or external controllers.

Avoid precise tapping of individual four-millimeter cells.

Support a platform-independent engine and hardware adapters.

Possible future hardware includes ESP32-based miniature devices.

Do not assume particular hardware capabilities without verification.

---

# 12. Controls and interaction

Create a hardware-independent input architecture.

Normalized gameplay commands should include:

- Directional movement.
- Stop.
- Select piece.
- Cycle piece.
- Deploy.
- Select panel.
- Inspect.
- Confirm or cancel.
- Pause when permitted.

Different input systems must use the same underlying rules.

## 12.1 Desktop

Support:

- Keyboard.
- Mouse.
- Gamepad.
- Configurable key bindings.

## 12.2 Touchscreen

Support:

- Single taps.
- Directional swipes.
- Dragging.
- Two-finger rotation where applicable.
- Two-finger inspection.
- Visible fallback controls.

Never require advanced gestures for essential functionality.

Avoid unnecessary conflicts with operating-system gestures.

## 12.3 Tablet

Provide an optimized tablet layout.

The board should remain central.

Support:

- Fast piece selection.
- Direct manipulation.
- Large touch targets.
- Assisted path tracing.
- Compact telemetry.
- Left- and right-handed layouts if practical.

## 12.4 External controllers

Support a controller protocol capable of integrating:

- Mobile phones.
- Gamepads.
- ESP32-based devices.
- Gesture wearables.
- Motion-sensing rings.
- Optical hand tracking.

Remote controllers should use authenticated player assignments and validated input commands.

Do not allow remote clients to directly mutate authoritative game state.

---

# 13. Experimental finger-based controls

One long-term creative aim is to make Valen playable through rapid independent finger movements.

Investigate:

- Individual finger tapping.
- Finger combinations.
- Finger pinches.
- Wrist movement.
- Directional hand gestures.
- Continuous optical finger tracking.
- Independent piece control by different fingers.

Potential hardware:

- TapXR.
- Tap Strap.
- Other programmable wearables.
- Existing webcams.
- Dedicated hand-tracking cameras.
- Custom sensor rings.
- Future devices.

Do not make the application dependent on any one proprietary controller.

Before implementing a specific device, verify:

- Current retail availability.
- SDK availability.
- Supported operating systems.
- Licensing.
- Actual gesture data.
- Latency.
- Ability to distinguish multiple controllers.

## 13.1 Webcam-based prototype

Investigate MediaPipe or another suitable maintained hand-tracking library.

Implement a local experimental adapter that can detect:

- Hand landmarks.
- Fingertip positions.
- Pinches.
- Finger orientation.
- Relative finger movement.
- Directional gestures.

Perform processing locally where practical.

Do not transmit or retain camera imagery unnecessarily.

## 13.2 Experimental independent finger control

Explore assigning:

- Index finger to piece one.
- Middle finger to piece two.
- Ring finger to piece three.
- Pinky finger to piece four.
- Thumb as a modifier.

This is an experimental advanced interaction system.

Do not assume humans can comfortably or accurately control four pieces independently.

Measure:

- Input accuracy.
- Reaction time.
- False activations.
- Finger occlusion.
- Fatigue.
- Tracking interruptions.
- Competitive fairness.

Provide calibration, sensitivity, dead zones, smoothing, and tracking-loss safeguards.

---

# 14. Spatial and holographic presentation

Support a separate spatial renderer capable of integration with compatible glasses-free 3D and light-field displays, including Looking Glass hardware if its current SDK supports the intended configuration.

The renderer must consume authoritative game state.

It must not implement independent game rules.

## 14.1 Spatial presentation

Potential full-size layout:

- Three floating playing panels.
- Spatial separation between panels.
- Luminous interconnected paths.
- Moving pieces suspended above panel surfaces.
- Visible gateway travel.
- Floating score indicators.
- Plateau telemetry.
- Subtle territorial energy effects.

Use actual three-dimensional geometry.

Avoid treating prerecorded holographic imagery as live gameplay.

## 14.2 Implementation

Prefer Three.js or another compatible rendering system.

Verify current official hardware documentation before selecting an SDK.

Maintain:

- Conventional 2D renderer.
- Conventional 3D preview.
- Optional spatial-display renderer.

The normal application must function without specialized hardware.

## 14.3 Hardware verification

Do not invent SDK functions, device capabilities, display calibration values, or performance results.

If the hardware is unavailable:

- Implement the conventional preview.
- Implement the integration boundary.
- Document what remains unverified.

Do not claim actual light-field output works until physically tested.

## 14.4 Autonomous exhibition

Support continuous AI-versus-AI games for use as a desktop spatial exhibit.

Include:

- Automatic rematches.
- Procedural boards.
- Configurable difficulty.
- Match statistics.
- Variable spectacle intensity.
- Pause and resume.

Test long-running memory and resource stability.

---

# 15. Visual identity

Valen should look like an elegant futuristic scientific instrument.

Use:

- Dark graphite backgrounds.
- Electric cyan.
- Warm amber.
- Neutral gray pathways.
- Crisp geometric forms.
- Luminous pieces.
- Subtle spatial depth.
- Translucent surfaces.
- Restrained energy effects.
- Clear numerical telemetry.

The board must be the visual centerpiece.

Avoid:

- Generic cyberpunk clutter.
- Excessive gradients.
- Unreadable glowing text.
- Constant particle explosions.
- Noisy esports styling.
- Unnecessary decorative panels.
- Recognizable third-party science-fiction interfaces.

## 15.1 Spectacle system

Create an original audiovisual language for:

- Territorial capture.
- Movement chains.
- Conversion.
- Collision.
- Plateau transitions.
- Inter-panel movement.
- Standoffs.
- Victory.

Potential effects:

- Harmonic ripples.
- Luminous path pulses.
- Elastic lattice distortions.
- Field-energy ribbons.
- Localized flashes.
- Alignment surges.
- Geometric phase transitions.

Visual intensity may increase during longer or more complex matches.

Never obscure legal routes or essential state.

Avoid hazardous flashing patterns.

Support reduced-motion and reduced-effects settings.

## 15.2 Audio

Use original synthetic audio.

Support:

- Movement ticks.
- Territory acquisition.
- Collision pulses.
- Plateau transitions.
- Victory and draw cues.
- Optional ambient competitive soundscape.

Avoid copyrighted audio or recognizable entertainment-property sound effects.

Support complete muting and independent volume controls.

---

# 16. Match telemetry

Display appropriate telemetry for each ruleset.

Potential metrics:

- Current score.
- Current territorial control.
- Per-panel control.
- Total successful traversals.
- Directional commands issued.
- Per-player action counts.
- Current plateau.
- Match duration.
- Actions per minute.
- Current time remaining.
- Longest movement chain.
- Standoff duration.

Do not conflate movement counts with score.

Support very large counters without overflow or formatting failures.

Make telemetry configurable for:

- Normal play.
- Compact play.
- Spectator mode.
- Broadcast mode.
- Spatial displays.
- Miniature displays.

---

# 17. Artificial intelligence architecture

Create three distinct AI roles sharing common analytical infrastructure where appropriate.

## 17.1 Opponent AI

Selects actions and competes against players.

### Standard AI

Use appropriate techniques such as:

- Minimax.
- Alpha-beta pruning.
- Iterative deepening.
- Transposition tables.
- Move ordering.
- Tactical extensions.
- Terminal-state detection.
- Repetition-aware evaluation.

Evaluate:

- Panel alignment.
- Majority stability.
- Conversion opportunities.
- Mobility.
- Positional shape.
- Tactical threats.
- Cross-panel pressure.
- Defensive resources.

Avoid treating a strategically meaningless rotation as valuable.

### Arcade and Micro AI

Use efficient real-time planning rather than blindly applying turn-based minimax.

Potential techniques:

- Graph search.
- Bounded route planning.
- Short-horizon simulation.
- Territory-value evaluation.
- Opponent-position prediction.
- Interception planning.
- Bottleneck analysis.
- Defensive coverage.

Evaluate:

- Neutral territory.
- Enemy territory.
- Route efficiency.
- Junction importance.
- Gateway control.
- Collision risk.
- Opponent movement.
- Time remaining.
- Current territorial lead.
- Capture opportunities.

AI must obey the same legal movement and timing constraints as humans.

Difficulty should vary through decision quality, planning horizon, reaction interval, and consistency rather than cheating.

## 17.2 Difficulty levels

Provide a broad range of difficulty:

- Beginner.
- Novice.
- Intermediate.
- Advanced.
- Expert.
- Master.
- Grandmaster.

Beginner AI should make understandable mistakes and provide opportunities for recovery.

Expert AI should be difficult because it makes better decisions, not because it secretly ignores movement restrictions.

## 17.3 AI personalities

Create meaningful behavioral profiles:

- Expansionist.
- Defender.
- Interceptor.
- Controller.
- Opportunist.
- Aggressor.
- Balanced.

Implement actual differences in evaluation weights and decision-making.

## 17.4 Coach AI

Coach AI explains the game.

Responsibilities:

- Legal-move explanations.
- Hints.
- Puzzle assistance.
- Tactical concepts.
- Post-game analysis.
- Missed opportunities.
- Strategic turning points.
- Alternative lines.

Explanations must be grounded in actual game state and verified engine output.

Do not fabricate tactical claims.

Disable strategic assistance during official competitive play.

Basic rule-legality assistance may remain available according to published competition policy.

## 17.5 Curator AI

Curator AI assists internal content operations.

Responsibilities:

- Identify interesting replay positions.
- Suggest puzzles.
- Identify tactical sequences.
- Estimate difficulty.
- Suggest tutorial examples.
- Suggest featured games.
- Detect representative balance problems.

Curator outputs must enter a review queue.

Do not automatically publish unverified generated content.

---

# 18. Learning and onboarding

Build a strong beginner experience.

A new player should be able to start meaningful play almost immediately.

Initial choices:

- Learn the basics.
- Play a beginner AI.
- Watch a brief example.

Teach through interaction, not lengthy mandatory text.

## 18.1 Standard tutorial

Teach:

- Deployment.
- Movement.
- Conversion.
- Panel alignment.
- Victory.

## 18.2 Arcade tutorial

Teach:

- Path connectivity.
- Assisted sliding.
- Directional decisions.
- Territorial capture.
- Reclaiming enemy territory.
- Blocking.
- Simultaneous play.
- Scoring.

Introduce multiple panels and pieces only after the player understands the basic movement mechanic.

## 18.3 Training progression

Support progressively more complex exercises:

- One panel without opposition.
- One panel against slow AI.
- One panel against normal AI.
- Three panels.
- Gateway movement.
- Multiple pieces.
- Advanced interception and trapping.

Clearly distinguish training configurations from official competitive rulesets.

---

# 19. Puzzles and challenges

Build a complete puzzle system.

Potential themes:

- Capture a specified territory.
- Find the optimal route.
- Intercept an opponent.
- Escape a trap.
- Defend a gateway.
- Recover from a losing position.
- Find a winning conversion.
- Prevent decisive alignment.
- Force a draw.
- Survive a specified interval.
- Solve a position within a move limit.

Support:

- Daily puzzles.
- Puzzle archive.
- Difficulty ratings.
- Theme filters.
- Hints.
- Solution replay.
- Multiple valid solutions.
- Personal completion history.

Validate puzzle objectives and solutions using the real engine.

Do not require a single exact input sequence when another legal sequence achieves the objective.

---

# 20. Solo progression

Build a meaningful single-player competitive career.

Support:

- Named AI opponents.
- Distinct AI playing styles.
- Progressive tiers.
- Scenario challenges.
- Qualification tests.
- AI tournaments.
- Personal performance records.
- Unlockable training content.

Do not award official human competitive Elo or lifetime titles for defeating AI opponents.

Solo accomplishments should have their own clearly identified progression system.

Avoid artificial grinding.

Progress should reflect demonstrated mastery.

---

# 21. Online multiplayer

Implement reliable server-authoritative multiplayer.

Support:

- Casual live matches.
- Ranked live matches.
- Private invitations.
- Matchmaking.
- Spectating.
- Reconnect.
- Rematches.
- Resignation.
- Draw offers where appropriate.

Standard and Arcade require different networking behavior.

## 21.1 Standard networking

Use authoritative move submission and validation.

Protect against:

- Duplicate submissions.
- Stale turns.
- Illegal actions.
- Unauthorized moves.
- Disconnected sessions.
- Replay inconsistencies.

## 21.2 Arcade networking

Use an authoritative fixed-timestep simulation.

Clients submit normalized input intents.

Support:

- Sequence numbers.
- Tick association.
- State reconciliation.
- Visual interpolation.
- Latency measurements.
- Reconnection.
- Spectator synchronization.

Do not trust arbitrary client timestamps.

Define deterministic conflict resolution.

Avoid systematic low-latency or processing-order advantages where possible.

Test under simulated latency, jitter, packet interruption, and reconnect scenarios.

## 21.3 Fair play

Implement:

- Server-authoritative rules.
- Input validation.
- Rate limiting.
- Match integrity records.
- Suspicious behavior flags.
- Rating manipulation detection.
- Competitive assistance restrictions.

Do not claim that automation or engine-assisted cheating can be eliminated entirely.

---

# 22. Correspondence play

Support asynchronous Standard matches.

Features:

- Multiple concurrent games.
- Configurable move deadlines.
- Turn notifications.
- Game history.
- Private challenges.
- Casual and separate ranked pools.
- Reconnect and resume.
- Vacation or time-extension rules if appropriate.

Arcade should not be treated as correspondence-compatible unless a specifically designed asynchronous variant exists.

---

# 23. Elo ratings

Implement a chess-inspired rating system.

Maintain independent pools for materially different modes and time controls.

Potential pools:

- Standard Classical.
- Standard Rapid.
- Standard Correspondence.
- Arcade.
- Micro.

Starting provisional rating: 1200.

Use the standard Elo expected-score formula:

E = 1 / (1 + 10^((opponent rating − player rating) / 400))

Rating update:

New rating = Old rating + K × (actual result − expected result)

Actual results:

- Win = 1.
- Draw = 0.5.
- Loss = 0.

Suggested initial K-factors:

- First 30 rated games: 40.
- Established players: 20.
- Players who reach an appropriate elite threshold: 10.

Keep K-factor policy configurable.

Track:

- Current rating.
- Peak rating.
- Provisional status.
- Games played.
- Rating history.
- Rating change.
- Rating pool.
- Rating-system version.

Prevent duplicate rating updates.

Do not count casual matches, local matches, or AI games toward human competitive ratings.

Monitor rating inflation, deflation, and population size.

Do not assume chess rating thresholds will automatically calibrate correctly for Valen.

---

# 24. Lifetime titles and degrees

Create a formal system of lifetime competitive titles inspired by chess.

Each title has three degrees.

Degree III is the entry level.

Degree I is the highest degree.

Proposed initial ladder:

| Title                | Abbreviation | Degree III | Degree II | Degree I |
| -------------------- | ------------ | ---------- | --------- | -------- |
| Candidate Master     | VCM          | 1700       | 1800      | 1900     |
| Master               | VM           | 2000       | 2050      | 2100     |
| International Master | VIM          | 2200       | 2250      | 2300     |
| Grandmaster          | VGM          | 2350       | 2400      | 2450     |

Candidate Master and Master titles may be earned through validated peak ratings and minimum established-game requirements.

International Master and Grandmaster titles additionally require norms.

Proposed norm requirements:

- Degree III: one qualifying norm.
- Degree II: two independent qualifying norms.
- Degree I: three independent qualifying norms.

Titles and degrees remain permanent after legitimate award, even if a player's rating subsequently declines.

Fraudulent awards may be revoked through an audited disciplinary process.

Display title pool or ruleset where necessary.

A Standard Grandmaster should not automatically be considered an Arcade Grandmaster.

Treat thresholds as provisional until the rating population stabilizes.

---

# 25. Norm system

Norms recognize sustained high-level competitive performance.

A norm must be earned through a qualifying performance window or official norm-eligible tournament.

Suggested initial requirements:

- At least nine completed rated games.
- At least five distinct opponents.
- No more than two games against the same opponent.
- At least seven games against established players.
- Minimum opposition-strength requirements.
- A defined maximum performance-window duration.
- No early-abort results.
- No reused qualifying games across separate norms of the same category.

Calculate performance ratings through the Elo expected-score relationship.

Solve for the rating at which expected total score equals actual total score.

Handle perfect and zero scores through documented bounded conventions.

Proposed initial performance thresholds:

- International Master norm: 2250.
- Grandmaster norm: 2400.

Require sufficiently strong opposition.

Do not allow perfect scores against weak players to become an easy route to elite titles.

Grandmaster norms may satisfy lower-level norm requirements, but the same games cannot be counted repeatedly to manufacture independent norms.

All norm awards must be:

- Server-authoritative.
- Deterministic.
- Auditable.
- Resistant to duplicate awards.
- Subject to anti-collusion safeguards.

Profiles should show:

- Norm history.
- Performance ratings.
- Qualifying competitions.
- Next title requirement.
- Current title and degree.

---

# 26. Organized competition

Create a structured ecosystem of leagues, tournaments, and events.

## 26.1 Seasons

A season is a defined competition period.

Support:

- Seasonal standings.
- Circuit points.
- Scheduled events.
- League competition.
- Championship qualification.
- Historical archives.

Ratings and lifetime titles should not reset merely because a season ends.

## 26.2 Individual leagues

Support multi-tier seasonal leagues.

Features:

- Divisions.
- Scheduled fixtures.
- Standings.
- Promotion.
- Relegation.
- Match deadlines.
- No-show policies.
- Historical records.
- Championship qualification.

Use round-robin competition initially.

Support asynchronous fixtures for Standard where appropriate.

## 26.3 Tournaments

Support:

- Swiss.
- Single elimination.
- Double elimination.
- Round robin.
- Group stage followed by knockout.
- Invitational championships.

Use deterministic seeding.

For elimination matches where draws are possible, explicitly define the series or tie-resolution procedure before the tournament begins.

## 26.4 Swiss pairing

Implement credible pairing rules:

- Avoid repeat pairings whenever possible.
- Prefer equal-score opponents.
- Minimize score-group floating.
- Assign fair byes.
- Balance first-player assignments where relevant.
- Handle withdrawals and forfeits.
- Preserve deterministic output.
- Use backtracking where greedy pairing fails.

Do not silently permit an invalid pairing.

## 26.5 Tie-breaks

Support documented tie-break systems:

- Buchholz.
- Buchholz Cut 1.
- Sonneborn-Berger.
- Direct encounter where valid.
- Number of wins.
- Published playoff procedures.

Define handling of unplayed games and byes.

Do not misuse head-to-head in multiway ties.

Make official standings recomputable from authoritative results.

## 26.6 Events

Support:

- Daily events.
- Weekly cups.
- Monthly championships.
- Beginner competitions.
- Rating-restricted events.
- Grandmaster invitationals.
- Norm-eligible events.
- Special ruleset events.
- Hardware or spatial exhibitions.

## 26.7 Circuit points

Award configurable season points based on competition placement.

Points should support qualification without replacing Elo.

Store every award as an auditable record.

## 26.8 Championships

Create prestigious season finals and championship events.

Support:

- Qualification.
- Seeding.
- Published schedules.
- Featured matches.
- Broadcast coverage.
- Champion records.
- Replay archives.
- Historical standings.

---

# 27. Clubs and teams

Valen should eventually support player organizations.

Clubs provide community identity.

Teams provide official competitive participation.

## 27.1 Clubs

Support:

- Club creation.
- Names and tags.
- Emblems.
- Membership.
- Applications.
- Invitations.
- Leadership roles.
- Public and restricted profiles.
- Historical records.
- Achievements.

A player may belong to one active competitive club by default.

## 27.2 Teams

Clubs may operate multiple teams.

Support:

- Captains.
- Managers.
- Starters.
- Reserves.
- Rosters.
- Lineups.
- Seasonal eligibility.
- Team competition history.

## 27.3 Team matches

Use board-based competition inspired by chess team leagues.

Example:

- Team A versus Team B.
- Four individual board matches.
- Each board win earns one point.
- Each board draw earns half a point.
- Aggregate results determine the team result.

Suggested league standings points:

- Team win: two.
- Team draw: one.
- Team loss: zero.

Keep official results authoritative.

## 27.4 Team competition

Support:

- Team leagues.
- Divisions.
- Promotion and relegation.
- Team cups.
- Team tournaments.
- Championship finals.
- Club-versus-club events.

Track club and team history separately.

Do not duplicate individual rating changes when aggregating team results.

---

# 28. Academies and coaching

Clubs may establish development academies.

Support:

- Training groups.
- Coaches.
- Mentors.
- Development plans.
- Player evaluations.
- Practice scenarios.
- Readiness assessments.
- Academy competitions.
- Reserve-team pathways.
- Senior-team promotion.

Development progression is not equivalent to official competitive titles.

Keep private evaluations professional, relevant, and access-controlled.

Do not collect invasive personal information.

Treat prospect or junior terminology as a development classification unless a deliberately designed age-based program is introduced with appropriate safeguards.

If actual minors participate, perform a separate child-safety and privacy review before enabling recruiting, messaging, or coaching interactions involving them.

---

# 29. Scouting and recruiting

Add structured talent-discovery tools for clubs.

Support:

- Player watchlists.
- Scouting assignments.
- Competitive performance summaries.
- Replay links.
- Recruiting priorities.
- Structured internal evaluations.
- Recruiting offers.
- Player-side offer inbox.
- Recruitment history.

Respect player visibility and contact preferences.

Prevent spam and repeated unwanted contact.

Keep internal scouting notes private to authorized staff.

---

# 30. Commitments and transfers

Implement voluntary competitive commitments rather than real employment contracts.

Support:

- Season commitments.
- Academy assignments.
- Reserve assignments.
- Senior-team assignments.
- Renewals.
- Free agency.
- Transfer windows.
- Roster eligibility.
- Internal promotions.
- External transfers.
- Mutual releases.

Important principles:

- Players must consent to joining or transferring.
- Players must be able to leave clubs.
- Competition eligibility restrictions must not become coercive restrictions on platform participation.
- No actual transfer fees, financial penalties, or monetary obligations.
- No disguised employment relationships.
- No predatory contracts.

Preserve roster integrity through competition-specific eligibility rules.

Do not prevent a person from withdrawing from a voluntary organization.

Store historical match affiliations accurately.

Use audited administrator exceptions for legitimate competition emergencies.

---

# 31. Future organizational expansion

Architecture should support, but not initially require:

- Expansion clubs.
- Draft-style recruiting events.
- Promotion and relegation between league systems.
- Regional competitive circuits.
- International championships.
- Federation-style governing organizations.
- Club-owned academies.
- Invitational circuits.
- Team qualification systems.
- Historical halls of fame.

These systems should follow actual player population growth.

Do not populate them with fake human competitors.

---

# 32. Accomplishments and historical records

Provide substantial permanent accomplishments.

The game should recognize meaningful competitive achievements rather than arbitrary engagement.

Examples:

- First competitive victory.
- First tournament victory.
- First league championship.
- First title.
- Each title degree.
- Each norm.
- Promotion to a higher division.
- Undefeated season.
- Championship qualification.
- Championship victory.
- Successful defense of a championship.
- Exceptional comeback.
- Longest completed match.
- Highest plateau.
- Fastest decisive victory.
- Successful defensive standoff.
- Significant puzzle milestones.
- Solo career completion.
- Victories against elite-rated opponents.

Distinguish:

- Competitive records.
- Solo accomplishments.
- Experimental records.
- Unranked achievements.

Make records meaningful, historically accurate, and resistant to farming.

---

# 33. Replay and analysis

Every supported match should be replayable.

Use deterministic event logs.

Store:

- Initial state.
- Board topology.
- Ruleset version.
- Configuration.
- Input or move sequence.
- Authoritative resolution events.
- Timing information.
- Final result.

Use periodic snapshots where necessary for efficient navigation.

Support:

- Step forward.
- Step backward.
- Scrubbing.
- Playback speed.
- Slow motion.
- Jump to key moment.
- Shareable replay links.
- Analysis annotations.

Preserve historical replay compatibility after balance changes.

Do not replay old matches using new rules without explicitly indicating that the result is a reinterpretation.

## 33.1 Post-game analysis

Identify:

- Turning points.
- Missed tactical opportunities.
- Strong defensive decisions.
- Major territorial swings.
- Route inefficiencies.
- Missed interceptions.
- Decisive conversions.
- Gateway mistakes.
- Score progression.
- Plateau changes.

Provide concise explanations and verified alternatives.

---

# 34. Spectator and broadcast experience

Create a dedicated spectator interface.

Support:

- Live board.
- Player names.
- Titles.
- Ratings.
- Match score.
- Plateau.
- Movement counts.
- Clocks.
- Competition stage.
- Replay transitions.

Broadcast layouts should include:

- Clean board-focused mode.
- Standard broadcast mode.
- Optional commentator information mode.
- Fullscreen display.
- Spatial-display output.

Add:

- Featured matches.
- Championship banners.
- Multi-board tournament viewing.
- Historical event archives.

For active official competitions, consider configurable spectator delays and restrictions on engine analysis to reduce outside assistance.

---

# 35. Product information architecture

Do not overwhelm players with every available subsystem.

Use a compact primary navigation structure:

- Play.
- Learn.
- Compete.
- Progress.
- Review.

Profile and settings should remain easily accessible.

## Play

- Standard.
- Arcade.
- Micro where appropriate.
- AI.
- Casual live play.
- Private matches.
- Correspondence.

## Learn

- Tutorials.
- Puzzles.
- Training.
- Coach explanations.
- Example replays.

## Compete

- Ranked play.
- Events.
- Tournaments.
- Leagues.
- Championships.
- Club and team competition.

## Progress

- Ratings.
- Titles.
- Norms.
- Solo career.
- Achievements.
- Season records.

## Review

- Match history.
- Replays.
- Analysis.
- Featured matches.

Show advanced organizational tools contextually.

Do not place scouting, transfers, academies, and team management in the primary navigation of a new unaffiliated player.

---

# 36. Content operations

Build protected internal tools for maintaining game content without code changes.

Support:

- Puzzle builder.
- Board editor.
- Start-position manager.
- Tutorial scenario editor.
- Replay curation.
- AI personality editor.
- Event scheduler.
- Daily challenge manager.
- Featured match selection.

Content lifecycle:

- Draft.
- Review.
- Published.
- Archived.
- Experimental.

Validate content before publication.

Maintain authorship and publication history.

Version gameplay-affecting content.

Curator AI may suggest content but cannot publish it without authorization.

---

# 37. Designer balancing tools

Create a serious internal balancing and simulation environment.

The game designer must be able to evaluate whether the game is actually working.

Track:

- Match length.
- First-player advantage.
- Spawn-side advantage.
- Draw rate.
- Standoff rate.
- Territorial volatility.
- Conversion frequency.
- Collision frequency.
- Capture frequency.
- Route efficiency.
- Gateway usage.
- Plateau distributions.
- AI matchup outcomes.
- Start-position performance.
- Difficulty progression.
- Puzzle completion.
- Abandonment.

Support filters by:

- Ruleset.
- Rules version.
- Board.
- Board-generator version.
- Rating band.
- AI personality.
- Difficulty.
- Time control.
- Competition.
- Date.

## 37.1 Simulation harness

Support batch AI-versus-AI testing.

Allow configurable:

- Number of matches.
- Board seeds.
- AI configurations.
- Rules variants.
- Movement intervals.
- Scoring weights.
- Capture rules.
- Victory thresholds.
- Plateau settings.

Use paired seed testing and swapped starting sides.

Record:

- Configuration.
- Seed.
- Results.
- Sample size.
- Runtime.
- Rules version.

Report uncertainty.

Do not infer causation simply because a particular action appears more frequently in winning games.

Use controlled rule comparisons where possible.

## 37.2 Initial balance investigations

Prioritize:

- Whether one-piece Arcade is intrinsically enjoyable.
- Whether three panels improve or complicate play.
- Whether territory can be defended meaningfully.
- Whether players benefit excessively from raw input speed.
- Whether additional pieces improve depth.
- Whether capture creates unfair lockouts.
- Whether procedural layouts produce fair contests.
- Whether scores generate excessive snowballing.
- Whether long defensive strategies are viable.
- Whether Standard contains meaningful strategic decisions.
- Whether Standard rotation is mechanically meaningful.

Do not automatically apply balance changes based solely on dashboard alerts.

---

# 38. Technical architecture

Prefer a maintainable TypeScript-based monorepo unless existing code or verified technical requirements justify another approach.

Suggested structure:

```
apps/
  web/
  server/
  admin/
  desktop/
  controller/

packages/
  engine-core/
  engine-standard/
  engine-arcade/
  engine-micro/
  board-generator/
  ai-core/
  ai-opponent/
  ai-coach/
  ai-curator/
  replay/
  networking/
  competition/
  ratings/
  organizations/
  rendering-2d/
  rendering-3d/
  input/
  shared-types/
  configuration/
  testing/
```

Do not create unnecessary packages before they have meaningful responsibilities.

Suggested technologies:

- TypeScript.
- React.
- Vite.
- PostgreSQL.
- WebSocket.
- Three.js for optional spatial rendering.
- Vitest.
- Playwright.
- Appropriate validation and database migration libraries.

Verify current dependency compatibility before installation.

Use a modular monolith initially.

Do not prematurely introduce microservices.

## 38.1 Engine requirements

The engines must be:

- Deterministic.
- Testable.
- Independent of rendering.
- Independent of input hardware.
- Serializable.
- Capable of headless simulation.
- Versioned.
- Efficient.

## 38.2 Server authority

The server owns official:

- Game state.
- Match results.
- Ratings.
- Norms.
- Titles.
- Competition standings.
- Pairings.
- Bracket advancement.
- Membership permissions.
- Eligibility.
- Official achievements.

## 38.3 Persistence

Use transactional persistence for important competitive state.

Protect against:

- Duplicate results.
- Duplicate ratings.
- Concurrent transfers.
- Conflicting registrations.
- Partial transaction failures.
- Duplicate norm awards.
- Inconsistent standings.

Use idempotent operations where appropriate.

## 38.4 Security

Implement:

- Secure authentication.
- Server-side authorization.
- Input validation.
- Rate limiting.
- Session protection.
- Secret management.
- Safe database access.
- Restricted administration tools.
- Audit logging.

Do not expose privileged debug features to ordinary players.

---

# 39. Canonical rules and configuration

Establish a single source of truth for the game.

Create:

- Machine-readable ruleset definitions.
- Mode registry.
- Scoring configuration.
- Plateau configuration.
- Board rules.
- Rating policy.
- Title policy.
- Competition rules.
- Feature maturity registry.

Each match must record the version of its ruleset and important configuration.

Do not mutate historical rules definitions in place.

Classify features as:

- Stable.
- Beta.
- Experimental.
- Disabled.
- Admin-only.
- Planned.

Generate or synchronize public rulebook content with canonical configuration wherever practical.

Maintain a human-readable design document and explicit architecture decision records.

---

# 40. Privacy and player respect

Do not implement:

- Advertising.
- In-app purchases.
- Loot boxes.
- Artificial energy systems.
- Manipulative scarcity.
- Predatory retention mechanisms.
- Unnecessary personal tracking.
- Forced social participation.

Use minimal gameplay telemetry.

Provide clear privacy settings.

Process experimental camera data locally where feasible.

Do not retain raw camera imagery merely because hand tracking is enabled.

Provide account deletion and reasonable data-management functionality.

Make notification preferences configurable.

---

# 41. Testing strategy

Treat correctness as a central product feature.

## 41.1 Engine tests

Test:

- Board connectivity.
- Symmetry.
- Seed reproducibility.
- Movement legality.
- Territory ownership.
- Simultaneous movement.
- Collision resolution.
- Input buffering.
- Scoring.
- Victory conditions.
- Draws.
- Plateaus.
- Deployment.
- Captures.
- Respawning.
- AI legality.
- Deterministic replay.

## 41.2 Property-based tests

Verify invariants across large numbers of generated states.

Examples:

- A cell has at most one owner.
- No two pieces occupy one cell unless a ruleset explicitly allows it.
- Path connections are reciprocal.
- Ownership counts never exceed board size.
- Illegal movement does not mutate state.
- Equivalent mirrored actions produce equivalent outcomes.
- Scores remain within defined bounds.
- Replays reproduce final results.
- Completed matches cannot resume illegally.

## 41.3 Competition tests

Test:

- Elo updates.
- Rating-pool separation.
- Norm eligibility.
- Norm independence.
- Title permanence.
- Swiss pairings.
- Byes.
- Tie-breaks.
- Promotion and relegation.
- Brackets.
- Qualification.
- Team aggregation.
- Roster eligibility.

## 41.4 Integration tests

Test:

- Registration.
- Authentication.
- Matchmaking.
- Live multiplayer.
- Reconnect.
- Spectating.
- Replay sharing.
- Competition results.
- Permissions.
- Data persistence.

## 41.5 UI tests

Test:

- First-session onboarding.
- Complete match flow.
- Touch controls.
- Keyboard controls.
- Accessibility.
- Mobile layouts.
- Error states.
- Offline behavior.
- Settings persistence.

## 41.6 Hardware tests

Clearly distinguish:

- Emulator tests.
- Simulated controller tests.
- Actual hardware tests.

Never report unperformed hardware tests as successful.

---

# 42. Development documentation

Maintain:

- CLAUDE.md.
- README.md.
- docs/game-design.md.
- docs/canonical-rules.md.
- docs/architecture.md.
- docs/roadmap.md.
- docs/decisions/.
- docs/balance.md.
- docs/networking.md.
- docs/hardware.md.
- docs/competition-rules.md.
- docs/security.md.
- docs/ip-audit.md.
- docs/known-issues.md.
- docs/test-results.md.
- docs/implementation-status.md.

CLAUDE.md should contain concise persistent development instructions.

Keep detailed specifications in separate referenced files rather than turning CLAUDE.md into an enormous unstructured prompt.

Record:

- Completed milestones.
- Open design decisions.
- Current test status.
- Known defects.
- Technical debt.
- Deferred features.
- Hardware verification status.
- Important configuration values.

Update documentation when behavior changes.

---

# 43. Development milestones

Do not try to implement every system immediately.

## Milestone 0: Repository audit and architecture

- Inspect existing code.
- Establish canonical design documents.
- Identify existing systems.
- Identify unresolved mechanics.
- Create the milestone roadmap.
- Establish testing infrastructure.

## Milestone 1: One-panel Arcade proof of concept

- 8×8 connected board.
- One piece per player.
- Assisted sliding.
- Simultaneous movement.
- Territory capture.
- Dynamic scoring.
- Basic victory.
- Simple AI.
- Playable conventional renderer.

Deliver a complete enjoyable match.

## Milestone 2: Arcade depth and balancing

- Procedural generation.
- Advanced AI.
- Collision tuning.
- Route planning.
- Board-complexity levels.
- Scoring experiments.
- Simulation harness.
- Human playtesting tools.

## Milestone 3: Full-size Arcade

- Three panels.
- Gateways.
- Shared telemetry.
- Multiple pieces.
- Plateaus.
- Experimental capture.
- Full visual presentation.

## Milestone 4: Standard

- Complete turn-based ruleset.
- Meaningful action design.
- Control meters.
- Strong AI.
- Strategic balancing.
- Replay.

## Milestone 5: Product experience

- Home navigation.
- Onboarding.
- Tutorials.
- Puzzles.
- Solo progression.
- Coach analysis.
- Profiles.
- Match history.
- Accessibility.
- Tablet and mobile support.

## Milestone 6: Multiplayer

- Accounts.
- Private matches.
- Casual matchmaking.
- Ranked matchmaking.
- Reconnect.
- Correspondence.
- Spectating.
- Online integrity.

## Milestone 7: Competitive progression

- Elo pools.
- Titles and degrees.
- Norms.
- Leaderboards.
- Accomplishments.
- Rating calibration.

## Milestone 8: Organized competition

- Seasons.
- Leagues.
- Tournaments.
- Events.
- Swiss pairing.
- Circuit points.
- Championship qualification.
- Broadcast presentation.

## Milestone 9: Organizations

- Clubs.
- Teams.
- Team leagues.
- Academies.
- Coaching.
- Scouting.
- Recruiting.
- Voluntary commitments.
- Transfers.

## Milestone 10: Specialized hardware

- Micro hardware adaptation.
- External controllers.
- Webcam-based hand tracking.
- Optional wearable integration.
- Conventional 3D renderer.
- Optional Looking Glass integration.
- Spatial exhibition mode.

Hardware experiments may proceed earlier in parallel when they help validate the creative concept, but must not destabilize the core engine.

## Milestone 11: Production hardening

- Security.
- Privacy.
- Performance.
- Observability.
- Feature flags.
- Deployment.
- Data migrations.
- IP audit.
- Accessibility.
- Full integration tests.
- Release checklist.

---

# 44. Execution discipline

Work autonomously within the authorized repository and development environment.

However:

- Do not publish or deploy publicly without explicit authorization.
- Do not purchase services or hardware.
- Do not incur paid infrastructure costs without approval.
- Do not perform destructive repository operations without appropriate safeguards.
- Do not replace working systems merely for architectural preference.
- Do not silently change major game-design decisions.
- Do not claim functionality exists when only scaffolding exists.

For substantial unresolved design decisions:

1. Identify the issue.
2. Explain why it matters.
3. Propose alternatives.
4. Select a reversible default if development can reasonably proceed.
5. Document the decision.
6. Test the result.

Escalate decisions that materially redefine the product rather than making irreversible assumptions.

Use feature flags for experimental mechanics.

Commit coherent milestones where repository permissions permit.

Run relevant tests after significant changes.

Keep the application runnable.

---

# 45. Initial assignment

Begin with Milestone 0.

First:

1. Inspect the repository and development environment.
2. Identify existing implementations.
3. Create or update CLAUDE.md.
4. Establish the canonical design specification.
5. Create the phased roadmap.
6. Identify contradictions and unvalidated assumptions.
7. Establish automated testing.
8. Determine the fastest path to a playable one-panel Arcade match.

Then implement Milestone 1.

The first playable deliverable must include:

- A genuine 8×8 connected path network.
- One player-controlled piece.
- One AI-controlled piece.
- Simultaneous movement.
- Assisted sliding.
- Clear territorial acquisition.
- Dynamic scoring.
- A complete victory or draw condition.
- Restart.
- Deterministic simulation.
- Automated tests.

Do not start implementing clubs, tournaments, contracts, or hardware integrations before producing this playable deliverable.

After Milestone 1, provide:

- A working demonstration.
- A summary of implemented mechanics.
- Test results.
- Known balance problems.
- Technical limitations.
- Important design decisions.
- Recommended playtesting questions.
- The next development milestone.

The complete specification defines the ultimate product, not a requirement to build everything simultaneously.

---

# 46. Definition of success

Valen succeeds if it becomes a game that:

- A beginner can understand quickly.
- Players voluntarily want to replay.
- Rewards genuine strategic improvement.
- Supports different styles of play.
- Provides substantial competitive depth.
- Produces interesting and understandable outcomes.
- Can support a credible elite competitive scene.
- Looks visually distinctive.
- Works reliably across supported platforms.
- Offers genuinely useful learning and analysis tools.
- Develops a meaningful competitive history.
- Can eventually support novel physical interaction systems.

The ultimate creative ambition is to build a game that feels as though it belongs in the future of competitive strategy.

The immediate engineering ambition is much simpler:

**Build an excellent game around claiming territory through movement, and prove that it is fun.**

---

# 47. Repository and development workflow

The repository workflow, documentation requirements, CI expectations, milestone reporting and
multi-agent collaboration rules are defined in [development-workflow.md](development-workflow.md).
