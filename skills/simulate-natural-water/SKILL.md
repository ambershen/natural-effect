---
name: simulate-natural-water
description: Add an interactive layer of water on top of an existing interface, so the page lies under a pool, pond, or lake that ripples when touched, with wakes, stirring, and moving light, while the interface underneath keeps working. Includes a tested WebGL module; an image can optionally be refracted or reflected instead. Use for touch, mouse, or camera-driven water. Not for rain, waterfalls, side-view waves, or particle effects.
---

# Simulate Natural Water

Translate contact into a coherent moving surface. Establish the intended scale and setting from the request: a quiet pond, shallow pool, stream, and ocean need different motion. The Natural Effects study is an artistic surface model, not a fluid dynamics solver.

## Start here

For a web page, start from [assets/water-surface.js](assets/water-surface.js), a dependency-free ES module with a small wave simulation, wakes, stirring, light on the floor, and sound already working. Copy it into the project and adapt it; [assets/demo.html](assets/demo.html) is a complete page using it: a sample interface with the water over it.

The water is a layer over the interface the person already has. The canvas covers the page and lets every click through; the module draws only what water adds (ripples, wakes, moving light, a tint), on a transparent canvas, so the page itself is the floor.

```html
<canvas id="water" style="position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 10"></canvas>
```

```js
import { createWaterSurface, createWaterSound, attachPointer } from './water-surface.js';

const sound = createWaterSound({ entry: 'sounds/entry.mp3', flow: 'sounds/flow.mp3' }); // optional
const water = createWaterSurface(canvas, { sound });                // CSS sets the canvas size
attachPointer(water, canvas, undefined, { target: window });        // listen on the page, not the canvas
```

With `target`, the listeners are passive and capture nothing, so buttons, fields, links, and scrolling underneath behave as before while a drag also moves the water. A drag across text still selects it; set `user-select: none` on areas where the water should own the drag.

1. Decide how much the water should hide the page with `depth`: clear water keeps it readable, deep water nearly covers it. The live page is not bent by the waves; the movement shows through light, shading, and tint, which read on light and dark pages alike. For true refraction, optionally call `setView(image)` with a loaded image, a playing video, or a canvas: the water then shows that picture as its floor and the canvas becomes opaque. Straight lines, such as tiles, show movement best. `setView(null)` returns to the page; `floor: [r, g, b]` gives an opaque plain floor instead.
2. Set the look with `chop` and `depth` (below). `set()` changes them live while the waves carry on.
3. For a mirror, call `setView(video, { mirror: true })` and convert unmirrored 0–1 hand landmarks with `toSurface(x, y)`.
4. For other input, call `begin`, `move`, and `end` with CSS pixels relative to the canvas, or `drop(x, y)` for rain or a beat. For a wall or projection, raise `scale`.
5. Sound is off unless you pass `sound`. Real CC0 recordings come in [assets/sounds](assets/sounds/CREDITS.md): copy them next to the page when the request asks for sound, or use other licensed takes. Use `onState` to show mute and retry.
6. Watch it untouched for a minute, then check a tap, a fast stroke, a curl, and the calm afterwards.

Images given to `setView` from other sites need CORS permission, or the browser refuses them in WebGL. In another renderer or an existing project, keep its structure and port the same parts. The module covers no hand tracking, flowing currents, shorelines, or floating objects.

## Chop and depth

Water has no single correct look. Two independent controls cover the range, and both run from 0 to 1:

- **`chop`** is how restless the water is on its own. At 0 it is glass until touched; at 1 there is a breeze. It does not change how strongly touch moves it.
- **`depth`** is how much water hides the floor, which is the page below unless a view is set. Clear water shows its movement by gathering light on the floor (and bending a view); deep water shows it through reflected sky.

| Look | `chop` | `depth` | Reads as |
| --- | --- | --- | --- |
| `WATER_LOOKS.pool` | 0.4 | 0.12 | Clear and bright, with light playing on the floor |
| `WATER_LOOKS.pond` | 0.28 | 0.9 | Still, dark and green |
| `WATER_LOOKS.lake` | 0.75 | 0.85 | Open water in a breeze |

Choose from the words in the request: "pool", "clear", or "shallow" lowers depth; "dark", "night", or "lake" raises it; "calm" or "meditative" lowers chop. Start from the nearest look and adjust it. If the person may want to explore, expose both as sliders with the looks as shortcuts, rather than building separate modes. Each look also sets `color`, the colour of deep water.

## Surface response

- Separate entry ripples from continuous movement. A contact can launch a small outward wave; dragging produces a directional wake related to speed and direction. Avoid emitting identical rings on every frame or while stationary.
- Let motion carry beyond the contact and decay after release. Maintain independent contact state so a second finger never inherits the first finger's position or velocity.
- Stirring changes rotational motion; converging contacts can displace a local mound and surrounding trough. Do not substitute image scaling or camera zoom for water displacement.
- Keep calm background motion subordinate to interaction. Combine different spatial scales without a conspicuous repeated sine pattern: give background waves many headings and let each fade in and out across the surface, since one dominant small wave reads as stripes. Evaluate the surface while idle as well as during motion.

## Appearance and implementation

Derive reflection or refraction from surface slopes, with restrained highlights and a consistent light direction. Match the appearance to the chosen depth and material context; avoid large elastic image distortions, bright fixed stripes, and glitter unrelated to the waves. A height field is useful for this study. To make a wake, move displaced water from the old contact position to the new one; a resting finger then goes quiet by itself. Send slopes rather than heights to the shader, because slopes taken from an enlarged height map look faceted. Other models are appropriate when flow transport, boundaries, or volume matter.

Use elapsed seconds for propagation, damping, and integration. For linear damping, `exp(-rate * dt)` avoids frame-rate-dependent decay. Clamp or substep long integration gaps without slowing contact tracking. Correct for aspect ratio in distance calculations. Bound active contacts and retained wakes, and cap render resolution independently of input precision.

Camera reflections and audio response are optional. Keep image cropping and mirroring consistent with interaction coordinates. If sound is requested, make sound part of movement: contact size, speed, direction changes, and release should shape its response. Gesture-driven synthesis may use recorded source layers, filtering, envelopes, and event scheduling; describe the method accurately and retain source credits. A fingertip and broad hand can have different contact scales without arbitrarily changing pitch. Sustain sound through continuous lateral motion and fade naturally on stopping; avoid cooldowns that create silent gaps, repeated identical splashes, or sweeping tones. Audition against the intended setting: generic water audio may not read as a quiet pond. Resume audio on a user gesture and clean up on interruption.

## Verification

Over the real interface, check that a click on a button underneath still fires, that text stays readable at the chosen depth, and that the water reads on both a light and a dark page. Compare a tap, stationary hold, slow drag, fast sweep, sharp turn, release, two independent contacts, and reset. Check portrait and landscape alignment and a long frame gap. A release should leave decaying surface motion without continued input emission. Inspect mobile frame pacing and graphics failure recovery. Report observed checks separately from physical realism or device-specific audio quality.

For source locations, useful starting values, and the current model's limits, read [references/water-study.md](references/water-study.md) when adapting the Natural Effects water study. Gesture adapters can be designed with `natural-motion-interaction` when available; this skill does not require it.
