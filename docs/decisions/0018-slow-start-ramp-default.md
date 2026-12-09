# 0018: Slow start speeding up to standard is the default; the Rules menu is trimmed

Date: 2026-12-09. Status: accepted.

## Context

Josh, after playing the speed and territory experiments: "Standard mode is good, and slower pieces is good. I want
to start with slower pieces and have the pieces speed up to standard as the plateau gets higher. Let's hide all
the other rules for now." And: "The experience of speed should be the same in every game, but the skill and
accuracy of your opponent varies." Decision 0010 had made slower pieces the default against Beginner and Novice
only.

## Decision

1. New ruleset `micro-ramp@0.2.0` (stable): standard rules with 240, 220, 180 and 140 ms per square in plateaus
   I to IV, then the standard 120 ms from plateau V (400 combined traversals). In bot games plateau V comes about
   40–50 s into a match, so even the one-minute default reaches full speed. `micro-ramp@0.1.0` (240 → 160 ms) is
   unchanged.
2. It is the web app's default against every opponent; difficulty comes only from the opponent. This replaces
   the per-opponent default of decision 0010.
3. The Rules menu offers three rulesets: the ramp, standard speed throughout and slower pieces throughout. Every
   other ruleset stays registered for links, replays, the agent CLI and simulations; a link to one still opens it
   (and the menu then lists it so the current choice shows).
4. How to play says that pieces start slow and speed up as the game goes on.
