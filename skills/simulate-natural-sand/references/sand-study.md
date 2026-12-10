# Sand study record

## Bundled starter

`assets/sand-surface.js` is extracted from the Natural Effects application at commit `355b62b` (October 26, 2026). `moisture: 0, relief: 0.5` reproduces its dunes, furrows, settling, grain, light, and sound mix, and was compared side by side with the original page. It differs where noted:

- `moisture`, `relief`, `color`, and `sun` are new controls. Every look except `desert` is new tuning that has not been reviewed.
- Holding means staying within 3 px for 150 ms. The application treats a 1 px wobble as movement: in a test, a shaky three-second hold reached half the depth of a steady one.
- The grain shader uses a hash without `sin()`. The original showed a faint diagonal pattern in the grain.
- A small height change, such as a phone's address bar collapsing, keeps the drawing. Rotating or a large resize starts with smooth sand. The application cleared it on any resize.
- A lost graphics context is rebuilt with the drawing intact instead of reloading the page.

Automated checks in desktop Chrome covered hold depth at 30, 60, and 120 fps, steady and shaky holds, conserved volume, marks after 60 seconds, both controls, independent contacts, emulated touch, resize, context loss, and sound with the study's recording: silence while holding, fading, mute, and retry after a failed download. Nobody has listened to the result. Safari, physical phones, pens, and camera input have not been tested.

## Implementation evidence

Source: the Natural Effects source project (`ambershen/dirty-window`, private), `docs/SAND-SNOW-STUDY.md`, consulted October 15, 2026. Application code and recordings are maintained separately; inspect current source before copying parameters.

The documented prototype separates full-resolution WebGL grain from a bounded deformation grid. Broad rounded hills form the initial surface; the study document also describes warped wind ripples, which the current code no longer has. Displacement and downhill relaxation conserve modeled volume. Dwell ramps load to full over about 3.3 seconds in the current code (0.28 per second); faster movement unloads it. These are implementation choices, not universal material constants.

Documented checks include visible ridges and granular strokes, volume conservation calculations, and a production build. The camera test returned “Could not start video source”; live tracking accuracy was not established. Do not turn these checks into a claim of physical realism or a new user acceptance result.

## Reference provenance

The original study inspected [Sahara ripples](https://wibnet.nl/natuur/bodem/wat-zit-er-onder-het-zand-van-de-sahara) and [Michael Mellinger's Erg Chebbi photograph](https://www.flickr.com/photos/theworldismycanvas/3212006676). Photos informed appearance and were not redistributed. They do not validate settling dynamics.

Audio: [sand-on-sand pour by martinimeniscus](https://freesound.org/people/martinimeniscus/sounds/199332/), credited as CC0 in the source application's `public/audio/CREDITS.md`. The prototype loops a middle section around 8–15 seconds with a crossfade, low-pass filtering, and gain driven by speed and brush area. Preserve attribution and verify the source license when acquiring assets; no audio file is bundled here.
