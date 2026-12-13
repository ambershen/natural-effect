---
name: simulate-natural-sand
description: Add a thin layer of interactive sand on top of an existing interface, such as desert dunes, a wet beach, or a zen garden, that a finger pushes aside to reveal the page underneath, with furrows, displaced rims, slumping edges, and movement-driven sound. Includes a tested WebGL module. Use for touch, mouse, or gesture drawing in sand over a web page or app. Not for sandstorms, falling-sand games, or 3D sand castles.
---

# Simulate Natural Sand

Translate a finger moving through loose grains into a changing surface laid over an interface the person already has. Where a stroke digs through the layer, the page shows through; shallow marks stay sand. Establish the intended material first: dry loose sand, damp compact sand, and submerged sand need different responses. The documented prototype models dry sand artistically, not a validated granular solver.

## Start here

For a web page, start from [assets/sand-surface.js](assets/sand-surface.js), a dependency-free ES module with grains, dunes, furrows, rims, settling, and sound already working. Copy it into the project and adapt it; [assets/demo.html](assets/demo.html) is a sample page with the sand on top.

```html
<canvas id="sand" style="position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 10"></canvas>
```

```js
import { createSandSurface, createSandSound, attachPointer } from './sand-surface.js';

const sound = createSandSound({ url: 'sounds/pour.mp3', from: 8, to: 15 }); // optional
const sand = createSandSurface(canvas, { sound });   // CSS sets the canvas size
attachPointer(sand, canvas, e => ({ radius: e.shiftKey ? 43 : 13 }), { target: window });
```

1. The canvas ignores the pointer, and `attachPointer` listens on `target` (any element or `window`) with passive listeners. It never captures the pointer or cancels the event, so buttons, links, and fields underneath keep working; a drag draws as it passes. Stop `pointerdown` from bubbling on controls that should not draw. Without `target` it listens on the canvas itself and captures the pointer, as before.
2. `layer` (0 to 1, default 0.25) is how deep the sand lies before the page shows through. The default is thin: an ordinary drag opens a clear path with rims of sand either side. Higher values need deeper strokes or a hold; 1 never shows the page, for sand as a stand-alone surface.
3. Set the look with `moisture` and `relief` (below). `set()` changes any of them live and keeps the drawing.
4. Touch screens have no Shift key, so offer a button for a palm-sized brush. With passive listeners a touch drag can also scroll the page; set `touch-action: none` on the page area if it should not.
5. For other input, call `begin`, `move`, and `end` with CSS pixels relative to the canvas. Holding within a few pixels sinks deeper, so a slightly shaky tracked hand still works.
6. Sound is off unless you pass `sound`. Real CC0 recordings come in [assets/sounds](assets/sounds/CREDITS.md): copy it next to the page when the request asks for sound, or use other licensed takes. Use `onState` to show mute and retry.
7. Check a whole drawing, a long hold, a click on a control under the sand, and the surface after `reset()`.

In another renderer or an existing project, keep its structure and port the same parts. The module covers no hand tracking, wind, or sand building up over time: revealed areas stay open until `reset()`.

## Moisture and relief

Sand has no single correct look. Two independent controls cover the range, and both run from 0 to 1:

- **`moisture`** is how damp the sand is. Dry sand is pale and slumps; damp sand is darker, with crisp edges and walls that stand.
- **`relief`** is the height of the dunes, from level to dramatic. It does not change how deep a finger goes.

| Look | `moisture` | `relief` | Reads as |
| --- | --- | --- | --- |
| `SAND_LOOKS.desert` | 0 | 0.5 | The original study: dry, loose dunes in low sun |
| `SAND_LOOKS.wetBeach` | 0.8 | 0.08 | Flat, dark sand with crisp marks |
| `SAND_LOOKS.zenGarden` | 0.15 | 0 | Pale, level and quiet |

Choose from the words in the request: "desert" or "dunes" raises relief; "beach", "shore", or "after the tide" raises moisture; "calm" or "garden" lowers both. Start from the nearest look and adjust it. If the person may want to explore, expose both as sliders with the looks as shortcuts, rather than building separate modes.

Each look also sets `color` and `sun`. Level sand needs a higher sun: a low one gives dunes their shape but makes flat ground dull.

## Observe and decompose

Study ridge direction, grain scale, furrow edges, displacement, and what remains after a hand leaves. Separate what a still photograph shows from movement inferred from video or direct observation. See [the study record](references/sand-study.md) for provenance and limits.

## Behavior and expressive controls

- Keep fine grain shading independent of the bounded height grid so resolution changes do not turn grains into large lumps.
- A fingertip creates a narrow furrow; a broad contact moves a wider patch. Redistribute displaced height to nearby rims rather than painting a dark stroke.
- Relax steep slopes downhill using elapsed time. Preserve displaced volume within the modeled domain, or explicitly account for material leaving its boundary.
- Let repeated passes alter existing ridges. Holding can increase modeled load, while fast motion unloads; label dwell and gesture load as proxies, not measured hand pressure.
- Keep settled marks after release. Introduce wind or fresh deposition only when requested; an automatic opacity fade does not describe grains moving.

Tune brush width, displacement, slope threshold, settling rate, and grain contrast separately. Keep input responsive even when the material resists movement. Avoid overly regular ridges, rubber-like stretching, bright pen lines, or constant particle spray.

## Sound mapping

Use a credited grain recording when appropriate, then shape playback with movement speed and contact area. A quiet continuous section with a crossfaded seam can support sustained movement; fade to silence on stopping. Avoid triggering a new pour on every input frame. Unlock audio during a user gesture, support mute, and clean up on interruption. Listening is needed to judge whether the sound matches the scale of the gesture.

## Study preset (Natural Effects)

These are the accepted choices of the original study, not general rules: dry, loose desert sand with a few broad, rounded dunes (an early version also had wind ripples); marks persist until redistributed; one credited CC0 pour recording shaped by speed and contact area (see the study record).

## Verify

Compare tap, slow stroke, fast swipe, hold, two-contact compression, and release. Compression is a deliberate mapping to define, not an automatically supported pinch gesture. Check overlapping strokes, rim settling, volume accounting, frame-rate consistency, reset, and phone orientation. Check audio startup and continuous movement on the target device. Report visual, listening, and camera checks separately from build success.
