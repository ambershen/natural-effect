---
name: simulate-natural-ice
description: Create or refine an interactive ice surface, such as a frozen pond, frosted sheet, or black ice you can rub with a finger, press until it cracks, and let refreeze, with quiet recorded ice sounds. Includes a tested canvas module. Use for touch, mouse, or gesture-driven ice. Not for ice cubes, icicles, or 3D ice models.
---

# Simulate Natural Ice

Build thin ice over water that responds to touch with barely visible writing, irregular pressure fractures, and quiet natural recordings. Treat this as an artistic interaction model, not a physically validated simulation. The aesthetic choices of the original study are listed under [Study preset](#study-preset-natural-effects); adapt them when the request calls for a different material or look.

## Start here

For a web page, start from [assets/ice-surface.js](assets/ice-surface.js), a dependency-free ES module with plates, growing cracks, friction writing, refrosting, and sound scheduling already working. Copy it into the project and adapt it; [assets/demo.html](assets/demo.html) is a complete page using it.

```js
import { createIceSurface, createIceSound, attachPointer } from './ice-surface.js';

const sound = createIceSound({ rub: 'sounds/rub.mp3', cracks: ['sounds/crack-1.mp3', 'sounds/crack-2.mp3'] }); // optional
const ice = createIceSurface(canvas, { sound });   // CSS sets the canvas size
attachPointer(ice, canvas);
```

1. Set the look with `frost` and `thickness` (below). `set()` changes them live and keeps the damage.
2. For other input, call `begin`, `move`, and `end` with CSS pixels relative to the canvas. Holding within a few pixels builds load, so a slightly shaky tracked hand still works.
3. Offer a visible way to refreeze that calls `reset()`.
4. Sound is off unless you pass `sound`. Real CC0 recordings come in [assets/sounds](assets/sounds/CREDITS.md): copy them next to the page when the request asks for sound, or use other licensed takes. Use `onState` to show mute and retry.
5. Check a slow word, a long hold, release, and refreeze.

In another renderer or an existing project, keep its structure and port the same parts. The module covers no hand tracking, moving view through the ice, or pieces breaking free.

## Frost and thickness

Ice has no single correct look. Two independent controls cover the range, and both run from 0 to 1:

- **`frost`** is what covers the surface. At 0 the ice is clear and dark with trapped bubbles; at 1 it is white with rime. Rubbing shows more on frosted ice because there is more to wear away.
- **`thickness`** is how much the ice resists. It changes how fast load builds, how far cracks run, and how widely nearby seams open. At 0 the sheet breaks almost at once; at 1 a hold leaves only short hairlines.

| Look | `frost` | `thickness` | Reads as |
| --- | --- | --- | --- |
| `ICE_LOOKS.pond` | 0.5 | 0.5 | The original study: gray-white, cracks under a short hold |
| `ICE_LOOKS.blackIce` | 0.05 | 0.75 | Clear, dark, reluctant to break |
| `ICE_LOOKS.rime` | 0.95 | 0.2 | White crust on a thin, fragile sheet |

Choose from the words in the request: "clear", "deep", or "lake at night" lean toward low frost; "frosty" or "snowy" toward high. "Fragile" or "thin" lowers thickness; "solid" raises it. Start from the nearest look and adjust it. If the person may want to explore, expose both as sliders with the looks as shortcuts, rather than building separate modes.

## Material and interaction

Separate three responses rather than making every movement break or erase the ice:

- **Glide:** immediate tracking, a soft damp contact patch and faint reflection. No bright white pen line or spray of particles from an ordinary fingertip.
- **Write/rub:** slow movement or repeated passes gradually thin the surface frost. Reveal a little muted underwater light through a feathered, uneven mask. Fast strokes are nearly invisible; repeated strokes accumulate but never become a clear hole or opaque ink. Let the marks slowly refrost, and check that they really do (see [Verification](#verification)). Make writing difficult through friction accumulation, not input lag.
- **Press:** near-stationary contact accumulates load; cracks extend progressively from the contact in several unequal directions. Nearby existing seams widen and irregular plates settle slightly. Slow writing should not accidentally count as stationary pressure. Judge stillness by distance from a resting point, not by whether input events arrive: hands and trackers never stop wobbling. Pressing in a second place must not erase the first crack.

For ordinary phone touch, use dwell as a pressure proxy and say so when relevant. Pen pressure may supplement it. Do not claim to measure hand force on hardware that does not provide it. A camera adaptation must explicitly map a tracked gesture to contact/load; do not assume the current touch implementation already supports it.

## Appearance and fracture geometry

Use cloudy depth, trapped bubbles, fine frost grain, and subtle plate-to-plate shading. References showed connected, irregular boundaries with changing widths, angular bends, branching, dark depth and whitish fracture lips.

Make neighboring plates share exactly the same rough boundary. A clipped Voronoi partition with shared perturbed edges is a useful starting point; avoid an obvious uniform grid. New contact fractures should grow along jagged paths over time, with unequal lengths and delayed side branches. Draw each crack as one filled shape that narrows to a hairline; overlapping translucent strokes look beaded. Avoid one straight slash, symmetrical starbursts, or a regular polygon appearing as a detached sticker. Preserve damage on release and provide an explicit reset. Keep writing and crack state independent.

## Sound

Use real, appropriately licensed ice/frost recordings. Distinguish studio recordings of real material from outdoor recordings and synthetic audio; do not describe them interchangeably. Store local files and source/license credits. A recorded sound can still feel artificial when scheduled poorly.

- Sliding: one quiet continuous rubbing take with smoothly movement-controlled gain. Fade quickly when motion stops. Avoid frequent overlapping grains or a loud constant scraping loop.
- Fracture: discrete load/growth events, a small release followed optionally by a deeper break. Alternate real takes and preserve recorded tails. Avoid replaying the same “crunch” every few hundred milliseconds, artificial pitch sweeps, or sound continuing indefinitely on fully grown cracks.
- Do not consume a fracture sound event before its buffer is ready or playback is eligible; a retry should remain possible without advancing the audible damage stage.
- Leave silence and headroom. Keep spatial movement restrained. Softer filtering and lower gain are useful tuning controls, not substitutes for suitable source material.
- Unlock/resume audio synchronously within a real user gesture before fetch/decode awaits. Offer an icon mute/retry control. Stop voices on reset, loss of focus, or teardown; preserve valid multi-touch lifecycles. Test interruption/resume on the target phone.

## Verification

Read the current implementation before adjusting it. Verify fast versus slow writing, retracing, refrosting, stationary press, release, reset, mute, and multi-touch cleanup. Watch one mark for at least a full minute. Fading an 8-bit canvas by a tiny alpha every frame rounds to no change, so marks can stay forever; keep wear in floating point or fade it in larger, less frequent steps. Check that repeated rubs remain translucent and that a stationary hold does not produce endlessly repeating audio. Check a cold audio start as well as warmed playback. Keep cached textures and bounded history suitable for mobile rendering.

Use a browser preview for visible interaction checks and a build/type check appropriate to the changed code. Listening on the target phone is needed to judge sound quality: successful decoding and no console errors prove plumbing, not naturalness. Report what was actually tested.

## Study preset (Natural Effects)

These are the accepted choices of the original study, not general rules:

- Gray-white, subtly translucent ice. Blue was tried and rejected.
- A snowflake button resets the surface.
- Minimal, fullscreen presentation: explain gestures in chat rather than adding instructional text to the artwork.

## Related skills and references

When designing a camera or shared input adapter, `natural-motion-interaction` can help with coordinate alignment, contact identity, smoothing, and gesture transitions. It is optional; this ice skill remains self-contained. `simulate-natural-water` covers liquid surface response, and `simulate-natural-fog` covers clear writing and wiping on condensation. Preserve ice's faint accumulated friction marks rather than importing fog's clear erase behavior.

For the source map, numeric starting points, audio provenance, and known limitations, read [references/ice-study.md](references/ice-study.md). Those values are tuning examples, not universal physical constants.
