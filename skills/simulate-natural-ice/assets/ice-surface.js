// Interactive thin ice over water on a 2D canvas. No dependencies. MIT, from the Natural Effects study.
//
//   const sound = createIceSound({ rub: 'sounds/rub.mp3', cracks: ['sounds/crack-1.mp3', 'sounds/crack-2.mp3'] }); // optional, CC0 files in sounds/
//   const ice = createIceSurface(canvas, { sound });   // canvas sized by CSS
//   const detach = attachPointer(ice, canvas);         // mouse, touch, pen
//   ice.set({ frost: 0.8, thickness: 0.2 });           // or ice.set(ICE_LOOKS.blackIce)
//
// Glide and rub to thin the frost, hold still to load and crack the ice. All coordinates are
// CSS pixels relative to the canvas. This is an artistic response, not an elasticity solver.

// Points on the same material, not separate modes: blend between them freely.
export const ICE_LOOKS = {
  pond: { frost: 0.5, thickness: 0.5 },       // the study: gray-white, cracks under a short hold
  blackIce: { frost: 0.05, thickness: 0.75 },  // clear and dark, reluctant to break
  rime: { frost: 0.95, thickness: 0.2 },      // white crust over a thin, fragile sheet
};

const ICE_DEFAULTS = {
  frost: 0.5,        // 0..1 surface cover: 0 is clear dark ice, 1 is white rime
  thickness: 0.5,    // 0..1 resistance: 0 breaks almost at once and widely, 1 only hairlines
  refrost: 30,       // seconds for rubbed frost to return halfway
  sound: null,       // createIceSound(...) or any object with the same methods
  maxDpr: 1.5,
  seed: 1,           // texture, plates and cracks, so runs can be compared
  clock: () => performance.now(), // ms; inject for tests
  autoStart: true,   // false: call step() yourself
};

const clamp01 = v => Math.min(1, Math.max(0, v));
// Value at 0, 0.5 and 1. The middle column is the accepted study.
const through = (t, [a, b, c]) => t < 0.5 ? a + (b - a) * t * 2 : b + (c - b) * (t * 2 - 1);
const MARGIN = 60;          // plates reach past the edges, so no rough border shows
const CELL = 2;             // friction mask: CSS pixels per cell
const STILL_RADIUS = 3;     // px of wobble that still counts as holding
const STILL_TIME = 300;     // ms inside that radius before load builds; shorter cracks under slow writing
const MAX_LOAD = 4;

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

function makeLayer(w = 1, h = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { c, g: c.getContext('2d') };
}

function randomFrom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Keep the part of a polygon that is nearer to a than to b.
function clip(poly, a, b) {
  const nx = b.x - a.x, ny = b.y - a.y, c = (b.x * b.x + b.y * b.y - a.x * a.x - a.y * a.y) / 2, out = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const dp = p.x * nx + p.y * ny - c, dq = q.x * nx + q.y * ny - c;
    if (dp <= 0) out.push(p);
    if ((dp <= 0) !== (dq <= 0)) out.push(mix(p, q, dp / (dp - dq)));
  }
  return out;
}

export function createIceSurface(canvas, options = {}) {
  const settings = { ...ICE_DEFAULTS, ...options };
  const ctx = canvas.getContext('2d');
  const random = randomFrom(settings.seed);
  const rand = (a, b) => a + random() * (b - a);
  const deep = makeLayer(), frost = makeLayer(), rime = makeLayer(), texture = makeLayer();
  const damage = makeLayer(), sheet = makeLayer(); // finished cracks; the whole still surface
  const mask = makeLayer(), reveal = makeLayer(), water = makeLayer();

  let w = 1, h = 1, dpr = 1, fieldW = 0, fieldH = 0, raf = 0, destroyed = false;
  let edges = [], cells = [], squeeze = null, last = settings.clock();
  let sheetDirty = true;
  const contacts = new Map();

  // --- Ice texture ---------------------------------------------------------
  function drawTextures() {
    for (const { c } of [deep, frost, rime, texture]) { c.width = w; c.height = h; }
    const area = w * h;
    // Clear ice: dark water, with clouds and bubbles suspended at different depths.
    let g = deep.g, fill = g.createLinearGradient(0, 0, w, h);
    fill.addColorStop(0, '#39423f'); fill.addColorStop(0.5, '#222a28'); fill.addColorStop(1, '#333c39');
    g.fillStyle = fill; g.fillRect(0, 0, w, h);
    clouds(g, 24, i => i % 4 ? [150, 164, 157, 0.1] : [10, 14, 13, 0.22]);
    for (let i = 0; i < area / 2600; i++) {
      const x = rand(0, w), y = rand(0, h), r = rand(0.5, 1) ** 3 * 6, pale = rand(0.06, 0.3);
      g.beginPath(); g.ellipse(x, y, r, r * 0.7, -0.4, 0, Math.PI * 2);
      g.fillStyle = `rgba(214,222,217,${pale * 0.5})`; g.fill();
      g.strokeStyle = `rgba(235,240,236,${pale})`; g.lineWidth = 0.7; g.stroke();
    }

    // Frost: the study's gray-white sheet with shallow bubbles, abrasion, grain and a sheen.
    g = frost.g;
    fill = g.createLinearGradient(0, 0, w, h);
    fill.addColorStop(0, '#e6e7e5'); fill.addColorStop(0.35, '#c4c7c5');
    fill.addColorStop(0.7, '#989e9c'); fill.addColorStop(1, '#d6d8d5');
    g.fillStyle = fill; g.fillRect(0, 0, w, h);
    clouds(g, 35, i => i % 3 ? [247, 248, 245, 0.086] : [69, 75, 72, 0.125]);
    g.strokeStyle = '#fafbf835'; g.lineWidth = 0.7;
    for (let i = 0; i < area / 900; i++) {
      const r = rand(0.3, 2.8);
      g.beginPath(); g.ellipse(rand(0, w), rand(0, h), r, r * 0.6, -0.4, 0, Math.PI * 2); g.stroke();
    }
    g.strokeStyle = '#f7f8f50b'; g.lineWidth = 0.5;
    for (let i = 0; i < 500; i++) {
      const x = rand(0, w), y = rand(0, h);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(5, 90), y - rand(2, 30)); g.stroke();
    }
    grain(g, 7, (x, y) => 0.08 + cover(x, y) * 0.28, 0.2);
    fill = g.createLinearGradient(0, 0, w, h);
    for (const [at, colour] of [[0, '00'], [0.25, '00'], [0.36, '38'], [0.43, '08'], [1, '00']]) fill.addColorStop(at, '#fafbf8' + colour);
    g.fillStyle = fill; g.fillRect(0, 0, w, h);

    // Rime: white crystals that gather in the same drifts as the frost grain.
    grain(rime.g, 1.6, (x, y) => 0.25 + cover(x, y) * 0.75, 0.04);
    blendTexture();
  }
  // Soft clouds are summed in floating point on a coarse grid, then enlarged. Dozens of faint
  // canvas gradients would each be dithered with one pattern and add up to a visible weave.
  function clouds(g, count, colourAt) {
    const gw = Math.ceil(w / 8), gh = Math.ceil(h / 8), sum = new Float32Array(gw * gh * 4);
    for (let i = 0; i < count; i++) {
      const x = rand(0, w), y = rand(0, h), r = rand(40, Math.max(80, w * 0.4));
      const [red, green, blue, peak] = colourAt(i);
      for (let cy = 0; cy < gh; cy++) for (let cx = 0; cx < gw; cx++) {
        const near = 1 - Math.hypot((cx + 0.5) * w / gw - x, (cy + 0.5) * h / gh - y) / r;
        if (near <= 0) continue;
        const alpha = peak * near, k = (cy * gw + cx) * 4; // premultiplied source-over
        sum[k] = red * alpha + sum[k] * (1 - alpha);
        sum[k + 1] = green * alpha + sum[k + 1] * (1 - alpha);
        sum[k + 2] = blue * alpha + sum[k + 2] * (1 - alpha);
        sum[k + 3] = alpha + sum[k + 3] * (1 - alpha);
      }
    }
    const layer = makeLayer(gw, gh), image = layer.g.createImageData(gw, gh);
    for (let k = 0; k < sum.length; k += 4) {
      const alpha = sum[k + 3] || 1;
      for (let n = 0; n < 3; n++) image.data[k + n] = sum[k + n] / alpha;
      image.data[k + 3] = sum[k + 3] * 255;
    }
    layer.g.putImageData(image, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.drawImage(layer.c, 0, 0, w, h);
  }
  const cover = (x, y) => (Math.sin(x * 0.013 + y * 0.006) + Math.sin(y * 0.018 - x * 0.008) + 2) / 4;
  function grain(g, every, alphaAt, darkShare) {
    const noise = makeLayer(w, h), image = noise.g.createImageData(w, h), d = image.data;
    for (let n = w * h / every; n > 0; n--) {
      const x = Math.floor(random() * w), y = Math.floor(random() * h), k = (y * w + x) * 4, size = rand(0.3, 1.2);
      const dark = random() < darkShare;
      d[k] = dark ? 112 : 255; d[k + 1] = dark ? 121 : 255; d[k + 2] = dark ? 115 : 250;
      d[k + 3] = 255 * alphaAt(x, y) * Math.min(1, size * size);
    }
    noise.g.putImageData(image, 0, 0);
    g.drawImage(noise.c, 0, 0);
  }
  function blendTexture() {
    const g = texture.g, amount = clamp01(settings.frost);
    g.globalAlpha = 1; g.drawImage(deep.c, 0, 0);
    g.globalAlpha = through(amount, [0, 1, 1]); g.drawImage(frost.c, 0, 0);
    g.globalAlpha = through(amount, [0, 0, 0.3]); g.fillStyle = '#f6f8f6'; g.fillRect(0, 0, w, h);
    g.globalAlpha = through(amount, [0, 0, 1]); g.drawImage(rime.c, 0, 0);
    g.globalAlpha = 1;
    sheetDirty = true;
  }

  // --- Plates and cracks ---------------------------------------------------
  // Neighbours share one rough boundary, so the plates always fit together.
  function rough(a, b, depth = 3) {
    if (!depth || distance(a, b) < 8) return [a, b];
    const m = mix(a, b, rand(0.4, 0.6)), bend = rand(-0.11, 0.11), dx = b.x - a.x, dy = b.y - a.y;
    m.x -= dy * bend; m.y += dx * bend;
    return [...rough(a, m, depth - 1).slice(0, -1), ...rough(m, b, depth - 1)];
  }
  function freeze() {
    edges = []; cells = [];
    const x0 = -MARGIN, y0 = -MARGIN, x1 = fieldW + MARGIN, y1 = fieldH + MARGIN;
    const size = Math.max(100, Math.min(fieldW, fieldH) * 0.3), sites = [], index = new Map();
    for (let y = y0; y < y1 + size; y += size) for (let x = x0; x < x1 + size; x += size) {
      sites.push({ x: x + random() * size * 0.95, y: y + random() * size * 0.95 });
    }
    sites.forEach((site, i) => {
      let poly = [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
      for (let j = 0; j < sites.length && poly.length; j++) if (j !== i) poly = clip(poly, site, sites[j]);
      if (poly.length < 3) return;
      const cell = { polygon: [], shade: random(), edges: [], sink: 0 };
      poly.forEach((p, j) => {
        const q = poly[(j + 1) % poly.length];
        const key = [p, q].map(v => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).sort().join('|');
        if (!index.has(key)) {
          index.set(key, edges.length);
          edges.push({ points: rough(p, q), width: rand(0.6, 3.4), open: 0, target: 0, cells: 0 });
        }
        const edge = edges[index.get(key)];
        edge.cells++; cell.edges.push(edge);
        const path = distance(edge.points[0], p) < 1 ? edge.points : [...edge.points].reverse();
        cell.polygon.push(...path.slice(0, -1));
      });
      cells.push(cell);
    });
    damage.c.width = Math.round(fieldW * dpr); damage.c.height = Math.round(fieldH * dpr);
    damage.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const p of contacts.values()) p.crack = null;
    sheetDirty = true;
  }
  // A contact crack: 5-7 wandering paths of unequal length, each with a late side branch.
  function newCrack(x, y) {
    const rays = [], count = 5 + Math.floor(random() * 3), offset = random() * 6.28;
    for (let i = 0; i < count; i++) {
      let angle = offset + i / count * 6.28 + rand(-0.25, 0.25), at = { x, y };
      const points = [at], steps = Math.round(rand(11, 24));
      for (let j = 0; j < steps; j++) {
        angle += rand(-0.325, 0.325);
        at = { x: at.x + Math.cos(angle) * rand(9, 22), y: at.y + Math.sin(angle) * rand(9, 22) };
        points.push(at);
      }
      const fork = Math.floor(rand(3, 8)), side = angle + (random() < 0.5 ? -1 : 1) * rand(0.7, 1.2), reach = rand(50, 120);
      const start = points[fork], end = { x: start.x + Math.cos(side) * reach, y: start.y + Math.sin(side) * reach };
      const branch = rough(start, end, 4);
      points.tapered = branch.tapered = true;
      rays.push({ points, progress: 0, delay: 0, width: rand(0.7, 2.5) });
      rays.push({ points: branch, progress: 0, delay: fork + rand(0, 4), width: rand(0.5, 1.5) });
    }
    return { x, y, amount: 0, rays };
  }
  // Returns true while something is still breaking.
  function press(p, dt) {
    if (p.load < 0.3) return false;
    if (p.crack && distance(p.crack, p) > 35) bake(p); // pressing elsewhere keeps the old crack
    p.crack ??= newCrack(p.x, p.y);
    const { crack } = p, thick = clamp01(settings.thickness);
    crack.amount = Math.max(crack.amount, p.load);
    // Thick ice cracks too, but the paths stop short.
    const extent = Math.min(1, p.load / 1.6) * through(thick, [1, 1, 0.45]);
    let growing = false;
    for (const ray of crack.rays) {
      if (ray.delay > 0) { ray.delay -= dt * (2 + p.load * 3); growing = true; continue; }
      const end = (ray.points.length - 1) * extent;
      if (ray.progress < end) { ray.progress = Math.min(end, ray.progress + dt * (2 + p.load * 3)); growing = true; }
    }
    // Pressure widens the nearest seams first and spreads outward as the load builds.
    const reach = (25 + p.load * 90) * through(thick, [1.5, 1, 0.5]), gain = 0.48 * through(thick, [1.6, 1, 0.35]);
    for (const edge of edges) {
      let near = Infinity;
      for (const point of edge.points) near = Math.min(near, distance(p, point));
      if (near < reach) edge.target = Math.max(edge.target, Math.min(1, (1 - near / reach) * p.load * gain));
    }
    sheetDirty = true;
    return growing || p.load < MAX_LOAD;
  }
  // A finished crack moves into one bitmap, so any amount of damage costs the same to draw.
  function bake(p) {
    if (p.crack) drawCrack(damage.g, p.crack);
    p.crack = null; sheetDirty = true;
  }
  function drawCrack(g, crack) {
    const strength = Math.min(1, crack.amount * 0.4);
    for (const ray of crack.rays) if (ray.progress > 0) seam(g, ray.points, ray.width, strength, ray.progress);
  }
  // Wide pale lip, dark gap, thin bright rim on the lit side. Each is one filled ribbon:
  // separate translucent strokes overlap at every joint and make the crack look beaded.
  function seam(g, points, width, strength, progress = points.length - 1) {
    const whole = Math.floor(progress), path = points.slice(0, whole + 1);
    const growing = whole < points.length - 1;
    if (growing && progress > whole) path.push(mix(points[whole], points[whole + 1], progress - whole));
    if (path.length < 2) return;
    const spine = path.map((p, i) => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
      const length = distance(a, b) || 1, t = i / (points.length - 1);
      return {
        p, nx: -(b.y - a.y) / length, ny: (b.x - a.x) / length,
        varied: width * (0.55 + Math.sin(t * 9 + width) * 0.23 + Math.sin(t * 23) * 0.12),
        taper: points.tapered ? Math.min(1, (path.length - 1 - i) / 4 + 0.12) : 1, // cracks end in a hairline
      };
    });
    const ribbon = (style, size, shift = 0) => {
      const side = (sign, list) => list.forEach(v => {
        const half = sign * size(v.varied) * v.taper / 2;
        g.lineTo(v.p.x - shift * 0.8 + v.nx * half, v.p.y - shift + v.ny * half);
      });
      g.beginPath(); side(1, spine); side(-1, [...spine].reverse()); g.closePath();
      g.fillStyle = style; g.fill();
    };
    const pale = through(clamp01(settings.frost), [0.6, 1, 1]); // softer lines on dark ice
    ribbon(`rgba(245,247,241,${(0.12 + strength * 0.15) * pale})`, v => v * 4 + strength * 3);
    ribbon(`rgba(65,75,69,${0.16 + strength * 0.35})`, v => v + strength * 2);
    ribbon(`rgba(255,255,249,${(0.35 + strength * 0.45) * pale})`, v => Math.max(0.5, v * 0.6), 1);
  }
  function drawSheet(dt) {
    let moving = false;
    for (const edge of edges) {
      const gap = edge.target - edge.open;
      if (gap > 0.002) { edge.open += gap * (1 - Math.exp(-dt * 5)); moving = true; }
    }
    const g = sheet.g;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.drawImage(texture.c, 0, 0, w, h);
    const outline = points => { g.beginPath(); points.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); };
    const dim = through(clamp01(settings.frost), [0.45, 1, 1]);
    for (const cell of cells) {
      const open = cell.edges.reduce((sum, edge) => sum + edge.open, 0) / cell.edges.length;
      const drop = Math.max(0, open - 0.35) * 9 - cell.sink;
      if (drop > 0.01) { cell.sink += drop * (1 - Math.exp(-dt * 3)); moving = true; }
      g.save(); outline(cell.polygon);
      g.fillStyle = `rgba(${cell.shade > 0.5 ? '255,255,252' : '63,70,66'},${(0.035 + cell.shade * 0.09) * dim})`; g.fill();
      if (cell.sink > 0.2) { // a settled plate slides slightly under its neighbours' edge
        g.fillStyle = '#58605b'; g.fill();
        g.translate(cell.sink * 0.45, cell.sink); outline(cell.polygon); g.clip();
        g.drawImage(texture.c, -12, -12, w + 24, h + 24); // oversize, or the window edge shows a strip
        g.fillStyle = '#ffffff0a'; g.fillRect(0, 0, w, h);
      }
      g.restore();
    }
    for (const edge of edges) if (edge.cells > 1) seam(g, edge.points, edge.width, edge.open);
    g.drawImage(damage.c, 0, 0, fieldW, fieldH);
    for (const p of contacts.values()) if (p.crack) drawCrack(g, p.crack);
    sheetDirty = moving;
  }

  // --- Friction writing ----------------------------------------------------
  // Worn frost is kept in floating point with one shared decay. Do not fade an 8-bit canvas by
  // a small alpha every frame: each step rounds to nothing and the marks never refrost.
  let worn = new Float32Array(1), cw = 1, ch = 1, wornAt = last, rubbedAt = -Infinity, lastMask = -Infinity;
  let pixels = mask.g.createImageData(1, 1);
  const decay = now => Math.exp(-Math.max(0, now - wornAt) / 1000 * Math.LN2 / settings.refrost);
  function settleWear(now) {
    const k = decay(now);
    for (let i = 0; i < worn.length; i++) worn[i] *= k;
    wornAt = now;
  }
  function rub(ax, ay, bx, by, seconds, now) {
    const length = Math.hypot(bx - ax, by - ay);
    if (length < 0.5) return;
    if (now - wornAt > 2000) settleWear(now); // keeps the shared factor near 1
    const k = decay(now), steps = Math.ceil(length / 2.5), speed = length / Math.max(0.008, seconds);
    // Slow or repeated rubbing wears the frost; a fast swipe hardly touches it.
    const effort = Math.min(0.19, Math.max(0.005, 13 / (speed + 35)));
    for (let i = 1; i <= steps; i++) {
      const x = ax + (bx - ax) * i / steps, y = ay + (by - ay) * i / steps;
      const uneven = 0.48 + 0.24 * Math.sin(x * 0.071 + y * 0.049) + 0.18 * Math.sin(y * 0.137 - x * 0.089);
      const r = (5.5 + uneven * 4) / CELL, cx = x / CELL, cy = y / CELL;
      for (let j = Math.max(0, Math.floor(cy - r)); j < Math.min(ch, cy + r); j++) {
        for (let i2 = Math.max(0, Math.floor(cx - r)); i2 < Math.min(cw, cx + r); i2++) {
          const d = Math.hypot(i2 + 0.5 - cx, j + 0.5 - cy) / r;
          if (d >= 1) continue;
          const add = effort * uneven * (d < 0.45 ? 1 - d / 0.45 * 0.3 : 0.7 * (1 - d) / 0.55), n = j * cw + i2;
          const value = worn[n] * k;
          worn[n] = (value + add * (1 - value)) / k;
        }
      }
    }
    rubbedAt = now; lastMask = -Infinity;
  }
  const hasWear = now => now - rubbedAt < settings.refrost * 9000; // under 1/500 left after that
  function drawWriting(now) {
    if (!hasWear(now)) return;
    if (now - lastMask > 100) {
      const k = decay(now) * 255, d = pixels.data;
      for (let i = 0; i < worn.length; i++) d[i * 4 + 3] = worn[i] * k;
      mask.g.putImageData(pixels, 0, 0);
      lastMask = now;
    }
    // Muted light moving under the ice shows only where the frost has worn thin.
    const a = water.g, ww = water.c.width, wh = water.c.height;
    const fill = a.createLinearGradient(0, 0, ww, wh);
    fill.addColorStop(0, '#82918a'); fill.addColorStop(0.55, '#65776e'); fill.addColorStop(1, '#9ba69e');
    a.fillStyle = fill; a.fillRect(0, 0, ww, wh);
    for (let i = 0; i < 5; i++) {
      const x = ww * (0.1 + i * 0.22) + Math.sin(now * 0.00023 + i) * 3, r = Math.max(ww, wh) * 0.35;
      const y = wh * (0.2 + (i % 3) * 0.3) + Math.cos(now * 0.00018 + i) * 3.5;
      const light = a.createRadialGradient(x, y, 0, x, y, r);
      light.addColorStop(0, '#e3e9de50'); light.addColorStop(1, '#e3e9de00');
      a.fillStyle = light; a.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const g = reveal.g;
    g.globalCompositeOperation = 'copy'; g.drawImage(water.c, 0, 0, cw, ch);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(mask.c, 0, 0);
    ctx.globalAlpha = through(clamp01(settings.frost), [0.14, 0.25, 0.5]); // never a clear hole
    ctx.drawImage(reveal.c, 0, 0, cw * CELL, ch * CELL);
    ctx.globalAlpha = 1;
  }

  // --- Contacts ------------------------------------------------------------
  function begin(id, x, y, { pressure = 0 } = {}) {
    end(id);
    const t = settings.clock();
    contacts.set(id, { x, y, t, sx: x, sy: y, ax: x, ay: y, at: t, speed: 0, load: 0, pressure, crack: null });
  }
  function move(id, x, y, { pressure = 0 } = {}) {
    const p = contacts.get(id);
    if (!p) return; // never invent a contact: the caller must begin() again
    const now = settings.clock(), length = Math.hypot(x - p.x, y - p.y), dt = Math.max(8, now - p.t) / 1000;
    p.pressure = pressure;
    if (length <= 1) return; // keep the old point, so very slow strokes still add up
    rub(p.x, p.y, x, y, Math.min(0.15, dt), now);
    p.speed = length / dt; p.x = x; p.y = y; p.t = now;
    // Holding means staying near one spot, not sending no events: hands and trackers wobble.
    if (Math.hypot(x - p.ax, y - p.ay) > STILL_RADIUS) {
      p.load = Math.max(0, p.load - Math.hypot(x - p.ax, y - p.ay) * 0.015);
      p.ax = x; p.ay = y; p.at = now;
    }
  }
  function end(id) {
    const p = contacts.get(id);
    if (!p) return;
    bake(p); // damage stays after release
    contacts.delete(id); squeeze = null;
    settings.sound?.release(id);
  }
  const endAll = () => { for (const id of [...contacts.keys()]) end(id); };

  // --- Frame ---------------------------------------------------------------
  function step() {
    const now = settings.clock(), dt = Math.min(0.04, Math.max(0, now - last) / 1000), { sound } = settings;
    last = now;
    const rate = through(clamp01(settings.thickness), [2.4, 1, 0.4]);
    // Drawing two fingers together loads the ice between them.
    const pair = [...contacts.values()];
    let pinch = 0;
    if (pair.length === 2) {
      const gap = distance(pair[0], pair[1]);
      if (squeeze !== null) pinch = Math.max(0, squeeze - gap) * 0.09 * rate;
      squeeze = gap;
    } else squeeze = null;
    for (const [id, p] of contacts) {
      const still = now - p.at > STILL_TIME;
      if (still) p.load = Math.min(MAX_LOAD, p.load + dt * (1 + p.pressure) * rate);
      p.load = Math.min(MAX_LOAD, p.load + pinch);
      if ((still || pinch) && press(p, dt)) sound?.fracture(id, p.load, p.x / w, now);
      if (!still && p.speed && now - p.t < 90) sound?.motion(p.speed, p.x / w, now);
      const follow = 1 - Math.exp(-dt * 19);
      p.sx += (p.x - p.sx) * follow; p.sy += (p.y - p.sy) * follow;
    }
    sound?.tick(now);
    if (sheetDirty) drawSheet(dt); // a still surface reuses the last drawing
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(sheet.c, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWriting(now);
    // A slick, slightly lagging film under each finger.
    for (const p of contacts.values()) {
      const r = 24 + p.load * 3;
      for (const [x, y, size, colour] of [[p.sx, p.sy, r, '72,82,75,.09'], [p.sx - 6, p.sy - 7, r * 0.75, '255,255,250,.10']]) {
        const film = ctx.createRadialGradient(x, y, 0, x, y, size);
        film.addColorStop(0, `rgba(${colour})`); film.addColorStop(1, colour.replace(/^(.*),.*$/, 'rgba($1,0)'));
        ctx.fillStyle = film; ctx.fillRect(x - size, y - size, size * 2, size * 2);
      }
    }
  }
  function loop() {
    if (destroyed) return;
    step();
    raf = requestAnimationFrame(loop);
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    const nw = Math.max(1, Math.round(box.width)), nh = Math.max(1, Math.round(box.height));
    const nd = Math.min(settings.maxDpr, globalThis.devicePixelRatio || 1);
    if (nw === w && nh === h && nd === dpr) return;
    endAll();
    const sharpness = nd !== dpr;
    w = nw; h = nh; dpr = nd;
    for (const { c } of [{ c: canvas }, sheet]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    cw = Math.ceil(w / CELL); ch = Math.ceil(h / CELL);
    for (const { c } of [mask, reveal]) { c.width = cw; c.height = ch; }
    water.c.width = Math.ceil(cw / 4); water.c.height = Math.ceil(ch / 4);
    worn = new Float32Array(cw * ch); pixels = mask.g.createImageData(cw, ch); rubbedAt = -Infinity;
    drawTextures();
    // Plates are laid a little taller than the window, so a phone's address bar collapsing keeps
    // the cracks. Rotating or a large resize lays a fresh sheet.
    if (sharpness || w !== fieldW || h > fieldH || h < fieldH * 0.6) { fieldW = w; fieldH = Math.ceil(h * 1.15); freeze(); }
    step();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const rest = () => { endAll(); settings.sound?.quiet(); };
  const onHidden = () => { if (document.hidden) rest(); };
  addEventListener('blur', rest);
  document.addEventListener('visibilitychange', onHidden);
  resize();
  if (settings.autoStart) loop();

  return {
    begin, move, end, endAll, step,
    get sound() { return settings.sound; },
    /** Change any setting live, e.g. { frost, thickness } from sliders. Damage is kept. */
    set(values) {
      if (values.refrost) settleWear(settings.clock()); // past wear keeps its old rate
      Object.assign(settings, values);
      blendTexture();
    },
    /** Refreeze: a new sheet with no cracks or writing. */
    reset() { endAll(); settings.sound?.quiet(); worn.fill(0); rubbedAt = -Infinity; freeze(); },
    get stats() {
      const now = settings.clock(), k = decay(now);
      return {
        active: contacts.size, plates: cells.length, width: w, height: h,
        load: Math.max(0, ...[...contacts.values()].map(p => p.load)),
        opened: edges.filter(edge => edge.open > 0.05).length,
        wear: worn.reduce((most, v) => Math.max(most, v), 0) * k,
      };
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      removeEventListener('blur', rest);
      document.removeEventListener('visibilitychange', onHidden);
      settings.sound?.quiet();
    },
  };
}

/** Mouse, touch and pen input. Only a pen reports real pressure; touch uses how long it holds. */
export function attachPointer(ice, canvas) {
  const previousTouchAction = canvas.style.touchAction;
  canvas.style.touchAction = 'none'; // otherwise a drag scrolls the page
  const at = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const force = e => ({ pressure: e.pointerType === 'pen' ? e.pressure : 0 });
  const down = e => {
    if (e.button > 0) return;
    e.preventDefault();
    ice.sound?.unlock(); // must run inside the gesture, before anything is awaited
    canvas.setPointerCapture(e.pointerId);
    ice.begin(e.pointerId, ...at(e), force(e));
  };
  const move = e => {
    // One move per event: speed needs the real time between events, not between samples.
    ice.move(e.pointerId, ...at(e), force(e));
  };
  const up = e => {
    if (e.type === 'pointerup') ice.sound?.unlock(); // some phones only allow it on release
    ice.end(e.pointerId);
  };
  const handlers = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, lostpointercapture: up };
  for (const [type, fn] of Object.entries(handlers)) canvas.addEventListener(type, fn);
  return () => {
    for (const [type, fn] of Object.entries(handlers)) canvas.removeEventListener(type, fn);
    canvas.style.touchAction = previousTouchAction;
  };
}

/**
 * Quiet playback of real recordings: one continuous rubbing take, and at most two cracks per
 * press. Supply your own licensed files; none are bundled. onState reports 'loading', 'ready',
 * 'muted' or 'error', so a button can show mute or retry.
 */
export function createIceSound({ rub, cracks, volume = 0.48, onState = () => {} }) {
  let audio = null, master = null, clips = null, loading = null, rubbing = null, enabled = true;
  let lastMove = -Infinity, lastRub = -Infinity, nextCrack = 0, take = 0;
  const voices = new Set(), presses = new Map();

  async function load() {
    const [first, ...rest] = await Promise.all([rub, ...cracks].map(async url => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Ice sound not found: ${url}`);
      return audio.decodeAudioData(await response.arrayBuffer());
    }));
    clips = { rub: first, cracks: rest };
  }
  /** Call from a tap. Safe to repeat; it retries after a failed download. */
  async function unlock() {
    if (!enabled) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    if (!audio) {
      audio = new AudioContext();
      master = audio.createGain(); master.gain.value = volume; master.connect(audio.destination);
    }
    if (clips && audio.state === 'running') { onState('ready'); return; }
    const resumed = audio.resume(), silent = audio.createBufferSource();
    silent.buffer = audio.createBuffer(1, 1, audio.sampleRate);
    silent.connect(audio.destination); silent.start();
    if (!clips) { loading ??= load().finally(() => { loading = null; }); onState('loading'); }
    try { await Promise.all([resumed, loading]); onState(enabled ? 'ready' : 'muted'); }
    catch (error) { onState('error', error); }
  }
  const playable = () => enabled && clips && audio.state === 'running';
  function play(clip, lowpass, x, spread) {
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter();
    const gain = audio.createGain(), pan = audio.createStereoPanner();
    source.buffer = clip; filter.type = 'lowpass'; filter.frequency.value = lowpass;
    gain.gain.value = 0; pan.pan.value = (x * 2 - 1) * spread;
    source.connect(filter).connect(gain).connect(pan).connect(master);
    voices.add(source);
    source.onended = () => { voices.delete(source); if (rubbing?.source === source) rubbing = null; pan.disconnect(); };
    return { source, gain, pan };
  }
  function motion(speed, x, now) {
    if (!playable() || speed < 18) return;
    lastMove = now;
    // One take at a time with a breath between takes, never overlapping grains.
    if (!rubbing && now - lastRub > 2400) {
      rubbing = play(clips.rub, 1200, x, 0.3); lastRub = now;
      rubbing.source.start(0, 0.12, Math.max(0.1, Math.min(2.25, clips.rub.duration - 0.12)));
    }
    if (!rubbing) return;
    rubbing.gain.gain.setTargetAtTime(Math.min(0.075, speed / 8500), audio.currentTime, 0.09);
    rubbing.pan.pan.setTargetAtTime((x * 2 - 1) * 0.3, audio.currentTime, 0.1);
  }
  function tick(now) {
    if (rubbing && now - lastMove > 70) rubbing.gain.gain.setTargetAtTime(0, audio.currentTime, 0.055);
  }
  function fracture(id, load, x, now) {
    if (!presses.has(id)) presses.set(id, { stage: 0, threshold: 0.65 + Math.random() * 0.35 });
    const p = presses.get(id);
    if (p.stage >= 2 || load < p.threshold) return;
    // Nothing is used up until it can be heard, so a late download still gets its crack.
    if (!playable() || now < nextCrack || voices.size >= 4) return;
    p.stage++; p.threshold = 2.5 + Math.random() * 0.7; nextCrack = now + 850;
    const clip = clips.cracks[take++ % clips.cracks.length], deep = p.stage > 1;
    const { source, gain } = play(clip, deep ? 4300 : 2600, x, 0.35), t = audio.currentTime, peak = deep ? 0.23 : 0.11;
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(peak, t + 0.008);
    gain.gain.setValueAtTime(peak, t + Math.max(0.01, clip.duration - 0.18));
    gain.gain.linearRampToValueAtTime(0, t + Math.max(0.02, clip.duration));
    source.start();
  }
  function quiet() {
    for (const source of voices) source.stop();
    voices.clear(); presses.clear(); rubbing = null; lastMove = lastRub = -Infinity;
  }
  return {
    unlock, motion, tick, fracture, quiet,
    release(id) { presses.delete(id); },
    /** Call from a tap. Returns whether sound is now on. */
    toggle() { enabled = !enabled; if (enabled) unlock(); else { quiet(); onState('muted'); } return enabled; },
    get playing() { return voices.size; },
    destroy() { quiet(); audio?.close(); },
  };
}
