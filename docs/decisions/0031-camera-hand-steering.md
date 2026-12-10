# 0031: Camera hand steering (prototype)

Date: 2026-12-10. Status: proposed (awaiting Josh's hands-on on iPhone and iPad).

## Context

Josh asked whether the front camera of a modern iPhone could track his finger and steer the pieces, and whether an
iPad would be better. Browsers can run hand tracking on the device: Google's MediaPipe Hand Landmarker (Apache-2.0)
runs in WebAssembly, with WebGL where the device allows, and finds 21 landmarks per hand in each camera frame.

## Decision

1. **Opt-in, off by default, never remembered as on.** Settings > Camera steering (prototype). The camera is asked
   for only when the player turns it on; reloading the page turns it off. Frames stay on the device.
2. **Loaded only when used.** The tracker library is its own chunk, imported on first use. Its WebAssembly (15 MB)
   is copied from the npm package into the site at build time (`apps/web/vite.config.ts`, git-ignored
   `public/mediapipe/`), so no CDN is involved for code. The model file (`hand_landmarker.task`, about 7.5 MB) is
   fetched from Google's public model bucket on first use and is not committed (no third-party asset in the repo).
3. **Steering = the anchored swipe, with the index fingertip as the finger** (`apps/web/src/game/hand-gesture.ts`):
   where the fingertip rests is home; pushing it past a ring around home sends that direction once; coming back
   re-arms; pushing towards another direction while out sends that one; holding still out there for 350 ms makes it
   the new home. The camera image is mirrored, so steering follows the player's own left and right.
4. **Distances are in hand lengths** (wrist to the middle knuckle), so one flick counts the same close to an iPhone or
   further from a propped-up iPad. Settings > Camera flick size: small (0.3), normal (0.45), big moves (0.7).
5. **Stop: open hand (default) or pinch.** Pointing curls the other three fingers, so opening the hand barely moves
   the index tip and cannot be read as a flick. A pinch moves the index tip, so flicks are held while the thumb is
   close. An open hand never steers in either mode (it is the hands-off shape).
6. **Two panels:** two hands are tracked; the hand on the player's left steers the left board.
7. **Preview with live numbers:** a small mirrored camera view (bottom right) draws the tracked hand, the home ring
   (blue when ready, amber after a flick) and: tracked frames per second, model time per frame, and the average time
   from the fingertip leaving home to the turn being sent.

## Latency, honestly

A turn waits for: the camera frame (about 17 ms at 60 fps, 33 ms at 30 fps), the model (expected 10-30 ms on recent
iPhones and iPads; not yet measured on a device), and the flick crossing the ring, which takes one to three frames
of motion. Roughly 50-120 ms in total, against about 0 ms for a key and a touch. The preview's "flick" figure covers
everything after the camera, so Josh can read it on his own device. The software-GPU container used for checks runs
at about 6 fps, which says nothing about a phone.

## Consequences

- Camera steering is a prototype: no AI or ruleset change, no replay change (it sends the same commands as a swipe).
- It suits the slower plateaus first; at 60 ms per square a turn decided at the last moment will be late.
- Not checked with a real hand here: the container's fake camera has no hand. The gesture logic has unit tests with
  synthetic hands; the camera pipeline was checked to load and run in Chromium with a fake camera.
