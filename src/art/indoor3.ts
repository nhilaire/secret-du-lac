// The three underground places of chapter 4, seen by torchlight: the gallery under the wash-house, the door of the
// three guardians and the chamber of the spring. Old stone, a slanted left wall with an arched way out, and a gloom
// that deepens away from the light (the props are dimmed with the wall they stand against).
import { PlaceId, Rect } from '../game/types';
import { Backdrop, box, dark, light, mix, on, pavement, Prop, rnd, scribble, SH, shadow, SIDE, sideBase, speckle, stamp, stones, tiles, trap, W } from './kit';
import { C } from './palette';
import { Color, PixelBuffer } from './pixels';

const FLOOR = { gallery: 112, guardians: 116, chamber: 112 } as const;

// ---------- symbols ----------

// A small sign written as text rows: 'X' is a painted pixel.
export function glyph(b: PixelBuffer, rows: readonly string[], x: number, y: number, c: Color) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (row[i] === 'X') b.set(x + i, y + j, c);
  });
}

// The three guardians: the tower, the chessboard, the star.
const TOWER = ['X.X.X.X', 'XXXXXXX', '.XXXXX.', '.XXXXX.', '.XX.XX.', '.XXXXX.', '.XXXXX.', 'XXXXXXX', 'XXXXXXX'];
const BOARD = ['XX..XX..', 'XX..XX..', '..XX..XX', '..XX..XX', 'XX..XX..', 'XX..XX..', '..XX..XX', '..XX..XX'];
const STAR = ['....X....', '....X....', '...XXX...', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '..XXXXX..', '.XXX.XXX.', '.X.....X.'];
const SIGNS = { tower: TOWER, board: BOARD, star: STAR } as const;
type Sign = keyof typeof SIGNS;

// Draws a sign centred on (cx, cy).
function sign(b: PixelBuffer, name: Sign, cx: number, cy: number, c: Color) {
  const rows = SIGNS[name];
  glyph(b, rows, cx - Math.floor(rows[0].length / 2), cy - Math.floor(rows.length / 2), c);
}

// ---------- torchlight ----------

interface Light {
  x: number;
  y: number;
  // Full light up to `near`, full gloom from `far` on.
  near: number;
  far: number;
}
interface Gloom {
  lights: readonly Light[];
  deep: number;
}

const DEEP = mix(C.black, C.night, 0.45);
const SHADES = new Map<number, Color>();

// How deep the shade is at each pixel of the scene, 0 (full light) to 4: four bands, dithered where two meet.
// Worked out once per place.
const LEVELS = new Map<Gloom, Uint8Array>();
function levels(g: Gloom): Uint8Array {
  let lv = LEVELS.get(g);
  if (lv) return lv;
  lv = new Uint8Array(W * SH);
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < W; x++) {
      let t = 1;
      for (const l of g.lights) t = Math.min(t, (Math.hypot(x - l.x, (y - l.y) * 1.25) - l.near) / (l.far - l.near));
      if (t <= 0) continue;
      const v = Math.min(1, t) * 4;
      let k = Math.floor(v);
      if (v - k >= 0.75 && (x + y) % 2 === 0) k++;
      lv[y * W + x] = Math.min(4, k);
    }
  }
  LEVELS.set(g, lv);
  return lv;
}

// Dims the pixel (x, y) of the scene to the shade of its place. The same few colours come back thousands of
// times: their shades are kept.
function dim(b: PixelBuffer, g: Gloom, lv: Uint8Array, x: number, y: number) {
  const k = lv[y * W + x];
  if (k === 0) return;
  const i = (y * b.w + x) * 4;
  const c = (b.data[i] << 16) | (b.data[i + 1] << 8) | b.data[i + 2];
  const key = c * 8 + k + g.deep;
  let shade = SHADES.get(key);
  if (shade === undefined) {
    shade = mix(c, DEEP, (k / 4) * g.deep);
    SHADES.set(key, shade);
  }
  b.data[i] = (shade >> 16) & 255;
  b.data[i + 1] = (shade >> 8) & 255;
  b.data[i + 2] = shade & 255;
}

function darken(b: PixelBuffer, g: Gloom) {
  const lv = levels(g);
  for (let y = 0; y < SH; y++) for (let x = 0; x < W; x++) dim(b, g, lv, x, y);
}

// A prop of a dark place: whatever it paints gets the gloom of the place.
function inGloom(g: Gloom, paint: Prop): Prop {
  return (b, r, s) => {
    const before = b.data.slice();
    paint(b, r, s);
    const lv = levels(g);
    // A prop stays within a few pixels of its rect (its shadow may spill over).
    for (let y = Math.max(0, r.y - 8); y < Math.min(SH, r.y + r.h + 8); y++) {
      for (let x = Math.max(0, r.x - 8); x < Math.min(W, r.x + r.w + 8); x++) {
        const i = (y * b.w + x) * 4;
        if (b.data[i] !== before[i] || b.data[i + 1] !== before[i + 1] || b.data[i + 2] !== before[i + 2]) dim(b, g, lv, x, y);
      }
    }
  };
}

const gloomy = (g: Gloom, props: Record<string, Prop>): Record<string, Prop> => Object.fromEntries(Object.entries(props).map(([id, p]) => [id, inGloom(g, p)]));

// ---------- stone rooms ----------

interface CaveOpts {
  seed: number;
  base: Color;
  joint: Color;
  rowH: number;
  right?: boolean;
}

// A back wall of stone blocks down to the floor line and a slanted left wall in shadow (and a right one on demand).
// Paint the floor first.
function cave(b: PixelBuffer, f: number, o: CaveOpts) {
  stones(b, 0, 0, W, f, o.seed, o.base, o.joint, o.rowH);
  const column = (x: number) => {
    const base = sideBase(f, x);
    for (let y = 0; y <= base; y++) {
      const c = y < f ? b.get(x, y) : mix(o.base, o.joint, rnd(x >> 3, y >> 3, o.seed) * 0.6);
      b.set(x, y, dark(c, 0.3));
    }
    b.set(x, base + 1, C.outline);
  };
  for (let x = 0; x < SIDE; x++) column(x);
  b.vline(SIDE, 0, f - 1, dark(o.joint, 0.4));
  if (o.right) {
    for (let x = W - SIDE; x < W; x++) column(x);
    b.vline(W - 1 - SIDE, 0, f - 1, dark(o.joint, 0.4));
  }
  b.hline(SIDE, o.right ? W - 1 - SIDE : W - 1, f - 1, C.outline);
}

// An arched opening in a slanted side wall, following its perspective. `inside` gives the colour seen through it:
// v runs from 0 at the top of the opening to 1 on the threshold.
function sideArch(b: PixelBuffer, r: Rect, f: number, frame: Color, inside: (x: number, y: number, v: number) => Color) {
  const leftWall = r.x < W / 2;
  const x0 = r.x + 2;
  const x1 = r.x + r.w - 3;
  let prev = -1;
  for (let x = x0; x <= x1; x++) {
    const u = (x - x0) / (x1 - x0);
    const near = leftWall ? 1 - u : u;
    const rise = Math.round(Math.sqrt(Math.max(0, 1 - (2 * u - 1) * (2 * u - 1))) * 10);
    const top = r.y + 15 - Math.round(near * 4) - rise;
    const bottom = Math.min(r.y + r.h - 1, sideBase(f, x));
    const jamb = x - x0 < 3 || x1 - x < 3;
    for (let y = top; y <= bottom; y++) {
      const stone = jamb || y < top + 3;
      b.set(x, y, stone ? ((x + y * 2) % 7 === 0 ? dark(frame, 0.25) : frame) : inside(x, y, (y - top) / (bottom - top)));
    }
    b.vline(x, Math.min(top, prev < 0 ? top : prev), top, C.outline).set(x, bottom, C.outline);
    if (prev >= 0 && prev < top) b.vline(x - 1, prev, top, C.outline);
    prev = top;
  }
  b.vline(x0, r.y + 15 - (leftWall ? 4 : 0), Math.min(r.y + r.h - 1, sideBase(f, x0)), C.outline);
  b.vline(x1, r.y + 15 - (leftWall ? 0 : 4), Math.min(r.y + r.h - 1, sideBase(f, x1)), C.outline);
}

// A round-headed shape filling a rect: is (x, y) inside it, `inset` pixels from its edge?
function inArch(r: Rect, x: number, y: number, inset: number): boolean {
  if (x < r.x + inset || x >= r.x + r.w - inset || y >= r.y + r.h) return false;
  const rad = r.w / 2;
  const dy = r.y + rad - y;
  if (dy <= 0) return true;
  const dx = x - (r.x + rad - 0.5);
  return dx * dx + dy * dy <= (rad - inset) * (rad - inset);
}

// ---------- gallery: the old gallery under the wash-house ----------

const GALLERY_STONE = mix(C.stone2, C.moss0, 0.12);
const GALLERY_GLOOM: Gloom = {
  lights: [
    { x: 150, y: 94, near: 62, far: 215 },
    { x: 22, y: 84, near: 16, far: 70 },
  ],
  deep: 0.64,
};

const gallery: Backdrop = (b, s) => {
  const f = FLOOR.gallery;
  const dry = on(s, 'e47');
  pavement(b, f, mix(C.stone2, C.water0, 0.28), C.stone0, 21);
  cave(b, f, { seed: 23, base: GALLERY_STONE, joint: C.stone0, rowH: 8, right: true });
  // The low vault: a band of dark arch stones.
  b.rect(0, 0, W, 10, dark(GALLERY_STONE, 0.45)).hline(0, W - 1, 10, C.outline).hline(0, W - 1, 11, C.stone0);
  for (let x = 6; x < W; x += 15) b.vline(x, 0, 9, C.stone0);
  for (let x = 0; x < W; x += 15) b.hline(x + 8, x + 12, 2, dark(GALLERY_STONE, 0.3));
  // Damp and moss at the foot of the wall, the old water line higher up.
  speckle(b, SIDE + 1, f - 16, W - 2 * SIDE - 2, 15, C.moss0, 0.16, 25);
  speckle(b, SIDE + 1, f - 7, W - 2 * SIDE - 2, 6, C.moss1, 0.12, 26);
  for (let x = SIDE + 1; x < W - SIDE - 1; x++) if (rnd(x >> 1, 3, 27) < 0.7) b.set(x, 58 + Math.round(rnd(x >> 3, 1, 27) * 2), dark(GALLERY_STONE, 0.28));
  // The iron pipes the three valves sit on: one comes down from the wash-house, one runs along the wall.
  b.rect(96, 11, 4, 92, C.iron1).vline(96, 11, 102, C.iron2).vline(100, 11, 102, C.outline).vline(95, 11, 102, C.outline);
  b.rect(96, 100, W - SIDE - 97, 4, C.iron1).hline(96, W - SIDE - 2, 100, C.iron2).hline(96, W - SIDE - 2, 99, C.outline).hline(96, W - SIDE - 2, 104, C.outline);
  for (const x of [94, 134, 174, 214, 262]) b.rect(x, 98, 3, 8, C.iron2).frame(x - 1, 97, 5, 10, C.outline);
  for (const y of [30, 70]) b.rect(94, y, 8, 3, C.iron2).frame(93, y - 1, 10, 5, C.outline);
  speckle(b, 96, 12, 4, 86, C.rust1, 0.2, 28);
  speckle(b, 100, 100, W - SIDE - 101, 4, C.rust1, 0.16, 29);
  // Drips from the vault.
  for (const [x, y] of [[124, 14], [201, 13], [248, 15], [70, 14]] as const) b.vline(x, 11, y, C.water1).set(x, y + 3, C.water3);
  if (dry) {
    // The water is gone: dark wet patches and two puddles are left on the slabs.
    for (let y = f + 2; y < SH; y++) {
      for (let x = 196; x < W; x++) {
        const dx = (x - 292) / 80;
        const dy = (y - 124) / 16;
        if (dx * dx + dy * dy < 1 && y > sideBase(f, x) + 1 && (x + y) % 2 === 0) b.set(x, y, dark(b.get(x, y), 0.25));
      }
    }
    b.ellipse(250, 128, 9, 2, C.water0).hline(246, 251, 127, C.water1).ellipse(286, 140, 12, 2, C.water0).hline(280, 288, 139, C.water1);
  } else {
    // The flooded end: the water of the passage spreads over the slabs.
    for (let y = f + 1; y < SH; y++) {
      for (let x = 190; x < W; x++) {
        const dx = (x - 296) / 92;
        const dy = (y - 122) / 20;
        const d = dx * dx + dy * dy;
        if (d >= 1 || y <= sideBase(f, x) + 1) continue;
        const edge = d > 0.86;
        if (edge && (x + y) % 2 === 0) continue;
        b.set(x, y, edge ? C.water1 : (y * 5 + (x >> 2)) % 9 === 0 ? C.water1 : C.water0);
      }
    }
    for (const [x, y, w] of [[250, 120, 8], [276, 128, 12], [236, 132, 7], [296, 138, 10], [262, 144, 6]] as const) b.hline(x, x + w, y, C.water2).set(x + 2, y - 1, C.waterHi);
  }
  darken(b, GALLERY_GLOOM);
};

// An iron wheel on its stem, its sign cast in the hub.
function valve(name: Sign): Prop {
  return (b, r) => {
    b.rect(r.x + 12, r.y + 26, 5, r.h - 26, C.iron1).vline(r.x + 12, r.y + 26, r.y + r.h - 1, C.iron2).vline(r.x + 11, r.y + 27, r.y + r.h - 1, C.outline).vline(r.x + 17, r.y + 27, r.y + r.h - 1, C.outline);
    stamp(b, { x: r.x, y: r.y, w: r.w, h: 28 }, (p) => {
      for (let y = 0; y < 28; y++) {
        for (let x = 0; x < 28; x++) {
          const dx = x - 14;
          const dy = y - 14;
          const d = Math.hypot(dx, dy);
          if (d <= 12.6 && d >= 9.8) p.set(x, y, dx + dy < -6 ? C.rust2 : dx + dy > 8 ? C.rust0 : C.rust1);
          else if (d < 9.8 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)) p.set(x, y, dx === -1 || dy === -1 ? C.iron3 : C.iron2);
          if (d <= 6.4) p.set(x, y, d > 5.4 ? C.bronze1 : C.bronze2);
        }
      }
      sign(p, name, 14, 14, C.ink);
    });
  };
}

const galleryProps: Record<string, Prop> = gloomy(GALLERY_GLOOM, {
  'gallery.out': (b, r) => {
    // The way back up to the wash-house: worn steps and the daylight falling on them.
    sideArch(b, r, FLOOR.gallery, C.stone3, (x, y, v) => {
      if (v < 0.34) return (x + y) % 5 === 0 ? C.white : C.sky3;
      if (v < 0.42) return (x + y) % 2 === 0 ? C.sky3 : C.stone5;
      const step = Math.floor(v * 14) % 2 === 0;
      return step ? C.stone5 : C.stone2;
    });
  },
  'gallery.lintel': (b, r) => {
    // A long carved stone above the way in: two lines of letters nobody can make out from here, a little moss.
    box(b, r.x, r.y + 3, r.w, r.h - 8, C.stone4);
    b.rect(r.x + 3, r.y + r.h - 5, 5, 4, C.stone3).frame(r.x + 2, r.y + r.h - 6, 7, 6, C.outline).rect(r.x + r.w - 8, r.y + r.h - 5, 5, 4, C.stone3).frame(r.x + r.w - 9, r.y + r.h - 6, 7, 6, C.outline);
    scribble(b, r.x + 5, r.y + 8, r.w - 10, 2, C.stone1, 1, 3);
    scribble(b, r.x + 7, r.y + 13, r.w - 14, 2, C.stone1, 1, 5);
    b.rect(r.x + 2, r.y + 16, 6, 2, C.moss1).set(r.x + 4, r.y + 15, C.moss2).rect(r.x + r.w - 12, r.y + 5, 5, 1, C.moss0);
  },
  'gallery.valveTower': valve('tower'),
  'gallery.valveBoard': valve('board'),
  'gallery.valveStar': valve('star'),
  'gallery.wall': (b, r) => {
    // A smoother panel the water has licked for years: what was carved there is barely a shadow.
    const face = light(GALLERY_STONE, 0.14);
    b.rect(r.x + 1, r.y + 2, r.w - 2, r.h - 4, face).frame(r.x + 1, r.y + 2, r.w - 2, r.h - 4, dark(GALLERY_STONE, 0.3));
    b.hline(r.x + 2, r.x + r.w - 3, r.y + 3, light(face, 0.25));
    scribble(b, r.x + 5, r.y + 8, r.w - 10, 2, dark(face, 0.13), 1, 7);
    scribble(b, r.x + 7, r.y + 14, r.w - 15, 2, dark(face, 0.11), 1, 9);
    scribble(b, r.x + 5, r.y + 20, r.w - 12, 2, dark(face, 0.09), 1, 11);
    for (const [x, len] of [[8, 14], [19, 9], [30, 17]] as const) b.vline(r.x + x, r.y + 4, r.y + 4 + len, mix(face, C.water1, 0.3));
    b.rect(r.x + 3, r.y + r.h - 6, 7, 2, C.moss0).set(r.x + 6, r.y + r.h - 7, C.moss1);
  },
  'gallery.passage': (b, r, s) => {
    const dry = on(s, 'e47');
    sideArch(b, r, FLOOR.gallery, C.stone3, (x, y, v) => {
      if (dry) {
        // Steps going down into the dark, still shining wet.
        if (v < 0.62) return C.black;
        const step = Math.floor(v * 16) % 2 === 0;
        return step ? ((x + y) % 4 === 0 ? C.water1 : C.stone1) : C.stone0;
      }
      // Black water right up to the vault of the passage.
      if (v < 0.3) return C.black;
      if (v < 0.34) return (x + y) % 3 === 0 ? C.waterHi : C.water2;
      return (x * 3 + y * 5) % 13 === 0 ? C.water2 : y % 5 === 0 ? C.water1 : C.water0;
    });
    if (!dry) b.hline(r.x + 9, r.x + 15, r.y + 44, C.water3).hline(r.x + 20, r.x + 27, r.y + 50, C.water3);
  },
});

// ---------- guardians: the door of the three guardians ----------

const SAND = mix(C.stone3, C.ochre0, 0.3);
const SAND_JOINT = mix(C.stone1, C.sepia0, 0.4);
const GUARD_GLOOM: Gloom = { lights: [{ x: 160, y: 84, near: 100, far: 240 }], deep: 0.52 };

const guardians: Backdrop = (b) => {
  const f = FLOOR.guardians;
  // A floor of two stones, laid like a chessboard.
  tiles(b, f, light(SAND, 0.12), dark(SAND, 0.28));
  cave(b, f, { seed: 31, base: SAND, joint: SAND_JOINT, rowH: 12 });
  // A carved frieze under the ceiling: a row of lozenges between two fillets.
  b.rect(SIDE + 1, 5, W - SIDE - 1, 11, dark(SAND, 0.18)).hline(SIDE + 1, W - 1, 4, C.outline).hline(SIDE + 1, W - 1, 16, C.outline).hline(SIDE + 1, W - 1, 5, light(SAND, 0.2));
  for (let x = SIDE + 8; x < W - 4; x += 12) {
    for (let k = 0; k <= 3; k++) b.hline(x - k, x + k, 7 + k, light(SAND, 0.3)).hline(x - k, x + k, 13 - k, SAND);
    b.set(x, 10, SAND_JOINT);
  }
  // Two pilasters frame the door.
  for (const x of [125, 188]) {
    box(b, x, 20, 7, f - 24, light(SAND, 0.18));
    b.vline(x + 3, 23, f - 8, dark(SAND, 0.15));
    box(b, x - 2, 16, 11, 5, light(SAND, 0.3));
    box(b, x - 2, f - 5, 11, 5, light(SAND, 0.3));
  }
  // Fallen stones and dust in the right corner, a root that came through the vault.
  b.ellipse(300, f + 6, 7, 3, C.outline).ellipse(300, f + 6, 6, 2, SAND).hline(296, 301, f + 5, light(SAND, 0.3));
  b.ellipse(311, f + 11, 5, 3, C.outline).ellipse(311, f + 11, 4, 2, dark(SAND, 0.15));
  b.line(306, 17, 302, 30, C.wood1).line(302, 30, 305, 40, C.wood1).line(302, 30, 298, 36, C.wood1);
  darken(b, GUARD_GLOOM);
};

// A square hollow in the wall with the worn outline of its sign; the fragment fills it once it is back.
function socket(name: Sign): Prop {
  return (b, r, s) => {
    const x = r.x + 3;
    const y = r.y + 3;
    box(b, x, y, 18, 18, light(SAND, 0.3));
    b.rect(x + 2, y + 2, 14, 14, C.stone0).frame(x + 2, y + 2, 14, 14, C.outline);
    if (on(s, `socket.${name}`)) {
      // The bronze-coloured fragment, home again.
      b.rect(x + 3, y + 3, 12, 12, C.bronze1).hline(x + 3, x + 14, y + 3, C.bronze2).vline(x + 3, y + 3, y + 14, C.bronze2).hline(x + 4, x + 14, y + 14, C.bronze0).vline(x + 14, y + 4, y + 14, C.bronze0);
      sign(b, name, x + 9, y + 9, C.wood0);
      b.set(x + 4, y + 4, C.brassHi).set(x + 5, y + 4, C.brassHi).set(x + 4, y + 5, C.brassHi);
    } else {
      b.hline(x + 3, x + 14, y + 3, C.black).vline(x + 3, y + 3, y + 14, C.black);
      sign(b, name, x + 9, y + 9, C.stone1);
    }
  };
}

const guardiansProps: Record<string, Prop> = gloomy(GUARD_GLOOM, {
  'guardians.back': (b, r) => {
    sideArch(b, r, FLOOR.guardians, light(SAND, 0.15), (x, y, v) => (v > 0.8 && (x + y) % 2 === 0 ? C.stone0 : C.black));
  },
  'guardians.socketTower': socket('tower'),
  'guardians.socketBoard': socket('board'),
  'guardians.socketStar': socket('star'),
  'guardians.door': (b, r, s) => {
    const open = on(s, 'e49');
    const slab = C.stone4;
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        if (!inArch(r, x, y, 0)) continue;
        if (!inArch(r, x, y, 1) || x === r.x || x === r.x + r.w - 1) b.set(x, y, C.outline);
        else if (!inArch(r, x, y, 5)) b.set(x, y, (x * 2 + y) % 11 === 0 ? SAND_JOINT : light(SAND, 0.35));
        else if (!inArch(r, x, y, 6)) b.set(x, y, C.outline);
        else if (open) {
          // The slab has swung away: darkness, and far down the glimmer of water.
          const v = (y - r.y) / r.h;
          b.set(x, y, v > 0.86 ? ((x + y) % 2 === 0 ? C.water1 : C.water0) : v > 0.7 && (x + y) % 2 === 0 ? C.water0 : C.black);
        } else b.set(x, y, rnd(x >> 2, y >> 3, 33) < 0.2 ? dark(slab, 0.08) : slab);
      }
    }
    const cx = r.x + r.w / 2;
    if (open) {
      // The edge of the slab, turned on its pivot against the right jamb.
      for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x + r.w - 15; x < r.x + r.w - 6; x++) {
          if (!inArch(r, x, y, 6)) continue;
          b.set(x, y, x === r.x + r.w - 15 ? C.outline : x < r.x + r.w - 12 ? light(slab, 0.3) : dark(slab, 0.18));
        }
      }
      b.hline(r.x + 8, r.x + r.w - 16, r.y + r.h - 1, C.stone0);
      return;
    }
    // No handle, no lock: three rings carved one inside the other, and the three signs.
    for (const [rad, c] of [[15, C.stone2], [10, C.stone2], [5, C.stone2]] as const) {
      for (let i = 0; i < rad * 8; i++) {
        const a = (i / (rad * 8)) * Math.PI * 2;
        const px = Math.round(cx - 0.5 + Math.cos(a) * rad);
        const py = Math.round(r.y + 44 + Math.sin(a) * rad);
        b.set(px, py, c).set(px + 1, py + 1, light(slab, 0.35));
      }
    }
    sign(b, 'tower', cx, r.y + 18, C.stone1);
    sign(b, 'board', cx - 9, r.y + 69, C.stone1);
    sign(b, 'star', cx + 9, r.y + 69, C.stone1);
    b.vline(r.x + 7, r.y + 26, r.y + r.h - 2, light(slab, 0.4)).vline(r.x + r.w - 8, r.y + 26, r.y + r.h - 2, dark(slab, 0.2)).hline(r.x + 7, r.x + r.w - 8, r.y + r.h - 1, C.stone0);
  },
  'guardians.rings': (b, r) => {
    // Three stone rings set in the wall: three bells, chess pieces, a little dial.
    const cx = r.x + 30;
    const cy = r.y + 30;
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 29) continue;
        const lit = x - cx + (y - cy) < -4;
        let c: Color;
        if (d > 28 || (d > 20 && d <= 21) || (d > 12 && d <= 13)) c = C.outline;
        else if (d > 21) c = lit ? light(SAND, 0.42) : light(SAND, 0.22);
        else if (d > 13) c = lit ? light(SAND, 0.1) : dark(SAND, 0.12);
        else c = lit ? C.stone5 : C.stone4;
        b.set(x, y, c);
      }
    }
    // Outer ring: three bells.
    const bell = ['..X..', '.XXX.', '.XXX.', 'XXXXX', '..X..'];
    for (const a of [-90, 30, 150]) glyph(b, bell, Math.round(cx + Math.cos((a * Math.PI) / 180) * 24.5) - 2, Math.round(cy + Math.sin((a * Math.PI) / 180) * 24.5) - 2, C.bronze0);
    // Middle ring: six chess pieces.
    const pieces = [
      ['.X.', 'XXX', '.X.', '.X.', 'XXX'],
      ['X.X', 'XXX', '.X.', '.X.', 'XXX'],
      ['XX.', 'XXX', '.XX', '.X.', 'XXX'],
    ];
    for (let i = 0; i < 6; i++) {
      const a = ((i * 60 - 60) * Math.PI) / 180;
      glyph(b, pieces[i % 3], Math.round(cx + Math.cos(a) * 16.5) - 1, Math.round(cy + Math.sin(a) * 16.5) - 2, C.stone0);
    }
    // The dial: twelve marks and two hands.
    for (let i = 0; i < 12; i++) b.set(Math.round(cx + Math.cos((i * Math.PI) / 6) * 10), Math.round(cy + Math.sin((i * Math.PI) / 6) * 10), C.stone1);
    b.line(cx, cy, cx, cy - 7, C.ink).line(cx, cy, cx + 5, cy + 2, C.ink).set(cx, cy, C.brassHi);
    // A brass pointer above the rings.
    b.hline(cx - 2, cx + 2, r.y, C.brass).hline(cx - 1, cx + 1, r.y + 1, C.brass).set(cx, r.y + 2, C.brassHi);
  },
});

// ---------- chamber: the last chamber, the spring ----------

const ROCK = mix(C.stone2, C.water0, 0.24);
const ROCK_JOINT = mix(C.stone0, C.water0, 0.3);
const CHAMBER_GLOOM: Gloom = {
  lights: [
    { x: 206, y: 92, near: 78, far: 215 },
    { x: 138, y: 104, near: 46, far: 130 },
  ],
  deep: 0.56,
};

const chamber: Backdrop = (b) => {
  const f = FLOOR.chamber;
  pavement(b, f, mix(C.stone3, C.water1, 0.16), ROCK_JOINT, 41);
  speckle(b, 0, f + 2, W, SH - f - 2, C.moss0, 0.03, 42);
  cave(b, f, { seed: 43, base: ROCK, joint: ROCK_JOINT, rowH: 10 });
  // The living rock above: a rough ceiling and its stalactites.
  for (let x = 0; x < W; x++) b.vline(x, 0, 5 + Math.round(rnd(x >> 2, 1, 45) * 3), dark(ROCK, 0.5));
  for (let i = 0; i < 15; i++) {
    const sx = 50 + i * 18 + Math.round(rnd(i, 2, 45) * 9);
    const len = 5 + Math.round(rnd(i, 3, 45) * 12);
    for (let j = 0; j < len; j++) {
      const half = Math.round((1 - j / len) * 2.4);
      b.hline(sx - half, sx + half, 6 + j, dark(ROCK, 0.4)).set(sx - half, 6 + j, dark(ROCK, 0.2));
    }
    if (i % 4 === 1) b.set(sx, 6 + len + 3, C.water3);
  }
  // Three niches for the three guardians: a hooded stone figure in each, its sign carved above.
  (['tower', 'board', 'star'] as const).forEach((name, i) => {
    const n = { x: 242 + i * 26, y: 46, w: 18, h: 50 };
    for (let y = n.y; y < n.y + n.h; y++) {
      for (let x = n.x; x < n.x + n.w; x++) {
        if (!inArch(n, x, y, 0)) continue;
        b.set(x, y, !inArch(n, x, y, 1) || x === n.x || x === n.x + n.w - 1 ? C.outline : dark(ROCK, 0.5));
      }
    }
    const cx = n.x + 9;
    trap(b, n.y + 18, n.y + n.h - 2, cx - 3, cx + 2, cx - 6, cx + 5, light(ROCK, 0.22));
    b.ellipse(cx, n.y + 14, 3, 4, light(ROCK, 0.22)).rect(cx - 1, n.y + 13, 2, 3, dark(ROCK, 0.45)).vline(cx - 4, n.y + 24, n.y + n.h - 3, light(ROCK, 0.45)).vline(cx, n.y + 22, n.y + n.h - 3, dark(ROCK, 0.1));
    b.hline(n.x, n.x + n.w - 1, n.y + n.h - 1, C.outline).rect(n.x - 1, n.y + n.h, n.w + 2, 3, light(ROCK, 0.25)).frame(n.x - 2, n.y + n.h - 1, n.w + 4, 5, C.outline);
    sign(b, name, cx, n.y - 8, light(ROCK, 0.5));
  });
  // The overflow of the basin runs along the foot of the wall to the gate.
  const gate = { x: 56, w: 40 };
  b.rect(gate.x + gate.w - 4, 104, 20, 6, C.water1).hline(gate.x + gate.w - 4, 111, 103, C.outline).hline(gate.x + gate.w - 4, 111, 110, C.outline);
  b.hline(gate.x + gate.w - 1, 100, 105, C.water3).hline(102, 108, 107, C.water3);
  // The light of the water dances on the wall above the spring.
  for (let y = 52; y < 88; y++) {
    for (let x = 104; x < 174; x++) {
      const wave = Math.sin(x * 0.45 + y * 0.2) + Math.sin(y * 0.6 - x * 0.15);
      if (wave > 1.35 && (x + y) % 2 === 0) b.set(x, y, mix(b.get(x, y), C.water3, 0.4));
    }
  }
  darken(b, CHAMBER_GLOOM);
};

// A bucket standing on the pedestal: the body, the rim and the handle folded up.
function pail(p: PixelBuffer, body: Color, hi: Color, shade: Color, hoop: Color) {
  for (let i = 0; i <= 20; i++) {
    const a = Math.PI * (i / 20);
    p.set(12 + Math.round(Math.cos(a) * 8), 10 - Math.round(Math.sin(a) * 7), hoop);
  }
  for (let y = 10; y <= 22; y++) {
    const half = 8 - Math.round(((y - 10) * 3) / 12);
    p.hline(12 - half, 11 + half, y, body);
    p.set(12 - half, y, hi).set(13 - half, y, hi).set(11 + half, y, shade).set(10 + half, y, shade);
  }
  p.hline(4, 19, 10, hi).hline(5, 18, 11, shade).hline(5, 18, 15, hoop).hline(6, 17, 20, hoop);
}

const chamberProps: Record<string, Prop> = gloomy(CHAMBER_GLOOM, {
  'chamber.door': (b, r, s) => {
    // Once Pognon has gone, the slab of the guardians has dropped back: the way shows its back, rough stone.
    const shut = on(s, 'shut');
    sideArch(b, r, FLOOR.chamber, light(ROCK, 0.2), (x, y, v) => {
      if (shut) return (x * 3 + y) % 13 === 0 ? ROCK_JOINT : y % 9 === 0 ? dark(C.stone3, 0.15) : C.stone3;
      return v > 0.8 && (x + y) % 2 === 0 ? C.stone0 : C.black;
    });
  },
  'chamber.gate': (b, r, s) => {
    const way = on(s, 'deedFound');
    // The way the water leaves by: a stone arch, and a heavy iron gate held up above it, spikes down.
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        if (!inArch(r, x, y, 0)) continue;
        if (!inArch(r, x, y, 1) || x === r.x || x === r.x + r.w - 1) b.set(x, y, C.outline);
        else if (!inArch(r, x, y, 5)) b.set(x, y, (x + y * 2) % 9 === 0 ? ROCK_JOINT : light(ROCK, 0.3));
        else if (!inArch(r, x, y, 6)) b.set(x, y, C.outline);
        else if (way && y < r.y + r.h - 14) b.set(x, y, Math.floor((y - r.y) / 5) % 2 === 0 ? C.stone2 : C.stone0);
        else b.set(x, y, y > r.y + r.h - 8 ? ((x * 2 + y) % 7 === 0 ? C.water3 : C.water1) : y > r.y + r.h - 14 && (x + y) % 2 === 0 ? C.water0 : C.black);
      }
    }
    b.hline(r.x + 6, r.x + r.w - 7, r.y + r.h - 1, C.outline);
    const bottom = r.y + 40;
    for (let x = r.x + 9; x < r.x + r.w - 7; x += 5) {
      for (let y = r.y + 6; y <= bottom + 4; y++) {
        if (!inArch(r, x, y, 6)) continue;
        if (y > bottom) b.set(x, y, C.iron3);
        else b.set(x, y, C.iron2).set(x + 1, y, C.iron1);
      }
    }
    for (const y of [r.y + 14, r.y + 23, r.y + 32, bottom]) {
      for (let x = r.x + 6; x < r.x + r.w - 6; x++) if (inArch(r, x, y, 6)) b.set(x, y, C.iron3).set(x, y + 1, C.iron1);
    }
    // The two chains that hold it.
    for (const x of [r.x + 7, r.x + r.w - 8]) for (let y = bottom + 2; y < r.y + r.h - 16; y += 2) b.set(x, y, C.iron3).set(x, y + 1, C.iron0);
  },
  'chamber.spring': (b, r) => {
    const cx = r.x + 30;
    // A carved spout in the rock and the jet that falls from it.
    box(b, cx - 6, r.y, 13, 8, light(ROCK, 0.32));
    b.rect(cx - 2, r.y + 4, 5, 3, C.black);
    b.vline(cx - 1, r.y + 6, r.y + 17, C.water3).vline(cx, r.y + 6, r.y + 17, C.waterHi).vline(cx + 1, r.y + 6, r.y + 17, C.water2);
    stamp(b, { x: r.x, y: r.y + 11, w: r.w, h: r.h - 11 }, (p) => {
      // The round stone basin, full to the brim.
      trap(p, 5, 15, 1, 58, 7, 52, light(ROCK, 0.18));
      for (let x = 8; x < 52; x += 9) p.vline(x, 9, 15, dark(ROCK, 0.1));
      p.hline(7, 52, 15, dark(ROCK, 0.25));
      p.ellipse(30, 5, 29, 4, light(ROCK, 0.42)).ellipse(30, 5, 26, 3, C.water2).ellipse(30, 6, 22, 2, C.water1);
      p.hline(12, 19, 4, C.waterHi).hline(38, 47, 5, C.water3).hline(22, 26, 7, C.water3).hline(34, 37, 3, C.waterHi);
      p.ellipse(30, 5, 4, 1, C.waterHi).set(25, 4, C.white).set(35, 4, C.white).set(30, 2, C.white);
    });
    b.set(cx - 4, r.y + 13, C.waterHi).set(cx + 4, r.y + 12, C.waterHi).set(cx - 2, r.y + 10, C.water3);
    shadow(b, r.x + 6, r.x + r.w - 6, r.y + r.h - 1, 2);
  },
  'chamber.pedestal': (b, r) => {
    stamp(b, r, (p) => {
      // A fluted column and its capital.
      p.rect(9, 6, 18, r.h - 6, C.stone4);
      for (const x of [12, 16, 20, 24]) p.vline(x, 8, r.h - 1, C.stone2).vline(x + 1, 8, r.h - 1, C.stone5);
      p.vline(9, 6, r.h - 1, C.stone5).vline(26, 6, r.h - 1, C.stone2).hline(9, 26, 13, C.stone2).hline(9, 26, 14, C.stone5);
      p.rect(6, 4, 24, 2, C.stone3).rect(3, 0, 30, 4, C.stone5).hline(3, 32, 3, C.stone3).vline(32, 0, 3, C.stone3);
    });
  },
  'chamber.copper': (b, r) => {
    stamp(b, r, (p) => {
      // What everybody is after: an old copper bucket, a band of worn letters around it, a little verdigris.
      pail(p, C.rust2, C.dusk4, C.rust1, C.rust0);
      for (let x = 7; x <= 16; x += 2) p.set(x, 17, C.wood0).set(x + 1, 18, C.rust0);
      p.set(8, 13, C.water2).set(9, 13, C.water2).set(15, 21, C.water2).set(6, 12, C.white).set(7, 12, C.sun);
    });
  },
  'chamber.bucket': (b, r) => {
    stamp(b, r, (p) => {
      // Monsieur Balai's tin bucket of soapy water, standing in for the treasure: foam over the brim, bubbles.
      pail(p, C.iron3, C.chrome, C.iron2, C.iron1);
      p.ellipse(8, 9, 3, 2, C.white).ellipse(13, 8, 3, 2, C.white).ellipse(17, 10, 2, 1, C.white).set(8, 9, C.glassHi).set(14, 8, C.glassHi).set(11, 11, C.glassHi);
      p.set(5, 4, C.glassHi).set(19, 2, C.white).set(15, 4, C.glassHi).set(6, 13, C.white);
    });
  },
  'chamber.base': (b, r, s) => {
    stamp(b, r, (p) => {
      // The foot of the pedestal: two steps of stone, tiny letters cut all around the lower one.
      p.rect(4, 0, 32, 7, C.stone4).hline(4, 35, 0, C.stone5).vline(4, 0, 6, C.stone5).vline(35, 0, 6, C.stone2).hline(4, 35, 6, C.stone2);
      p.rect(1, 7, 38, 13, C.stone3).hline(1, 38, 7, C.stone5).vline(1, 7, 19, C.stone4).vline(38, 7, 19, C.stone1).hline(1, 38, 19, C.stone1);
      for (let x = 3; x < 37; x += 2) p.set(x, 10, C.stone0).set(x + (x % 3 === 0 ? 1 : 0), 11, C.stone1);
      p.vline(13, 13, 18, C.stone1).vline(26, 13, 18, C.stone1);
      if (on(s, 'deedFound')) {
        // One stone has come out: the hole where the lead tube slept, the stone left in front.
        p.rect(14, 13, 12, 6, C.black).hline(15, 24, 18, C.stone0);
        p.rect(20, 16, 13, 5, C.stone5).hline(20, 32, 20, C.stone2).vline(32, 16, 20, C.stone2).frame(19, 15, 15, 7, C.outline);
      }
    });
    shadow(b, r.x + 2, r.x + r.w - 2, r.y + r.h - 2, 2);
  },
});

// ---------- junction: three tunnels meet; a worn wind rose on the floor ----------

const JUNCTION_STONE = mix(C.stone2, C.wood3, 0.14);
const JUNCTION_GLOOM: Gloom = {
  lights: [
    { x: 150, y: 110, near: 58, far: 205 },
    { x: 22, y: 84, near: 14, far: 66 },
  ],
  deep: 0.66,
};

// A low vault: a band of dark arch stones across the top of a gallery.
function vault(b: PixelBuffer, stone: Color) {
  b.rect(0, 0, W, 10, dark(stone, 0.45)).hline(0, W - 1, 10, C.outline).hline(0, W - 1, 11, C.stone0);
  for (let x = 6; x < W; x += 15) b.vline(x, 0, 9, C.stone0);
}

const junction: Backdrop = (b) => {
  const f = FLOOR.gallery;
  pavement(b, f, mix(C.stone2, C.wood3, 0.2), C.stone0, 61);
  cave(b, f, { seed: 62, base: JUNCTION_STONE, joint: C.stone0, rowH: 8, right: true });
  vault(b, JUNCTION_STONE);
  speckle(b, SIDE + 1, f - 12, W - 2 * SIDE - 2, 11, C.moss0, 0.1, 63);
  // Old wooden props holding the vault between the tunnels.
  for (const x of [112, 182, 252]) b.rect(x, 12, 5, f - 12, C.wood2).vline(x, 12, f - 1, C.wood3).vline(x + 5, 12, f - 1, C.outline).vline(x - 1, 12, f - 1, C.outline);
  darken(b, JUNCTION_GLOOM);
};

// A dark tunnel in the back wall: a round head, a few steps of floor going in.
function tunnel(b: PixelBuffer, r: Rect, frame: Color) {
  for (let y = r.y; y < r.y + r.h; y++) {
    for (let x = r.x; x < r.x + r.w; x++) {
      if (!inArch(r, x, y, 0)) continue;
      if (!inArch(r, x, y, 1)) b.set(x, y, C.outline);
      else if (!inArch(r, x, y, 4)) b.set(x, y, (x + y * 2) % 7 === 0 ? dark(frame, 0.25) : frame);
      else b.set(x, y, y > r.y + r.h - 8 ? ((x + y) % 3 === 0 ? C.stone1 : C.stone0) : C.black);
    }
  }
}

const junctionProps: Record<string, Prop> = gloomy(JUNCTION_GLOOM, {
  'junction.back': (b, r) => {
    sideArch(b, r, FLOOR.gallery, C.stone3, (x, y, v) => (v > 0.6 && (x + y) % 3 === 0 ? C.water1 : v > 0.7 ? C.stone1 : C.black));
  },
  'junction.tunnelLeft': (b, r) => tunnel(b, r, light(JUNCTION_STONE, 0.2)),
  'junction.tunnelMid': (b, r) => tunnel(b, r, light(JUNCTION_STONE, 0.2)),
  'junction.tunnelRight': (b, r, s) => {
    tunnel(b, r, light(JUNCTION_STONE, 0.2));
    // The cross Nico scratched by the right tunnel once he knew the way.
    if (on(s, 'oriented')) b.line(r.x + 3, r.y + 26, r.x + 9, r.y + 32, C.white).line(r.x + 9, r.y + 26, r.x + 3, r.y + 32, C.white);
  },
  'junction.rose': (b, r) => {
    // A wind rose carved in a round slab, its letters worn away.
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    b.ellipse(cx, cy, r.w / 2 - 2, r.h / 2 - 2, C.stone4).ellipse(cx, cy, r.w / 2 - 5, r.h / 2 - 4, C.stone3);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? 1 : 0.55;
      b.line(cx, cy, Math.round(cx + Math.cos(a) * (r.w / 2 - 6) * len), Math.round(cy + Math.sin(a) * (r.h / 2 - 5) * len), i % 2 === 0 ? C.stone1 : C.stone2);
    }
    b.ellipse(cx, cy, 3, 2, C.stone5);
    for (const [dx, dy] of [[0, -9], [36, 0], [0, 9], [-36, 0]] as const) b.rect(cx + dx - 1, cy + dy - 1, 3, 2, C.stone2);
  },
  'junction.sign': (b, r) => {
    // An old wooden sign fallen against the wall, the end of its word rotted away.
    b.line(r.x + 4, r.y + r.h - 2, r.x + r.w - 8, r.y + 10, C.wood1);
    box(b, r.x + 2, r.y + 14, r.w - 4, 14, C.wood3);
    scribble(b, r.x + 6, r.y + 19, r.w - 16, 3, C.ink, 2, 64);
    b.rect(r.x + r.w - 9, r.y + 15, 6, 12, C.wood1).set(r.x + r.w - 6, r.y + 18, C.moss1);
    shadow(b, r.x + 2, r.x + r.w - 2, r.y + r.h - 1, 2);
  },
});

// ---------- rubble: a rockfall blocks the gallery ----------

const RUBBLE_STONE = mix(C.stone2, C.wood3, 0.22);
const RUBBLE_GLOOM: Gloom = {
  lights: [
    { x: 170, y: 100, near: 60, far: 210 },
    { x: 22, y: 84, near: 14, far: 66 },
  ],
  deep: 0.66,
};

const rubble: Backdrop = (b) => {
  const f = FLOOR.gallery;
  pavement(b, f, mix(C.stone2, C.wood3, 0.26), C.stone0, 71);
  cave(b, f, { seed: 72, base: RUBBLE_STONE, joint: C.stone0, rowH: 7, right: true });
  vault(b, RUBBLE_STONE);
  // Dust and grit everywhere on the floor.
  speckle(b, SIDE, f + 1, W - 2 * SIDE, SH - f - 1, C.stone4, 0.08, 73);
  darken(b, RUBBLE_GLOOM);
};

// A heap of stones: rounded blocks in rows, smaller towards the top.
function heap(b: PixelBuffer, x0: number, x1: number, top: number, bottom: number, seed: number) {
  for (let y = bottom; y > top; y -= 6) {
    const t = (bottom - y) / Math.max(1, bottom - top);
    const half = ((x1 - x0) / 2) * (1 - t * 0.7);
    const cx = (x0 + x1) / 2;
    for (let x = Math.round(cx - half); x < cx + half; x += 9) {
      const w = 6 + Math.round(rnd(x, y, seed) * 4);
      const c = rnd(x, y, seed + 1) < 0.5 ? C.stone3 : C.stone4;
      b.ellipse(x + 4, y - 3, Math.round(w / 2), 3, c).hline(x + 2, x + w - 2, y - 5, light(c, 0.3)).hline(x + 2, x + w - 2, y - 1, C.stone1);
    }
  }
}

const rubbleProps: Record<string, Prop> = gloomy(RUBBLE_GLOOM, {
  'rubble.back': (b, r) => {
    sideArch(b, r, FLOOR.gallery, C.stone3, (x, y, v) => (v > 0.7 ? C.stone1 : C.black));
  },
  'rubble.beam': (b, r) => {
    // A mine post and its crossbeam, bent but holding.
    b.rect(r.x + 16, r.y + 8, 6, r.h - 8, C.wood2).vline(r.x + 16, r.y + 8, r.y + r.h - 1, C.wood3).frame(r.x + 15, r.y + 7, 8, r.h - 7, C.outline);
    b.rect(r.x + 2, r.y + 2, r.w - 4, 6, C.wood2).hline(r.x + 2, r.x + r.w - 3, r.y + 2, C.wood3).frame(r.x + 1, r.y + 1, r.w - 2, 8, C.outline);
    b.line(r.x + 22, r.y + 30, r.x + 34, r.y + 9, C.wood1);
    shadow(b, r.x + 10, r.x + 28, r.y + r.h - 1, 2);
  },
  'rubble.stones': (b, r, s) => {
    if (on(s, 'rubble_clear')) {
      // Brought down: a low spread of stones on the floor.
      heap(b, r.x + 4, r.x + r.w - 4, r.y + r.h - 22, r.y + r.h - 2, 74);
    } else {
      // Right up to the vault, the top stones barely holding.
      heap(b, r.x, r.x + r.w, r.y, r.y + r.h - 2, 75);
      b.ellipse(r.x + r.w / 2 - 6, r.y + 6, 6, 4, C.stone4).ellipse(r.x + r.w / 2 + 8, r.y + 4, 5, 3, C.stone3);
    }
    shadow(b, r.x + 4, r.x + r.w - 4, r.y + r.h - 1, 2);
  },
  'rubble.passage': (b, r, s) => {
    const clear = on(s, 'rubble_clear');
    sideArch(b, r, FLOOR.gallery, C.stone3, (x, y, v) => {
      if (clear) return v > 0.7 ? C.stone1 : C.black;
      // Blocked: fallen stones fill the opening, in rough staggered rows, lit from above.
      const row = Math.floor(y / 6);
      const cx = (x + (row % 2) * 4) % 8;
      const cy = y % 6;
      if (cx === 0 || cy === 0) return C.stone0;
      if (cy === 1) return C.stone4;
      if (cy >= 4) return C.stone1;
      return rnd(Math.floor((x + (row % 2) * 4) / 8), row, 76) < 0.5 ? C.stone3 : C.stone2;
    });
  },
});

// ---------- crypt: under the church, the ropes of the bells come down through the vault ----------

const CRYPT_STONE = mix(C.stone3, C.wallPeach, 0.1);
const CRYPT_GLOOM: Gloom = {
  lights: [
    { x: 180, y: 90, near: 60, far: 210 },
    { x: 276, y: 40, near: 10, far: 70 },
  ],
  deep: 0.62,
};

const crypt: Backdrop = (b) => {
  const f = FLOOR.gallery;
  pavement(b, f, mix(C.stone3, C.wallPeach, 0.12), C.stone1, 81);
  cave(b, f, { seed: 82, base: CRYPT_STONE, joint: C.stone1, rowH: 9, right: true });
  // A vaulted ceiling: ribs coming down between the bays.
  b.rect(0, 0, W, 6, dark(CRYPT_STONE, 0.4)).hline(0, W - 1, 6, C.outline);
  for (const x of [60, 130, 240]) b.line(x, 6, x + 10, 30, dark(CRYPT_STONE, 0.3)).line(x + 1, 6, x + 11, 30, light(CRYPT_STONE, 0.2));
  // The stairs going up along the right wall to the trapdoor.
  for (let i = 0; i < 9; i++) {
    const y = f - 6 - i * 10;
    b.rect(232 + i * 6, y, W - SIDE - (232 + i * 6), 5, C.stone4).hline(232 + i * 6, W - SIDE - 1, y, C.stone5).hline(232 + i * 6, W - SIDE - 1, y + 5, C.outline);
  }
  darken(b, CRYPT_GLOOM);
};

// A bell rope hanging through the vault, its woollen grip near the bottom.
function rope(grip: Color): Prop {
  return (b, r) => {
    const x = r.x + r.w / 2;
    b.vline(x, r.y - 4, r.y + r.h - 6, C.wood4).vline(x + 1, r.y - 4, r.y + r.h - 6, C.wood2);
    for (let y = r.y; y < r.y + r.h - 6; y += 3) b.set(x, y, C.wood1);
    b.rect(x - 2, r.y + r.h - 24, 6, 12, grip).vline(x - 2, r.y + r.h - 24, r.y + r.h - 13, light(grip, 0.3)).frame(x - 3, r.y + r.h - 25, 8, 14, C.outline);
  };
}

const cryptProps: Record<string, Prop> = gloomy(CRYPT_GLOOM, {
  'crypt.back': (b, r) => {
    sideArch(b, r, FLOOR.gallery, C.stone3, (x, y, v) => (v > 0.7 && (x + y) % 3 === 0 ? C.water1 : C.black));
  },
  'crypt.hole': (b, r) => {
    // A hole in the vault: the undersides of the three bells, dimly bronze.
    b.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2 - 1, r.h / 2 - 1, C.outline).ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2 - 3, r.h / 2 - 3, C.black);
    for (const [dx, rx] of [[16, 9], [40, 7], [62, 5]] as const) b.ellipse(r.x + dx, r.y + 10, rx, 4, C.bronze1).ellipse(r.x + dx, r.y + 10, rx - 2, 2, C.bronze2).set(r.x + dx, r.y + 13, C.ink);
  },
  'crypt.ropeLarge': rope(C.red),
  'crypt.ropeMedium': rope(C.green4),
  'crypt.ropeSmall': rope(C.blue),
  'crypt.trapdoor': (b, r, s) => {
    // The wooden trapdoor at the top of the stairs; once opened, candlelight pours down.
    const open = on(s, 'e51');
    if (open) {
      b.rect(r.x + 6, r.y + 2, r.w - 12, 14, C.lamp).rect(r.x + 10, r.y + 4, r.w - 20, 10, C.dusk4).frame(r.x + 5, r.y + 1, r.w - 10, 16, C.outline);
      for (let y = r.y + 17; y < r.y + r.h; y += 2) b.hline(r.x + 8 + (y - r.y) / 4, r.x + r.w - 8 - (y - r.y) / 4, y, mix(C.lamp, C.stone4, 0.6));
    } else {
      b.rect(r.x + 6, r.y + 2, r.w - 12, 14, C.wood2).frame(r.x + 5, r.y + 1, r.w - 10, 16, C.outline);
      for (let x = r.x + 12; x < r.x + r.w - 8; x += 7) b.vline(x, r.y + 2, r.y + 15, C.wood1);
      b.rect(r.x + r.w / 2 - 2, r.y + 13, 5, 2, C.iron2);
    }
  },
});

export const UNDER_BACKDROPS: Partial<Record<PlaceId, Backdrop>> = { gallery, guardians, chamber, junction, rubble, crypt };
export const UNDER_PROPS: Record<string, Prop> = { ...galleryProps, ...guardiansProps, ...chamberProps, ...junctionProps, ...rubbleProps, ...cryptProps };
