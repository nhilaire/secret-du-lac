// Shared painting helpers of the scenes: colour maths, textures (brick, stone, render, roofs), grounds and floors
// in perspective, sky, plants, rooms with slanted side walls, doors and windows. The light comes from the top left:
// highlights on top and left edges, shades on the right and below.
import { hasFlag } from '../game/core';
import { FLOOR_BOTTOM, hotspotOf } from '../game/data/places';
import { GameState, Rect } from '../game/types';
import { C } from './palette';
import { Color, PixelBuffer } from './pixels';

export const W = 320;
export const H = 180;
// Height of the scene itself; the inventory band lies below.
export const SH = FLOOR_BOTTOM;

// ---------- colour maths and noise ----------

export function mix(a: Color, b: Color, t: number): Color {
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
export const dark = (c: Color, t = 0.25): Color => mix(c, C.ink, t);
export const light = (c: Color, t = 0.25): Color => mix(c, 0xfff6dc, t);

// Deterministic noise in [0, 1) from integer coordinates.
export function rnd(x: number, y: number, seed = 0): number {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Scatters single pixels of colour `c` over a rectangle.
export function speckle(b: PixelBuffer, x: number, y: number, w: number, h: number, c: Color, density: number, seed = 0) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (rnd(x + i, y + j, seed) < density) b.set(x + i, y + j, c);
}

// ---------- basic shapes ----------

// A filled rectangle with a 1 px dark outline, a lit top/left edge and a shaded bottom/right edge.
export function box(b: PixelBuffer, x: number, y: number, w: number, h: number, fill: Color, line: Color = C.outline) {
  b.rect(x, y, w, h, fill);
  if (w > 3 && h > 3) {
    b.hline(x + 1, x + w - 2, y + 1, light(fill, 0.3)).vline(x + 1, y + 1, y + h - 2, light(fill, 0.3));
    b.hline(x + 1, x + w - 2, y + h - 2, dark(fill, 0.25)).vline(x + w - 2, y + 1, y + h - 2, dark(fill, 0.25));
  }
  b.frame(x, y, w, h, line);
}

// A filled quadrilateral with horizontal top and bottom edges: from (xl0..xr0) at y0 to (xl1..xr1) at y1.
export function trap(b: PixelBuffer, y0: number, y1: number, xl0: number, xr0: number, xl1: number, xr1: number, c: Color) {
  const n = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / n;
    b.hline(Math.round(xl0 + (xl1 - xl0) * t), Math.round(xr0 + (xr1 - xr0) * t), y, c);
  }
}

// Circle outline.
export function ring(b: PixelBuffer, cx: number, cy: number, r: number, c: Color) {
  const steps = Math.max(12, r * 8);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    b.set(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), c);
  }
}

// An ellipse with a dark outline.
export function blob(b: PixelBuffer, cx: number, cy: number, rx: number, ry: number, fill: Color, line: Color = C.outline) {
  b.ellipse(cx, cy, rx + 1, ry + 1, line).ellipse(cx, cy, rx, ry, fill);
}

// The soft shadow a prop drops on the ground, to its right (dithered).
export function shadow(b: PixelBuffer, x0: number, x1: number, y: number, h = 3) {
  for (let j = 0; j < h; j++) {
    for (let x = x0 + j * 2; x <= x1 + 4 - j; x++) {
      if ((x + y + j) % 2 === 0) {
        const under = b.get(x, y + j);
        if (under >= 0) b.set(x, y + j, dark(under, 0.35));
      }
    }
  }
}

// ---------- sky and plants ----------

export function cloud(b: PixelBuffer, cx: number, cy: number, w: number) {
  const r = Math.max(2, Math.round(w / 6));
  b.ellipse(cx, cy + 1, Math.round(w / 2), r, C.cloudShade);
  b.ellipse(cx - Math.round(w / 5), cy - 1, Math.round(w / 4), r, C.cloud).ellipse(cx + Math.round(w / 6), cy - 2, Math.round(w / 4), r + 1, C.cloud).ellipse(cx, cy, Math.round(w / 2) - 1, r - 1, C.cloud);
}

export function sky(b: PixelBuffer, bottom: number, seed = 0) {
  b.gradient(0, 0, W, bottom, [C.sky0, C.sky1, C.sky1, C.sky2, C.sky3]);
  for (let i = 0; i < 3; i++) cloud(b, Math.round(40 + rnd(i, 1, seed) * 240), Math.round(8 + rnd(i, 2, seed) * bottom * 0.3), Math.round(26 + rnd(i, 3, seed) * 22));
}

// A round leafy tree: trunk from the ground at (x, y), crown of radius r.
export function tree(b: PixelBuffer, x: number, y: number, r: number, trunk = 18, seed = 0) {
  b.rect(x - 2, y - trunk, 4, trunk, C.wood2).vline(x - 2, y - trunk, y - 1, C.wood3).vline(x + 2, y - trunk, y - 1, C.outline).vline(x - 3, y - trunk, y - 1, C.outline);
  const cy = y - trunk - r + 4;
  b.ellipse(x, cy, r + 1, r, C.outline).ellipse(x, cy, r, r - 1, C.green2);
  b.ellipse(x - Math.round(r / 3), cy - Math.round(r / 3), Math.round(r * 0.6), Math.round(r * 0.55), C.green3);
  for (let i = 0; i < r * 3; i++) {
    const a = rnd(i, 7, seed) * Math.PI * 2;
    const d = rnd(i, 8, seed) * (r - 2);
    b.set(Math.round(x + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * 0.9), rnd(i, 9, seed) < 0.5 ? C.green4 : C.green1);
  }
}

export function cypress(b: PixelBuffer, x: number, y: number, h: number) {
  for (let j = 0; j < h; j++) {
    const half = Math.max(1, Math.round(Math.sin((j / h) * Math.PI * 0.85 + 0.15) * 6));
    b.hline(x - half - 1, x + half + 1, y - h + j, C.outline);
  }
  for (let j = 1; j < h; j++) {
    const half = Math.max(1, Math.round(Math.sin((j / h) * Math.PI * 0.85 + 0.15) * 6));
    b.hline(x - half, x + half, y - h + j, C.green1);
    b.hline(x - half, x - Math.round(half / 3), y - h + j, C.green2);
    if (j % 3 === 0) b.set(x - half + 1, y - h + j, C.green3);
  }
}

export function bush(b: PixelBuffer, x0: number, x1: number, y: number, h: number, seed = 0) {
  for (let x = x0; x <= x1; x += 9) {
    const r = Math.round(h * (0.6 + rnd(x, 1, seed) * 0.4));
    b.ellipse(x + 4, y - Math.round(r * 0.7), 7, r, C.outline);
  }
  for (let x = x0; x <= x1; x += 9) {
    const r = Math.round(h * (0.6 + rnd(x, 1, seed) * 0.4));
    b.ellipse(x + 4, y - Math.round(r * 0.7) + 1, 6, r - 1, C.green2);
    b.ellipse(x + 2, y - Math.round(r * 0.9), 3, Math.max(1, Math.round(r / 2)), C.green3);
  }
  speckle(b, x0, y - h, x1 - x0 + 8, h, C.green4, 0.03, seed);
}

// ---------- wall textures ----------

// Flat render with a little grain.
export function plaster(b: PixelBuffer, x: number, y: number, w: number, h: number, base: Color, seed = 0) {
  b.rect(x, y, w, h, base);
  speckle(b, x, y, w, h, dark(base, 0.08), 0.06, seed);
  speckle(b, x, y, w, h, light(base, 0.25), 0.04, seed + 1);
}

// Toulouse brick: thin long bricks, pale mortar, a few lighter and darker ones.
export function bricks(b: PixelBuffer, x: number, y: number, w: number, h: number, seed = 0, base: Color = C.brick2, mortar: Color = C.mortar) {
  b.rect(x, y, w, h, base);
  const bh = 4;
  const bw = 10;
  for (let j = 0; j * bh < h; j++) {
    const off = (j % 2) * (bw / 2);
    for (let i = -1; i * bw < w; i++) {
      const bx = x + i * bw + off;
      const r = rnd(i, j, seed);
      if (r < 0.34) {
        const c = r < 0.12 ? C.brick1 : r < 0.24 ? C.brick3 : dark(base, 0.12);
        for (let yy = 0; yy < bh - 1; yy++) for (let xx = 0; xx < bw - 1; xx++) if (bx + xx >= x && bx + xx < x + w && y + j * bh + yy < y + h) b.set(bx + xx, y + j * bh + yy, c);
      }
      if (bx + bw - 1 >= x && bx + bw - 1 < x + w) b.vline(bx + bw - 1, y + j * bh, Math.min(y + h - 1, y + j * bh + bh - 2), mortar);
    }
    if (y + j * bh + bh - 1 < y + h) b.hline(x, x + w - 1, y + j * bh + bh - 1, mortar);
  }
}

// Old stone blocks of irregular width.
export function stones(b: PixelBuffer, x: number, y: number, w: number, h: number, seed = 0, base: Color = C.stone3, joint: Color = C.stone1, rowH = 8) {
  b.rect(x, y, w, h, base);
  for (let j = 0; j * rowH < h; j++) {
    const y0 = y + j * rowH;
    let bx = x - Math.round(rnd(j, 0, seed) * 10);
    let i = 0;
    while (bx < x + w) {
      const bw = 10 + Math.round(rnd(i, j, seed + 3) * 10);
      const r = rnd(i, j, seed + 5);
      const c = r < 0.25 ? light(base, 0.18) : r < 0.5 ? dark(base, 0.1) : base;
      for (let yy = 0; yy < rowH - 1 && y0 + yy < y + h; yy++) for (let xx = Math.max(bx, x); xx < Math.min(bx + bw - 1, x + w); xx++) b.set(xx, y0 + yy, yy === 0 ? light(c, 0.2) : c);
      if (bx + bw - 1 >= x && bx + bw - 1 < x + w) b.vline(bx + bw - 1, y0, Math.min(y + h - 1, y0 + rowH - 2), joint);
      bx += bw;
      i++;
    }
    if (y0 + rowH - 1 < y + h) b.hline(x, x + w - 1, y0 + rowH - 1, joint);
  }
  speckle(b, x, y, w, h, dark(base, 0.15), 0.02, seed + 9);
}

// Terracotta canal tiles seen from the front, with a shaded eave underneath.
export function roof(b: PixelBuffer, x: number, y: number, w: number, h: number) {
  b.rect(x, y, w, h, C.roof1);
  for (let i = x; i < x + w; i++) {
    const k = (((i - x) % 6) + 6) % 6;
    const c = k < 2 ? C.roof2 : k === 5 ? C.roof0 : C.roof1;
    b.vline(i, y, y + h - 1, c);
  }
  for (let j = y + 3; j < y + h - 1; j += 5) for (let i = x; i < x + w; i++) if ((i - x) % 6 !== 5) b.set(i, j + (((i - x) % 6) < 3 ? 0 : 1), C.roof0);
  b.hline(x, x + w - 1, y, C.outline).hline(x, x + w - 1, y + h - 1, C.outline);
  b.hline(x, x + w - 1, y + h, C.wood1);
}

// ---------- grounds and floors (all cover y0..SH) ----------

// Paving slabs in perspective towards a vanishing point above the horizon.
export function pavement(b: PixelBuffer, y0: number, base: Color = C.pave1, line: Color = C.pave0, seed = 0, y1 = SH) {
  b.rect(0, y0, W, y1 - y0, base);
  speckle(b, 0, y0, W, y1 - y0, light(base, 0.2), 0.05, seed);
  speckle(b, 0, y0, W, y1 - y0, dark(base, 0.1), 0.04, seed + 1);
  const vy = y0 - 46;
  const rows: number[] = [];
  let y = y0;
  let step = 5;
  while (y < y1) {
    rows.push(y);
    b.hline(0, W - 1, y, line);
    y += step;
    step += 2;
  }
  rows.forEach((ry, r) => {
    const next = rows[r + 1] ?? y1;
    for (let k = -14; k <= 14; k++) {
      const xb = 160 + (k + (r % 2) * 0.5) * 40;
      for (let yy = ry; yy < next; yy++) b.set(Math.round(160 + ((xb - 160) * (yy - vy)) / (y0 - vy)), yy, line);
    }
  });
  b.hline(0, W - 1, y0, dark(line, 0.2));
}

// Square tiles of two colours in true perspective.
export function tiles(b: PixelBuffer, y0: number, a: Color, c2: Color, y1 = SH) {
  const vy = y0 - 40;
  for (let y = y0; y < y1; y++) {
    const d = y - vy;
    const v = Math.floor(390 / d);
    for (let x = 0; x < W; x++) {
      const u = Math.floor(((x - 160) * 2) / d + 100);
      b.set(x, y, (u + v) % 2 === 0 ? a : c2);
    }
  }
  speckle(b, 0, y0, W, y1 - y0, light(a, 0.3), 0.03, 4);
}

// Floor boards running left to right, wider towards the viewer.
export function planks(b: PixelBuffer, y0: number, a: Color, joint: Color, seed = 0, y1 = SH) {
  let y = y0;
  let step = 4;
  let j = 0;
  while (y < y1) {
    const c = j % 2 === 0 ? a : mix(a, joint, 0.18);
    b.rect(0, y, W, Math.min(step, y1 - y), c);
    b.hline(0, W - 1, y, joint);
    for (let x = Math.round(rnd(j, 1, seed) * 60); x < W; x += 50 + Math.round(rnd(x, j, seed) * 40)) b.vline(x, y, Math.min(y1 - 1, y + step - 1), joint);
    for (let i = 0; i < 12; i++) {
      const gx = Math.round(rnd(i, j, seed + 2) * W);
      b.hline(gx, gx + 5, y + 1 + Math.floor(rnd(i, j, seed + 3) * Math.max(1, step - 2)), light(c, 0.18));
    }
    y += step;
    step += 1;
    j++;
  }
}

export function carpet(b: PixelBuffer, y0: number, a: Color, seed = 0, y1 = SH) {
  b.rect(0, y0, W, y1 - y0, a);
  speckle(b, 0, y0, W, y1 - y0, dark(a, 0.15), 0.18, seed);
  speckle(b, 0, y0, W, y1 - y0, light(a, 0.2), 0.1, seed + 1);
}

export function grass(b: PixelBuffer, x: number, y: number, w: number, h: number, seed = 0) {
  b.rect(x, y, w, h, C.green3);
  speckle(b, x, y, w, h, C.green4, 0.2, seed);
  speckle(b, x, y, w, h, C.green2, 0.12, seed + 1);
  b.hline(x, x + w - 1, y, C.green1);
}

// ---------- rooms ----------

// Width of a slanted side wall and how far its base drops towards the viewer.
export const SIDE = 44;
const DROP = 12;

// The y of the base of a side wall at column x (left wall for x < SIDE, right wall for x >= W - SIDE).
export function sideBase(floorY: number, x: number): number {
  if (x < SIDE) return floorY + Math.round(((SIDE - x) * DROP) / SIDE);
  if (x >= W - SIDE) return floorY + Math.round(((x - (W - 1 - SIDE)) * DROP) / SIDE);
  return floorY;
}

export interface RoomOpts {
  wall: Color;
  floorY: number;
  left?: boolean;
  right?: boolean;
  skirting?: Color;
  seed?: number;
}

// Back wall, optional slanted side walls with a strip of ceiling above them, and a skirting board. Paint the floor
// first: the walls go over it.
export function room(b: PixelBuffer, o: RoomOpts) {
  const side = dark(o.wall, 0.16);
  const skirt = o.skirting ?? C.wood3;
  const ceiling = light(o.wall, 0.45);
  plaster(b, 0, 0, W, o.floorY, o.wall, o.seed ?? 0);
  b.rect(0, 0, W, 3, dark(o.wall, 0.12)).hline(0, W - 1, 3, dark(o.wall, 0.3));
  b.rect(0, o.floorY - 4, W, 4, skirt).hline(0, W - 1, o.floorY - 4, light(skirt, 0.3)).hline(0, W - 1, o.floorY - 1, C.outline);
  const column = (x: number, t: number) => {
    const base = sideBase(o.floorY, x);
    const top = Math.round(t * 10);
    b.vline(x, 0, top, ceiling);
    b.vline(x, top + 1, base - 5, rnd(x, 3, o.seed ?? 0) < 0.08 ? dark(side, 0.06) : side);
    b.set(x, top + 1, dark(side, 0.3));
    b.vline(x, base - 4, base - 1, dark(skirt, 0.15)).set(x, base - 4, skirt).set(x, base, C.outline);
  };
  if (o.left) {
    for (let x = 0; x < SIDE; x++) column(x, (SIDE - x) / SIDE);
    b.vline(SIDE, 0, o.floorY - 1, dark(side, 0.3));
  }
  if (o.right) {
    for (let x = W - SIDE; x < W; x++) column(x, (x - (W - 1 - SIDE)) / SIDE);
    b.vline(W - 1 - SIDE, 0, o.floorY - 1, dark(side, 0.3));
  }
}

export interface DoorOpts {
  color?: Color;
  // What shows through an open door.
  open?: boolean;
  inside?: Color;
  // Glass panes in the upper half.
  glass?: boolean;
  // A round arch on top.
  arch?: boolean;
  frame?: Color;
}

// A door seen from the front, filling its rect.
export function door(b: PixelBuffer, r: Rect, o: DoorOpts = {}) {
  const wood = o.color ?? C.wood3;
  const frame = o.frame ?? C.stone4;
  const inArch = (x: number, y: number) => {
    if (!o.arch) return true;
    const rad = r.w / 2;
    const dy = r.y + rad - y;
    if (dy <= 0) return true;
    const dx = x - (r.x + rad - 0.5);
    return dx * dx + dy * dy <= rad * rad;
  };
  for (let y = r.y; y < r.y + r.h; y++) {
    for (let x = r.x; x < r.x + r.w; x++) {
      if (!inArch(x, y)) continue;
      const edge = x < r.x + 2 || x >= r.x + r.w - 2 || !inArch(x, y - 2) || (!o.arch && y < r.y + 2);
      b.set(x, y, edge ? frame : o.open ? (o.inside ?? C.black) : wood);
    }
  }
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (inArch(x, y) && (!inArch(x - 1, y) || !inArch(x + 1, y) || !inArch(x, y - 1))) b.set(x, y, C.outline);
  b.vline(r.x, r.y + (o.arch ? Math.floor(r.w / 2) : 0), r.y + r.h - 1, C.outline).vline(r.x + r.w - 1, r.y + (o.arch ? Math.floor(r.w / 2) : 0), r.y + r.h - 1, C.outline);
  if (!o.arch) b.hline(r.x, r.x + r.w - 1, r.y, C.outline);
  const x0 = r.x + 2;
  const x1 = r.x + r.w - 3;
  const top = r.y + (o.arch ? Math.floor(r.w / 2) : 2);
  if (o.open) {
    // The leaf swung inwards against the left jamb, and light falling in on the threshold.
    const leaf = Math.max(4, Math.round(r.w / 4));
    b.rect(x0, top + 2, leaf, r.y + r.h - top - 2, dark(wood, 0.25)).vline(x0 + leaf, top + 2, r.y + r.h - 1, C.outline);
    b.dither(x0 + leaf + 1, r.y + r.h - 6, x1 - x0 - leaf, 6, o.inside ?? C.black, light(o.inside ?? C.black, 0.25));
    return;
  }
  b.vline(x0, top, r.y + r.h - 1, light(wood, 0.25)).vline(x1, top, r.y + r.h - 1, dark(wood, 0.25));
  const mid = r.y + Math.round(r.h * 0.52);
  const panel = (y0: number, y1: number, glass: boolean) => {
    if (y1 - y0 < 4) return;
    if (glass) {
      b.rect(x0 + 3, y0, x1 - x0 - 5, y1 - y0, C.glass).frame(x0 + 3, y0, x1 - x0 - 5, y1 - y0, dark(wood, 0.4));
      b.line(x0 + 5, y1 - 3, x0 + 9, y0 + 2, C.glassHi).vline(Math.round((x0 + x1) / 2), y0, y1 - 1, dark(wood, 0.4));
    } else {
      b.frame(x0 + 3, y0, x1 - x0 - 5, y1 - y0, dark(wood, 0.35));
      b.hline(x0 + 4, x1 - 4, y0 + 1, light(wood, 0.2)).vline(x0 + 4, y0 + 1, y1 - 2, light(wood, 0.2));
    }
  };
  panel(top + 4, mid - 2, o.glass === true);
  panel(mid + 2, r.y + r.h - 4, false);
  // Handle.
  b.rect(x1 - 4, mid - 1, 2, 3, C.brass).set(x1 - 4, mid - 1, C.brassHi);
}

// A door in a slanted side wall (left wall when the rect is on the left of the scene), following the perspective.
export function sideDoor(b: PixelBuffer, r: Rect, floorY: number, o: DoorOpts = {}) {
  const wood = o.color ?? C.wood3;
  const frame = o.frame ?? C.wood1;
  const leftWall = r.x < W / 2;
  const x0 = r.x + 2;
  const x1 = r.x + r.w - 3;
  for (let x = x0; x <= x1; x++) {
    // Near the viewer the top is higher and the bottom lower.
    const near = leftWall ? (x1 - x) / (x1 - x0) : (x - x0) / (x1 - x0);
    const top = r.y + 6 - Math.round(near * 5);
    const bottom = Math.min(r.y + r.h, sideBase(floorY, x));
    const edge = x - x0 < 2 || x1 - x < 2;
    for (let y = top; y <= bottom; y++) {
      let c: Color = edge || y < top + 2 ? frame : o.open ? (o.inside ?? C.black) : wood;
      if (!edge && y >= top + 2) {
        const v = (y - top) / (bottom - top);
        if (o.open) {
          // A glimpse of the next place: lighter towards the bottom.
          if (v > 0.75 && (x + y) % 2 === 0) c = light(c, 0.3);
        } else if (o.glass && v > 0.1 && v < 0.5 && x - x0 > 4 && x1 - x > 4) c = (x + y) % 9 === 0 ? C.glassHi : C.glass;
        else if ((Math.abs(v - 0.08) < 0.012 || Math.abs(v - 0.5) < 0.012 || Math.abs(v - 0.56) < 0.012 || Math.abs(v - 0.94) < 0.012) && x - x0 > 3 && x1 - x > 3) c = dark(wood, 0.3);
        else if ((x - x0 === 4 || x1 - x === 4) && v > 0.08 && v < 0.94 && !(v > 0.5 && v < 0.56)) c = dark(wood, 0.3);
        else if (x - x0 === 2) c = light(wood, 0.2);
      }
      b.set(x, y, c);
    }
    b.set(x, top, C.outline).set(x, bottom, C.outline);
  }
  const nearX = leftWall ? x0 : x1;
  const farX = leftWall ? x1 : x0;
  b.vline(nearX, r.y + 1, Math.min(r.y + r.h, sideBase(floorY, nearX)), C.outline).vline(farX, r.y + 6, Math.min(r.y + r.h, sideBase(floorY, farX)), C.outline);
  if (o.open) {
    // The leaf, pushed against the far jamb.
    const lx = leftWall ? x1 - 6 : x0 + 3;
    for (let x = lx; x < lx + 4; x++) b.vline(x, r.y + 9, Math.min(r.y + r.h, sideBase(floorY, x)) - 2, dark(wood, 0.2));
    b.vline(leftWall ? lx - 1 : lx + 4, r.y + 9, sideBase(floorY, lx) - 2, C.outline);
  } else {
    const hx = leftWall ? x1 - 5 : x0 + 4;
    b.rect(hx, r.y + Math.round(r.h * 0.55), 2, 3, C.brass).set(hx, r.y + Math.round(r.h * 0.55), C.brassHi);
  }
}

// A window with a frame and a cross bar; `view` paints what is seen through it.
export function windowPane(b: PixelBuffer, r: Rect, frame: Color = C.white, view?: (b: PixelBuffer, r: Rect) => void) {
  b.rect(r.x, r.y, r.w, r.h, frame).frame(r.x, r.y, r.w, r.h, C.outline);
  const inner = { x: r.x + 3, y: r.y + 3, w: r.w - 6, h: r.h - 6 };
  if (view) view(b, inner);
  else {
    b.gradient(inner.x, inner.y, inner.w, inner.h, [C.sky1, C.sky2, C.sky3]);
    b.line(inner.x + 2, inner.y + inner.h - 3, inner.x + 8, inner.y + 2, C.glassHi);
  }
  b.frame(inner.x - 1, inner.y - 1, inner.w + 2, inner.h + 2, dark(frame, 0.3));
  b.vline(r.x + Math.floor(r.w / 2), inner.y, inner.y + inner.h - 1, frame).hline(inner.x, inner.x + inner.w - 1, r.y + Math.floor(r.h / 2), frame);
}

// ---------- small things ----------

// Lines of scribbles standing for writing (never real letters).
export function scribble(b: PixelBuffer, x: number, y: number, w: number, h: number, ink: Color, step = 3, seed = 0) {
  for (let yy = y; yy < y + h; yy += step) {
    let xx = x;
    let i = 0;
    while (xx < x + w - 1) {
      const len = Math.min(x + w - xx, 2 + Math.floor(rnd(i, yy, seed) * 5));
      if (rnd(xx, yy, seed + 1) > 0.12) b.hline(xx, xx + len - 1, yy, ink);
      xx += len + 1;
      i++;
    }
  }
}

const BOOK_COLORS = [C.red, C.green2, C.blue, C.gold1, C.brick1, C.teal, C.violet, C.orange, C.cream, C.blueDark, C.wood3] as const;

// A row of book spines standing between x0 and x1, on the shelf line y + h.
export function books(b: PixelBuffer, x0: number, x1: number, y: number, h: number, seed: number) {
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = Math.min(x1 - x, 2 + Math.floor(rnd(i, seed, 11) * 3));
    const bh = h - Math.floor(rnd(i, seed, 12) * 4);
    const c = BOOK_COLORS[Math.floor(rnd(i, seed, 13) * BOOK_COLORS.length)];
    b.rect(x, y + h - bh, w, bh, c).vline(x + w - 1, y + h - bh, y + h - 1, dark(c, 0.3));
    if (w > 2 && bh > 5) b.set(x + 1, y + h - bh + 2, light(c, 0.5));
    x += w;
    if (rnd(i, seed, 14) < 0.12) x += 2;
    i++;
  }
}

// A cork notice board with a wooden frame.
export function corkBoard(b: PixelBuffer, x: number, y: number, w: number, h: number) {
  box(b, x, y, w, h, C.wood3);
  b.rect(x + 2, y + 2, w - 4, h - 4, C.cork);
  speckle(b, x + 2, y + 2, w - 4, h - 4, C.corkDark, 0.2, x);
}

// A sheet of paper pinned somewhere, with scribbles.
export function sheet(b: PixelBuffer, x: number, y: number, w: number, h: number, paper: Color = C.white, ink: Color = C.stone1, pin: Color = C.red) {
  b.rect(x, y, w, h, paper).hline(x, x + w - 1, y + h - 1, dark(paper, 0.2)).vline(x + w - 1, y, y + h - 1, dark(paper, 0.2));
  scribble(b, x + 2, y + 3, w - 4, h - 4, ink, 2, x + y);
  b.set(x + Math.floor(w / 2), y, pin);
}

// The inventory band under the scene: plain dark wood with a lighter top edge. The UI draws the slots over it.
export function band(b: PixelBuffer) {
  b.rect(0, SH, W, H - SH, C.band);
  b.hline(0, W - 1, SH, C.bandEdge);
}

// ---------- scene plumbing ----------

// Paints everything of a place that is not a hotspot of its own (sky, walls, floor, decor).
export type Backdrop = (b: PixelBuffer, s: GameState) => void;
// Paints one hotspot inside its rect, for the given state.
export type Prop = (b: PixelBuffer, r: Rect, s: GameState) => void;

export function rectOf(id: string): Rect {
  const h = hotspotOf(id);
  if (!h) throw new Error(`art: unknown hotspot ${id}`);
  return h.rect;
}

export const on = (s: GameState, flag: string): boolean => hasFlag(s, flag);

// Draws a prop on a transparent canvas of the size of its rect, outlines it and stamps it into the scene: the prop
// cannot leave its rect and always gets its 1 px dark outline.
export function stamp(b: PixelBuffer, r: Rect, draw: (p: PixelBuffer) => void, line: Color = C.outline) {
  const p = new PixelBuffer(r.w, r.h);
  draw(p);
  p.outline(line);
  b.blit(p, r.x, r.y);
}
