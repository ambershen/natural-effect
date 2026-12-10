# Natural Effects water implementation reference

## Bundled starter

`assets/water-surface.js` is **not** an extraction of the accepted study. It follows the study's interaction rules with a new surface model and has not been reviewed. Keep the study's numbers below if the original look is wanted.

Kept from the study: rings, wakes that outlive the contact, stirring from curved strokes and from two turning fingers, independent contacts, the spiral swirl and its 0.8 per second decay, and the sound mix.

Changed, and why:

- Waves are simulated on a grid (at most 360 cells along the longer side, 120 steps per second) instead of drawn from eight ripple and sixteen wake slots. Rings cross, and no stroke is cut off when the slots run out.
- The idle surface has fourteen waves in different directions. The original's background waves ran in nearly straight horizontal stripes, with a repeating pattern of bright spots.
- Light on the floor comes from the curvature of the same waves, so it moves with them.
- `chop` and `depth` are new controls. The original switched between a pond and a photo.
- Converging fingers push water between them through the simulation. The study's separate compression spring is left out.
- Rings travel at 130 px per second on every screen. The study used 0.24 of the window height per second.
- Reaction to music or a microphone is left out; call `drop()` or change `chop` from an audio level instead.

Automated checks in desktop Chrome covered round rings and their speed, settling, a resting and a shaky finger, equal wakes at 30, 60, and 120 fps, no leftover displacement, independent contacts, stirring direction, both controls, view placement and mirroring, emulated touch, a long pause, context loss, and sound with the study's recordings: first touch, overlapping excerpts, lift, mute, and retry after a failed download. Nobody has listened to the result. Safari, physical phones, pens, and camera input have not been tested.

## Sound

| Layer | Source | Use |
| --- | --- | --- |
| Entry | [Splash, small #2](https://bigsoundbank.com/splash-small-2-s1530.html), Joseph SARDIN / BigSoundBank | 0.55 s on touch, gain 0.12; its quiet tail on lift, gain 0.065 |
| Flow | [Water Splash in Lake 01](https://freesound.org/people/vero.marengere/sounds/524511/), vero.marengere | 1.2 s excerpts overlapping by 0.3 s, gain up to 0.24 with speed |

Both are listed as CC0 in the application's credits. Check the source pages before redistributing. They are outdoor stand-ins, not recordings of a fingertip in a pond.

Source snapshot: October 10, 2026, commit `71a83b3` in the Natural Effects source project (`ambershen/dirty-window`, private). Locate equivalent files if moved and inspect the current implementation before copying values. Entry: `?mode=water` (routed to the water scene by the current fallback); `?mode=classic` is a separate older scene.

## Source map

- `src/effects/WaterSurface.ts`: WebGL height function, slope-based texture displacement, ripples, directional wakes, vortex, and compression spring.
- `src/gestures/PondTouch.ts`: independent pointer positions, velocity, pair rotation, compression, and aspect-corrected pair axis.
- `src/midnight.ts`: scene composition and input/audio integration.
- `src/audio/WaterSoundscape.ts` and `src/audio/WaterAudio.ts`: inspect before reusing audio; not every water mode uses the same path.
- `src/gestures/BodyMotion.ts`: coarse image-change energy, not pose or optical flow.

## Starting points, not physical constants

The shader retains eight ripple slots and sixteen current slots: eight contact currents and eight trailing wakes. Ripple emission is limited to one per 90 ms per contact and requires about 0.012 aspect-corrected normalized movement after the first sample. Ripple envelopes propagate at 0.24 normalized height units per second and decay with `exp(-age * 0.9)`.

Directional wake width and length grow with capped speed. Drag input speed is capped at two normalized units per second. Trailing samples are emitted at most once per 65 ms per contact; meaningful turns can add a small vortex. Released currents advect and decay rather than vanishing. Current damping rates are 1.4 for active slots and 0.85 for inactive slots; vortex strength decays at 0.8 per second.

Pair compression drives a spring: acceleration includes `-22 * displacement - 4 * velocity`. This is a local visual displacement model, not conserved fluid volume. The shader mound and surrounding trough approximate displaced water; no advection solver is present. Integration gaps are capped at 50 ms. Canvas longest dimension is capped at 1100 pixels.

## Limits and checks

The base waves are procedural, wakes have bounded history, and the vortex is a shared field. Do not describe this as independent interacting vortices or a solved river current. True transported foam, obstacle flow, and gravity-driven streams require additional state and validation.

Compare direction reversal and two-finger compression against ordinary dragging. Inspect for image zoom, rubbery stretching, periodic stripes, and jumps between pointers. Source existence and a successful build do not establish that the audio feels natural or every gesture is integrated in every scene.

## Source availability

The source map refers to the Natural Effects application, a separate private project. Its code and media are not bundled here. Snapshot commit identifiers document provenance and may not be publicly available. If the source is unavailable, use the behavioral guidance and tuning examples without assuming access to those files.
