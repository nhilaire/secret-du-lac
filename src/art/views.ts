// Full-screen pictures that are not places: the top-view town map, the title backdrop and the close-ups of the
// documents (200x130). None of them carries any text or letter: all text is drawn by the UI.
import { PLACES } from '../game/data/places';
import { MELODY } from '../game/data/story';
import { PlaceId, ViewId } from '../game/types';
import { NOTE_COLORS } from './indoor';
import { blob, box, dark, H, light, mix, ring, rnd, speckle, trap, W } from './kit';
import { C } from './palette';
import { Color, PixelBuffer } from './pixels';

export const VIEW_W = 200;
export const VIEW_H = 130;

// ---------- town map ----------

type Path = readonly (readonly [number, number])[];

function distToSegment(px: number, py: number, ax: number, ay: number, cx: number, cy: number): number {
  const dx = cx - ax;
  const dy = cy - ay;
  const len = dx * dx + dy * dy;
  const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

function distToPath(x: number, y: number, path: Path): number {
  let d = Infinity;
  for (let i = 0; i + 1 < path.length; i++) d = Math.min(d, distToSegment(x, y, path[i][0], path[i][1], path[i + 1][0], path[i + 1][1]));
  return d;
}

// The geography of Bruguières, north up, simplified like the map of an adventure game: the lake and its park, the
// river L'Hers in the west, three roads, the sports pitch, a wood in the north-east. Flat colours, no names.
const HERS: Path = [[0, 56], [45, 71], [63, 80], [70, 95], [69, 124], [73, 155], [96, 180]];
const MAIN_AVENUE: Path = [[152, 0], [170, 25], [180, 38], [165, 55], [138, 77], [144, 87], [133, 105], [124, 124], [99, 155], [93, 180]];
const STREETS: readonly Path[] = [
  // East from the roundabout.
  [[180, 40], [208, 49], [225, 62], [253, 73], [320, 115]],
  // From the centre to the east.
  [[144, 87], [183, 106], [253, 133], [320, 155]],
  // The street going south to the sports pitch.
  [[183, 106], [180, 137], [176, 166]],
];
const WOOD_EDGE: Path = [[234, 0], [253, 11], [293, 42], [320, 73]];
const LAKE = { x: 90, y: 53 };
const ROUNDABOUT = { x: 180, y: 38 };
const PITCH = { x: 141, y: 159, w: 30, h: 18 };

// A pear: a round belly in the south, a narrower head in the north.
const inLake = (x: number, y: number, grow = 0) => ((x - LAKE.x) / (11 + grow)) ** 2 + ((y - LAKE.y - 5) / (10 + grow)) ** 2 <= 1 || ((x - LAKE.x - 1) / (7 + grow)) ** 2 + ((y - LAKE.y + 6) / (9 + grow)) ** 2 <= 1;
const inPark = (x: number, y: number, grow = 0) => Math.hypot(x - LAKE.x, (y - LAKE.y) * 0.95) <= 25 + grow + Math.sin(Math.atan2(y - LAKE.y, x - LAKE.x) * 5) * 2;
// The y of a polyline that crosses the map from left to right, at column x.
function yAt(path: Path, x: number): number {
  for (let i = 0; i + 1 < path.length; i++) {
    const [x0, y0] = path[i];
    const [x1, y1] = path[i + 1];
    if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / Math.max(1, x1 - x0);
  }
  return x < path[0][0] ? -1 : path[path.length - 1][1];
}

// A small landmark for each place with a pin, drawn on a transparent 17x15 canvas and centred on the pin.
const LANDMARKS: Partial<Record<PlaceId, (p: PixelBuffer) => void>> = {
  // Nico's house: ochre walls, red roof, teal door.
  street: (p) => {
    trap(p, 2, 6, 7, 9, 2, 14, C.roof1);
    p.hline(3, 13, 6, C.roof0).rect(3, 7, 11, 7, C.ochre2).rect(7, 9, 3, 5, C.teal).rect(11, 9, 2, 2, C.glassDark).rect(4, 9, 2, 2, C.glassDark).rect(11, 1, 2, 3, C.brick1);
  },
  // The fountain with its steps.
  centre: (p) => {
    p.ellipse(8, 10, 7, 3, C.stone5).ellipse(8, 10, 5, 2, C.water2).rect(6, 6, 5, 4, C.stone4).rect(7, 3, 3, 3, C.stone5).set(8, 2, C.waterHi).set(6, 5, C.waterHi).set(10, 5, C.waterHi).set(8, 1, C.water3);
  },
  // The wash-house: a roof on posts over the water.
  lavoir: (p) => {
    trap(p, 2, 6, 4, 12, 1, 15, C.roof1);
    p.hline(1, 15, 6, C.roof0).rect(2, 7, 2, 7, C.wood3).rect(13, 7, 2, 7, C.wood3).rect(4, 10, 9, 3, C.water2).hline(5, 8, 11, C.waterHi).rect(4, 13, 9, 1, C.stone4);
  },
  // The media library: an open book, and its stone elephant.
  mediaOut: (p) => {
    p.rect(1, 2, 7, 9, C.white).rect(9, 2, 7, 9, C.white).vline(8, 2, 11, C.teal).rect(0, 11, 17, 2, C.teal);
    p.hline(2, 6, 4, C.stone3).hline(2, 6, 6, C.stone3).hline(2, 5, 8, C.stone3).hline(10, 14, 4, C.stone3);
    p.rect(10, 6, 5, 3, C.stone2).rect(10, 9, 1, 2, C.stone2).rect(13, 9, 1, 2, C.stone2).rect(15, 7, 1, 4, C.stone2).set(14, 6, C.ink);
  },
  // The music school: a big double note.
  music: (p) => {
    p.ellipse(4, 11, 3, 2, C.ink).ellipse(12, 9, 3, 2, C.ink).rect(6, 2, 2, 10, C.ink).rect(14, 0, 2, 10, C.ink);
    for (let x = 6; x <= 15; x++) p.vline(x, 2 - Math.round((x - 6) / 4.5), 4 - Math.round((x - 6) / 4.5), C.ink);
    p.set(3, 10, C.white).set(11, 8, C.white);
  },
  // The school: an ochre building, windows in the colours of the seasons, and its bell on the roof.
  school: (p) => {
    p.rect(0, 7, 17, 7, C.ochre3).rect(0, 5, 17, 2, C.roof1);
    [C.pink, C.yellow, C.orange, C.blueLight].forEach((c, i) => p.rect(1 + i * 4, 9, 3, 3, c));
    p.rect(7, 0, 3, 1, C.gold1).rect(6, 1, 5, 3, C.gold2).rect(5, 4, 7, 1, C.gold1).set(8, 5, C.ink).set(7, 2, C.gold3);
  },
  // The church: the brick bell wall with its three openings.
  church: (p) => {
    trap(p, 1, 4, 7, 9, 3, 13, C.brick2);
    p.vline(8, 0, 1, C.ink).rect(3, 4, 11, 10, C.brick2).rect(4, 5, 3, 4, C.sky3).rect(8, 6, 2, 3, C.sky3).rect(11, 5, 2, 4, C.sky3).set(5, 7, C.bronze1).set(8, 8, C.bronze1).set(11, 7, C.bronze1);
    p.rect(7, 10, 3, 4, C.wood2).hline(3, 13, 4, C.brick1);
  },
};

const LAND = 0xf2e4b6;
const ROAD = 0xfff8e4;
const ROAD_EDGE = 0xb09868;
const WOOD = 0x9cc870;
const PARK = 0xb4dc7a;
const RIVER = 0x7cc4ec;
const RIVER_EDGE = 0x4a8cc0;

function mapTree(b: PixelBuffer, x: number, y: number) {
  blob(b, x, y - 3, 3, 3, C.green3, C.green1);
  b.set(x - 1, y - 4, C.green4).rect(x, y + 1, 1, 2, C.wood2);
}

function mapHouse(b: PixelBuffer, x: number, y: number, roofColor: Color) {
  b.rect(x, y + 3, 7, 4, C.cream).frame(x - 1, y + 2, 9, 6, ROAD_EDGE);
  trap(b, y, y + 2, x + 2, x + 4, x - 1, x + 7, roofColor);
  b.set(x + 3, y + 5, C.wood2).set(x + 3, y + 6, C.wood2);
}

// The travel map: a simple top view that keeps the real layout of the town (north up). Landmarks are drawn relative
// to the pins of PLACES; the geography does not depend on them.
export function paintTown(): PixelBuffer {
  const b = new PixelBuffer(W, H);
  const pins = PLACES.flatMap((p) => (p.pin ? [p.pin] : []));
  const free = (x: number, y: number, margin: number) => pins.every((p) => Math.hypot(p.x - x, p.y - y) > margin);
  // Flat land, the wood in the north-east, the park and its lake, the river.
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let c: Color = LAND;
      if (x > 232 && y < yAt(WOOD_EDGE, x)) c = y > yAt(WOOD_EDGE, x) - 1.5 ? C.green2 : WOOD;
      if (inPark(x, y, 1)) c = C.green2;
      if (inPark(x, y)) c = PARK;
      if (inLake(x, y, 3)) c = C.ochre3;
      if (inLake(x, y, 1.2)) c = RIVER_EDGE;
      if (inLake(x, y)) c = RIVER;
      const dh = distToPath(x, y, HERS);
      if (dh < 3.2) c = dh < 2.2 ? RIVER : RIVER_EDGE;
      b.set(x, y, c);
    }
  }
  // Light on the lake, a little boat.
  b.hline(LAKE.x - 5, LAKE.x - 1, LAKE.y + 3, C.waterHi).hline(LAKE.x + 2, LAKE.x + 6, LAKE.y + 9, C.waterHi).hline(LAKE.x - 1, LAKE.x + 2, LAKE.y - 8, C.waterHi);
  if (free(LAKE.x, LAKE.y, 12)) b.rect(LAKE.x + 2, LAKE.y - 1, 5, 2, C.red).rect(LAKE.x + 4, LAKE.y - 4, 1, 3, C.ink).rect(LAKE.x + 5, LAKE.y - 4, 2, 2, C.white);
  // The sports pitch.
  b.rect(PITCH.x, PITCH.y, PITCH.w, PITCH.h, C.green3).frame(PITCH.x - 1, PITCH.y - 1, PITCH.w + 2, PITCH.h + 2, C.green1);
  b.frame(PITCH.x + 1, PITCH.y + 1, PITCH.w - 2, PITCH.h - 2, C.white).vline(PITCH.x + Math.floor(PITCH.w / 2), PITCH.y + 1, PITCH.y + PITCH.h - 2, C.white);
  ring(b, PITCH.x + Math.floor(PITCH.w / 2), PITCH.y + Math.floor(PITCH.h / 2), 4, C.white);
  // Roads: pale with a brown edge; the main avenue is the widest.
  const stroke = (paths: readonly Path[], half: number) => {
    const dist = new Float32Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let d = Infinity;
        for (const p of paths) d = Math.min(d, distToPath(x, y, p));
        dist[y * W + x] = d;
        if (d < half + 1) b.set(x, y, ROAD_EDGE);
      }
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dist[y * W + x] < half) b.set(x, y, ROAD);
  };
  stroke(STREETS, 1.6);
  stroke([MAIN_AVENUE], 2.4);
  blob(b, ROUNDABOUT.x, ROUNDABOUT.y, 5, 5, ROAD, ROAD_EDGE);
  b.ellipse(ROUNDABOUT.x, ROUNDABOUT.y, 2, 2, C.green3);
  // Decoration: a few houses and trees, wherever no landmark stands.
  const houses: readonly (readonly [number, number])[] = [[24, 22], [110, 14], [128, 28], [206, 22], [200, 68], [228, 92], [272, 100], [296, 132], [222, 150], [112, 92], [40, 108], [22, 150], [108, 136], [160, 120], [246, 46], [150, 58]];
  houses.forEach(([x, y], i) => {
    if (free(x + 3, y + 3, 17)) mapHouse(b, x, y, i % 2 === 0 ? C.roof1 : C.roof2);
  });
  const trees: readonly (readonly [number, number])[] = [[262, 14], [284, 10], [304, 22], [296, 44], [312, 52], [274, 30], [250, 4], [70, 36], [108, 68], [74, 70], [106, 40], [12, 34], [50, 136], [206, 166], [262, 164], [130, 172], [14, 84], [304, 96]];
  for (const [x, y] of trees) if (free(x, y, 14)) mapTree(b, x, y);
  // Each place: a pale round patch with its landmark, centred on the pin (read from PLACES).
  for (const place of PLACES) {
    const draw = LANDMARKS[place.id];
    if (!place.pin || !draw) continue;
    blob(b, place.pin.x, place.pin.y, 12, 10, ROAD, ROAD_EDGE);
    const p = new PixelBuffer(17, 15);
    draw(p);
    p.outline(C.outline);
    b.blit(p, place.pin.x - 8, place.pin.y - 7);
  }
  // A compass rose without letters: the red point shows the north.
  const cx = 304;
  const cy = 164;
  blob(b, cx, cy, 8, 8, C.white, ROAD_EDGE);
  trap(b, cy - 7, cy, cx, cx, cx - 2, cx + 2, C.red);
  trap(b, cy, cy + 7, cx - 2, cx + 2, cx, cx, C.ink);
  b.frame(0, 0, W, H, C.wood2).frame(1, 1, W - 2, H - 2, C.wood4);
  return b;
}

// ---------- title ----------

export function paintTitle(): PixelBuffer {
  const b = new PixelBuffer(W, H);
  const hz = 108;
  b.gradient(0, 0, W, hz, [C.dusk0, C.dusk0, C.dusk1, C.dusk1, C.dusk2, C.dusk3, C.dusk4]);
  // First stars at the top corners only: the middle stays calm for the title.
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(rnd(i, 1, 4) * W);
    const y = Math.floor(rnd(i, 2, 4) * 34);
    if (x > 70 && x < 250) continue;
    b.set(x, y, i % 3 === 0 ? C.white : C.dusk2);
  }
  // The sun going down behind the town, thin clouds near the horizon.
  b.ellipse(92, hz - 2, 13, 13, C.dusk4).ellipse(92, hz - 2, 10, 10, C.sun);
  for (const [x, y, w] of [[40, 86, 40], [170, 80, 54], [270, 90, 44], [120, 92, 30]] as const) {
    b.hline(x - w / 2, x + w / 2, y, C.dusk3).hline(x - w / 2 + 4, x + w / 2 - 6, y - 1, C.dusk4).hline(x - w / 2 + 8, x + w / 2 - 2, y + 1, C.dusk2);
  }
  // The far shore: hills, then the skyline of Bruguières with the bell wall and its three openings.
  for (let x = 0; x < W; x++) {
    const hill = Math.round(6 + Math.sin(x / 37) * 4 + Math.sin(x / 13 + 1) * 2);
    b.vline(x, hz - hill, hz, mix(C.dusk1, C.dusk2, 0.35));
  }
  const sil = C.night;
  let x = 0;
  let i = 0;
  while (x < W) {
    const w = 8 + Math.floor(rnd(i, 1, 6) * 12);
    const h = 5 + Math.floor(rnd(i, 2, 6) * 9);
    if (rnd(i, 3, 6) < 0.3) {
      // A tree between two houses.
      b.ellipse(x + 5, hz - h - 1, 5, 6, sil).rect(x + 4, hz - h, 2, h, sil);
      x += 11;
    } else {
      b.rect(x, hz - h, w, h, sil);
      trap(b, hz - h - 4, hz - h, x + Math.floor(w / 2) - 1, x + Math.floor(w / 2), x - 1, x + w, sil);
      // A lit window or two.
      if (rnd(i, 4, 6) < 0.6) b.set(x + 2 + Math.floor(rnd(i, 5, 6) * (w - 4)), hz - h + 2, C.lampGlow);
      if (rnd(i, 7, 6) < 0.3) b.set(x + 3, hz - 3, C.dusk4);
      x += w + (rnd(i, 8, 6) < 0.3 ? 3 : 0);
    }
    i++;
  }
  // The church and its clocher-mur, taller than everything.
  const cx = 226;
  b.rect(cx - 16, hz - 22, 32, 22, sil).rect(cx - 12, hz - 40, 24, 18, sil);
  trap(b, hz - 48, hz - 40, cx - 2, cx + 2, cx - 12, cx + 11, sil);
  b.vline(cx, hz - 54, hz - 48, sil).hline(cx - 2, cx + 2, hz - 51, sil);
  for (const [dx, hw, top] of [[-7, 3, 37], [0, 1, 34], [6, 2, 36]] as const) {
    b.rect(cx + dx - hw, hz - top, hw * 2 + 1, top - 25, C.dusk3).set(cx + dx - hw, hz - top, sil).set(cx + dx + hw, hz - top, sil);
    b.rect(cx + dx - hw + 1, hz - 29, Math.max(1, hw * 2 - 1), 3, sil);
  }
  b.rect(cx + 16, hz - 14, 10, 14, sil);
  b.hline(0, W - 1, hz, mix(C.dusk1, C.dusk0, 0.5));
  // The lake: the sky upside down, broken by ripples, the sun's path on the water.
  const sky = [C.dusk4, C.dusk3, C.dusk2, C.dusk1, C.dusk1, C.dusk0, C.dusk0, C.night];
  for (let y = hz + 1; y < H; y++) {
    const t = (y - hz - 1) / (H - hz - 1);
    const k = Math.min(sky.length - 1, Math.floor(t * sky.length));
    for (let xx = 0; xx < W; xx++) {
      let c: Color = sky[k];
      if (k + 1 < sky.length && (t * sky.length) % 1 > 0.6 && (xx + y) % 2 === 0) c = sky[k + 1];
      // The reflection of the skyline, close to the shore.
      if (y < hz + 12 && rnd(xx >> 1, y, 8) < 0.75 - (y - hz) / 16) c = mix(c, C.night, 0.6);
      b.set(xx, y, c);
    }
  }
  for (let y = hz + 2; y < H; y += 2) {
    const half = Math.round(3 + (y - hz) * 0.16 + rnd(y, 1, 2) * 5);
    const cxr = 92 + Math.round((rnd(y, 2, 2) - 0.5) * 4);
    b.hline(cxr - half, cxr + half, y, y < hz + 30 ? C.sun : C.dusk4);
  }
  for (let k = 0; k < 46; k++) {
    const y = hz + 4 + Math.floor(rnd(k, 1, 3) * (H - hz - 6));
    const xx = Math.floor(rnd(k, 2, 3) * W);
    const w = 4 + Math.floor(((y - hz) / (H - hz)) * 14);
    for (let d = 0; d <= w; d++) b.set(xx + d, y, light(b.get(Math.min(W - 1, xx + d), y), 0.18));
  }
  // Foreground: a wooden jetty on the left, reeds in both corners, two ducks.
  trap(b, 150, 179, 28, 58, 6, 70, C.wood1);
  for (let y = 152; y < H; y += 5) b.hline(Math.round(28 - ((y - 150) * 22) / 29), Math.round(58 + ((y - 150) * 12) / 29), y, C.wood0);
  b.rect(26, 142, 3, 12, C.wood0).rect(58, 142, 3, 12, C.wood0).rect(8, 160, 3, 20, C.wood0);
  const reed = (rx: number, ry: number, h: number, lean: number) => {
    b.line(rx, ry, rx + lean, ry - h, C.black);
    b.rect(rx + lean - 1, ry - h - 5, 2, 6, C.wood0);
  };
  for (let k = 0; k < 14; k++) reed(240 + k * 6 + Math.floor(rnd(k, 1, 7) * 4), H - 1, 18 + Math.floor(rnd(k, 2, 7) * 26), Math.floor(rnd(k, 3, 7) * 7) - 3);
  for (let k = 0; k < 6; k++) reed(72 + k * 5, H - 1, 10 + Math.floor(rnd(k, 5, 7) * 16), Math.floor(rnd(k, 6, 7) * 5) - 2);
  for (const [dx, dy] of [[168, 134], [181, 138]] as const) {
    b.rect(dx, dy, 6, 2, C.night).rect(dx + 5, dy - 2, 2, 2, C.night).set(dx + 7, dy - 1, C.dusk4).hline(dx - 3, dx + 9, dy + 2, C.dusk3);
  }
  return b;
}

// ---------- document close-ups ----------

// The dark table the documents lie on.
function desk(): PixelBuffer {
  const b = new PixelBuffer(VIEW_W, VIEW_H);
  b.rect(0, 0, VIEW_W, VIEW_H, C.wood1);
  for (let y = 0; y < VIEW_H; y += 13) b.hline(0, VIEW_W - 1, y, C.wood0);
  speckle(b, 0, 0, VIEW_W, VIEW_H, C.wood2, 0.05, 2);
  return b;
}

// A sheet with a drop shadow.
function page(b: PixelBuffer, x: number, y: number, w: number, h: number, paper: Color, seed: number) {
  b.rect(x + 3, y + 3, w, h, C.wood0);
  b.rect(x, y, w, h, paper);
  speckle(b, x, y, w, h, dark(paper, 0.08), 0.08, seed);
  speckle(b, x, y, w, h, light(paper, 0.3), 0.05, seed + 1);
  b.frame(x, y, w, h, dark(paper, 0.35));
}

// A hand-drawn line through the given points.
function inkLine(b: PixelBuffer, pts: Path, c: Color, thick = 1) {
  for (let i = 0; i + 1 < pts.length; i++) {
    b.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c);
    if (thick > 1) b.line(pts[i][0], pts[i][1] + 1, pts[i + 1][0], pts[i + 1][1] + 1, c);
  }
}

function photo(): PixelBuffer {
  const b = desk();
  page(b, 22, 8, 156, 114, C.white, 3);
  const x = 30;
  const y = 16;
  const w = 140;
  const h = 90;
  // The leisure park, long ago, in sepia: sky, far trees, the lake, the grassy bank.
  b.gradient(x, y, w, 40, [C.sepia3, C.sepia3, mix(C.sepia3, C.sepia2, 0.5)]);
  b.ellipse(x + 108, y + 12, 16, 4, light(C.sepia3, 0.5)).ellipse(x + 30, y + 8, 12, 3, light(C.sepia3, 0.5));
  for (let i = 0; i < w; i++) {
    const t = Math.round(5 + Math.sin(i / 7) * 3 + Math.sin(i / 3 + 2) * 2);
    b.vline(x + i, y + 40 - t, y + 40, C.sepia1);
  }
  b.rect(x, y + 41, w, 30, C.sepia2);
  for (let k = 0; k < 40; k++) b.hline(x + 2 + Math.floor(rnd(k, 1, 5) * (w - 12)), x + 8 + Math.floor(rnd(k, 1, 5) * (w - 12)), y + 43 + Math.floor(rnd(k, 2, 5) * 26), k % 3 === 0 ? C.sepia1 : C.sepia3);
  b.rect(x, y + 70, w, 20, C.sepia1);
  speckle(b, x, y + 70, w, 20, C.sepia0, 0.12, 6);
  speckle(b, x, y + 70, w, 20, C.sepia2, 0.1, 7);
  // A little wooden jetty and a rowing boat.
  trap(b, y + 52, y + 70, x + 96, x + 108, x + 90, x + 114, C.sepia0);
  for (let yy = y + 54; yy < y + 70; yy += 4) b.hline(x + 92, x + 112, yy, C.sepia1);
  b.rect(x + 20, y + 50, 22, 4, C.sepia0).hline(x + 18, x + 43, y + 49, C.sepia0).hline(x + 22, x + 40, y + 51, C.sepia2);
  // Two children on the bank, hand in hand, squinting in the sun.
  const kid = (kx: number, tall: number, skirt: boolean) => {
    const top = y + 82 - tall;
    const body = Math.round(tall * 0.5);
    b.rect(kx - 3, top + 5 + body, 2, tall - body - 2, C.sepia0).rect(kx + 1, top + 5 + body, 2, tall - body - 2, C.sepia0);
    b.rect(kx - 4, top + 5, 9, body, skirt ? C.sepia3 : C.sepia2);
    if (skirt) trap(b, top + 5 + Math.round(tall * 0.3), top + 5 + Math.round(tall * 0.6), kx - 4, kx + 4, kx - 7, kx + 7, C.sepia3);
    b.frame(kx - 5, top + 4, 11, body + 2, C.sepia0);
    b.ellipse(kx, top, 5, 5, C.sepia0).ellipse(kx, top, 4, 4, C.sepia3).rect(kx - 4, top - 4, 9, 3, C.sepia0);
    b.set(kx - 2, top, C.sepia0).set(kx + 2, top, C.sepia0).hline(kx - 1, kx + 1, top + 2, C.sepia0);
  };
  kid(x + 58, 34, false);
  kid(x + 76, 30, true);
  b.hline(x + 63, x + 71, y + 66, C.sepia3).hline(x + 63, x + 71, y + 67, C.sepia0);
  // Scratches, the scalloped white border.
  b.line(x + 6, y + 4, x + 22, y + 30, light(C.sepia3, 0.5)).line(x + 120, y + 60, x + 134, y + 86, light(C.sepia3, 0.4));
  b.frame(x - 1, y - 1, w + 2, h + 2, C.sepia1);
  for (let k = 24; k < 178; k += 4) b.set(k, 8, C.wood0).set(k, 121, C.wood0);
  for (let j = 10; j < 122; j += 4) b.set(22, j, C.wood0).set(177, j, C.wood0);
  return b;
}

// The old plan and its four corners, as (x, y, sx, sy): position of the corner and the direction of the paper.
const PLAN = { x: 14, y: 8, w: 172, h: 114 };
const CORNERS: readonly (readonly [number, number, number, number])[] = [
  [PLAN.x, PLAN.y, 1, 1],
  [PLAN.x + PLAN.w - 1, PLAN.y, -1, 1],
  [PLAN.x, PLAN.y + PLAN.h - 1, 1, -1],
  [PLAN.x + PLAN.w - 1, PLAN.y + PLAN.h - 1, -1, -1],
];
const TEAR = 34;
// The ragged tear line of corner k at offset i along x: how far the tear goes along y.
const tearAt = (k: number, i: number) => Math.round(TEAR - i + Math.sin(i * 0.9 + k) * 2 + (rnd(i, k, 12) - 0.5) * 3);

function plan(full: boolean): PixelBuffer {
  const b = desk();
  const { x, y, w, h } = PLAN;
  page(b, x, y, w, h, C.sepia3, 9);
  // Stains and folds.
  b.ellipse(x + 40, y + 80, 12, 8, mix(C.sepia3, C.sepia2, 0.4)).ellipse(x + 130, y + 30, 9, 6, mix(C.sepia3, C.sepia2, 0.3));
  b.vline(x + Math.floor(w / 2), y + 1, y + h - 2, mix(C.sepia3, C.sepia2, 0.6)).hline(x + 1, x + w - 2, y + Math.floor(h / 2), mix(C.sepia3, C.sepia2, 0.6));
  const ink = C.sepia0;
  // The lake with wavelets; the river coming down from the north-west.
  const lx = x + 96;
  const ly = y + 74;
  b.ellipse(lx, ly, 22, 9, mix(C.sepia3, C.water3, 0.5));
  for (let a = 0; a < 120; a++) {
    const t = (a / 120) * Math.PI * 2;
    b.set(Math.round(lx + Math.cos(t) * (25 + Math.sin(t * 3) * 2)), Math.round(ly + Math.sin(t) * (12 + Math.cos(t * 2) * 1.5)), ink);
  }
  for (let k = 0; k < 7; k++) inkLine(b, [[lx - 16 + k * 5, ly - 4 + ((k * 3) % 8)], [lx - 14 + k * 5, ly - 5 + ((k * 3) % 8)], [lx - 12 + k * 5, ly - 4 + ((k * 3) % 8)]], C.sepia1);
  inkLine(b, [[x + 46, y + 2], [x + 52, y + 22], [x + 48, y + 40], [x + 60, y + 58], [lx - 26, ly - 4]], mix(C.sepia1, C.water2, 0.5), 2);
  // Roads.
  inkLine(b, [[x + 2, y + 48], [x + 40, y + 46], [x + 78, y + 40], [x + 120, y + 44], [x + w - 3, y + 36]], ink, 2);
  inkLine(b, [[x + 78, y + 40], [x + 84, y + 14], [x + 96, y + 2]], ink);
  inkLine(b, [[x + 120, y + 44], [x + 128, y + 70], [x + 140, y + h - 3]], ink);
  inkLine(b, [[x + 40, y + 46], [x + 34, y + 80], [x + 44, y + h - 3]], ink);
  // Houses as little blocks, the church as a cross, trees as rings.
  for (let k = 0; k < 26; k++) {
    const hx = x + 24 + Math.floor(rnd(k, 1, 14) * (w - 60));
    const hy = y + 22 + Math.floor(rnd(k, 2, 14) * 36);
    if (Math.abs(hx - lx) < 32 && Math.abs(hy - ly) < 18) continue;
    b.frame(hx, hy, 6, 4, ink).set(hx + 2, hy + 1, C.sepia1).set(hx + 4, hy + 2, C.sepia1);
  }
  b.vline(x + 70, y + 26, y + 34, ink).hline(x + 67, x + 73, y + 29, ink).frame(x + 66, y + 34, 9, 6, ink);
  for (let k = 0; k < 12; k++) ring(b, x + 66 + Math.floor(rnd(k, 3, 15) * 64), y + 94 + Math.floor(rnd(k, 4, 15) * 12), 2, C.sepia1);
  // A compass rose with an arrow and no letter.
  const cx = x + w - 30;
  const cy = y + 50;
  ring(b, cx, cy, 9, ink);
  trap(b, cy - 12, cy, cx, cx, cx - 3, cx + 3, ink);
  trap(b, cy, cy + 10, cx - 3, cx + 3, cx, cx, C.sepia1);
  b.hline(cx - 8, cx + 8, cy, ink);

  // The four spots where the marks were: torn off, or back in place and joined.
  const marks: [number, number][] = [];
  CORNERS.forEach(([px, py, sx, sy], k) => {
    for (let i = 0; i <= TEAR + 4; i++) {
      const depth = tearAt(k, i);
      for (let j = 0; j <= depth; j++) {
        const xx = px + sx * i;
        const yy = py + sy * j;
        if (!full) b.set(xx, yy, (i + j * 3) % 13 === 0 ? C.wood0 : C.wood1);
        else if (j >= depth - 1) b.set(xx, yy, C.sepia2);
        else b.set(xx, yy, rnd(xx, yy, 16) < 0.1 ? C.paperShade : C.paper);
      }
      // The pale fibre of the tear.
      if (!full && depth >= 0) b.set(px + sx * i, py + sy * (depth + 1), C.white);
    }
    const mx = px + sx * 12;
    const my = py + sy * 11;
    marks.push([mx, my]);
    if (full) {
      // Each note carried a mark: a small red cross in a ring.
      ring(b, mx, my, 5, C.red);
      b.line(mx - 2, my - 2, mx + 2, my + 2, C.red).line(mx + 2, my - 2, mx - 2, my + 2, C.red);
    }
  });
  if (!full) return b;
  // The marks joined: the lines cross on the lake. Around it, the three guardians' signs.
  const dashed = (a: readonly [number, number], c: readonly [number, number]) => {
    const n = Math.round(Math.hypot(c[0] - a[0], c[1] - a[1]));
    for (let i = 8; i <= n; i++) if (i % 5 < 3) b.set(Math.round(a[0] + ((c[0] - a[0]) * i) / n), Math.round(a[1] + ((c[1] - a[1]) * i) / n), C.red);
  };
  for (const m of marks) dashed(m, [lx, ly]);
  ring(b, lx, ly, 6, C.red);
  ring(b, lx, ly, 7, C.red);
  b.rect(lx - 1, ly - 1, 3, 3, C.redDark);
  // A tower, a chessboard and a star around the water.
  b.rect(lx - 40, ly - 6, 5, 9, C.redDark).set(lx - 40, ly - 8, C.redDark).set(lx - 38, ly - 8, C.redDark).set(lx - 36, ly - 8, C.redDark).hline(lx - 40, lx - 36, ly - 7, C.redDark);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if ((i + j) % 2 === 0) b.rect(lx + 32 + i * 2, ly - 2 + j * 2, 2, 2, C.redDark);
  b.frame(lx + 31, ly - 3, 8, 8, C.redDark);
  b.hline(lx - 4, lx + 4, ly + 22, C.redDark).vline(lx, ly + 18, ly + 26, C.redDark).line(lx - 3, ly + 19, lx + 3, ly + 25, C.redDark).line(lx + 3, ly + 19, lx - 3, ly + 25, C.redDark);
  return b;
}

function inscription(): PixelBuffer {
  const b = new PixelBuffer(VIEW_W, VIEW_H);
  // The stone slab, close: grain, chips, moss left in the corners.
  for (let y = 0; y < VIEW_H; y++) {
    for (let x = 0; x < VIEW_W; x++) {
      const n = rnd(x >> 1, y >> 1, 3);
      b.set(x, y, n < 0.12 ? C.stone3 : n > 0.9 ? C.stone5 : C.stone4);
    }
  }
  for (let k = 0; k < 9; k++) {
    const x = Math.floor(rnd(k, 1, 6) * VIEW_W);
    const y = Math.floor(rnd(k, 2, 6) * VIEW_H);
    b.line(x, y, x + 6 + Math.floor(rnd(k, 3, 6) * 12), y + Math.floor(rnd(k, 4, 6) * 7) - 3, C.stone2);
  }
  // The lower part was under water for years: darker, greenish, with a tide line.
  for (let y = 78; y < VIEW_H; y++) for (let x = 0; x < VIEW_W; x++) b.set(x, y, mix(b.get(x, y), C.water0, 0.28));
  for (let x = 0; x < VIEW_W; x++) b.set(x, 77 + Math.round(Math.sin(x / 9) * 1.2), C.moss0).set(x, 78 + Math.round(Math.sin(x / 9) * 1.2), mix(C.stone3, C.moss1, 0.5));
  // Two carved lines of signs: straight chisel strokes, shadow on one side, light on the other. No letters.
  const glyph = (gx: number, gy: number, seed: number) => {
    const cut = (x0: number, y0: number, x1: number, y1: number) => {
      b.line(gx + x0 + 2, gy + y0 + 1, gx + x1 + 2, gy + y1 + 1, C.white).line(gx + x0, gy + y0, gx + x1, gy + y1, C.stone0).line(gx + x0 + 1, gy + y0, gx + x1 + 1, gy + y1, C.stone1);
    };
    const k = Math.floor(rnd(seed, 1, 21) * 6);
    cut(0, 0, 0, 16);
    if (k === 0) cut(0, 0, 8, 0);
    if (k === 1) cut(0, 8, 8, 8);
    if (k === 2) cut(0, 16, 8, 16);
    if (k === 3) cut(8, 0, 8, 16);
    if (k === 4) cut(0, 0, 8, 16);
    if (k === 5) cut(8, 0, 0, 8);
    if (rnd(seed, 2, 21) < 0.5) cut(0, 16, 8, 16);
    if (rnd(seed, 3, 21) < 0.35) cut(8, 0, 8, 8);
  };
  for (let i = 0; i < 12; i++) if (i !== 4 && i !== 9) glyph(18 + i * 14, 28, i);
  for (let i = 0; i < 12; i++) if (i !== 2 && i !== 7) glyph(18 + i * 14, 92, 40 + i);
  // A carved border and moss.
  b.frame(6, 6, VIEW_W - 12, VIEW_H - 12, C.stone1).frame(7, 7, VIEW_W - 14, VIEW_H - 14, C.white);
  for (const [mx, my] of [[0, 0], [VIEW_W - 30, 0], [0, VIEW_H - 18], [VIEW_W - 30, VIEW_H - 18]] as const) {
    for (let y = 0; y < 18; y++) for (let x = 0; x < 30; x++) if (rnd(mx + x, my + y, 7) < 0.75 - Math.hypot(x - 14, y - 9) / 20) b.set(mx + x, my + y, rnd(x, y, 8) < 0.5 ? C.moss1 : C.moss0);
  }
  b.frame(0, 0, VIEW_W, VIEW_H, C.outline);
  return b;
}

function drawing(): PixelBuffer {
  const b = desk();
  page(b, 12, 6, 176, 118, C.paper, 12);
  // A child's crayon drawing, half washed out: the three guardians of the lake.
  const crayon = (x: number, y: number, w: number, h: number, c: Color, seed: number) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (rnd(x + i, y + j, seed) < 0.82) b.set(x + i, y + j, (i + j) % 5 === 0 ? light(c, 0.3) : c);
  };
  // The lake across the bottom, a sun.
  for (let x = 16; x < 184; x++) for (let k = 0; k < 3; k++) b.set(x, 104 + k * 5 + Math.round(Math.sin(x / 5 + k) * 2), C.blueLight);
  crayon(160, 12, 14, 14, C.yellow, 2);
  for (let a = 0; a < 8; a++) b.line(167 + Math.round(Math.cos((a * Math.PI) / 4) * 10), 19 + Math.round(Math.sin((a * Math.PI) / 4) * 10), 167 + Math.round(Math.cos((a * Math.PI) / 4) * 14), 19 + Math.round(Math.sin((a * Math.PI) / 4) * 14), C.orange);
  // First guardian: the tower, with its three bells in a row. Left to right: large, small, medium, marked with
  // one, two and three dots (the order to ring them in).
  crayon(24, 34, 70, 64, C.brick2, 3);
  crayon(20, 28, 78, 8, C.brick1, 4);
  for (const x of [22, 40, 58, 76, 90]) crayon(x, 20, 8, 9, C.brick1, 5);
  b.frame(24, 34, 70, 64, C.brick0);
  const bellAt = (cx: number, hw: number, dots: number) => {
    const hh = Math.round(hw * 1.7);
    const top = 70 - hh;
    b.rect(cx - hw - 3, top - 5, hw * 2 + 7, hh + 9, C.paper).frame(cx - hw - 3, top - 5, hw * 2 + 7, hh + 9, C.brick0);
    for (let j = 0; j < hh; j++) {
      const t = j / (hh - 1);
      const half = Math.max(1, Math.round(hw * (0.4 + 0.6 * t * t)));
      for (let i = -half; i <= half; i++) if (rnd(cx + i, top + j, 6) < 0.88) b.set(cx + i, top + j, C.gold1);
    }
    b.hline(cx - hw - 1, cx + hw + 1, top + hh, C.gold0).rect(cx - 1, top + hh + 1, 2, 2, C.ink).vline(cx, top - 4, top, C.ink);
    for (let d = 0; d < dots; d++) b.rect(cx - (dots - 1) * 3 + d * 6 - 1, 84, 3, 3, C.ink);
  };
  bellAt(39, 9, 1);
  bellAt(61, 4, 2);
  bellAt(80, 6, 3);
  // Second guardian: the chessboard.
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) crayon(108 + i * 7, 58 + j * 7, 7, 7, (i + j) % 2 === 0 ? C.ink : C.white, 7);
  b.frame(107, 57, 37, 37, C.ink);
  // Third guardian: the star.
  const sx = 164;
  const sy = 62;
  for (let a = 0; a < 5; a++) {
    const a0 = -Math.PI / 2 + (a * 2 * Math.PI) / 5;
    const a1 = a0 + (2 * 2 * Math.PI) / 5;
    for (let k = 0; k < 2; k++) b.line(sx + Math.round(Math.cos(a0) * 16) + k, sy + Math.round(Math.sin(a0) * 16), sx + Math.round(Math.cos(a1) * 16) + k, sy + Math.round(Math.sin(a1) * 16), C.orange);
  }
  crayon(sx - 5, sy - 5, 11, 11, C.yellow, 8);
  // Water stains and drawing pins.
  b.ellipse(128, 110, 12, 5, mix(C.paper, C.water3, 0.35)).ellipse(150, 36, 9, 4, mix(C.paper, C.water3, 0.3));
  for (const [px, py] of [[16, 10], [183, 10], [16, 119], [183, 119]] as const) blob(b, px, py, 2, 2, C.red);
  return b;
}

// Vertical position of a note on a stave whose bottom line is at `bottom`, with `gap` px between lines: 0 = do
// (first ledger line below), 2 = mi (bottom line), 4 = sol, 6 = si (middle line).
const noteY = (bottom: number, gap: number, note: number) => bottom + gap - (note * gap) / 2;

function noteHead(b: PixelBuffer, x: number, y: number, r: number, c: Color = C.ink) {
  b.ellipse(x, y, r + 1, r, c).vline(x + r + 1, y - r * 5, y, c);
}

function score(): PixelBuffer {
  const b = desk();
  page(b, 14, 10, 172, 110, C.white, 15);
  const left = 26;
  const right = 174;
  const gap = 10;
  const bottom = 86;
  for (let k = 0; k < 5; k++) b.hline(left, right, bottom - k * gap, C.ink);
  b.vline(left, bottom - 4 * gap, bottom, C.ink).vline(right, bottom - 4 * gap, bottom, C.ink).vline(right - 3, bottom - 4 * gap, bottom, C.ink);
  // A treble clef, drawn as a curl around the sol line.
  const gx = left + 16;
  const gy = bottom - gap;
  for (let a = 0; a < 90; a++) {
    const t = (a / 90) * Math.PI * 2.6;
    const rr = 2 + t * 1.5;
    b.set(Math.round(gx + Math.cos(t + 2) * rr), Math.round(gy + Math.sin(t + 2) * rr), C.ink);
  }
  b.vline(gx + 1, bottom - 5 * gap - 4, bottom + 12, C.ink).vline(gx + 2, bottom - 5 * gap - 2, bottom + 10, C.ink);
  b.ellipse(gx - 2, bottom + 13, 3, 2, C.ink).line(gx + 2, bottom - 5 * gap - 4, gx + 8, bottom - 4 * gap, C.ink);
  // The professor's favourite tune: four notes.
  MELODY.forEach((note, i) => {
    const x = left + 48 + i * 26;
    const y = noteY(bottom, gap, note);
    if (note === 0) b.hline(x - 9, x + 9, y, C.ink);
    noteHead(b, x, y, 4);
  });
  // A coffee ring, a pencil tick, a dog-eared corner.
  ring(b, 152, 30, 9, mix(C.white, C.sepia2, 0.6));
  ring(b, 152, 30, 8, mix(C.white, C.sepia2, 0.35));
  b.line(30, 106, 34, 110, C.blue).line(34, 110, 44, 100, C.blue);
  trap(b, 10, 22, 174, 186, 186, 186, C.wood1);
  trap(b, 10, 22, 174, 174, 174, 186, C.paperShade);
  return b;
}

function poster(): PixelBuffer {
  const b = desk();
  page(b, 8, 8, 184, 114, C.white, 18);
  // Seven notes climbing a stave; under each one its coloured sticker (the same as on the piano keys) and as many
  // dots as its number, one to seven.
  const left = 16;
  const right = 184;
  const gap = 8;
  const bottom = 62;
  for (let k = 0; k < 5; k++) b.hline(left, right, bottom - k * gap, C.stone1);
  for (let i = 0; i < 7; i++) {
    const x = 30 + i * 24;
    const y = noteY(bottom, gap, i);
    if (i === 0) b.hline(x - 8, x + 8, y, C.stone1);
    noteHead(b, x, y, 3);
    b.vline(x, 76, 80, C.stone3);
    // The sticker: a round coloured patch with a shine.
    blob(b, x, 91, 8, 8, NOTE_COLORS[i]);
    b.ellipse(x - 3, 88, 2, 2, light(NOTE_COLORS[i], 0.5));
    // The dots of the number, like on a die.
    for (let d = 0; d <= i; d++) b.rect(x - 7 + (d % 4) * 4, 105 + Math.floor(d / 4) * 5, 3, 3, C.ink);
  }
  for (const [px, py] of [[12, 13], [187, 13], [12, 117], [187, 117]] as const) blob(b, px, py, 2, 2, C.blue);
  box(b, 8, 4, 184, 5, C.wood4);
  return b;
}

// Close-ups without text. The interactive views (cabinet, piano, padlock, ropes) and the letter are drawn by the UI.
export function paintView(view: ViewId): PixelBuffer | null {
  switch (view) {
    case 'photo':
      return photo();
    case 'plan':
      return plan(false);
    case 'planFull':
      return plan(true);
    case 'inscription':
      return inscription();
    case 'drawing':
      return drawing();
    case 'score':
      return score();
    case 'poster':
      return poster();
    default:
      return null;
  }
}
