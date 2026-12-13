// Everything the gallery says and shows, in one place: the five materials, their looks, the
// request that produces each look, and how to start its surface. The modules are the ones the
// skills bundle, loaded from the skills folder. Sound is off unless a page asks for it with
// material.sound(at, onState), where at(file) gives the address of a file in the skill's assets/sounds.
import { createFogSurface, attachPointer as attachFog, FOG_LOOKS } from '../skills/simulate-natural-fog/assets/fog-surface.js';
import { createIceSurface, createIceSound, attachPointer as attachIce, ICE_LOOKS } from '../skills/simulate-natural-ice/assets/ice-surface.js';
import { createSandSurface, createSandSound, attachPointer as attachSand, SAND_LOOKS } from '../skills/simulate-natural-sand/assets/sand-surface.js';
import { createSnowSurface, createSnowSound, attachPointer as attachSnow, SNOW_LOOKS } from '../skills/simulate-natural-snow/assets/snow-surface.js';
import { createWaterSurface, createWaterSound, attachPointer as attachWater, WATER_LOOKS } from '../skills/simulate-natural-water/assets/water-surface.js';
import { mountains, street, tiles, waterLilies } from './views.js';

// Strokes drawn once on arrival. t runs 0..1; results are offsets from the centre, where 1 is
// half the shorter side of the stage.
const heart = t => {
  const a = Math.PI + t * Math.PI * 2;
  return [0.034 * 16 * Math.sin(a) ** 3, -0.034 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) - 0.06];
};
const curl = t => {
  const a = t * Math.PI * 4.2, r = 0.12 + t * 0.5;
  return [Math.cos(a) * r, Math.sin(a) * r];
};
const wave = t => [-0.75 + t * 1.5, 0.24 * Math.sin(t * Math.PI * 2.6)];
const slide = t => [-0.6 + t * 0.95, 0.3 - t * 0.5 + 0.06 * Math.sin(t * 5)];

const palm = { label: 'Palm', begin: { radius: 43 } };

export const MATERIALS = [
  {
    id: 'water', name: 'Water', place: 'Lake Tahoe, CA', skill: 'simulate-natural-water', hint: 'Drag, tap, or curl a stroke to stir.',
    create(canvas, options) { const s = createWaterSurface(canvas, options); const lilies = waterLilies(); s.setView(lilies.image.complete && lilies.image.naturalWidth ? lilies.image : tiles()); lilies.then(view => s.setView(view), () => {}); return s; },
    attach: attachWater, reset: 'Still the water',
    sound: (at, onState) => createWaterSound({ entry: at('entry.mp3'), flow: at('flow.mp3'), onState }),
    controls: [['chop', 'Chop', 'Glass', 'Breeze'], ['depth', 'Depth', 'Clear', 'Deep']],
    looks: [
      ['pool', 'Pool', WATER_LOOKS.pool, 'a clear swimming pool seen from above, with light playing on the tiles and ripples when I touch it'],
      ['pond', 'Pond', WATER_LOOKS.pond, 'a still, dark pond at dusk that sends out slow rings when I touch it'],
      ['lake', 'Lake', WATER_LOOKS.lake, 'open lake water in a light breeze, with wakes that follow my finger'],
    ],
    stroke: { path: wave, seconds: 2.6, hold: 0 },
  },
  {
    id: 'ice', name: 'Ice', place: 'Chicago, IL', skill: 'simulate-natural-ice', hint: 'Slide to rub the frost. Hold still to crack it.',
    create: (canvas, options) => createIceSurface(canvas, options),
    attach: attachIce, reset: 'Refreeze',
    sound: (at, onState) => createIceSound({ rub: at('rub.mp3'), cracks: [at('crack-1.mp3'), at('crack-2.mp3')], onState }),
    controls: [['frost', 'Frost', 'Clear', 'White'], ['thickness', 'Thickness', 'Fragile', 'Thick']],
    looks: [
      ['pond', 'Frozen pond', ICE_LOOKS.pond, 'a frozen pond that I can scratch with a finger, and that cracks when I press and hold'],
      ['blackIce', 'Black ice', ICE_LOOKS.blackIce, 'clear black ice over dark water that is hard to crack'],
      ['rime', 'Rime', ICE_LOOKS.rime, 'a white crust of rime over thin ice that breaks easily'],
    ],
    stroke: { path: slide, seconds: 1.8, hold: 1.6 },
  },
  {
    id: 'fog', name: 'Fog', place: 'Salt Lake City, Utah', skill: 'simulate-natural-fog', hint: 'Write with a finger. The glass slowly fogs over again.',
    create: (canvas, options) => createFogSurface(canvas, options),
    view: look => look === 'daylight' ? mountains() : street(),
    attach: attachFog, reset: 'Fog over', tool: { label: 'Wipe', begin: { action: 'wipe' } },
    controls: [['mist', 'Mist', 'Thin', 'Thick'], ['glow', 'Glow', 'None', 'Bright']],
    looks: [
      ['cityGlow', 'City glow', FOG_LOOKS.cityGlow, 'a fogged window at night, with blurred city lights behind it, that I can write on'],
      ['heavyMist', 'Heavy mist', FOG_LOOKS.heavyMist, 'a window so thick with condensation that the view only shows where I wipe it'],
      ['daylight', 'Daylight', FOG_LOOKS.daylight, 'a fogged window on a winter morning, with mountains behind it, that I can draw on'],
    ],
    stroke: { path: heart, seconds: 2.6, hold: 0 },
  },
  {
    id: 'sand', name: 'Sand', place: 'New Mexico', skill: 'simulate-natural-sand', hint: 'Drag to draw. Hold to sink deeper.',
    create: (canvas, options) => createSandSurface(canvas, options),
    attach: attachSand, reset: 'Smooth', tool: palm,
    sound: (at, onState) => createSandSound({ url: at('pour.mp3'), from: 8, to: 15, onState }),
    controls: [['moisture', 'Moisture', 'Dry', 'Damp'], ['relief', 'Relief', 'Level', 'Dunes']],
    looks: [
      ['desert', 'Desert', SAND_LOOKS.desert, 'desert dunes in low sun that I can draw in, where the edges slump like loose sand'],
      ['wetBeach', 'Wet beach', SAND_LOOKS.wetBeach, 'a wet beach after the tide that I can write on, with crisp edges'],
      ['zenGarden', 'Zen garden', SAND_LOOKS.zenGarden, 'a quiet zen garden of pale, level sand that I can rake with a finger'],
    ],
    stroke: { path: curl, seconds: 3.4, hold: 0 },
  },
  {
    id: 'snow', name: 'Snow', place: 'New York', skill: 'simulate-natural-snow', hint: 'Drag to trace. Hold to press deeper.',
    create: (canvas, options) => createSnowSurface(canvas, options),
    attach: attachSnow, reset: 'Fresh snow', tool: palm,
    sound: (at, onState) => createSnowSound({ swish: { url: at('swish.mp3'), from: 4, to: 30 }, crunch: { url: at('crunch.mp3'), from: 6.2, to: 40 }, onState }),
    controls: [['softness', 'Softness', 'Packed', 'Powder'], ['snowfall', 'Snowfall', 'None', 'Heavy']],
    looks: [
      ['freshPowder', 'Fresh powder', SNOW_LOOKS.freshPowder, 'untouched powder snow that keeps every mark I press into it'],
      ['snowyDay', 'Snowy day', SNOW_LOOKS.snowyDay, 'a snowy day where falling crystals slowly cover what I draw'],
      ['blizzard', 'Blizzard', SNOW_LOOKS.blizzard, 'deep snow in a blizzard that quickly buries my tracks'],
      ['packed', 'Packed', SNOW_LOOKS.packed, 'firm, packed snow that only takes shallow prints'],
    ],
    stroke: { path: heart, seconds: 3, hold: 0 },
  },
].map(m => ({ ...m, looks: m.looks.map(([id, name, values, request]) => ({ id, name, values, request })) }));

/** The request to give a coding agent. Moved sliders are added as exact settings; sound is asked for when it is on. */
export function requestFor(material, look, values, { sound = false } = {}) {
  const changed = material.controls.filter(([key]) => Math.abs(values[key] - look.values[key]) > 0.005);
  const settings = changed.map(([key]) => `${key} to ${values[key].toFixed(2)}`).join(' and ');
  return `Use the ${material.skill} skill to make a full-screen web page: ${look.request}. `
    + (settings ? `Start from the ${look.id} look and set ${settings}.` : `Use the ${look.id} look.`)
    + (sound && material.sound ? ' Add the sound that comes with the skill.' : '');
}
