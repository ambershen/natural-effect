# Fog window study reference

Accepted source snapshot: October 10, 2026, commit `71a83b3` in the Natural Effects source project (`ambershen/dirty-window`). Entry: `?mode=steam` or `?mode=fog`. Inspect current files when adapting; older fog modules describe a different iteration.

## Bundled starter

`assets/fog-surface.js` is extracted from the application at commit `1646ebc` (October 19, 2026). Writing, recovery, and default veil values match the accepted snapshot. It differs where noted:

- `mist` and `glow` replace Dirty Level and Temperature. `mist: 0.5, glow: 0` reproduces the study's defaults (32 px blur, 0.86 veil opacity, or 18 px and 0.48 over live video). The other values are new tuning, added after two builds from the same request came out as two valid looks: bright city lights and heavy condensation.
- Wiping uses the later hand-shaped brush: one pass leaves a streaky film and a second pass clears more. The accepted snapshot used a round brush.
- The veil is blurred at quarter size. Where canvas filters are missing, it halves the view repeatedly, averages shifted copies on the small grid, and enlarges the result. Shrinking in one step skipped small lights, and enlarging without the averaging turned neighbouring lights into streaks.
- Cloud texture is summed in floating point. Drawing 65 faint canvas gradients made the browser's dither add up to a visible woven grid, and painting them small then enlarging only turned it into wider bands.
- The mask is rebuilt only while marks recover. Past 6,000 marks, neighbouring segments are merged instead of growing without limit.
- Marks survive a resize, so a phone's address bar collapsing does not erase a drawing.
- Without a view, the starter fogs the live page under it instead of a gradient: CSS `backdrop-filter` blurs the page, a half-size `mask-image` encoded from the clearing mask (at most every 50 ms) clips the blur; the canvas clears its own veil. The blur lives on two layers that swap, because changing the mask on a visible element with a backdrop filter made Chrome drop the whole blur for single frames during a drag; and pointer input can come from the page through `attachPointer(..., { target })`. The study had no such mode.

Automated checks in desktop Chrome covered gaps, recovery, repeat wipes, independent contacts, history bounds, resize, mirror mapping, emulated touch, switching action mid-drag, mist and glow ranges, blur alignment, and a clean view at zero mist. Safari, physical phones, and live camera input have not been tested.

## Source map and composition

- `src/fog.ts`: background, blurred veil, cached mist texture, clearing mask, stroke lifecycle, controls, and scene composition.
- `src/fog.css`: fullscreen scene and collapsible Temporary Canvas controls.
- `src/gestures/FogCamera.ts`: camera reflection, pinch writing, open-palm wiping, coordinate crop, and release callbacks.
- `src/gestures/FogBreath.ts`: experimental microphone adapter.
- `src/gestures/hand.ts`: hand features and openness classification.

The camera takes precedence over a selected image while available. Without either, a neutral linear gradient is used. The foreground is the veil with the clearing mask removed, composited over the clear scene. Dirty Level scales foreground opacity. The current clear-mask contribution is capped by a 0.95 compositing alpha, so clearing is not perfectly transparent through the veil.

## Accepted tuning

Dirty Level defaults to 100%, Temperature to 50%, and brush radius to seven CSS pixels. Hold and Fade controls were removed; internal recovery still holds for five seconds after release and fades over approximately thirty seconds with spatial variation and a smoothstep envelope. Do not claim recovery was removed.

The main canvas DPR is capped at 1.5. Clearing uses seventeen cached radial brush variants and segment stamps spaced no more than seven CSS pixels apart. The mask is rebuilt roughly every 50 ms; active marks do not age. Released marks are eventually pruned. In the application, very long uninterrupted strokes still accumulate many marks; the bundled starter merges them.

Warmth reduces blur and veil opacity. There are no droplets, refractive beads, or gravity trails. Mist cloud alpha was reduced to approximately 0.035 for light clouds and 0.025 for dark clouds; grain alpha is below five out of 255. Baked radial background lights and circular recovery nuclei were removed after conspicuous light spots appeared at low density. These values belong to this study, not every fog material.

## Gesture and breath status

Pinch writes; releasing pauses; an open palm wipes broadly. Palm wiping uses the palm center and a size-dependent radius of 55–160 CSS pixels. See `FogCamera.ts` for the crop transform shared with the mirrored reflection.

Breath detection uses microphone RMS and a tonal-peak rejection heuristic, with a 1.2-second initial ambient calibration, input meter, device selector, and sensitivity control. It clears the center, not a detected mouth location. Testing in the original study found poor breath sensitivity; microphone selection and thresholds were revised, but reliable detection was not established. This is not a trained breath classifier.

A more natural wiping sound was an open goal of the original study. This fog implementation has no restored wiping playback; do not present that request as completed or copy unrelated audio as an accepted solution.

## Regression scenarios

Test Dirty Level at 0%, 5%, and 100% with Temperature at 0%, 50%, and 100%. Near-zero density should not reveal synthetic spotlights, and maximum temperature must not introduce tiny droplets. Verify both camera and image backgrounds, full gesture recovery, and a change from pinch to palm to idle. Inspect source and target device rather than assuming browser permissions or microphone behavior transfer between devices.

## Source availability

The source map refers to the Natural Effects application, a separate private repository. Its paths and commit identifiers document provenance only; do not try to fetch them. Use the bundled starter and the values above.
