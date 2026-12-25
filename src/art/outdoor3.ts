// The outdoor places of chapter 3 (the stadium, the school Les Bruyères, the hall Xéraco), the two hotspots the
// later chapters add to the centre and the wash-house, and the helpers shared with the scenes of chapter 2
// (src/art/outdoor2.ts): lawns, gravel, water, distant trees, paths going away between hedges.
import { PlaceId, Rect } from '../game/types';
import { Backdrop, books, box, bricks, bush, corkBoard, dark, door, light, mix, on, pavement, plaster, Prop, rectOf, ring, rnd, SH, shadow, sky, speckle, stamp, stones, trap, tree, W } from './kit';
import { C } from './palette';
import { CLEAR, Color, PixelBuffer } from './pixels';

// ---------- shared helpers ----------

// Mown grass with a few tufts, from y0 down.
export function lawn(b: PixelBuffer, y0: number, seed = 0, y1 = SH) {
  b.rect(0, y0, W, y1 - y0, C.green3);
  speckle(b, 0, y0, W, y1 - y0, C.green4, 0.12, seed);
  speckle(b, 0, y0, W, y1 - y0, C.green2, 0.06, seed + 1);
  for (let i = 0; i < 80; i++) {
    const x = Math.floor(rnd(i, 1, seed + 2) * (W - 3));
    const y = y0 + 3 + Math.floor(rnd(i, 2, seed + 2) * Math.max(1, y1 - y0 - 4));
    b.set(x, y, C.green2).set(x + 1, y - 1, C.green2).set(x + 2, y, C.green2).set(x + 1, y, C.green5);
  }
  b.hline(0, W - 1, y0, C.green1);
}

// Fine gravel or sand, from y0 down.
export function gravel(b: PixelBuffer, y0: number, base: Color = C.pave2, seed = 0, y1 = SH) {
  b.rect(0, y0, W, y1 - y0, base);
  speckle(b, 0, y0, W, y1 - y0, light(base, 0.35), 0.1, seed);
  speckle(b, 0, y0, W, y1 - y0, dark(base, 0.16), 0.08, seed + 1);
  speckle(b, 0, y0, W, y1 - y0, C.stone3, 0.012, seed + 2);
  b.hline(0, W - 1, y0, dark(base, 0.3));
}

// A line of trees far away, faded by the air, standing on the line y.
export function farTrees(b: PixelBuffer, x0: number, x1: number, y: number, h: number, seed = 0) {
  const c = mix(C.green2, C.sky3, 0.32);
  const hi = mix(C.green3, C.sky3, 0.32);
  for (let x = x0; x <= x1; x += 7) {
    const r = Math.max(3, Math.round(h * (0.5 + rnd(x, 1, seed) * 0.5)));
    b.ellipse(x, y - r + 1, 6, r, c);
    b.ellipse(x - 2, y - r - Math.round(r / 3) + 1, 3, Math.max(1, Math.round(r / 2)), hi);
  }
  b.rect(x0, y - 1, x1 - x0 + 1, 2, c);
}

// Calm water: paler far away, a few ripples.
export function water(b: PixelBuffer, x: number, y: number, w: number, h: number, seed = 0) {
  b.gradient(x, y, w, h, [mix(C.water3, C.sky3, 0.45), C.water3, C.water2, C.water2, C.water1]);
  const n = Math.round((w * h) / 80);
  for (let i = 0; i < n; i++) {
    const ry = y + 1 + Math.floor(rnd(i, 2, seed) * (h - 2));
    const depth = (ry - y) / h;
    const len = 1 + Math.floor(rnd(i, 3, seed) * (2 + depth * 7));
    const rx = x + Math.floor(rnd(i, 1, seed) * Math.max(1, w - len));
    b.hline(rx, rx + len, ry, rnd(i, 4, seed) < 0.35 ? C.waterHi : depth < 0.3 ? C.water2 : C.water3);
  }
}

// A way out on foot: a leafy arch in a hedge, and a sandy path going away under it. `view` is what shows at the
// far end, from top to bottom.
export function pathExit(b: PixelBuffer, r: Rect, seed = 0, view: readonly Color[] = [C.sky3, C.green5, C.green4]) {
  stamp(b, r, (p) => {
    const cx = Math.floor(r.w / 2);
    p.rect(0, 9, r.w, r.h - 9, C.green2).ellipse(cx, 9, cx, 8, C.green2);
    p.ellipse(cx - Math.floor(r.w / 6), 6, Math.floor(r.w / 3), 3, C.green3);
    for (let y = 0; y < r.h; y++) {
      for (let x = 0; x < r.w; x++) {
        if (p.get(x, y) === CLEAR) continue;
        const n = rnd(x + r.x, y + r.y, seed);
        if (n < 0.1) p.set(x, y, C.green4);
        else if (n < 0.2) p.set(x, y, C.green1);
        else if (n < 0.28) p.set(x, y, C.green3);
      }
    }
    // The opening.
    const ox = 5;
    const ow = r.w - 10;
    const top = 15;
    const rad = ow / 2;
    const horizon = top + Math.round((r.h - top) * 0.42);
    const inside = (x: number, y: number) => {
      if (x < ox || x >= ox + ow || y < top || y >= r.h) return false;
      const dy = top + rad - y;
      if (dy <= 0) return true;
      const dx = x - (ox + rad - 0.5);
      return dx * dx + dy * dy <= rad * rad;
    };
    for (let y = top; y < r.h; y++) {
      for (let x = ox; x < ox + ow; x++) {
        if (!inside(x, y)) continue;
        let c: Color;
        if (y < horizon) {
          const t = (y - top) / (horizon - top);
          c = view[Math.min(view.length - 1, Math.floor(t * view.length))];
        } else {
          const t = (y - horizon) / (r.h - 1 - horizon);
          const half = 1.5 + t * (rad - 2);
          const dx = Math.abs(x - (ox + rad - 0.5));
          c = dx <= half ? (rnd(x, y, seed + 3) < 0.12 ? C.ochre2 : C.ochre3) : dx <= half + 1 ? C.green2 : C.green3;
        }
        if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1)) c = C.green0;
        else if (!inside(x - 2, y) || !inside(x, y - 2)) c = mix(c, C.green0, 0.45);
        p.set(x, y, c);
      }
    }
  });
}

// A garden bench seen from the front: slats, iron legs.
export function bench(b: PixelBuffer, r: Rect, slat: Color) {
  stamp(b, r, (p) => {
    for (let j = 0; j < 3; j++) p.rect(1, 2 + j * 3, r.w - 2, 2, j === 0 ? light(slat, 0.3) : slat);
    p.rect(0, 12, r.w, 3, light(slat, 0.15)).hline(0, r.w - 1, 14, dark(slat, 0.3));
    for (const x of [3, r.w - 5]) p.rect(x, 1, 2, r.h - 2, C.iron1).rect(x - 1, r.h - 2, 4, 1, C.iron1);
  });
  shadow(b, r.x + 2, r.x + r.w, r.y + r.h - 1, 2);
}

// A board under a little roof, on two posts that go down to the ground; `fill` paints what is pinned on it.
export function boardOnPosts(b: PixelBuffer, r: Rect, ground: number, fill: (x: number, y: number, w: number, h: number) => void) {
  for (const x of [r.x + 4, r.x + r.w - 6]) b.rect(x, r.y + r.h - 6, 2, ground - r.y - r.h + 6, C.wood2).vline(x + 2, r.y + r.h - 6, ground - 1, C.outline).vline(x - 1, r.y + r.h - 6, ground - 1, C.outline);
  box(b, r.x, r.y + 3, r.w, r.h - 9, C.wood3);
  b.rect(r.x - 1, r.y, r.w + 2, 4, C.roof1).hline(r.x - 1, r.x + r.w, r.y, C.roof2).frame(r.x - 1, r.y, r.w + 2, 4, C.outline);
  fill(r.x + 3, r.y + 6, r.w - 6, r.h - 15);
  shadow(b, r.x + 3, r.x + r.w - 2, ground, 2);
}

// ---------- stadium: the sports complex ----------

const stadium: Backdrop = (b, s) => {
  const g = 96;
  const lit = on(s, 'e37');
  sky(b, g, 11);
  farTrees(b, 70, W, g, 16, 3);
  // A floodlight mast.
  b.rect(304, 22, 2, 74, C.iron2).vline(306, 22, 95, C.iron0);
  box(b, 297, 14, 16, 9, C.iron1);
  for (let i = 0; i < 3; i++) b.rect(300 + i * 4, 17, 2, 3, lit ? C.lamp : C.stone3);
  // The pitch, mown in stripes, its touchline and a goal.
  for (let x = 0; x < W; x++) b.vline(x, g, 113, Math.floor(x / 20) % 2 === 0 ? C.green3 : mix(C.green3, C.green4, 0.55));
  speckle(b, 0, g, W, 18, C.green4, 0.06, 4);
  b.hline(0, W - 1, g, C.green1).hline(72, W - 1, 110, C.white);
  for (let y = 85; y < 97; y++) for (let x = 187; x < 211; x++) if ((x + y) % 2 === 0) b.set(x, y, C.white);
  b.frame(186, 84, 26, 13, C.white).hline(186, 211, 97, C.green2);
  if (lit) {
    // The match is on again: the referee is back on the pitch, and so is the ball.
    b.rect(205, 99, 3, 5, C.ink).rect(205, 104, 3, 3, C.white).set(206, 97, C.skin).set(206, 98, C.skin).set(204, 100, C.ink).line(208, 100, 210, 97, C.ink).set(210, 96, C.yellow);
    b.set(205, 107, C.ink).set(207, 107, C.ink).rect(214, 106, 2, 2, C.white);
  }
  // The running track.
  const track = mix(C.brick2, C.red, 0.2);
  b.rect(0, 114, W, SH - 114, track);
  speckle(b, 0, 114, W, SH - 114, dark(track, 0.12), 0.1, 5);
  speckle(b, 0, 114, W, SH - 114, light(track, 0.2), 0.06, 6);
  for (const y of [121, 131, 145]) b.hline(0, W - 1, y, C.white);
  b.hline(0, W - 1, 114, C.stone5).hline(0, W - 1, 113, C.stone3);
  // The sports building on the left: the doors of the gym and of the dojo.
  plaster(b, 0, 28, 72, 86, C.wallBlue, 3);
  bricks(b, 0, 104, 72, 10, 4);
  b.rect(0, 22, 76, 7, C.stone2).hline(0, 75, 22, C.stone4).frame(-1, 22, 77, 7, C.outline);
  b.vline(72, 29, 113, C.outline).vline(71, 29, 103, C.wallBlueDark);
  for (let x = 6; x < 62; x += 16) b.rect(x, 34, 12, 7, C.glassDark).frame(x - 1, 33, 14, 9, C.outline).hline(x + 1, x + 3, 35, C.glassHi);
  const gd = rectOf('stadium.gymDoor');
  const dd = rectOf('stadium.dojoDoor');
  // Pictograms over the doors: a ball, a knotted belt.
  box(b, gd.x + 6, 45, 16, 11, C.white);
  b.ellipse(gd.x + 14, 50, 3, 3, C.orange).hline(gd.x + 11, gd.x + 17, 50, C.rust0).vline(gd.x + 14, 47, 53, C.rust0);
  box(b, dd.x + 6, 45, 16, 11, C.white);
  b.rect(dd.x + 8, 49, 12, 2, C.ink).rect(dd.x + 13, 48, 3, 4, C.ink).line(dd.x + 13, 52, dd.x + 11, 54, C.ink).line(dd.x + 15, 52, dd.x + 17, 54, C.ink);
  b.rect(0, 114, 72, 2, C.stone4).hline(0, 71, 116, C.outline);
  // The stand: a roof, a wall for the notice board, three rows of seats.
  plaster(b, 75, 44, 38, 46, C.stone4, 6);
  for (let k = 0; k < 3; k++) {
    const y = 90 + k * 8;
    b.rect(75, y, 38, 8, k % 2 === 0 ? C.stone2 : C.stone3).hline(75, 112, y, C.outline);
    for (let x = 77; x < 110; x += 7) b.rect(x, y + 2, 5, 4, C.blue).hline(x, x + 4, y + 2, C.blueLight);
  }
  b.frame(74, 44, 40, 70, C.outline);
  b.rect(72, 38, 44, 6, C.teal).hline(72, 115, 38, light(C.teal, 0.4)).frame(72, 38, 44, 6, C.outline);
  // The posts of the scoreboard and a loudspeaker.
  for (const x of [126, 164]) b.rect(x, 40, 3, 60, C.iron1).vline(x, 40, 99, C.iron2).vline(x + 3, 40, 99, C.outline).vline(x - 1, 40, 99, C.outline);
  trap(b, 48, 56, 170, 171, 168, 176, C.iron3);
  b.frame(167, 47, 11, 11, C.outline).rect(168, 48, 3, 9, C.iron1).hline(171, 176, 57, C.iron2);
};

const stadiumProps: Record<string, Prop> = {
  'stadium.gymDoor': (b, r) => {
    door(b, r, { color: C.blue, glass: true, frame: C.stone5 });
  },
  'stadium.dojoDoor': (b, r) => {
    door(b, r, { color: C.red, frame: C.stone5 });
    // A round window.
    blobRing(b, r.x + Math.floor(r.w / 2), r.y + 16, 4);
  },
  'stadium.stand': (b, r) => {
    corkBoard(b, r.x + 2, r.y + 2, r.w - 4, r.h - 6);
    const x = r.x + 6;
    const y = r.y + 5;
    const w = r.w - 12;
    const h = r.h - 13;
    // The tactics sheet: half a pitch, the goal, three shots.
    b.rect(x, y, w, h, C.white).hline(x, x + w - 1, y + h - 1, C.paperShade).vline(x + w - 1, y, y + h - 1, C.paperShade);
    b.rect(x + 2, y + 2, w - 4, h - 4, C.green4).frame(x + 2, y + 2, w - 4, h - 4, C.white);
    const mid = x + Math.floor(w / 2);
    b.rect(mid - 3, y + 2, 7, 2, C.white);
    b.line(x + 5, y + h - 5, mid - 2, y + 6, C.red).line(mid, y + h - 5, mid, y + 6, C.red).line(x + w - 6, y + h - 5, mid + 2, y + 6, C.red);
    b.set(x + 5, y + h - 4, C.ink).set(mid, y + h - 4, C.ink).set(x + w - 6, y + h - 4, C.ink).set(mid, y, C.red);
  },
  'stadium.scoreboard': (b, r, s) => {
    const lit = on(s, 'e37');
    box(b, r.x + 1, r.y + 1, r.w - 2, r.h - 6, C.iron1);
    b.rect(r.x + 4, r.y + 4, r.w - 8, r.h - 12, C.black);
    b.rect(r.x + 10, r.y + r.h - 5, 3, 5, C.iron1).rect(r.x + 48, r.y + r.h - 5, 3, 5, C.iron1);
    // The colours of the two teams, and a score in bulbs (no figures): seven on one side, none on the other.
    b.rect(r.x + 7, r.y + 6, 19, 3, lit ? C.brick2 : dark(C.brick2, 0.55)).rect(r.x + r.w - 26, r.y + 6, 19, 3, lit ? C.blueLight : dark(C.blue, 0.55));
    for (let k = 0; k < 8; k++) {
      const dx = (k % 4) * 5;
      const dy = Math.floor(k / 4) * 6;
      const home = lit && k < 7;
      b.rect(r.x + 7 + dx, r.y + 12 + dy, 4, 4, home ? C.fire2 : C.iron0);
      if (home) b.set(r.x + 8 + dx, r.y + 13 + dy, C.white);
      b.rect(r.x + r.w - 26 + dx, r.y + 12 + dy, 4, 4, lit ? C.iron2 : C.iron0);
    }
    b.rect(r.x + 29, r.y + 13, 2, 2, lit ? C.fire1 : C.iron0).rect(r.x + 29, r.y + 19, 2, 2, lit ? C.fire1 : C.iron0);
    if (lit) b.hline(r.x + 5, r.x + r.w - 6, r.y + 4, C.iron1);
  },
  'stadium.box': (b, r, s) => {
    stamp(b, r, (p) => {
      p.rect(3, 2, 18, 24, C.iron3).rect(3, 2, 18, 2, C.chrome).vline(20, 3, 25, C.iron2).hline(3, 20, 25, C.iron2);
      p.frame(5, 5, 14, 17, C.iron2);
      // The lightning sign, a lock, the tell-tale of the fuse.
      p.line(13, 7, 9, 13, C.yellow).hline(9, 14, 13, C.yellow).line(14, 13, 10, 19, C.yellow);
      p.rect(17, 12, 2, 3, C.iron0);
      if (on(s, 'e37')) p.rect(6, 22, 4, 3, C.lime).set(7, 23, C.white);
      else p.rect(6, 22, 4, 3, C.ink).set(7, 21, C.iron1).set(9, 20, C.iron1).set(6, 20, C.iron2);
      p.rect(11, 26, 2, 4, C.iron1);
    });
  },
  'stadium.mic': (b, r, s) => {
    stamp(b, r, (p) => {
      p.rect(5, 30, 12, 3, C.iron1).hline(5, 16, 30, C.iron3);
      p.rect(10, 11, 2, 19, C.iron2).vline(11, 11, 29, C.iron1);
      p.ellipse(11, 5, 4, 4, C.iron1);
      for (let y = 2; y < 9; y++) for (let x = 8; x < 15; x++) if ((x + y) % 2 === 0 && p.get(x, y) !== CLEAR) p.set(x, y, C.iron3);
      p.set(9, 3, C.chrome).rect(8, 9, 7, 2, C.chrome);
      p.set(11, 13, on(s, 'e37') ? C.lime : C.redDark);
      p.line(12, 27, 19, 32, C.ink).set(20, 32, C.ink);
    });
    shadow(b, r.x + 5, r.x + 17, r.y + r.h - 1, 2);
  },
  'stadium.sandpit': (b, r) => {
    const y0 = r.y + 3;
    const y1 = r.y + 19;
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / (y1 - y0);
      const xl = Math.round(r.x + 7 - t * 5);
      const xr = Math.round(r.x + r.w - 8 + t * 5);
      for (let x = xl; x <= xr; x++) {
        const n = rnd(x >> 1, y, 31);
        b.set(x, y, n < 0.14 ? C.ochre1 : n < 0.3 ? C.ochre2 : n < 0.36 ? C.cream : C.ochre3);
      }
      b.set(xl - 1, y, C.wood3).set(xl - 2, y, C.outline).set(xr + 1, y, C.wood3).set(xr + 2, y, C.outline);
    }
    // The sand has been turned over: little heaps and holes.
    for (const [x, y] of [[12, 8], [25, 13], [38, 7], [46, 14], [19, 16]] as const) b.hline(r.x + x, r.x + x + 5, r.y + y, C.cream).hline(r.x + x + 1, r.x + x + 6, r.y + y + 1, C.ochre0);
    b.hline(r.x + 6, r.x + r.w - 7, y0 - 1, C.wood5).hline(r.x + 5, r.x + r.w - 6, y0 - 2, C.outline);
    b.hline(r.x + 1, r.x + r.w - 2, y1 + 1, C.wood5).hline(r.x + 1, r.x + r.w - 2, y1 + 2, C.wood3).hline(r.x, r.x + r.w - 1, y1 + 3, C.outline);
  },
  'stadium.caravan': (b, r) => {
    stamp(b, r, (p) => {
      // Purple body, a golden stripe, a giant coin on the roof.
      p.rect(2, 11, 62, 37, C.purple1).rect(2, 11, 62, 3, C.purple2).rect(2, 44, 62, 4, C.purple0);
      p.set(2, 11, CLEAR).set(63, 11, CLEAR).set(2, 47, CLEAR).set(63, 47, CLEAR);
      p.rect(2, 33, 62, 3, C.gold2).hline(2, 63, 33, C.gold3);
      p.ellipse(46, 6, 6, 5, C.gold2).ellipse(46, 6, 4, 3, C.gold3).vline(46, 4, 8, C.gold0).hline(45, 47, 5, C.gold0).hline(45, 47, 7, C.gold0);
      // The sales hatch under its awning, and its shelf.
      p.rect(6, 17, 30, 13, C.purple0).rect(8, 19, 26, 11, C.black);
      for (let x = 4; x < 38; x++) p.vline(x, 14, 17, Math.floor(x / 4) % 2 === 0 ? C.gold2 : C.white).set(x, 18 - (x % 4 < 2 ? 0 : 1), Math.floor(x / 4) % 2 === 0 ? C.gold1 : C.paperShade);
      p.rect(4, 30, 34, 2, C.wood5);
      // A slot machine painted on the side: three reels, a lever.
      p.rect(44, 16, 14, 14, C.gold2).frame(44, 16, 14, 14, C.gold0).rect(46, 19, 10, 5, C.white);
      p.rect(47, 20, 2, 3, C.red).rect(50, 20, 2, 3, C.red).rect(53, 20, 2, 3, C.red).hline(46, 55, 26, C.gold0);
      p.vline(60, 18, 25, C.iron3).rect(59, 16, 3, 3, C.red);
      // Wheel, tow bar and stand.
      p.ellipse(42, 52, 6, 6, C.iron0).ellipse(42, 52, 2, 2, C.iron3);
      p.rect(64, 43, 7, 2, C.iron1).vline(69, 45, 56, C.iron1).rect(68, 56, 3, 3, C.iron0);
      p.vline(7, 48, 57, C.iron1).hline(5, 9, 58, C.iron1);
    });
    shadow(b, r.x + 2, r.x + 66, r.y + r.h - 1, 2);
  },
  'stadium.megaphone': (b, r) => {
    stamp(b, r, (p) => {
      for (let x = 5; x <= 17; x++) {
        const half = Math.round(2 + (x - 5) * 0.5);
        p.vline(x, 10 - half, 10 + half, C.gold2).set(x, 10 - half, C.gold3).set(x, 10 + half, C.gold1);
      }
      p.ellipse(18, 10, 2, 8, C.gold1).ellipse(18, 10, 1, 6, C.gold0);
      p.rect(2, 8, 3, 5, C.purple1).rect(7, 13, 2, 6, C.purple1).hline(6, 9, 19, C.purple1).hline(7, 12, 8, C.white);
    });
    shadow(b, r.x + 3, r.x + 18, r.y + r.h - 1, 2);
  },
  'stadium.cone': (b, r) => {
    stamp(b, r, (p) => {
      trap(p, 3, 19, 10, 11, 5, 16, C.orange);
      for (let y = 9; y <= 12; y++) for (let x = 0; x < r.w; x++) if (p.get(x, y) !== CLEAR) p.set(x, y, C.white);
      for (let y = 3; y <= 19; y++) for (let x = 0; x < 11; x++) if (p.get(x, y) !== CLEAR && p.get(x - 1, y) === CLEAR) p.set(x, y, y >= 9 && y <= 12 ? C.white : light(C.orange, 0.45));
      p.rect(3, 20, 16, 3, C.orange).hline(3, 18, 22, C.rust2);
    });
    shadow(b, r.x + 4, r.x + 18, r.y + r.h - 1, 2);
  },
};

// A small round window with its frame.
function blobRing(b: PixelBuffer, cx: number, cy: number, rad: number) {
  b.ellipse(cx, cy, rad + 1, rad + 1, C.outline).ellipse(cx, cy, rad, rad, C.glass).set(cx - 1, cy - 2, C.glassHi).set(cx - 2, cy - 1, C.glassHi);
}

// ---------- bruyeres: the gate of the school Les Bruyères ----------

// A tuft of heather in bloom between x0 and x1, standing on y.
function heatherTuft(b: PixelBuffer, x0: number, x1: number, y: number, h: number, seed: number) {
  for (let x = x0; x <= x1; x++) {
    const top = y - Math.round(h * (0.45 + 0.55 * Math.sin(((x - x0) / Math.max(1, x1 - x0)) * Math.PI)) * (0.7 + rnd(x, 1, seed) * 0.3));
    b.vline(x, top, y, rnd(x, 2, seed) < 0.5 ? C.green1 : C.green2).set(x, top - 1, C.outline);
    // Flower spikes.
    const flower = [C.pink, C.purple3, C.purple2, C.pink][Math.floor(rnd(x, 3, seed) * 4)];
    if (rnd(x, 4, seed) < 0.75) b.vline(x, top, top + 2 + Math.floor(rnd(x, 5, seed) * 4), flower);
    if (rnd(x, 6, seed) < 0.2) b.set(x, top, C.white);
  }
  b.set(x0 - 1, y, C.outline).set(x1 + 1, y, C.outline);
}

const bruyeres: Backdrop = (b) => {
  const g = 116;
  sky(b, g, 13);
  // The school behind its yard: white render, a brick wing, a flat roof, a band of windows.
  plaster(b, 0, 36, W, 50, C.wallCream, 4);
  bricks(b, 232, 30, 88, 56, 5, C.brick3);
  b.rect(0, 32, 234, 5, C.stone3).hline(0, 233, 32, C.stone5).hline(0, 233, 37, C.outline).hline(0, 233, 31, C.outline);
  b.rect(230, 26, 90, 5, C.stone3).hline(230, W - 1, 26, C.stone5).hline(230, W - 1, 31, C.outline).hline(230, W - 1, 25, C.outline).vline(232, 31, 85, C.outline);
  for (let x = 6; x < 226; x += 22) {
    b.rect(x, 44, 16, 14, C.glassDark).frame(x - 1, 43, 18, 16, C.teal).vline(x + 8, 44, 57, C.teal).line(x + 2, 52, x + 6, 45, C.glassHi);
    b.rect(x - 1, 59, 18, 1, C.stone3);
  }
  for (const x of [244, 272, 300]) b.rect(x, 40, 12, 22, C.glassDark).frame(x - 1, 39, 14, 24, C.stone5).hline(x, x + 11, 50, C.stone5).set(x + 1, 41, C.glassHi);
  tree(b, 28, 96, 20, 30, 12);
  tree(b, 252, 92, 13, 20, 14);
  // The front wall: low brick wall, green railings over it.
  bricks(b, 0, 88, W, g - 88, 8);
  b.rect(0, 85, W, 4, C.stone4).hline(0, W - 1, 85, C.stone5).hline(0, W - 1, 84, C.outline).hline(0, W - 1, 89, C.outline);
  for (let x = 2; x < W; x += 5) b.vline(x, 62, 84, C.green1).set(x, 61, C.green2);
  b.hline(0, W - 1, 66, C.green1).hline(0, W - 1, 80, C.green1);
  // The two brick piers of the gate: the clock is on the left one, the plaque on the right one.
  const cl = rectOf('bruyeres.clock');
  const pl = rectOf('bruyeres.plaque');
  for (const x of [cl.x + 3, pl.x - 1]) {
    bricks(b, x, 26, 30, g - 26, x, C.brick2);
    b.frame(x, 26, 30, g - 25, C.outline).vline(x + 1, 27, g - 1, C.brick3).vline(x + 28, 27, g - 1, C.brick1);
    b.rect(x - 2, 20, 34, 6, C.stone4).hline(x - 2, x + 31, 20, C.white).frame(x - 2, 20, 34, 7, C.outline);
    stones(b, x, 106, 30, 10, 3, C.stone4, C.stone2, 5);
    b.hline(x, x + 29, 105, C.outline);
  }
  pavement(b, g, C.pave2, C.pave0, 7);
  // Heather all along the wall, and the post of the book box.
  heatherTuft(b, 4, 30, g + 1, 9, 2);
  heatherTuft(b, 36, 56, g + 1, 7, 3);
  heatherTuft(b, 284, 316, g + 2, 8, 4);
  const bk = rectOf('bruyeres.bookBox');
  b.rect(bk.x + 11, bk.y + 26, 4, g + 2 - bk.y - 26, C.wood3).vline(bk.x + 11, bk.y + 26, g + 1, C.wood5).vline(bk.x + 15, bk.y + 26, g + 1, C.outline).vline(bk.x + 10, bk.y + 26, g + 1, C.outline);
  shadow(b, bk.x + 10, bk.x + 16, g + 2, 2);
};

const bruyeresProps: Record<string, Prop> = {
  'bruyeres.clock': (b, r, s) => {
    const cx = r.x + 18;
    const cy = r.y + 24;
    // An iron case with a little roof, a white dial with twelve marks (no figures).
    b.rect(cx - 15, cy - 16, 31, 3, C.iron1).hline(cx - 15, cx + 15, cy - 16, C.iron3).frame(cx - 16, cy - 17, 33, 5, C.outline);
    b.ellipse(cx, cy, 14, 14, C.outline).ellipse(cx, cy, 13, 13, C.iron1).ellipse(cx, cy, 11, 11, C.white);
    ring(b, cx, cy, 11, C.paperShade);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      b.set(Math.round(cx + Math.sin(a) * 9), Math.round(cy - Math.cos(a) * 9), k % 3 === 0 ? C.ink : C.stone1);
      if (k % 3 === 0) b.set(Math.round(cx + Math.sin(a) * 8), Math.round(cy - Math.cos(a) * 8), C.ink);
    }
    const hand = (turn: number, len: number, c: Color) => {
      const a = turn * Math.PI * 2;
      b.line(cx, cy, Math.round(cx + Math.sin(a) * len), Math.round(cy - Math.cos(a) * len), c);
    };
    // Twenty to four once the clock is set (E42); before, the small hand sleeps on ten.
    const set = on(s, 'e42');
    hand(set ? 3.67 / 12 : 10 / 12, 5, C.ink);
    if (on(s, 'hand_on')) hand(set ? 40 / 60 : 0, 9, C.iron1);
    b.rect(cx - 1, cy - 1, 2, 2, C.brass);
    // A streak of rust under the case.
    b.vline(cx - 6, cy + 15, cy + 22, C.rust1).vline(cx + 5, cy + 15, cy + 19, C.rust1);
  },
  'bruyeres.gate': (b, r) => {
    // The yard through the bars: the ground, the door of the school, a hopscotch far away.
    b.rect(r.x, r.y, r.w, 38, mix(C.wallCream, C.sky3, 0.15)).rect(r.x, r.y + 38, r.w, r.h - 38, C.pave1);
    speckle(b, r.x, r.y + 38, r.w, r.h - 38, C.pave2, 0.1, 9);
    b.rect(r.x + 30, r.y + 12, 20, 26, C.teal).frame(r.x + 30, r.y + 12, 20, 27, C.tealDark).vline(r.x + 40, r.y + 13, r.y + 37, C.tealDark).rect(r.x + 33, r.y + 16, 5, 8, C.glass).rect(r.x + 42, r.y + 16, 5, 8, C.glass);
    b.hline(r.x, r.x + r.w - 1, r.y + 38, C.stone3).rect(r.x + 8, r.y + 4, 14, 12, C.glassDark).rect(r.x + 58, r.y + 4, 14, 12, C.glassDark);
    // Two green leaves of bars with spear heads, shut.
    const mid = r.x + Math.floor(r.w / 2);
    for (let x = r.x + 2; x < r.x + r.w - 1; x += 5) {
      const top = r.y + 6 + Math.round((Math.abs(x - mid) / (r.w / 2)) * 6);
      b.rect(x, top + 2, 2, r.y + r.h - top - 2, C.green2).vline(x + 1, top + 2, r.y + r.h - 1, C.green1).vline(x + 2, top + 3, r.y + r.h - 1, C.outline);
      b.set(x, top + 1, C.green3).set(x + 1, top + 1, C.green3).set(x, top, C.green3);
    }
    for (const y of [r.y + 20, r.y + r.h - 9]) b.rect(r.x, y, r.w, 3, C.green2).hline(r.x, r.x + r.w - 1, y, C.green3).hline(r.x, r.x + r.w - 1, y + 3, C.outline);
    b.rect(mid - 2, r.y + 4, 4, r.h - 4, C.green1).vline(mid - 2, r.y + 4, r.y + r.h - 1, C.green2);
    b.rect(mid - 4, r.y + 36, 8, 8, C.iron1).frame(mid - 4, r.y + 36, 8, 8, C.outline).rect(mid - 1, r.y + 39, 2, 3, C.black);
    b.vline(r.x, r.y + 12, r.y + r.h - 1, C.outline).vline(r.x + r.w - 1, r.y + 12, r.y + r.h - 1, C.outline);
  },
  'bruyeres.plaque': (b, r, s) => {
    const x = r.x + 3;
    const y = r.y + 5;
    if (on(s, 'e42')) {
      // The plaque has swung open like a little door: an empty niche in the pier.
      b.rect(x, y, 22, 17, C.stone1).rect(x + 2, y + 2, 18, 13, C.black).frame(x, y, 22, 17, C.outline);
      b.hline(x + 2, x + 19, y + 14, C.stone0).rect(x + 4, y + 12, 14, 2, C.stone0);
      b.rect(x - 3, y - 1, 3, 19, C.brass).vline(x - 3, y - 1, y + 17, C.brassHi).frame(x - 4, y - 2, 5, 21, C.outline);
      b.set(x + 9, y + 6, C.stone2).set(x + 13, y + 9, C.stone2);
    } else {
      b.rect(x, y, 22, 17, C.brass).hline(x, x + 21, y, C.brassHi).vline(x, y, y + 16, C.brassHi).hline(x, x + 21, y + 16, C.bronze1).vline(x + 21, y, y + 16, C.bronze1);
      b.frame(x - 1, y - 1, 24, 19, C.outline);
      for (const [sx, sy] of [[1, 1], [20, 1], [1, 15], [20, 15]] as const) b.set(x + sx, y + sy, C.bronze0);
      // Engraved lines (strokes, never letters) and a little star.
      for (let k = 0; k < 3; k++) for (let i = 4; i < 18; i += 3) if (rnd(i, k, 12) < 0.8) b.hline(x + i, x + i + 1, y + 8 + k * 3, C.bronze0);
      b.hline(x + 9, x + 13, y + 4, C.bronze0).vline(x + 11, y + 2, y + 6, C.bronze0).set(x + 10, y + 3, C.bronze0).set(x + 12, y + 3, C.bronze0).set(x + 10, y + 5, C.bronze0).set(x + 12, y + 5, C.bronze0).set(x + 11, y + 4, C.brassHi);
    }
  },
  'bruyeres.heather': (b, r) => {
    heatherTuft(b, r.x + 1, r.x + 20, r.y + r.h - 1, 17, 7);
    heatherTuft(b, r.x + 16, r.x + r.w - 2, r.y + r.h - 1, 21, 8);
    // A bee.
    b.set(r.x + 30, r.y + 1, C.yellow).set(r.x + 31, r.y + 1, C.ink).set(r.x + 32, r.y + 1, C.yellow).set(r.x + 31, r.y, C.white);
    shadow(b, r.x + 2, r.x + r.w - 4, r.y + r.h, 2);
  },
  'bruyeres.bookBox': (b, r) => {
    stamp(b, { x: r.x, y: r.y, w: r.w, h: 28 }, (p) => {
      // A little house with a glass door, full of books.
      trap(p, 1, 7, 12, 13, 1, 24, C.teal);
      p.line(12, 1, 1, 7, light(C.teal, 0.4));
      p.rect(3, 8, 20, 19, C.wood5).rect(5, 10, 16, 15, C.wood1);
      books(p, 5, 21, 10, 7, 3);
      books(p, 5, 21, 18, 7, 9);
      p.hline(5, 20, 17, C.wood4).frame(4, 9, 18, 17, C.wood3).line(6, 15, 9, 11, C.glassHi).rect(20, 16, 1, 3, C.brass);
    });
  },
};

// ---------- xeraco: in front of the village hall ----------

// On the evening of the vote (E51) everything turns to dusk, except what glows.
const GLOW: ReadonlySet<Color> = new Set<Color>([C.lamp, C.lampGlow, C.fire2, C.sun]);
const dusk = (c: Color): Color => (GLOW.has(c) ? c : mix(c, C.dusk0, 0.42));

// Tints towards dusk the scene pixels that were painted since the snapshot `before`.
function duskSince(b: PixelBuffer, before: Uint8Array) {
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (b.data[i] === before[i] && b.data[i + 1] === before[i + 1] && b.data[i + 2] === before[i + 2]) continue;
      b.set(x, y, dusk(b.get(x, y)));
    }
  }
}

// Wraps a prop of the hall so that it follows the light of the evening.
const evening =
  (prop: Prop): Prop =>
  (b, r, s) => {
    if (!on(s, 'e51')) {
      prop(b, r, s);
      return;
    }
    const before = new Uint8Array(b.data);
    prop(b, r, s);
    duskSince(b, before);
  };

// A warm halo around a lamp.
function halo(b: PixelBuffer, cx: number, cy: number, rad: number) {
  for (let y = -rad; y <= rad; y++) {
    for (let x = -rad; x <= rad; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > rad || cy + y >= SH) continue;
      const under = b.get(cx + x, cy + y);
      if (under !== CLEAR && !GLOW.has(under)) b.set(cx + x, cy + y, mix(under, C.lampGlow, 0.5 * (1 - d / rad)));
    }
  }
}

const xeraco: Backdrop = (b, s) => {
  const g = 116;
  const eve = on(s, 'e51');
  if (eve) {
    b.gradient(0, 0, W, g, [C.dusk0, C.dusk0, C.dusk1, C.dusk2, C.dusk3, C.dusk4]);
    for (let i = 0; i < 14; i++) b.set(Math.floor(rnd(i, 1, 40) * W), Math.floor(rnd(i, 2, 40) * 30), C.white);
  } else sky(b, g, 14);
  const before = eve ? new Uint8Array(b.data) : null;
  tree(b, 34, 100, 18, 28, 4);
  bush(b, 0, 58, 102, 12, 5);
  // The hall: a long vaulted roof, cream render on a brick base.
  b.ellipse(194, 31, 134, 23, C.outline).ellipse(194, 32, 132, 21, C.stone2).ellipse(180, 28, 110, 15, C.stone3);
  const roofTop = (x: number) => 32 - Math.round(Math.sqrt(Math.max(0, 1 - ((x - 194) / 132) ** 2)) * 21);
  for (let x = 74; x < W; x += 14) b.vline(x, roofTop(x) + 1, 30, C.stone1);
  plaster(b, 66, 30, W - 66, g - 30, C.wallCream, 5);
  b.rect(62, 26, W - 62, 5, C.stone4).hline(62, W - 1, 26, C.stone5).hline(62, W - 1, 31, C.outline).hline(62, W - 1, 25, C.outline).vline(62, 26, 30, C.outline);
  bricks(b, 66, 102, W - 66, 14, 6);
  b.vline(66, 32, g - 1, C.outline).vline(67, 32, 101, C.white);
  // A band of high windows.
  for (let x = 180; x < 312; x += 20) b.rect(x, 36, 14, 8, C.glassDark).frame(x - 1, 35, 16, 10, C.stone2).set(x + 1, 37, C.glassHi);
  // The canopy over the main doors and its two steps.
  const md = rectOf('xeraco.mainDoors');
  b.rect(md.x - 8, md.y - 9, md.w + 16, 7, C.brick1).hline(md.x - 8, md.x + md.w + 7, md.y - 9, C.brick3).frame(md.x - 8, md.y - 9, md.w + 16, 7, C.outline);
  b.dither(md.x - 6, md.y - 2, md.w + 12, 2, dark(C.wallCream, 0.3), C.wallCream);
  for (const x of [md.x - 6, md.x + md.w + 3]) b.rect(x, md.y - 2, 3, g - md.y + 2, C.stone3).vline(x, md.y - 2, g - 1, C.stone5).vline(x + 3, md.y - 2, g - 1, C.outline).vline(x - 1, md.y - 2, g - 1, C.outline);
  // Bunting over the canopy: the village is having a party.
  const flags = [C.red, C.yellow, C.blue, C.green3, C.orange, C.pink];
  for (let i = 0; i < 12; i++) {
    const x = md.x - 14 + i * 7;
    const y = 30 + Math.round(Math.sin((i / 11) * Math.PI) * 3);
    b.hline(x, x + 6, y, C.ink).rect(x + 1, y + 1, 4, 2, flags[i % 6]).rect(x + 2, y + 3, 2, 1, flags[i % 6]);
  }
  // Wall lamps on both sides of the doors.
  const lamps = [md.x - 14, md.x + md.w + 12];
  for (const x of lamps) b.rect(x - 2, 62, 5, 6, eve ? C.lamp : C.stone5).frame(x - 3, 61, 7, 8, C.iron0).rect(x - 2, 59, 5, 2, C.iron0);
  // Pavement, kerb, the car park and its white lines.
  pavement(b, g, C.pave2, C.pave0, 8, 134);
  b.rect(md.x - 8, g - 2, md.w + 16, 3, C.stone4).frame(md.x - 8, g - 2, md.w + 16, 4, C.outline);
  b.rect(0, 134, W, 3, C.stone4).hline(0, W - 1, 134, C.stone5).hline(0, W - 1, 137, C.outline);
  b.rect(0, 138, W, SH - 138, C.asphalt1);
  speckle(b, 0, 138, W, SH - 138, C.asphalt0, 0.2, 2);
  speckle(b, 0, 138, W, SH - 138, light(C.asphalt1, 0.2), 0.06, 3);
  for (let x = 6; x < W; x += 30) b.line(x + 5, 139, x, 151, C.stone5).line(x + 6, 139, x + 1, 151, C.stone5);
  // The car park in front of the trees, where the limousine is.
  b.rect(0, 102, 66, 14, C.asphalt1).hline(0, 65, 102, C.stone3);
  speckle(b, 0, 103, 66, 13, C.asphalt0, 0.2, 7);
  for (const x of [22, 44]) b.line(x + 2, 104, x, 115, C.stone5);
  if (before) {
    duskSince(b, before);
    // The lights are on: the high windows, the wall lamps, a string of bulbs along the canopy.
    for (let x = 180; x < 312; x += 20) b.rect(x, 36, 14, 8, C.lamp).hline(x, x + 13, 43, C.lampGlow);
    for (const x of lamps) halo(b, x, 64, 12);
    for (let x = md.x - 6; x < md.x + md.w + 8; x += 5) b.set(x, md.y - 2, x % 2 === 0 ? C.lamp : C.fire2).set(x, md.y - 1, C.lampGlow);
  }
};

const xeracoProps: Record<string, Prop> = {
  'xeraco.limo': evening((b, r) => {
    // So long that it does not fit in the picture: the back is out of sight on the left.
    const full = { x: 0, y: r.y, w: r.x + r.w, h: r.h };
    stamp(b, full, (p) => {
      const w = full.w;
      p.rect(0, 14, w - 2, 12, C.gold2).rect(0, 14, w - 2, 2, C.gold3).rect(0, 23, w - 2, 3, C.gold1);
      trap(p, 5, 13, 0, w - 26, 0, w - 18, C.gold2);
      p.hline(0, w - 26, 5, C.gold3);
      // Tinted windows, door lines, handles.
      for (let x = 2; x < w - 30; x += 13) p.rect(x, 7, 11, 6, C.purple0).line(x + 1, 11, x + 4, 8, C.purple2);
      trap(p, 7, 12, w - 28, w - 26, w - 28, w - 21, C.purple0);
      for (let x = 14; x < w - 24; x += 13) p.vline(x, 14, 24, C.gold1).hline(x - 5, x - 3, 17, C.gold0);
      // Chrome: bumper, grille, headlight; a coin for a mascot on the bonnet.
      p.rect(w - 4, 20, 4, 4, C.chrome).rect(w - 3, 15, 2, 3, C.lamp).hline(w - 14, w - 5, 14, C.gold3);
      p.rect(w - 8, 11, 2, 3, C.gold3).set(w - 8, 10, C.white);
      p.hline(0, w - 5, 26, C.gold0);
      for (const x of [w - 16, 12]) p.ellipse(x, 27, 5, 5, C.iron0).ellipse(x, 27, 2, 2, C.gold2).set(x, 27, C.gold0);
      p.set(w - 30, 9, C.white).set(w - 29, 8, C.white).set(6, 16, C.white);
    });
    shadow(b, 0, r.x + r.w - 4, r.y + r.h - 1, 2);
  }),
  'xeraco.poster': evening((b, r) => {
    box(b, r.x, r.y, r.w, r.h, C.gold2);
    const x = r.x + 3;
    const y = r.y + 3;
    const w = r.w - 6;
    const h = r.h - 6;
    b.gradient(x, y, w, h, [C.purple0, C.purple1, C.purple2]);
    const cx = x + Math.floor(w / 2);
    for (let i = 0; i < 7; i++) b.line(cx, y + 14, x + Math.round((i * (w - 1)) / 6), y, C.purple2);
    // M. Pognon in very large: slick hair, moustache, a huge smile, golden shoulders.
    trap(b, y + 23, y + h - 9, cx - 6, cx + 6, x, x + w - 1, C.gold2);
    b.rect(cx - 2, y + 21, 5, 6, C.white).vline(cx, y + 23, y + h - 10, C.purple1).hline(x, x + w - 1, y + h - 9, C.gold0);
    b.ellipse(cx, y + 13, 6, 8, C.skin).ellipse(cx, y + 6, 6, 3, C.hairBlack).rect(cx - 6, y + 6, 2, 5, C.hairBlack).rect(cx + 5, y + 6, 2, 5, C.hairBlack);
    b.set(cx - 3, y + 11, C.ink).set(cx + 3, y + 11, C.ink).hline(cx - 4, cx - 2, y + 9, C.hairBlack).hline(cx + 2, cx + 4, y + 9, C.hairBlack);
    b.hline(cx - 3, cx + 3, y + 15, C.hairBlack).set(cx - 4, y + 16, C.hairBlack).set(cx + 4, y + 16, C.hairBlack).hline(cx - 3, cx + 3, y + 17, C.white).hline(cx - 2, cx + 2, y + 18, C.white);
    // A coin, and golden strokes for the announcement.
    b.ellipse(x + w - 5, y + 5, 3, 3, C.gold3).set(x + w - 5, y + 5, C.gold0);
    for (let k = 0; k < 2; k++) for (let i = 2; i < w - 3; i += 4) b.hline(x + i, x + i + 2, y + h - 6 + k * 3, C.gold3);
    b.frame(x - 1, y - 1, w + 2, h + 2, C.gold0);
  }),
  'xeraco.mainDoors': evening((b, r, s) => {
    const open = on(s, 'e51');
    const mid = r.x + Math.floor(r.w / 2);
    b.rect(r.x, r.y, r.w, r.h, C.stone4).frame(r.x, r.y, r.w, r.h, C.outline);
    if (open) {
      // Wide open on the lit hall: rows of heads, the stage far away.
      b.rect(r.x + 3, r.y + 3, r.w - 6, r.h - 3, C.lamp);
      b.rect(r.x + 3, r.y + 3, r.w - 6, 14, C.lampGlow).rect(mid - 12, r.y + 20, 24, 14, C.fire2).rect(mid - 12, r.y + 34, 24, 3, C.wood2);
      b.rect(mid - 12, r.y + 17, 24, 3, C.purple1).rect(mid - 14, r.y + 17, 3, 20, C.purple1).rect(mid + 11, r.y + 17, 3, 20, C.purple1);
      for (let k = 0; k < 3; k++) {
        for (let x = r.x + 12 + (k % 2) * 4; x < r.x + r.w - 14; x += 9 + k) {
          const y = r.y + 40 + k * 9;
          b.ellipse(x, y, 2 + (k > 0 ? 1 : 0), 2 + (k > 0 ? 1 : 0), C.ink).rect(x - 3 - k, y + 3, 7 + k * 2, 8, C.ink);
        }
      }
      // The two leaves folded back.
      for (const x of [r.x + 3, r.x + r.w - 10]) b.rect(x, r.y + 3, 7, r.h - 3, C.brick0).vline(x === r.x + 3 ? x + 7 : x - 1, r.y + 3, r.y + r.h - 1, C.outline).rect(x + 2, r.y + 8, 3, 20, C.glassDark);
      b.dither(r.x + 11, r.y + r.h - 5, r.w - 22, 5, C.lamp, C.lampGlow);
    } else {
      for (const x of [r.x + 3, mid]) {
        const w = mid - r.x - 3;
        b.rect(x, r.y + 3, w, r.h - 3, C.brick1).vline(x, r.y + 3, r.y + r.h - 1, C.brick2).vline(x + w - 1, r.y + 3, r.y + r.h - 1, C.brick0);
        b.rect(x + 4, r.y + 8, w - 8, 26, C.glassDark).frame(x + 4, r.y + 8, w - 8, 26, C.brick0).line(x + 6, r.y + 28, x + 12, r.y + 11, C.glass);
        b.frame(x + 4, r.y + 40, w - 8, r.h - 46, C.brick0).hline(x + 5, x + w - 6, r.y + 41, C.brick2);
      }
      b.vline(mid - 1, r.y + 3, r.y + r.h - 1, C.outline);
      b.rect(mid - 4, r.y + 34, 2, 9, C.brass).rect(mid + 2, r.y + 34, 2, 9, C.brass).set(mid - 4, r.y + 34, C.brassHi).set(mid + 2, r.y + 34, C.brassHi);
      // A chain and a padlock: the presentation has not started.
      b.hline(mid - 6, mid + 5, r.y + 46, C.iron2).rect(mid - 2, r.y + 46, 4, 4, C.iron3).frame(mid - 2, r.y + 46, 4, 4, C.iron0);
    }
    b.rect(r.x + 1, r.y + 1, r.w - 2, 2, C.stone5);
  }),
  'xeraco.window': evening((b, r) => {
    box(b, r.x, r.y, r.w, r.h, C.wood3);
    const x = r.x + 3;
    const y = r.y + 3;
    const w = r.w - 6;
    const h = r.h - 6;
    // Too dark inside: an old register lying open can just be guessed, and a few frames on the back wall.
    const shade = mix(C.black, C.blueDark, 0.35);
    b.rect(x, y, w, h, shade);
    const dim = (c: Color) => mix(c, shade, 0.72);
    b.rect(x + 3, y + 4, 8, 7, dim(C.sepia3)).rect(x + 14, y + 3, 6, 9, dim(C.sepia3)).rect(x + 24, y + 5, 7, 6, dim(C.sepia3));
    b.rect(x + 4, y + h - 6, w - 8, 6, dim(C.wood4)).hline(x + 4, x + w - 5, y + h - 6, dim(C.wood6));
    trap(b, y + h - 14, y + h - 7, x + 7, x + w - 8, x + 5, x + w - 6, dim(C.paper));
    b.vline(x + Math.floor(w / 2), y + h - 14, y + h - 7, dim(C.sepia0));
    for (let k = 0; k < 3; k++) b.hline(x + 8, x + 14, y + h - 12 + k * 2, dim(C.sepia1)).hline(x + 19, x + 25, y + h - 12 + k * 2, dim(C.sepia1));
    b.line(x + 2, y + 16, x + 12, y + 2, mix(shade, C.glassHi, 0.35)).line(x + 5, y + 16, x + 15, y + 2, mix(shade, C.glassHi, 0.35));
    b.frame(x - 1, y - 1, w + 2, h + 2, C.outline);
    b.rect(r.x - 1, r.y + r.h, r.w + 2, 2, C.stone4).hline(r.x - 1, r.x + r.w, r.y + r.h + 2, C.outline);
  }),
  'xeraco.pen': evening((b, r) => {
    b.line(r.x + 5, r.y + 16, r.x + 16, r.y + 8, C.outline).line(r.x + 6, r.y + 18, r.x + 18, r.y + 9, C.outline).line(r.x + 4, r.y + 15, r.x + 15, r.y + 7, C.outline);
    b.line(r.x + 5, r.y + 15, r.x + 16, r.y + 7, C.gold3).line(r.x + 6, r.y + 16, r.x + 17, r.y + 8, C.gold2).line(r.x + 6, r.y + 17, r.x + 17, r.y + 9, C.gold1);
    b.rect(r.x + 3, r.y + 16, 2, 2, C.ink).set(r.x + 18, r.y + 7, C.gold0).line(r.x + 12, r.y + 9, r.x + 15, r.y + 6, C.gold0);
    b.set(r.x + 9, r.y + 9, C.white).set(r.x + 9, r.y + 8, C.white).set(r.x + 8, r.y + 9, C.white).set(r.x + 10, r.y + 9, C.white).set(r.x + 9, r.y + 10, C.white);
  }),
  'xeraco.stageDoor': evening((b, r, s) => {
    const open = on(s, 'stage_open');
    const d = { x: r.x + 8, y: r.y, w: r.w - 8, h: r.h - 2 };
    door(b, d, { color: C.iron2, frame: C.stone4, open, inside: C.wood1 });
    if (open) {
      // A corridor, a bare bulb.
      b.set(d.x + 14, d.y + 8, C.lamp).set(d.x + 14, d.y + 9, C.lampGlow).vline(d.x + 14, d.y + 3, d.y + 7, C.ink);
    } else b.rect(d.x + 6, d.y + 10, 10, 3, C.iron0).hline(d.x + 7, d.x + 14, d.y + 11, C.stone3);
    // The badge reader: red, then green.
    b.rect(r.x + 1, r.y + 26, 6, 10, C.iron1).frame(r.x, r.y + 25, 8, 12, C.outline).rect(r.x + 2, r.y + 31, 4, 3, C.iron3);
    b.rect(r.x + 3, r.y + 27, 2, 2, open ? C.lime : C.red);
  }),
};

// ---------- the hotspots the later chapters add to the centre and the wash-house ----------

const lateProps: Record<string, Prop> = {
  // Bernard has left his crate by the fountain, with a note on it, his rolled posters and his paste brush.
  'centre.crate': (b, r) => {
    stamp(b, { x: r.x, y: r.y + 4, w: r.w, h: 10 }, (p) => {
      p.rect(2, 4, 17, 4, C.purple1).hline(2, 18, 4, C.purple2).hline(2, 18, 7, C.purple0);
      p.rect(1, 4, 2, 4, C.gold2).rect(18, 4, 2, 4, C.gold2).rect(8, 4, 2, 4, C.gold1);
      p.rect(5, 1, 14, 3, C.paper).hline(5, 18, 1, C.white).rect(4, 1, 2, 3, C.gold2);
    });
    b.line(r.x + 20, r.y + 13, r.x + 23, r.y + 2, C.wood5).rect(r.x + 21, r.y, 3, 3, C.cream).frame(r.x + 20, r.y - 1, 5, 5, C.outline);
    // The note, pinned on the front.
    const x = r.x + 7;
    const y = r.y + 15;
    b.rect(x, y, 11, 8, C.white).frame(x - 1, y - 1, 13, 10, C.outline);
    for (let k = 0; k < 3; k++) b.hline(x + 2, x + 8 - (k === 2 ? 3 : 0), y + 2 + k * 2, C.stone1);
    b.set(x + 5, y, C.red);
  },
  // Behind the sluice, a low dark passage and the first steps going down under the wash-house.
  'lavoir.passage': (b, r, s) => {
    const x0 = r.x + 1;
    const w = 16;
    const top = r.y + 4;
    const floorY = 98;
    // Stone surround with a flat lintel.
    stones(b, x0, top, w, floorY - top, 21, C.stone4, C.stone2, 6);
    b.frame(x0 - 1, top - 1, w + 2, floorY - top + 1, C.outline);
    b.rect(x0 - 1, top - 1, w + 2, 5, C.stone5).frame(x0 - 1, top - 1, w + 2, 5, C.outline);
    b.rect(x0 + 2, top + 5, w - 4, floorY - top - 5, C.black);
    b.vline(x0 + 2, top + 5, floorY - 1, C.stone0).hline(x0 + 3, x0 + w - 4, floorY - 4, C.stone0).hline(x0 + 4, x0 + w - 5, floorY - 8, mix(C.black, C.stone0, 0.5));
    b.set(x0 + 6, top + 8, C.moss0).set(x0 + 10, top + 6, C.moss0).vline(x0 + w - 3, top + 4, top + 9, C.moss1);
    // The slab that hid it, pushed aside on the floor, and the wet step.
    trap(b, floorY, r.y + r.h - 6, x0 + 1, x0 + w - 2, x0 - 1, x0 + w, C.stone1);
    b.hline(x0 + 1, x0 + w - 2, floorY, C.black).hline(x0, x0 + w - 1, floorY + 5, C.stone0).hline(x0 - 1, x0 + w, r.y + r.h - 5, C.outline);
    b.hline(x0 + 3, x0 + 8, floorY + 3, C.water2).hline(x0 + 5, x0 + 11, floorY + 9, C.water2).set(x0 + 6, floorY + 2, C.waterHi);
    // Chapter 4: a new chain across the opening and Pognon's padlock, until Bernard's key opens it.
    if (!on(s, 'lavoir_open')) {
      for (let i = 0; i < w; i += 2) b.set(x0 + i, top + 8 + i, C.chrome).set(x0 + i + 1, top + 9 + i, C.iron2).set(x0 + w - 1 - i, top + 8 + i, C.chrome).set(x0 + w - 2 - i, top + 9 + i, C.iron2);
      b.rect(x0 + w / 2 - 3, top + 14, 7, 6, C.gold2).frame(x0 + w / 2 - 3, top + 14, 7, 6, C.outline).ellipse(x0 + w / 2, top + 13, 2, 2, C.chrome).set(x0 + w / 2, top + 17, C.ink);
    }
  },
};

export const OUTDOOR3_BACKDROPS: Partial<Record<PlaceId, Backdrop>> = { stadium, bruyeres, xeraco };
export const OUTDOOR3_PROPS: Record<string, Prop> = { ...stadiumProps, ...bruyeresProps, ...xeracoProps, ...lateProps };
