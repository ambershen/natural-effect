---
name: simulate-natural-fog
description: Add interactive fogged glass on top of an existing interface, such as a web app or page that mists over and can be written on with a finger, wiped with a palm, and watched fog over again, while the interface underneath keeps working. Can also fog an image or live camera, such as a steamy mirror. Includes a tested canvas module. Not for atmospheric fog or 3D fog volumes.
---

# Simulate Natural Fog

Lay a translucent surface over an interface the person already has, and let it be cleared locally. Separate the view behind the glass, fog veil, clearing mask, and recovery state. Treat fogged glass as a temporary canvas: the interface remains present and usable, and touch changes how clearly it can be seen.

## Start here

For a web page, start from [assets/fog-surface.js](assets/fog-surface.js), a dependency-free ES module with the veil, clearing mask, writing, wiping, and recovery already working. Copy it into the project and adapt it; [assets/demo.html](assets/demo.html) puts it over a small sample page.

```html
<canvas id="fog" style="position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 10"></canvas>
```

```js
import { createFogSurface, attachPointer } from './fog-surface.js';

const fog = createFogSurface(canvas);        // no view: the live page is behind the glass
attachPointer(fog, canvas, e => ({ action: e.shiftKey ? 'wipe' : 'write' }), { target: window });
```

The canvas lets every click through, and `target` listens on the page instead (any element, or `window`) with passive listeners: buttons, inputs, and links keep working, and dragging also writes on the glass. A plain click leaves a small fingertip mark. Without a view, the module inserts two blur layers just before the canvas (same box, `pointer-events: none`) that blur the page itself with CSS `backdrop-filter`, and cuts the blur away where the glass was wiped with a `mask-image` made from the clearing mask; the veil and texture are drawn on the transparent canvas. Two layers, because changing the mask of an element with a backdrop filter makes Chrome drop the blur for a frame: the new mask goes on the hidden layer and the two swap once it is drawn. Do not move the mask onto a single element. Wiped paths show the page sharp, then fog over again.

Dragging across text also selects it. If that is unwanted, set `user-select: none` on the area that draws. On touch screens a drag may scroll the page and end the stroke; give the drawing area `touch-action: none` if fingers should write. Touch screens have no Shift key, so offer a button or another way to wipe. Keep the page's own controls for the fog outside the target, or above the canvas, so dragging a slider does not write.

Optional extra: `fog.setView(source)` puts a picture behind the glass instead of the page (a loaded image, a playing video, or a canvas). The canvas then paints the view itself and is opaque; `setView(null)` returns to the page. Without `target`, `attachPointer` listens on the canvas as before, which needs the canvas to receive pointer events.

1. Choose what is behind the glass. Over an interface, the reveal is the interface itself. With a view, the reveal carries the piece, so give it light and detail worth uncovering; if it is an animated canvas, call `refreshView()` after each redraw.
2. Connect input through `begin`, `move`, and `end`, or `attachPointer`. Positions are CSS pixels relative to the canvas.
3. For a mirror, call `setView(video, { mirror: true })` and convert unmirrored 0–1 hand landmarks with `toSurface(x, y)`, which applies the same crop and flip.
4. Set the look with `mist` and `glow` (below), then tune `brush`, `hold`, and `fade`. `set()` changes any of them live and keeps the drawing. Other controls belong to the piece, not the module.
5. Check a whole word or heart from first touch to final disappearance.

In another renderer or an existing project, keep its structure and port the same parts. The module covers no sound, hand tracking, breath, or droplets.

## Mist and glow

Fogged glass has no single correct look. Two independent controls cover the range, and both run from 0 to 1:

- **`mist`** is how much condensation is on the glass. It moves blur, veil, and bead grain together. At 0 the glass is clean; at 1 the view is almost gone.
- **`glow`** is how strongly light behind the glass bleeds through. It lifts lamps, signs, and windows more than dark walls.

| Look | `mist` | `glow` | `tint` | Reads as |
| --- | --- | --- | --- | --- |
| `FOG_LOOKS.daylight` | 0.5 | 0 | default grey | The original study: an even, quiet veil |
| `FOG_LOOKS.cityGlow` | 0.25 | 0.6 | dark slate | A thin film with bright, saturated lights |
| `FOG_LOOKS.heavyMist` | 0.85 | 0.35 | slate | Thick, grainy condensation with faint lights |

Choose from the words in the request: "dreamy", "neon", or "bokeh" lean toward glow; "steamy", "shower", or "thick" lean toward mist. Start from the nearest look and adjust it. If the person may want to explore, expose both as sliders and offer the looks as shortcuts, rather than building separate modes. `tint` is the colour of the fog itself: match it to the light in the room, dark at night and pale by day.

Over a live page, `mist` sets the page blur and veil together; around 0.2 text is softened but still readable (a light daylight film is `{ mist: 0.21, glow: 0.04 }`). A page's lights cannot be picked out, so `glow` only lets more colour and brightness through the blur. Without a `tint`, the veil over a page is a pale film; a dark `tint` reads as smoked glass.

In another renderer, keep the two independent: pick out the lights before blurring them, and add them after the veil. Raising brightness by thinning the veil makes the glass look cleaner, not brighter.

## Material and interaction

- Writing clears a narrow feathered path; palm wiping clears a substantially broader area. Keep gesture recognition separate from mask rendering so touch and camera input can share the material response.
- Use spatially sampled strokes to bridge input samples without dotted gaps. Keep each contact's previous position independent and end it on release or interruption.
- Preserve a gesture coherently while it is active. If recovery starts after release, age the completed gesture consistently so its beginning does not disappear while its end is still being drawn.
- Recover through gradual local opacity and edge softness changes. Avoid isolated circular nuclei, hard final disappearance, or indefinitely visible residual marks unless requested.

## Appearance and controls

Use a blurred version of the actual background beneath a subtle cloudy veil. Over a page, that is the page itself through `backdrop-filter`; the mask must clip the blur and the veil together, or wiped paths stay soft. For a live mirror, update both the clear and blurred views and use the same cover crop and mirror transform for hand coordinates. Avoid baked highlights that remain when fog density approaches zero. Scale fog texture with fog opacity; at zero density, the background should remain clean.

Treat controls as perceptual mappings unless an actual thermodynamic model exists. Do not present mist, temperature, or density as a dew-point calculation.

Droplets are optional, not a requirement for condensation. If requested, model accumulation, gravity-driven movement, merging, and trails, and judge local clearing and recovery around moving moisture; do not add fixed glossy beads as a shortcut or translate the whole drawing downward. Recovery timing can remain internal without exposing Hold or Fade controls.

## Sound and other input

Breath input is a separate optional adapter. Microphone noise alone cannot identify the mouth's location or reliably distinguish breath from speech and room noise. Keep it opt-in and experimental until tested with the selected microphone. Do not claim that breath-localized clearing is implemented when clearing is centered.

Silence is a valid default. If sound is requested, audition real rubbing recordings and movement-controlled envelopes; do not infer success from audio decoding.

## Verification

Sweep mist and glow through their full ranges, including both at 0, both at 1, and full glow at zero mist, which should be clean glass. Check for fixed light spots, residual particles, blurred lights that do not line up with the sharp ones, and droplets appearing unexpectedly. Over an interface, check that a click on a button underneath still fires, that inputs still take focus and typing, and that a wiped path shows the page sharp. Test narrow writing, broad wiping, release, recovery, reset, resize, and camera crop alignment. Check repeated mode switches and interruption for connecting lines. Cache brush textures and bound stroke history or compact it for long sessions.

Judge recovery on a complete word or heart through its entire life, not only one short stroke: release time, first visible recovery, and final disappearance, with local contrast against the actual background.

## Study preset (Natural Effects)

These are the accepted choices of the original study, not general rules:

- No droplets at any temperature. A gravity-trail droplet version is an open experiment, kept separate from this default.
- Two controls: Dirty Level sets veil opacity; a warmer Temperature makes the veil lighter with less blur. Both are artistic mappings. The bundled module replaces them with `mist` and `glow`; `FOG_LOOKS.daylight` matches the study's defaults.
- Pinch to write, open palm to wipe, release to stop, when driven by a camera.

## Related skills and references

`natural-motion-interaction` can guide camera adapters when available, but is not required. `temporary-canvas` combines this surface with sand and snow.

For parameters, the reasons behind them, and unfinished experiments, read [references/fog-study.md](references/fog-study.md).
