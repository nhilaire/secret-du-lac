// Full-screen pictures that are not places: the top-view town map, the title backdrop and the close-ups of the
// documents (200x130). None of them carries any text or letter: all text is drawn by the UI.
import { PLACES } from '../game/data/places';
import { BELTS, MELODY, TRAY_TARGET } from '../game/data/story';
import { PlaceId, ViewId } from '../game/types';
import { NOTE_COLORS } from './indoor';
import { blob, box, dark, H, light, mix, ring, rnd, scribble, speckle, trap, W } from './kit';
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

// The geography of the town, north up, simplified like the map of an adventure game: the leisure park and its lake
// in the north, the river L'Hers in the west, the main avenue from north to south, six streets that lead to every
// place, a wood in the north-east. Flat colours, no names; nothing is copied from a real map.
const HERS: Path = [[0, 58], [45, 71], [63, 80], [70, 95], [69, 124], [73, 155], [96, 180]];
const MAIN_AVENUE: Path = [[150, 0], [162, 22], [172, 40], [160, 58], [140, 78], [142, 88], [134, 106], [126, 124], [116, 138], [112, 160], [106, 180]];
const STREETS: readonly Path[] = [
  // East from the roundabout: along the park, to the school.
  [[172, 40], [196, 46], [230, 50], [262, 46], [276, 42], [320, 52]],
  // Down to the music school, then to the street of the media library.
  [[232, 50], [250, 68], [262, 84], [264, 112], [254, 138]],
  // From the centre to the east: the media library, the village hall.
  [[142, 88], [150, 96], [184, 112], [214, 132], [254, 138], [290, 142], [320, 150]],
  // West from the avenue: the viewpoint, the school Les Bruyères.
  [[160, 58], [128, 54], [96, 54], [60, 44], [22, 42], [0, 36]],
  // From the church to the wash-house, over the river.
  [[134, 106], [118, 106], [94, 100], [66, 92], [40, 86]],
  // South from the wash-house: Nico's street.
  [[40, 86], [36, 106], [44, 128], [52, 152], [60, 180]],
];
const WOOD_EDGE: Path = [[250, 0], [268, 8], [296, 18], [320, 28]];
const LAKE = { x: 227, y: 23 };
const ROUNDABOUT = { x: 172, y: 40 };

// A pear: a round belly in the south, a narrower head in the north.
const inLake = (x: number, y: number, grow = 0) => ((x - LAKE.x) / (11 + grow)) ** 2 + ((y - LAKE.y - 5) / (10 + grow)) ** 2 <= 1 || ((x - LAKE.x - 1) / (7 + grow)) ** 2 + ((y - LAKE.y + 6) / (9 + grow)) ** 2 <= 1;
const inPark = (x: number, y: number, grow = 0) => Math.hypot(x - LAKE.x + 3, (y - LAKE.y - 1) * 0.95) <= 25 + grow + Math.sin(Math.atan2(y - LAKE.y - 1, x - LAKE.x + 3) * 5) * 2;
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
  // The leisure park: a tree and a parasol by the blue of the lake.
  park: (p) => {
    p.rect(0, 12, 17, 3, RIVER).hline(2, 5, 13, C.waterHi).hline(10, 14, 13, C.waterHi);
    p.rect(3, 8, 2, 4, C.wood2).ellipse(4, 4, 3, 4, C.green3).set(3, 2, C.green4).set(2, 4, C.green4).set(5, 6, C.green1);
    trap(p, 2, 5, 11, 12, 7, 16, C.red);
    p.rect(11, 2, 2, 4, C.white).vline(8, 5, 5, C.white).vline(15, 5, 5, C.white).rect(11, 6, 1, 6, C.wood1).hline(9, 14, 9, C.wood4);
  },
  // The viewpoint: a lime tree and a bench on top of a mound.
  bellevue: (p) => {
    p.ellipse(8, 15, 9, 6, C.green4).hline(4, 12, 10, C.green5);
    p.rect(4, 6, 2, 4, C.wood2).ellipse(4, 3, 4, 3, C.green2).set(3, 2, C.green4).set(5, 3, C.green4).set(2, 4, C.green1);
    p.hline(9, 15, 5, C.wood4).hline(9, 15, 7, C.wood3).set(9, 6, C.wood2).set(15, 6, C.wood2).set(10, 8, C.wood1).set(14, 8, C.wood1);
  },
  // The stadium: a football pitch with its centre circle and its two goals.
  stadium: (p) => {
    p.rect(1, 2, 15, 11, C.green3).rect(4, 3, 2, 9, C.green4).rect(11, 3, 2, 9, C.green4).frame(2, 3, 13, 9, C.white).vline(8, 3, 11, C.white);
    ring(p, 8, 7, 2, C.white);
    p.rect(0, 6, 2, 3, C.white).rect(15, 6, 2, 3, C.white);
  },
  // The school Les Bruyères: a pink tower with a round clock between two low wings, heather at its foot.
  bruyeres: (p) => {
    p.rect(0, 8, 17, 6, C.cream).rect(0, 7, 17, 1, C.blueDark).rect(1, 10, 2, 2, C.glassDark).rect(14, 10, 2, 2, C.glassDark);
    p.rect(5, 2, 7, 12, C.brick3);
    trap(p, 0, 1, 7, 9, 5, 11, C.blueDark);
    p.ellipse(8, 5, 2, 2, C.white).set(8, 5, C.ink).set(8, 4, C.ink).set(9, 5, C.ink).rect(7, 10, 3, 4, C.wood2);
    p.set(0, 13, C.purple3).set(2, 13, C.purple2).set(3, 13, C.purple3).set(13, 13, C.purple3).set(14, 13, C.purple2).set(16, 13, C.purple3);
  },
  // The village hall: a wide hall under a curved roof, double doors, a garland of lights.
  xeraco: (p) => {
    p.ellipse(8, 7, 8, 5, C.teal).hline(4, 12, 3, C.water3).rect(0, 7, 17, 7, C.cream);
    p.rect(6, 9, 5, 5, C.wood3).vline(8, 9, 13, C.wood1).rect(2, 10, 2, 2, C.glassDark).rect(13, 10, 2, 2, C.glassDark);
    [C.red, C.yellow, C.blue, C.pink].forEach((c, i) => p.set(1 + i * 4, 7, c).set(3 + i * 4, 8, c));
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
      if (x > 250 && y < yAt(WOOD_EDGE, x)) c = y > yAt(WOOD_EDGE, x) - 1.5 ? C.green2 : WOOD;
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
  // Decoration: houses along the streets and trees further away, never on a road, the water or a landmark.
  const roads = [MAIN_AVENUE, ...STREETS];
  const placed: [number, number][] = [];
  for (let gy = 10; gy <= H - 16; gy += 13) {
    for (let gx = 8; gx <= W - 14; gx += 13) {
      const x = gx + Math.floor(rnd(gx, gy, 31) * 5);
      const y = gy + Math.floor(rnd(gx, gy, 32) * 5);
      // The compass rose stands in the bottom right corner.
      if (x > 284 && y > 148) continue;
      if (!free(x, y, 19) || inLake(x, y, 8) || distToPath(x, y, HERS) < 9 || placed.some(([px, py]) => Math.hypot(px - x, py - y) < 11)) continue;
      const road = Math.min(...roads.map((p) => distToPath(x, y, p)));
      const wooded = inPark(x, y, 4) || (x > 246 && y < yAt(WOOD_EDGE, x) + 4);
      if (!wooded && road > 8.5 && road < 17 && rnd(gx, gy, 33) < 0.6) mapHouse(b, x - 3, y - 4, rnd(gx, gy, 35) < 0.5 ? C.roof1 : C.roof2);
      else if (road > 8.5 && rnd(gx, gy, 34) < (wooded ? 0.75 : 0.3)) mapTree(b, x, y + 2);
      else continue;
      placed.push([x, y]);
    }
  }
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

// ---------- documents of chapters 2 to 4 ----------

// A ragged tear through the given points: the dark gap between two pieces of paper and its pale fibre.
function tear(b: PixelBuffer, pts: Path, seed: number) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + ((x1 - x0) * k) / n + (rnd(k, i, seed) - 0.5) * 1.6);
      const y = Math.round(y0 + ((y1 - y0) * k) / n);
      b.set(x - 1, y, C.white).set(x, y, C.wood0);
    }
  }
}

// A strip of yellowed sticky tape: what lies under it shows through.
function tape(b: PixelBuffer, x: number, y: number, w: number, h: number) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.set(x + i, y + j, mix(b.get(x + i, y + j), 0xf4e4a0, j === 0 || j === h - 1 ? 0.75 : 0.5));
  for (let j = 0; j < h; j += 2) b.set(x, y + j, C.wood1).set(x + w - 1, y + j + 1, C.wood1);
}

// The four chess pieces as silhouettes (9x9), one row of text per row of pixels.
const PIECE_ART: Readonly<Record<string, readonly string[]>> = {
  R: ['##.###.##', '##.###.##', '#########', '.#######.', '..#####..', '..#####..', '..#####..', '.#######.', '#########'],
  N: ['....#.#..', '...#####.', '..#######', '.###.####', '#########', '###..####', '....####.', '...#####.', '.#######.'],
  B: ['....#....', '...###...', '..###.#..', '..##.###.', '..#####..', '...###...', '...###...', '.#######.', '#########'],
  Q: ['#...#...#', '##.###.##', '.#######.', '..#####..', '...###...', '...###...', '..#####..', '.#######.', '#########'],
};

// The old photo of the stone chess table, seen from above, torn in three and taped back together. The four white
// pieces stand on the squares of TRAY_TARGET (a1 at the bottom left); no tear and no tape crosses those squares.
function oldPhoto(): PixelBuffer {
  const b = desk();
  page(b, 10, 5, 180, 120, C.white, 21);
  const x = 16;
  const y = 10;
  const w = 168;
  const h = 110;
  // The park behind: pale sky, far trees, the gravel.
  b.gradient(x, y, w, 46, [C.sepia3, C.sepia3, mix(C.sepia3, C.sepia2, 0.5)]);
  for (let i = 0; i < w; i++) {
    const t = Math.round(7 + Math.sin(i / 6) * 3 + Math.sin(i / 2.5 + 1) * 2);
    b.vline(x + i, y + 46 - t, y + 46, C.sepia1);
  }
  b.rect(x, y + 47, w, h - 47, C.sepia2);
  speckle(b, x, y + 47, w, h - 47, C.sepia1, 0.1, 22);
  speckle(b, x, y + 47, w, h - 47, C.sepia3, 0.1, 23);
  // The stone table top and its board: 8 by 8 squares of 12 px, a1 dark at the bottom left.
  const sq = 12;
  const bx = 28;
  const by = 17;
  const stone = mix(C.sepia2, C.sepia3, 0.55);
  b.rect(bx - 6, by - 6, sq * 8 + 12, sq * 8 + 12, stone);
  speckle(b, bx - 6, by - 6, sq * 8 + 12, sq * 8 + 12, C.sepia2, 0.12, 24);
  b.frame(bx - 6, by - 6, sq * 8 + 12, sq * 8 + 12, C.sepia0).frame(bx - 1, by - 1, sq * 8 + 2, sq * 8 + 2, C.sepia0);
  const pale = light(C.sepia3, 0.35);
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const c = (file + rank) % 2 === 0 ? C.sepia1 : pale;
      b.rect(bx + file * sq, by + (7 - rank) * sq, sq, sq, c);
      speckle(b, bx + file * sq, by + (7 - rank) * sq, sq, sq, dark(c, 0.12), 0.06, 25);
    }
  }
  // The gentleman with a moustache who poses beside the table.
  const mx = 158;
  b.rect(mx - 8, 81, 6, 30, C.sepia0).rect(mx + 2, 81, 6, 30, C.sepia0).rect(mx - 10, 109, 9, 3, C.ink).rect(mx + 2, 109, 9, 3, C.ink);
  trap(b, 45, 82, mx - 7, mx + 7, mx - 10, mx + 10, dark(C.sepia0, 0.25));
  b.rect(mx - 14, 47, 4, 26, dark(C.sepia0, 0.25)).rect(mx + 11, 47, 4, 26, dark(C.sepia0, 0.25)).rect(mx - 14, 73, 4, 4, C.sepia3).rect(mx + 11, 73, 4, 4, C.sepia3);
  trap(b, 45, 58, mx - 3, mx + 3, mx, mx, C.sepia3);
  b.set(mx, 62, C.sepia2).set(mx, 68, C.sepia2).set(mx, 74, C.sepia2);
  blob(b, mx, 36, 5, 7, C.sepia3, C.sepia0);
  b.rect(mx - 5, 21, 11, 8, C.sepia0).rect(mx - 8, 28, 17, 2, C.sepia0).hline(mx - 5, mx + 5, 26, C.sepia1);
  b.set(mx - 2, 34, C.sepia0).set(mx + 2, 34, C.sepia0).hline(mx - 4, mx + 4, 38, C.sepia0).hline(mx - 5, mx - 2, 39, C.sepia0).hline(mx + 2, mx + 5, 39, C.sepia0);
  // Scratches of age, the frame of the picture.
  b.line(x + 124, y + 70, x + 150, y + 100, light(C.sepia3, 0.4));
  b.frame(x - 1, y - 1, w + 2, h + 2, C.sepia1);
  // The two tears (three pieces) and the tape that holds them.
  tear(b, [[94, 5], [98, 22], [106, 34], [118, 47], [128, 55], [150, 60], [170, 63], [189, 67]], 26);
  tear(b, [[10, 84], [28, 90], [46, 96], [58, 106], [66, 114], [70, 124]], 27);
  tape(b, 86, 6, 20, 6);
  tape(b, 172, 60, 15, 7);
  tape(b, 12, 81, 13, 7);
  tape(b, 60, 116, 15, 7);
  // The four white pieces, pale with a dark outline, each in the middle of its square.
  for (const [piece, square] of Object.entries(TRAY_TARGET)) {
    const file = square.charCodeAt(0) - 97;
    const rank = Number(square[1]) - 1;
    const p = new PixelBuffer(11, 11);
    PIECE_ART[piece].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === '#') p.set(i + 1, j + 1, i >= 6 && j >= 3 ? C.sepia3 : C.white);
    });
    p.outline(dark(C.sepia0, 0.5));
    b.blit(p, bx + file * sq + 1, by + (7 - rank) * sq + 1);
  }
  for (let k = 12; k < 190; k += 4) b.set(k, 5, C.wood0).set(k, 124, C.wood0);
  for (let j = 7; j < 124; j += 4) b.set(10, j, C.wood0).set(189, j, C.wood0);
  return b;
}

// Dots along a throw from (x0, y0) to (x1, y1); `rise` is how high the ball climbs above the straight line.
function throwArc(b: PixelBuffer, x0: number, y0: number, x1: number, y1: number, rise: number, c: Color, size: number) {
  let px = x0;
  let py = y0;
  let run = 0;
  for (let k = 0; k <= 400; k++) {
    const t = k / 400;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t - 4 * rise * t * (1 - t);
    run += Math.hypot(x - px, y - py);
    px = x;
    py = y;
    if (run >= 5 || k === 0) {
      b.rect(Math.round(x), Math.round(y), size, size, c);
      run = 0;
    }
  }
}

// The coach's tactics sheet: three free throws, from a triangle, a square and a circle painted on the floor. Only
// the throw from the square drops into the hoop; the two others hit the rim or the board and bounce away.
function tactics(): PixelBuffer {
  const b = desk();
  page(b, 8, 6, 184, 118, C.white, 24);
  const grid = mix(C.white, C.blueLight, 0.3);
  for (let gx = 16; gx < 190; gx += 8) b.vline(gx, 7, 122, grid);
  for (let gy = 14; gy < 122; gy += 8) b.hline(9, 190, gy, grid);
  // The floor, the post, the board, the rim and its net.
  const floor = 104;
  b.rect(12, floor, 176, 2, C.ink);
  b.rect(179, 34, 3, floor - 34, C.stone1).rect(175, 40, 4, 3, C.stone1);
  b.rect(172, 20, 4, 34, C.white).frame(172, 20, 4, 34, C.ink);
  b.rect(155, 46, 17, 2, C.orange).set(155, 46, C.redDark).set(155, 47, C.redDark);
  for (let j = 0; j < 12; j++) {
    const inset = Math.round(j / 4);
    b.set(156 + inset, 48 + j, C.stone2).set(170 - inset, 48 + j, C.stone2);
    if (j % 3 === 2) b.hline(156 + inset, 170 - inset, 48 + j, C.stone3);
    if (j % 2 === 0) b.set(160 + (j % 4), 48 + j, C.stone3).set(166 - (j % 4), 48 + j, C.stone3);
  }
  // The three marks on the floor and the ball above each of them.
  const marks = [34, 68, 102] as const;
  const my = 113;
  trap(b, my - 5, my + 4, marks[0], marks[0], marks[0] - 6, marks[0] + 6, C.blue);
  trap(b, my - 2, my + 2, marks[0], marks[0], marks[0] - 3, marks[0] + 3, C.white);
  b.rect(marks[1] - 5, my - 5, 11, 10, C.green2).rect(marks[1] - 3, my - 3, 7, 6, C.white);
  b.ellipse(marks[2], my, 5, 5, C.red).ellipse(marks[2], my, 3, 3, C.white);
  const starts = 94;
  // Too flat: the front of the rim, and the ball falls back.
  throwArc(b, marks[0], starts, 153, 47, 22, C.blue, 1);
  throwArc(b, 152, 50, 146, floor - 3, 3, C.blue, 1);
  // Too long: the board, and the ball flies back over the rim.
  throwArc(b, marks[2], starts, 170, 30, 30, C.red, 1);
  throwArc(b, 169, 32, 126, floor - 3, 16, C.red, 1);
  const bang = (cx: number, cy: number, c: Color) => {
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) b.line(cx + dx * 2, cy + dy * 2, cx + dx * 4, cy + dy * 4, c);
    b.hline(cx - 5, cx - 3, cy, c).vline(cx, cy - 5, cy - 3, c);
  };
  bang(152, 45, C.blue);
  bang(169, 28, C.red);
  // The good one: from the square, straight into the net, drawn thicker; the ball in the net and an arrow down.
  throwArc(b, marks[1], starts, 163, 44, 40, C.green2, 2);
  blob(b, 163, 53, 3, 3, C.orange);
  b.vline(163, 62, 70, C.green2).vline(164, 62, 70, C.green2).line(160, 68, 163, 71, C.green2).line(167, 68, 164, 71, C.green2).line(160, 67, 163, 70, C.green2).line(167, 67, 164, 70, C.green2);
  for (const m of marks) blob(b, m, starts, 3, 3, C.orange);
  // A ring drawn in pencil around the right mark, the drawing pins.
  ring(b, marks[1], my, 9, C.green2);
  ring(b, marks[1], my, 10, C.green2);
  for (const [px, py] of [[12, 10], [187, 10]] as const) blob(b, px, py, 2, 2, C.red);
  return b;
}

// The four readable symbols of the old grades board, each about 19 px around (cx, cy).
const GRADE_SYMBOLS: Readonly<Record<string, (b: PixelBuffer, cx: number, cy: number) => void>> = {
  leaf: (b, cx, cy) => {
    for (let j = -9; j <= 7; j++) {
      const half = Math.round(6.5 * Math.sin(((j + 9) / 16) * Math.PI) ** 0.8);
      b.hline(cx - half - 1, cx + half + 1, cy + j, C.green0).hline(cx - half, cx + half, cy + j, j < -1 ? C.green3 : C.green2);
    }
    b.vline(cx, cy - 7, cy + 10, C.green0);
    for (const j of [-4, 0, 4]) b.line(cx, cy + j, cx - 4, cy + j - 3, C.green0).line(cx, cy + j, cx + 4, cy + j - 3, C.green0);
  },
  sun: (b, cx, cy) => {
    for (let a = 0; a < 8; a++) {
      const dx = Math.cos((a * Math.PI) / 4);
      const dy = Math.sin((a * Math.PI) / 4);
      for (const o of [0, 1]) b.line(cx + Math.round(dx * 7) + o, cy + Math.round(dy * 7), cx + Math.round(dx * 10) + o, cy + Math.round(dy * 10), C.rust2);
    }
    blob(b, cx, cy, 5, 5, C.gold2, C.rust1);
    b.ellipse(cx - 1, cy - 1, 2, 2, C.gold3);
  },
  moon: (b, cx, cy) => {
    for (let j = -9; j <= 9; j++) {
      for (let i = -9; i <= 9; i++) {
        const inside = i * i + j * j <= 81 && (i - 5) ** 2 + (j + 2) ** 2 > 56;
        const core = i * i + j * j <= 60 && (i - 5) ** 2 + (j + 2) ** 2 > 76;
        if (inside) b.set(cx - 1 + i, cy + j, core ? C.blueLight : C.blueDark);
      }
    }
  },
  mountain: (b, cx, cy) => {
    trap(b, cy - 3, cy + 8, cx - 5, cx - 5, cx - 10, cx + 2, C.stone2);
    trap(b, cy - 9, cy + 8, cx + 2, cx + 2, cx - 7, cx + 10, C.stone1);
    trap(b, cy - 9, cy - 4, cx + 2, cx + 2, cx - 1, cx + 5, C.white);
    b.set(cx, cy - 3, C.white).set(cx + 3, cy - 3, C.white).set(cx + 5, cy - 3, C.white);
    b.line(cx + 2, cy - 10, cx - 8, cy + 8, C.stone0).line(cx + 2, cy - 10, cx + 11, cy + 8, C.stone0).line(cx - 5, cy - 4, cx - 11, cy + 8, C.stone0).hline(cx - 11, cx + 11, cy + 9, C.stone0);
  },
};

// The old grades board of the judo club: six plates in a row, in the order of BELTS. The first and the last are
// worn away (the player learns them elsewhere); the four in the middle still show their symbol.
function grades(): PixelBuffer {
  const b = new PixelBuffer(VIEW_W, VIEW_H);
  plasterWall(b, C.wallCream, 30);
  // The cord and its nail, the board of dark planks.
  b.line(100, 4, 30, 16, C.stone1).line(100, 4, 170, 16, C.stone1);
  blob(b, 100, 4, 2, 2, C.iron2);
  box(b, 4, 16, 192, 100, C.wood2);
  for (let j = 0; j < 4; j++) {
    b.hline(6, 193, 17 + j * 25, C.wood1);
    for (let k = 0; k < 9; k++) {
      const gx = 8 + Math.floor(rnd(k, j, 31) * 170);
      b.hline(gx, gx + 6 + Math.floor(rnd(k, j, 32) * 10), 22 + j * 25 + Math.floor(rnd(k, j, 33) * 18), C.wood3);
    }
  }
  for (const [nx, ny] of [[9, 21], [190, 21], [9, 110], [190, 110]] as const) b.rect(nx, ny, 2, 2, C.iron3);
  BELTS.forEach((belt, i) => {
    const cx = 22 + i * 31 + (i > 2 ? 1 : 0);
    const cy = 56;
    const symbol = GRADE_SYMBOLS[belt];
    const worn = i === 0 || i === BELTS.length - 1 || !symbol;
    // The plate, hung on a peg.
    b.rect(cx - 13, cy - 18, 27, 37, C.wood0);
    b.rect(cx - 14, cy - 19, 27, 37, worn ? C.paperShade : C.paper).frame(cx - 14, cy - 19, 27, 37, C.wood0);
    speckle(b, cx - 13, cy - 18, 25, 35, C.paperShade, 0.1, 34 + i);
    b.rect(cx - 1, cy - 22, 2, 4, C.brass);
    if (worn) {
      // Scraped down to the wood, with shapeless smudges of the old paint: nothing can be read.
      for (let j = -17; j <= 16; j++) {
        for (let k = -12; k <= 11; k++) {
          const n = rnd((cx + k) >> 1, (cy + j) >> 1, 40 + i);
          const m = rnd(cx + k, cy + j, 41 + i);
          if (n < 0.34) b.set(cx + k, cy + j, m < 0.5 ? C.wood3 : C.wood2);
          else if (n < 0.5 && m < 0.6) b.set(cx + k, cy + j, mix(C.paperShade, C.stone1, 0.5));
        }
      }
    } else symbol(b, cx, cy);
    // The belt knotted under the plate.
    b.rect(cx - 11, cy + 26, 23, 4, C.cream).frame(cx - 12, cy + 25, 25, 6, C.wood0).rect(cx - 2, cy + 24, 5, 8, C.cream).frame(cx - 3, cy + 23, 7, 10, C.wood0);
  });
  // The way to read them, painted long ago: from left to right.
  b.rect(30, 101, 136, 2, C.cream);
  trap(b, 97, 102, 166, 166, 166, 172, C.cream);
  trap(b, 102, 106, 166, 172, 166, 166, C.cream);
  b.frame(0, 0, VIEW_W, VIEW_H, C.outline);
  return b;
}

// A plastered wall seen from close, for the things that hang on it.
function plasterWall(b: PixelBuffer, c: Color, seed: number) {
  b.rect(0, 0, VIEW_W, VIEW_H, c);
  speckle(b, 0, 0, VIEW_W, VIEW_H, dark(c, 0.08), 0.06, seed);
  speckle(b, 0, 0, VIEW_W, VIEW_H, light(c, 0.3), 0.05, seed + 1);
}

// Two rows of scribbles one above the other: handwriting, thicker than the printed kind.
function handwriting(b: PixelBuffer, x: number, y: number, w: number, lines: number, step: number, ink: Color, seed: number) {
  scribble(b, x, y, w, lines * step, ink, step, seed);
  scribble(b, x, y + 1, w, lines * step, ink, step, seed + 7);
}

// The open register of the village hall: ruled pages full of handwriting, one line marked, and in the margin a
// little drawing of a bell and of a school.
function register(): PixelBuffer {
  const b = desk();
  box(b, 5, 7, 190, 117, C.brick0);
  const top = 11;
  const ph = 108;
  for (const [px, side] of [[10, -1], [101, 1]] as const) {
    b.rect(px, top, 89, ph, C.paper);
    speckle(b, px, top, 89, ph, C.paperShade, 0.07, 50 + side);
    // The pages curve down into the binding.
    for (let k = 0; k < 8; k++) b.vline(side < 0 ? px + 88 - k : px + k, top, top + ph - 1, mix(C.paper, C.sepia1, 0.5 - k * 0.06));
    b.frame(px, top, 89, ph, C.sepia1);
  }
  b.rect(99, top, 2, ph, C.wood0);
  const rule = mix(C.paper, C.blueLight, 0.45);
  const ink = C.blueDark;
  const step = 8;
  // Left page: a column of dates, then the entries.
  for (let k = 0; k < 12; k++) b.hline(13, 92, top + 12 + k * step, rule);
  b.vline(30, top + 2, top + ph - 3, mix(C.paper, C.red, 0.5));
  handwriting(b, 14, top + 9, 14, 12, step, ink, 51);
  handwriting(b, 33, top + 9, 56, 12, step, ink, 52);
  b.ellipse(74, 96, 4, 3, ink).set(79, 99, ink).set(70, 93, ink);
  // Right page: the entries, and a wide margin on the outside.
  for (let k = 0; k < 12; k++) b.hline(108, 186, top + 12 + k * step, rule);
  b.vline(156, top + 2, top + ph - 3, mix(C.paper, C.red, 0.5));
  // The marked line: highlighted, underlined twice in red, and tied to the drawing by a red stroke.
  const marked = top + 9 + 5 * step;
  b.rect(108, marked - 3, 47, 7, mix(C.paper, C.yellow, 0.7));
  handwriting(b, 110, top + 9, 44, 12, step, ink, 53);
  b.hline(108, 154, marked + 4, C.red).hline(108, 154, marked + 6, C.red).line(154, marked + 1, 160, marked - 6, C.red);
  // The bell, drawn in ink in the margin, with its clapper and two strokes of sound on each side.
  const bx = 172;
  const bellTop = 30;
  for (let j = 0; j < 12; j++) {
    const half = Math.round(2 + 5 * (j / 11) ** 1.6);
    b.hline(bx - half, bx + half, bellTop + j, j % 4 === 3 ? C.gold1 : C.gold2).set(bx - half - 1, bellTop + j, ink).set(bx + half + 1, bellTop + j, ink);
  }
  b.hline(bx - 2, bx + 2, bellTop - 1, ink).rect(bx - 1, bellTop - 4, 3, 3, ink).set(bx, bellTop - 3, C.paper).hline(bx - 9, bx + 9, bellTop + 12, ink).rect(bx - 1, bellTop + 13, 3, 3, ink);
  b.line(bx - 12, bellTop + 3, bx - 10, bellTop + 6, ink).line(bx - 13, bellTop + 8, bx - 11, bellTop + 10, ink).line(bx + 12, bellTop + 3, bx + 10, bellTop + 6, ink).line(bx + 13, bellTop + 8, bx + 11, bellTop + 10, ink);
  // The school under it: a long house, a row of windows, a door, a little bell turret on the roof.
  const sy = 62;
  b.rect(bx - 12, sy + 8, 25, 14, C.ochre3).frame(bx - 13, sy + 7, 27, 16, ink);
  trap(b, sy, sy + 7, bx - 9, bx + 9, bx - 14, bx + 14, C.roof2);
  b.hline(bx - 9, bx + 9, sy, ink).hline(bx - 14, bx + 14, sy + 7, ink).line(bx - 9, sy, bx - 14, sy + 7, ink).line(bx + 9, sy, bx + 14, sy + 7, ink);
  b.rect(bx - 2, sy - 6, 5, 6, C.ochre3).frame(bx - 3, sy - 7, 7, 8, ink).set(bx, sy - 4, C.gold1).set(bx, sy - 3, ink);
  for (const wx of [-10, -5, 6]) b.rect(bx + wx, sy + 11, 4, 5, C.glass).frame(bx + wx - 1, sy + 10, 6, 7, ink);
  b.rect(bx + 1, sy + 14, 4, 8, C.wood3).frame(bx, sy + 13, 6, 10, ink);
  b.hline(bx - 16, bx + 16, sy + 23, ink);
  // A red ribbon to keep the page.
  b.rect(96, top - 3, 4, 70, C.red).vline(99, top - 3, top + 66, C.redDark);
  trap(b, top + 67, top + 71, 96, 99, 96, 96, C.red);
  return b;
}

// The framed diploma of the dojo, in a loud golden frame: a crane (the last grade) above a wave (the first one),
// the black belt it grants, lines of writing, a seal with its ribbons and the coins it was paid with.
function diploma(): PixelBuffer {
  const b = new PixelBuffer(VIEW_W, VIEW_H);
  plasterWall(b, C.wallCream, 60);
  // The gilt frame with its mouldings and corner studs.
  b.rect(11, 8, 184, 120, dark(C.wallCream, 0.3));
  b.rect(8, 5, 184, 120, C.gold1).frame(8, 5, 184, 120, C.gold0).frame(9, 6, 182, 118, C.gold3).frame(12, 9, 176, 112, C.gold2).frame(15, 12, 170, 106, C.gold0);
  for (let k = 20; k < 182; k += 6) b.set(k, 7, C.gold3).set(k + 3, 122, C.gold0).set(k, 10, C.gold0).set(k + 3, 119, C.gold3);
  for (const [fx, fy] of [[12, 9], [187, 9], [12, 120], [187, 120]] as const) blob(b, fx, fy, 3, 3, C.gold3, C.gold0);
  const paper = C.white;
  b.rect(16, 13, 168, 104, paper);
  speckle(b, 16, 13, 168, 104, C.cream, 0.08, 61);
  // The ornate border: two purple lines, a row of gold beads between them, curls in the corners.
  b.frame(20, 17, 160, 96, C.purple1).frame(24, 21, 152, 88, C.purple2);
  for (let k = 26; k < 176; k += 4) b.set(k, 19, C.gold1).set(k, 111, C.gold1);
  for (let j = 23; j < 108; j += 4) b.set(22, j, C.gold1).set(178, j, C.gold1);
  for (const [qx, qy] of [[24, 21], [175, 21], [24, 108], [175, 108]] as const) {
    ring(b, qx, qy, 4, C.purple1);
    b.rect(qx - 1, qy - 1, 3, 3, C.gold2);
  }
  // The heading: two thick strokes of writing.
  handwriting(b, 62, 26, 76, 1, 3, C.purple0, 62);
  handwriting(b, 76, 30, 48, 1, 3, C.purple0, 63);
  // The crane in flight: long neck stretched forward, red cap, black wing tips and tail, long legs trailing.
  const crane = new PixelBuffer(70, 34);
  const feather = C.white;
  trap(crane, 3, 20, 44, 48, 30, 42, feather);
  trap(crane, 3, 8, 44, 48, 41, 47, C.ink);
  trap(crane, 7, 20, 24, 27, 28, 36, C.stone5);
  trap(crane, 7, 11, 24, 27, 25, 29, C.ink);
  crane.ellipse(36, 22, 11, 4, feather);
  for (let k = 0; k <= 16; k++) crane.rect(26 - k, 21 - Math.round(k * 0.5), 2, 3, k > 4 && k < 13 ? C.ink : feather);
  crane.ellipse(8, 12, 3, 2, feather).rect(7, 10, 3, 1, C.red).set(7, 12, C.ink).hline(1, 5, 13, C.gold1).hline(2, 4, 12, C.gold1);
  trap(crane, 20, 24, 46, 50, 46, 54, C.ink);
  crane.outline(C.ink);
  crane.line(48, 24, 67, 27, C.ink).line(48, 26, 65, 31, C.ink);
  // It flies in front of a red sun.
  b.ellipse(100, 50, 17, 17, mix(C.red, paper, 0.3));
  b.blit(crane, 66, 33);
  // The wave under it: three pointed crests that curl, in two blues, with foam on top.
  for (let i = 0; i <= 64; i++) {
    const phase = (i % 22) / 22;
    const crest = 77 - Math.round(9 * phase ** 2.2);
    const wx = 68 + i;
    b.vline(wx, crest, 79, C.blue).vline(wx, Math.min(79, crest + 4), 79, C.blueDark).set(wx, crest, C.waterHi).set(wx, crest - 1, C.ink);
    if (phase > 0.8) b.set(wx + 1, crest + 2, C.waterHi).set(wx - 1, crest + 3, C.blueLight);
  }
  b.hline(68, 132, 80, C.ink);
  // The black belt and its knot.
  b.rect(52, 86, 96, 5, C.ink).rect(96, 84, 8, 9, C.ink).hline(54, 94, 87, C.stone1).hline(106, 146, 87, C.stone1);
  trap(b, 93, 100, 96, 99, 90, 94, C.ink);
  trap(b, 93, 100, 100, 103, 105, 109, C.ink);
  // Lines of writing, a signature with a flourish.
  handwriting(b, 34, 97, 50, 3, 4, C.stone1, 64);
  b.line(34, 107, 50, 104, C.purple0).line(50, 104, 58, 108, C.purple0).line(58, 108, 78, 105, C.purple0);
  // The seal and its two ribbons, the coins.
  trap(b, 100, 110, 151, 155, 147, 152, C.purple2);
  trap(b, 100, 110, 157, 161, 160, 165, C.purple1);
  for (let a = 0; a < 12; a++) b.rect(156 + Math.round(Math.cos((a * Math.PI) / 6) * 8) - 1, 96 + Math.round(Math.sin((a * Math.PI) / 6) * 8) - 1, 3, 3, C.gold1);
  blob(b, 156, 96, 7, 7, C.gold2, C.gold0);
  ring(b, 156, 96, 4, C.gold0);
  b.rect(155, 95, 3, 3, C.gold3);
  for (let k = 0; k < 3; k++) blob(b, 120 + k * 7, 104 - (k % 2) * 2, 3, 2, k === 1 ? C.gold3 : C.gold2, C.gold0);
  // A glint on the glass.
  b.line(150, 16, 168, 34, light(paper, 0.6)).line(153, 16, 171, 34, light(paper, 0.6));
  b.frame(0, 0, VIEW_W, VIEW_H, C.outline);
  return b;
}

// Close-ups without text. The interactive views (cabinet, piano, padlock, ropes, chess table, stone, belts, clock,
// briefcase, rings) and the text documents (letter, report, chess note, deed) are drawn by the UI.
export function paintView(view: ViewId): PixelBuffer | null {
  switch (view) {
    case 'oldPhoto':
      return oldPhoto();
    case 'tactics':
      return tactics();
    case 'grades':
      return grades();
    case 'register':
      return register();
    case 'diploma':
      return diploma();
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
