---
name: simulate-natural-snow
description: Add a layer of interactive snow on top of an existing interface, seen from above, that you can draw and press into. Digging through the layer shows the page underneath, which keeps working; prints deepen, six-arm crystals fall, and fresh snow covers the marks again. Includes a tested WebGL module. Use for touch, mouse, or gesture-driven snow over a web page or app. Not for a simple falling-snow overlay on a page, or 3D snow scenes.
---

# Simulate Natural Snow

Build snow as a soft, opaque, densely layered material that lies over the user's interface: where a stroke digs through it, the interface shows. Keep surface texture, airborne crystals, and deformation as separate systems that agree visually. This skill captures an artistically accepted browser study, not a physically validated snow model. Adapt its aesthetic to the user's request.

## Start here

For a web page, start from [assets/snow-surface.js](assets/snow-surface.js), a dependency-free ES module with powder, prints, rims, snowfall, coverage, and sound already working. Copy it into the project and adapt it; [assets/demo.html](assets/demo.html) puts it over a small sample interface whose buttons still work.

Lay one canvas over the page and let clicks pass through it. The module draws the snow with a transparent WebGL canvas, so the page shows wherever the snow has been dug away.

```html
<canvas id="snow" style="position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 10"></canvas>
```

```js
import { createSnowSurface, createSnowSound, attachPointer } from './snow-surface.js';

const sound = createSnowSound({                      // optional
  swish: { url: 'sounds/swish.mp3', from: 4, to: 30 },
  crunch: { url: 'sounds/crunch.mp3', from: 6.2, to: 40 },
});
const snow = createSnowSurface(canvas, { sound });   // CSS sets the canvas size
attachPointer(snow, canvas, e => ({ radius: e.shiftKey ? 43 : 13 }), { target: window });
```

With `target`, the listeners sit on that element (or `window`), are passive, and never capture or prevent anything, so a click on a button under the snow still fires. Positions stay relative to the canvas. Return `null` from the brush function to skip a press, for example over the snow's own controls. Without `target`, it listens on the canvas as before. On a touch page that scrolls, a drag scrolls instead of digging unless the page sets `touch-action: none` where digging should win.

1. Set the look with `softness` and `snowfall` (below), and how deep the layer is with `layer`. `set()` changes them live and keeps the prints.
2. Touch screens have no Shift key, so offer a button for a palm-sized brush.
3. For other input, call `begin`, `move`, and `end` with CSS pixels relative to the canvas. Holding within a few pixels presses deeper, so a slightly shaky tracked hand still works. `stats.load` runs from 0 to 1 if the piece should show how far a press has gone.
4. Sound is off unless you pass `sound`. Real CC0 recordings come in [assets/sounds](assets/sounds/CREDITS.md): copy them next to the page when the request asks for sound, or use other licensed takes. Use `onState` to show mute and retry.
5. Check a trace, a long hold, and snowfall covering both.

In another renderer or an existing project, keep its structure and port the same parts. The module covers no hand tracking, and snowfall restores the surface rather than piling up on it. For a stand-alone snow surface with nothing under it, pass `layer: 1`: the snow is then bottomless and opaque, as in the original study.

## Softness and snowfall

Snow has no single correct look. Two independent controls cover the range, and both run from 0 to 1:

- **`softness`** is how far the snow gives. Packed snow takes shallow prints with little rim; powder takes deep ones with a loose rim.
- **`snowfall`** is how much snow is in the air and how quickly it covers marks. At 0 the air is clear and prints stay.

| Look | `softness` | `snowfall` | Reads as |
| --- | --- | --- | --- |
| `SNOW_LOOKS.freshPowder` | 0.5 | 0 | The original study: still, untouched powder |
| `SNOW_LOOKS.snowyDay` | 0.5 | 0.5 | The study with its snowfall on |
| `SNOW_LOOKS.blizzard` | 0.9 | 1 | Deep, loose, and quickly covered |
| `SNOW_LOOKS.packed` | 0.1 | 0 | Firm, with shallow prints |

A third control, **`layer`** (0 to 1, default 0.35), is how deep the snow lies before the interface shows through. At the default an ordinary drag clears a path with a snow rim, while the soft edges of a stroke and packed-snow traces stay white. Lower it for a thin dusting that a light touch clears; raise it so only a long hold reaches the page; 1 never shows it. Snowfall fills the cleared paths again, so with snowfall above 0 the interface is covered back over.

Choose from the words in the request: "fluffy", "deep", or "powder" raises softness; "footpath" or "crust" lowers it; "storm" raises snowfall. If marks must last, keep snowfall at 0. Start from the nearest look and adjust it. If the person may want to explore, expose both as sliders with the looks as shortcuts, rather than building separate modes.

## Choose the relevant workflow

- For appearance or falling snow, read [references/snow-appearance.md](references/snow-appearance.md). Reusable original SVG snowflakes are in `assets/`; the module draws the same three shapes itself and does not need the files.
- For pressing, drawing, settling, snowfall coverage, or input, read [references/snow-simulation.md](references/snow-simulation.md).

## Essential decisions

Favor a near-white matte base, dense fine crystals, and restrained cool crevices. Strong blue shadows, isolated outlined crystals, noisy embossed normals, and glints made this study look like ice. Preserve enough local shade to read an impression without tinting its interior blue.

Airborne snow must remain recognizable at the actual viewport size. The study chose visible six-arm branched crystals over tiny aggregates. Treat that as an artistic legibility choice; do not imply all natural snow consists of large isolated symmetric crystals. Avoid bead-like circles with offset shadows.

Map holding longer to deeper compression unless hardware provides reliable pressure. Do not claim ordinary touch or a webcam measures force. Preserve existing responsive hand tracking when changing material appearance.

Use the application's existing renderer when practical. SVG, Canvas, WebGL, p5.js, Blender, or TouchDesigner are implementation choices, not required dependencies. Cache static crystal layers instead of drawing thousands of vectors each frame, and use premultiplied alpha for them: otherwise scaling mixes in transparent black and leaves grey worm-like marks between crystals. A baked surface texture still needs to respond to compaction and fresh coverage.

## Verification and reporting

Check that a click on a control under the snow still fires, that dug paths show the page sharp, and the untouched surface, fast trace, stationary hold, overlapping strokes, released contact, reset, snowfall on/off, and newly covered depressions. Compare held impressions at different frame rates. Confirm flakes have readable branches, subtle rotation, no dark water-drop halo, and no abrupt spawn or landing pop.

Inspect the running effect at phone and desktop sizes, including the actual shader compilation and texture loading. A TypeScript or bundler pass does not validate GLSL execution, appearance, frame rate, or camera accuracy. Report missing visual or physical-device checks explicitly. User approval is evidence of an accepted aesthetic, not scientific realism.

Keep texture, compression, displaced rim material, settling, and replenishment as separate controls, and compare a moving trace with a held contact, including what remains after release.

## Sound

The application and the module use two recordings: a soft swish that follows movement, and a crunch heard only while a held print is still getting deeper. Both stop when the action stops. This mix has not been recorded as accepted, so audition it against the contact scale. Open each new press on a fresh crunch, but do not restart it when slow tracing flickers between moving and pressing.

## Study preset (Natural Effects)

These are the accepted choices of the original study, not general rules:

- Near-white matte powder with restrained cool crevices; blue shadows and glints read as ice and were rejected.
- Large, readable six-arm SVG crystals for falling snow (see `assets/`), chosen for legibility at viewport size.
- Holding longer presses deeper; fresh snowfall gradually covers impressions.
