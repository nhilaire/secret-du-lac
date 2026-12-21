// The outdoor places of chapters 2 to 4. Here: the leisure park, the chess table, the lake, its island and Square
// Bellevue (chapter 2). The stadium, the school Les Bruyères, the hall Xéraco and the hotspots those chapters add
// to the centre and the wash-house are in outdoor3.ts, with the helpers both files share.
import { PlaceId } from '../game/types';
import { Backdrop, blob, bush, dark, light, mix, on, Prop, rectOf, ring, rnd, shadow, sky, speckle, stamp, trap, tree, W } from './kit';
import { bench, boardOnPosts, farTrees, gravel, lawn, OUTDOOR3_BACKDROPS, OUTDOOR3_PROPS, pathExit, water } from './outdoor3';
import { C } from './palette';
import { CLEAR, Color, PixelBuffer } from './pixels';

// ---------- park: the entrance of the leisure park ----------

// A surveyor's stake with its red head.
function stake(b: PixelBuffer, x: number, y0: number, y1: number) {
  b.rect(x, y0, 2, y1 - y0, C.wood5).vline(x + 1, y0, y1 - 1, C.wood3).rect(x, y0, 2, 2, C.red);
  b.vline(x - 1, y0, y1 - 1, C.outline).vline(x + 2, y0, y1 - 1, C.outline).hline(x, x + 1, y0 - 1, C.outline);
}

// Red and white striped ribbon sagging between two points.
function ribbon(b: PixelBuffer, x0: number, y0: number, x1: number, y1: number, sag: number) {
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / Math.max(1, x1 - x0);
    const y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag);
    b.set(x, y, Math.floor(x / 2) % 2 === 0 ? C.red : C.white).set(x, y + 1, Math.floor(x / 2) % 2 === 0 ? C.white : C.red).set(x, y - 1, C.outline).set(x, y + 2, C.outline);
  }
}

const park: Backdrop = (b) => {
  const g = 116;
  sky(b, 90, 21);
  farTrees(b, 0, W, 88, 18, 2);
  tree(b, 58, 98, 15, 28, 4);
  tree(b, 206, 96, 16, 26, 5);
  tree(b, 268, 94, 12, 22, 6);
  lawn(b, 88, 3, g + 2);
  // A hedge on both sides of the gate, and along the lawn on the right.
  bush(b, -4, 48, g, 30, 7);
  bush(b, 180, 290, 96, 9, 8);
  gravel(b, g, C.pave2, 5);
  // Grass creeping over the edge of the gravel.
  for (let x = 0; x < W; x += 3) if (rnd(x, 1, 9) < 0.5) b.set(x, g, C.green3).set(x + 1, g + 1, C.green2);
  // More of M. Pognon's stakes and ribbons across the lawn.
  stake(b, 150, 92, 102);
  stake(b, 178, 91, 101);
  ribbon(b, 152, 94, 177, 93, 2);
  // The kiosk: cream planks on a teal base, a counter. Its roof and its hatch are the hotspot.
  const k = rectOf('park.kiosk');
  const x0 = k.x - 2;
  const w = k.w + 4;
  b.rect(x0, k.y + 16, w, g - k.y - 16, C.cream);
  for (let x = x0 + 5; x < x0 + w; x += 6) b.vline(x, k.y + 16, g - 1, C.paperShade);
  b.rect(x0, 96, w, g - 96, C.teal).hline(x0, x0 + w - 1, 96, light(C.teal, 0.4));
  for (let x = x0 + 5; x < x0 + w; x += 6) b.vline(x, 97, g - 1, C.tealDark);
  b.frame(x0, k.y + 16, w, g - k.y - 15, C.outline);
  b.rect(x0 - 2, k.y + k.h, w + 4, 3, C.wood5).hline(x0 - 2, x0 + w + 1, k.y + k.h, C.wood6).frame(x0 - 2, k.y + k.h, w + 4, 4, C.outline);
  // A pedal boat for a sign on the base.
  b.rect(x0 + w - 13, 104, 9, 3, C.yellow).rect(x0 + w - 11, 101, 3, 3, C.white).set(x0 + w - 6, 103, C.white).hline(x0 + w - 14, x0 + w - 3, 107, C.water3);
  shadow(b, x0 + 2, x0 + w, g, 2);
};

const parkProps: Record<string, Prop> = {
  'park.gate': (b, r) => {
    stamp(b, r, (p) => {
      // The street outside, through the open gate.
      p.rect(7, 12, 20, 34, C.sky3).rect(7, 46, 20, 30, C.pave2);
      p.rect(9, 30, 16, 16, mix(C.ochre2, C.sky3, 0.25)).rect(8, 26, 18, 4, mix(C.roof1, C.sky3, 0.25)).rect(13, 35, 3, 5, C.glassDark).rect(19, 35, 3, 5, C.glassDark);
      p.hline(7, 26, 46, C.pave0).line(12, 47, 9, 75, C.pave0).line(21, 47, 24, 75, C.pave0);
      // Two stone piers and their caps.
      for (const x of [0, 27]) {
        p.rect(x, 12, 7, 64, C.stone4).vline(x, 12, 75, C.stone5).vline(x + 6, 12, 75, C.stone2);
        for (let y = 20; y < 76; y += 9) p.hline(x, x + 6, y, C.stone2);
        p.rect(x, 8, 7, 4, C.stone5).hline(x, x + 6, 11, C.stone2);
      }
      // The iron arch, and the two leaves folded back against the piers.
      for (let x = 3; x <= 30; x++) {
        const y = Math.round(8 - Math.sin(((x - 3) / 27) * Math.PI) * 7);
        p.set(x, y, C.iron0).set(x, y + 1, C.iron1);
      }
      p.ellipse(17, 5, 2, 2, C.iron1).set(17, 5, C.brassHi);
      for (const [xa, xb] of [[7, 12], [26, 21]] as const) {
        const dir = xb > xa ? 1 : -1;
        for (let i = 0; i <= 5; i += 2) p.vline(xa + i * dir, 20 + i, 75 - i, C.iron0);
        p.line(xa, 20, xb, 25, C.iron1).line(xa, 75, xb, 70, C.iron1).line(xa, 48, xb, 48, C.iron1);
      }
    });
  },
  'park.mapBoard': (b, r, s) =>
    boardOnPosts(b, r, 104, (x, y, w, h) => {
      // The map of the park: lawns, the lake and its island, the paths, the chess table; "you are here" in red.
      b.rect(x, y, w, h, C.green4);
      b.ellipse(x + 20, y + 9, 10, 6, C.water2).ellipse(x + 23, y + 8, 2, 1, C.green2).hline(x + 13, x + 18, y + 7, C.water3);
      b.line(x + 3, y + h - 3, x + 12, y + 16, C.ochre3).line(x + 12, y + 16, x + 30, y + 18, C.ochre3).line(x + 12, y + 16, x + 14, y + 12, C.ochre3);
      b.rect(x + 29, y + 16, 3, 3, C.stone5).ellipse(x + 5, y + 6, 2, 2, C.green2).ellipse(x + 30, y + 4, 2, 2, C.green2);
      b.rect(x + 2, y + h - 4, 2, 2, C.red);
      b.frame(x - 1, y - 1, w + 2, h + 2, C.outline);
      if (on(s, 'taken.park.mapBoard')) {
        // Only the pin hole is left.
        b.set(x + 24, y + 17, C.ink).set(x + 25, y + 18, C.green3);
      } else {
        // A torn piece of an old photo, pinned in the corner.
        b.rect(x + 20, y + 15, 11, 9, C.sepia3).rect(x + 21, y + 17, 6, 5, C.sepia2).hline(x + 22, x + 26, y + 20, C.sepia0).rect(x + 23, y + 18, 2, 2, C.sepia1);
        b.frame(x + 19, y + 14, 13, 11, C.outline);
        for (let i = 0; i < 9; i += 2) b.set(x + 31, y + 15 + i, C.green4);
        b.rect(x + 24, y + 14, 2, 2, C.red).set(x + 24, y + 14, C.pink);
      }
    }),
  'park.kiosk': (b, r, s) => {
    const open = on(s, 'e29');
    stamp(b, r, (p) => {
      // An ice-cream cone for a sign, a pointed roof, a scalloped awning.
      p.ellipse(22, 3, 3, 3, C.pink).set(21, 2, C.white).rect(20, 6, 5, 1, C.wood5).rect(21, 7, 3, 1, C.wood4);
      trap(p, 8, 15, 15, 28, 0, 43, C.teal);
      for (let y = 8; y <= 15; y++) for (let x = 0; x < 44; x++) if (p.get(x, y) !== CLEAR && (x + y) % 6 === 0) p.set(x, y, C.tealDark);
      p.line(15, 8, 0, 15, light(C.teal, 0.45));
      for (let x = 0; x < 44; x++) {
        const c = Math.floor(x / 4) % 2 === 0 ? C.white : C.teal;
        p.vline(x, 16, 18, c).set(x, 19, x % 4 === 0 || x % 4 === 3 ? CLEAR : c);
      }
      // The hatch.
      p.rect(2, 20, 40, 18, C.wood3);
      if (open) {
        p.rect(4, 21, 36, 17, C.wood1).rect(4, 21, 36, 3, C.iron3).hline(4, 39, 23, C.iron1);
        // Inside: a shelf, the kettle steaming, cups, cones.
        p.hline(4, 39, 31, C.wood4);
        p.rect(8, 26, 6, 5, C.chrome).rect(9, 25, 4, 1, C.iron2).set(14, 27, C.iron3).set(15, 26, C.iron3).rect(6, 27, 2, 3, C.iron1).set(9, 27, C.white);
        p.set(15, 24, C.white).set(16, 23, C.white).set(15, 22, C.cloudShade);
        p.rect(19, 28, 3, 3, C.white).rect(23, 28, 3, 3, C.red).rect(27, 28, 3, 3, C.white);
        for (const x of [32, 36]) p.rect(x, 27, 3, 1, C.wood6).rect(x, 28, 3, 2, C.wood5).set(x + 1, 30, C.wood4).ellipse(x + 1, 26, 1, 1, x === 32 ? C.pink : C.cream);
        p.rect(6, 33, 4, 4, C.blueLight).rect(12, 33, 4, 4, C.orange).rect(18, 33, 4, 4, C.lime).rect(30, 33, 8, 4, C.cream);
      } else {
        // The shutter down, and its padlock.
        p.rect(4, 21, 36, 17, C.iron3);
        for (let y = 23; y < 38; y += 3) p.hline(4, 39, y, C.iron2);
        p.vline(4, 21, 37, C.chrome).rect(20, 34, 4, 4, C.brass).frame(20, 34, 4, 4, C.bronze0).frame(21, 32, 2, 3, C.iron1);
      }
    });
  },
  'park.pathLake': (b, r) => pathExit(b, r, 3, [C.sky3, C.water3, C.water2]),
  'park.pathChess': (b, r) => pathExit(b, r, 5),
  'park.stakes': (b, r, s) => {
    for (const x of [3, 12, 21]) stake(b, r.x + x, r.y + 5 + (x === 12 ? 2 : 0), r.y + r.h - 2);
    ribbon(b, r.x + 5, r.y + 9, r.x + 12, r.y + 11, 2);
    if (on(s, 'taken.park.stakes')) {
      // A good length is gone: a short end hangs from the middle stake.
      b.set(r.x + 14, r.y + 11, C.red).set(r.x + 15, r.y + 12, C.white).set(r.x + 15, r.y + 13, C.red).set(r.x + 15, r.y + 14, C.white);
    } else {
      ribbon(b, r.x + 14, r.y + 11, r.x + 21, r.y + 9, 2);
      ribbon(b, r.x + 14, r.y + 16, r.x + 21, r.y + 14, 1);
    }
    shadow(b, r.x + 3, r.x + 22, r.y + r.h - 2, 2);
  },
  'park.van': (b, r) => {
    stamp(b, r, (p) => {
      // A white van seen from the side, parked dead level; the cab is on the right.
      p.rect(1, 9, 38, 27, C.white).rect(1, 9, 38, 2, light(C.white, 0.5));
      trap(p, 12, 22, 39, 44, 39, 51, C.white);
      p.rect(39, 22, 13, 14, C.white).rect(1, 33, 51, 3, C.stone4);
      trap(p, 14, 21, 40, 43, 40, 48, C.glassDark);
      p.line(41, 20, 43, 15, C.glassHi);
      p.vline(38, 11, 35, C.stone3).vline(20, 11, 32, C.stone4).rect(34, 23, 3, 1, C.iron1).rect(50, 25, 2, 3, C.lamp).rect(49, 33, 4, 2, C.iron1);
      // The firm's sign: a spirit level with its bubble.
      p.rect(5, 17, 12, 5, C.yellow).rect(8, 18, 6, 3, C.lime).rect(10, 19, 2, 1, C.white).frame(4, 16, 14, 7, C.gold0);
      p.rect(1, 26, 37, 2, C.blue);
      // On the roof: a ladder and striped poles.
      p.rect(3, 6, 32, 2, C.iron2).rect(5, 4, 28, 2, C.wood5);
      for (let x = 6; x < 33; x += 4) p.set(x, 4, C.red).set(x + 1, 5, C.red);
      p.vline(4, 6, 8, C.iron1).vline(33, 6, 8, C.iron1);
      for (const x of [10, 42]) p.ellipse(x, 38, 5, 5, C.iron0).ellipse(x, 38, 2, 2, C.iron3);
    });
    shadow(b, r.x + 2, r.x + 50, r.y + r.h - 2, 2);
  },
  'park.table': (b, r) => {
    stamp(b, r, (p) => {
      p.line(9, 7, 5, 20, C.wood3).line(10, 7, 6, 20, C.wood2).line(26, 7, 30, 20, C.wood3).line(27, 7, 31, 20, C.wood2);
      p.rect(3, 3, 30, 4, C.wood5).hline(3, 32, 3, C.wood6).hline(3, 32, 6, C.wood3);
      p.rect(0, 12, 36, 3, C.wood4).hline(0, 35, 12, C.wood6).hline(0, 35, 14, C.wood2);
      for (let x = 8; x < 33; x += 6) p.vline(x, 4, 5, C.wood4);
      // Crumbs, and an ant or two.
      p.set(12, 2, C.crumb).set(15, 2, C.crumb).set(22, 2, C.crumb).set(19, 2, C.ink).set(26, 2, C.ink);
    });
    shadow(b, r.x + 3, r.x + r.w - 2, r.y + r.h - 1, 2);
  },
  'park.stick': (b, r) => {
    b.line(r.x + 4, r.y + 15, r.x + 16, r.y + 8, C.outline).line(r.x + 5, r.y + 18, r.x + 18, r.y + 10, C.outline).line(r.x + 3, r.y + 16, r.x + 4, r.y + 18, C.outline).line(r.x + 17, r.y + 7, r.x + 19, r.y + 9, C.outline);
    b.line(r.x + 4, r.y + 16, r.x + 17, r.y + 8, C.wood6).line(r.x + 5, r.y + 17, r.x + 18, r.y + 9, C.wood5);
    // A last trace of strawberry, and strokes where the joke is printed.
    b.rect(r.x + 15, r.y + 8, 3, 2, C.pink).set(r.x + 8, r.y + 14, C.wood3).set(r.x + 10, r.y + 13, C.wood3).set(r.x + 12, r.y + 12, C.wood3);
    b.set(r.x + 7, r.y + 9, C.white).set(r.x + 7, r.y + 8, C.white).set(r.x + 6, r.y + 9, C.white).set(r.x + 8, r.y + 9, C.white).set(r.x + 7, r.y + 10, C.white);
  },
};

// ---------- chess: the stone chess table ----------

const chess: Backdrop = (b) => {
  const g = 100;
  sky(b, 68, 22);
  farTrees(b, 0, W, 70, 13, 6);
  water(b, 0, 70, W, 30, 7);
  tree(b, 134, 102, 15, 32, 9);
  lawn(b, g, 8);
  b.hline(0, W - 1, g, C.green1);
  for (let x = 0; x < W; x += 2) if (rnd(x, 3, 4) < 0.6) b.set(x, g - 1, C.green2);
  // Worn earth around the table and along the path.
  for (let y = 116; y < 132; y++) {
    for (let x = 100; x < 250; x++) {
      const d = ((x - 176) / 70) ** 2 + ((y - 124) / 7) ** 2;
      if (d < 0.8 + rnd(x, y, 5) * 0.3) b.set(x, y, rnd(x, y, 6) < 0.12 ? C.ochre1 : C.ochre2);
    }
  }
  for (let y = 120; y < 134; y++) for (let x = 0; x < 110; x++) if (Math.abs(y - 127 + x * 0.03) < 4 + rnd(x, y, 7) * 2) b.set(x, y, rnd(x, y, 8) < 0.12 ? C.ochre1 : C.ochre2);
  // The trunk of the umbrella pine goes down to the grass, with its roots.
  const p = rectOf('chess.pine');
  const tx = p.x + 18;
  b.rect(tx, p.y + p.h, 5, 118 - p.y - p.h, C.wood3).vline(tx, p.y + p.h, 117, C.wood4).vline(tx + 4, p.y + p.h, 117, C.wood1);
  b.vline(tx - 1, p.y + p.h, 117, C.outline).vline(tx + 5, p.y + p.h, 117, C.outline);
  b.line(tx - 1, 114, tx - 4, 118, C.wood2).line(tx + 5, 114, tx + 8, 118, C.wood2).hline(tx - 4, tx + 8, 118, C.outline);
  shadow(b, tx - 2, tx + 14, 119, 3);
};

// A chess piece on the table: its foot at (x, y), h pixels tall.
function piece(p: PixelBuffer, x: number, y: number, h: number, c: Color) {
  p.rect(x, y - h + 2, 2, h - 2, c).rect(x - 1, y, 4, 1, c).set(x, y - h + 1, c).set(x + 1, y - h + 1, c);
  p.set(x + 1, y - 1, dark(c, 0.3));
}

const chessProps: Record<string, Prop> = {
  'chess.path': (b, r) => pathExit(b, r, 7),
  'chess.bush': (b, r, s) => {
    stamp(b, r, (p) => {
      p.ellipse(12, 26, 11, 12, C.green2).ellipse(27, 25, 12, 13, C.green2).ellipse(20, 16, 13, 12, C.green2);
      p.ellipse(15, 12, 7, 5, C.green3).ellipse(29, 19, 6, 4, C.green3).ellipse(8, 24, 4, 4, C.green3);
      for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (p.get(x, y) !== CLEAR && rnd(x, y, 13) < 0.07) p.set(x, y, rnd(x, y, 14) < 0.5 ? C.green4 : C.green1);
      p.rect(1, 37, 38, 3, C.green1);
      if (!on(s, 'e34')) {
        // Bernard follows Nico « discrètement »: his glasses, his tie and his calculator stick out of the leaves.
        p.rect(13, 17, 14, 7, C.green0);
        p.rect(14, 18, 5, 5, C.white).rect(21, 18, 5, 5, C.white).frame(13, 17, 7, 7, C.ink).frame(20, 17, 7, 7, C.ink);
        p.rect(16, 20, 2, 2, C.ink).rect(23, 20, 2, 2, C.ink).set(15, 19, C.glassHi).set(22, 19, C.glassHi);
        p.rect(19, 27, 3, 2, C.gold2).rect(19, 29, 3, 6, C.gold2).set(20, 35, C.gold1).vline(21, 29, 34, C.gold1);
        p.rect(29, 26, 7, 9, C.iron1).rect(30, 27, 5, 2, C.lime).set(30, 30, C.white).set(32, 30, C.white).set(34, 30, C.white).set(30, 32, C.white).set(32, 32, C.white).set(34, 32, C.red);
      } else {
        // Nobody: a few flowers.
        p.set(14, 20, C.white).set(24, 14, C.white).set(30, 27, C.pink).set(9, 29, C.pink).set(21, 30, C.white);
      }
    });
    shadow(b, r.x + 3, r.x + r.w - 2, r.y + r.h - 1, 2);
  },
  'chess.bench': (b, r, s) => {
    bench(b, r, C.wood4);
    if (!on(s, 'taken.chess.bench')) {
      // A paper bag of seeds on the seat, a few of them spilt.
      const x = r.x + 22;
      const y = r.y + 2;
      b.rect(x, y + 2, 8, 9, C.paper).rect(x + 1, y, 6, 2, C.paperShade).vline(x + 7, y + 2, y + 10, C.paperShade).frame(x - 1, y - 1, 10, 13, C.outline);
      b.rect(x + 2, y + 5, 4, 3, C.green3).set(x + 3, y + 6, C.yellow);
      b.set(x + 10, y + 10, C.ochre0).set(x + 12, y + 11, C.ochre0).set(x - 3, y + 11, C.ochre0);
    }
  },
  'chess.table': (b, r, s) => {
    stamp(b, r, (p) => {
      // Two stone stools, the foot, the thick top.
      for (const x of [1, 47]) p.rect(x, 20, 8, 14, C.stone3).rect(x, 19, 8, 3, C.stone5).vline(x + 7, 22, 33, C.stone2);
      p.rect(22, 18, 12, 14, C.stone3).vline(33, 18, 31, C.stone2).vline(22, 18, 31, C.stone4).rect(18, 31, 20, 3, C.stone4).hline(18, 37, 33, C.stone2);
      trap(p, 8, 14, 13, 42, 10, 45, C.stone5);
      p.rect(10, 15, 36, 3, C.stone3).hline(10, 45, 17, C.stone2);
      // The board, polished by elbows.
      for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2 === 0) p.rect(16 + i * 3, 8 + j * 2, 3, 2, C.stone1);
      p.hline(15, 40, 14, C.stone4);
      // The pieces: black on the left, white on the right. The white queen is missing until she comes back (E21).
      piece(p, 17, 9, 5, C.ink);
      piece(p, 21, 12, 6, C.ink);
      piece(p, 25, 10, 5, C.ink);
      piece(p, 37, 9, 5, C.white);
      piece(p, 33, 12, 5, C.white);
      p.rect(36, 6, 2, 7, C.white).rect(35, 13, 4, 1, C.white).hline(35, 38, 7, C.white).vline(36, 4, 5, C.white).set(37, 12, C.paperShade);
      if (on(s, 'e21')) {
        p.rect(29, 5, 2, 8, C.white).rect(28, 13, 4, 1, C.white).hline(28, 31, 5, C.white).set(28, 4, C.white).set(31, 4, C.white).rect(29, 3, 2, 1, C.gold2).set(30, 12, C.paperShade);
      }
      if (on(s, 'e32')) {
        // The secret drawer under the top, pulled out and empty.
        p.rect(19, 16, 18, 7, C.stone4).rect(20, 16, 16, 3, C.black).hline(19, 36, 22, C.stone2).vline(36, 16, 22, C.stone2).rect(27, 20, 2, 2, C.brass);
      } else p.hline(21, 34, 16, C.stone2);
    });
    shadow(b, r.x + 3, r.x + r.w - 1, r.y + r.h - 1, 2);
  },
  'chess.thermos': (b, r) => {
    stamp(b, r, (p) => {
      p.rect(8, 6, 7, 14, C.green2).vline(8, 6, 19, C.green3).vline(14, 6, 19, C.green1).rect(8, 10, 7, 2, C.chrome).rect(8, 17, 7, 1, C.green1);
      p.rect(9, 2, 5, 4, C.chrome).hline(9, 13, 2, C.white).vline(13, 3, 5, C.iron3);
      p.vline(16, 8, 14, C.iron1).set(15, 8, C.iron1).set(15, 14, C.iron1);
    });
    shadow(b, r.x + 8, r.x + 16, r.y + r.h - 2, 2);
  },
  'chess.pine': (b, r) => {
    stamp(b, r, (p) => {
      // The trunk, forking under a wide flat crown.
      p.rect(18, 24, 5, 36, C.wood3).vline(18, 24, 59, C.wood4).vline(22, 24, 59, C.wood1);
      p.line(20, 28, 9, 18, C.wood2).line(21, 28, 10, 18, C.wood3).line(21, 26, 31, 17, C.wood2).line(22, 26, 32, 17, C.wood1);
      for (let y = 30; y < 58; y += 5) p.set(19 + ((y / 5) % 2), y, C.wood1).set(20, y + 2, C.wood5);
      p.ellipse(20, 12, 19, 10, C.green1).ellipse(11, 14, 10, 7, C.green1).ellipse(30, 13, 9, 7, C.green1);
      p.ellipse(17, 9, 14, 6, C.green2).ellipse(9, 11, 6, 3, C.green2).ellipse(29, 9, 6, 3, C.green2).ellipse(14, 7, 8, 3, C.green3);
      for (let y = 0; y < 24; y++) for (let x = 0; x < r.w; x++) if (p.get(x, y) === C.green1 && rnd(x, y, 17) < 0.1) p.set(x, y, C.green0);
      // Cones among the needles.
      p.rect(8, 17, 2, 3, C.wood4).rect(27, 16, 2, 3, C.wood4).rect(33, 12, 2, 3, C.wood4);
    });
  },
  'chess.pinecone': (b, r) => {
    stamp(b, r, (p) => {
      p.ellipse(11, 12, 4, 6, C.wood3);
      for (let y = 6; y <= 18; y++) for (let x = 6; x <= 16; x++) if (p.get(x, y) !== CLEAR) p.set(x, y, (x + y * 2) % 4 === 0 ? C.wood1 : (x + y * 2) % 4 === 2 ? C.wood5 : C.wood3);
      p.rect(10, 4, 2, 2, C.wood2).set(9, 8, C.wood6);
    });
    shadow(b, r.x + 7, r.x + 16, r.y + r.h - 3, 2);
  },
};

// ---------- lake ----------

const SHORE = 122;

// Reeds growing out of the water between x0 and x1, their feet on y.
function reeds(b: PixelBuffer, x0: number, x1: number, y: number, h: number, seed: number) {
  for (let x = x0; x <= x1; x += 2) {
    const len = Math.round(h * (0.55 + rnd(x, 1, seed) * 0.45));
    const lean = Math.round((rnd(x, 2, seed) - 0.5) * 6);
    const c = [C.moss1, C.green2, C.moss2, C.green3][Math.floor(rnd(x, 3, seed) * 4)];
    b.line(x, y, x + lean, y - len, c);
    if (rnd(x, 4, seed) < 0.28) b.rect(x + lean, y - len - 1, 2, 5, C.wood2).set(x + lean, y - len - 2, C.wood4);
  }
}

// The twigs of the duck's nest, in a canvas of 26 by 24.
function nestTwigs(p: PixelBuffer) {
  p.ellipse(13, 18, 11, 4, C.wood3).ellipse(13, 17, 8, 2, C.wood1);
  for (let i = 0; i < 12; i++) {
    const x = 3 + Math.floor(rnd(i, 1, 23) * 20);
    p.line(x, 19 + (i % 3), x + 3 + (i % 2), 17 + (i % 3), i % 2 === 0 ? C.wood5 : C.sepia2);
  }
  p.set(1, 17, C.wood5).set(25, 18, C.wood5).set(4, 14, C.wood4).set(22, 14, C.wood4);
}

const lake: Backdrop = (b) => {
  sky(b, 58, 23);
  farTrees(b, 0, W, 58, 13, 4);
  b.rect(0, 57, W, 2, mix(C.green3, C.sky3, 0.3));
  water(b, 0, 59, W, SHORE - 59, 9);
  // The island in the middle of the lake: its willow, the stone perch.
  b.ellipse(126, 63, 20, 3, C.green2).hline(107, 145, 65, C.water1).ellipse(136, 57, 6, 5, C.green3).ellipse(134, 55, 3, 2, C.green4).vline(136, 60, 63, C.wood2);
  b.vline(118, 56, 62, C.stone3).hline(116, 120, 56, C.stone4);
  // The reeds where somebody hides, and around the nest.
  reeds(b, 36, 82, SHORE - 1, 34, 3);
  reeds(b, 80, 114, SHORE - 1, 18, 4);
  reeds(b, 122, 146, SHORE - 1, 12, 5);
  bush(b, -6, 34, SHORE, 34, 6);
  // The shore: sand, pebbles, a little grass.
  gravel(b, SHORE, C.ochre3, 6);
  for (let x = 0; x < W; x += 2) b.set(x + (rnd(x, 1, 7) < 0.5 ? 0 : 1), SHORE - 1, C.waterHi);
  for (let i = 0; i < 40; i++) {
    const x = Math.floor(rnd(i, 1, 8) * W);
    const y = SHORE + 3 + Math.floor(rnd(i, 2, 8) * 26);
    b.hline(x, x + 2, y, C.stone4).hline(x, x + 2, y + 1, C.stone2);
  }
  for (let i = 0; i < 24; i++) {
    const x = Math.floor(rnd(i, 3, 8) * W);
    const y = 140 + Math.floor(rnd(i, 4, 8) * 11);
    b.set(x, y, C.green3).set(x + 1, y - 1, C.green2).set(x + 2, y, C.green3);
  }
  // The pontoon: a deck on posts along the shore, a mooring post at its end.
  for (const x of [153, 184, 215, 243]) b.rect(x, 116, 3, SHORE - 116, C.wood1);
  trap(b, 107, 117, 155, 246, 150, 246, C.wood5);
  for (let x = 158; x < 246; x += 8) b.line(x, 107, x - Math.round((246 - x) / 24), 117, C.wood3);
  b.hline(155, 246, 107, C.wood6).hline(155, 246, 106, C.outline).line(154, 107, 149, 117, C.outline).vline(247, 107, 120, C.outline);
  b.rect(150, 118, 97, 3, C.wood3).hline(150, 246, 118, C.wood2).hline(149, 247, 121, C.outline).vline(149, 118, 120, C.outline);
  b.rect(243, 98, 4, 10, C.wood3).vline(243, 98, 107, C.wood5).frame(242, 97, 6, 11, C.outline).hline(243, 246, 100, C.iron2);
  // The post of the lifebuoy, at the water's edge.
  const bu = rectOf('lake.buoy');
  const px = bu.x + 10;
  b.rect(px, bu.y + 4, 3, SHORE + 2 - bu.y - 4, C.white).vline(px + 2, bu.y + 4, SHORE + 1, C.stone4).vline(px - 1, bu.y + 4, SHORE + 1, C.outline).vline(px + 3, bu.y + 4, SHORE + 1, C.outline);
  for (let y = bu.y + 30; y < SHORE; y += 12) b.rect(px, y, 3, 5, C.red);
  b.rect(px - 1, bu.y + 2, 5, 2, C.iron1).rect(px - 3, bu.y + 8, 3, 2, C.iron1).set(px - 4, bu.y + 7, C.iron1);
  shadow(b, px, px + 4, SHORE + 2, 2);
};

const lakeProps: Record<string, Prop> = {
  'lake.path': (b, r) => pathExit(b, r, 9),
  'lake.duck': (b, r) => {
    stamp(b, r, (p) => {
      nestTwigs(p);
      // The duck sits tight; something white and carved sticks out from under her feathers.
      p.rect(18, 14, 3, 4, C.white).set(19, 13, C.white).set(20, 16, C.paperShade);
      p.ellipse(11, 12, 8, 5, C.wood4).ellipse(10, 12, 5, 3, C.wood3).line(2, 9, 5, 11, C.wood3).set(2, 8, C.wood5);
      for (let y = 7; y < 18; y++) for (let x = 2; x < 20; x++) if (p.get(x, y) === C.wood4 && rnd(x, y, 26) < 0.22) p.set(x, y, C.wood2);
      p.hline(8, 11, 13, C.blue).set(12, 13, C.white);
      p.rect(16, 5, 3, 6, C.wood4).ellipse(18, 4, 3, 3, C.wood3).hline(16, 20, 3, C.wood1).set(19, 4, C.ink).set(19, 3, C.white);
      p.rect(21, 5, 4, 2, C.orange).set(24, 6, C.rust2);
    });
  },
  'lake.nest': (b, r, s) => {
    stamp(b, r, (p) => {
      nestTwigs(p);
      if (on(s, 'taken.lake.nest')) {
        // Empty: a feather is all that is left.
        p.line(9, 16, 15, 13, C.wood4).line(10, 16, 16, 13, C.cream);
      } else {
        // The white queen among the twigs.
        p.rect(11, 9, 4, 8, C.white).rect(10, 16, 6, 2, C.white).hline(10, 15, 8, C.white).set(10, 7, C.white).set(12, 7, C.white).set(13, 7, C.white).set(15, 7, C.white).rect(12, 5, 2, 2, C.white);
        p.vline(14, 9, 16, C.paperShade).set(15, 17, C.paperShade).hline(11, 14, 11, C.stone4);
        p.set(18, 5, C.white).set(18, 4, C.white).set(17, 5, C.white).set(19, 5, C.white).set(18, 6, C.white);
      }
    });
  },
  'lake.pebbles': (b, r) => {
    const stonesAt: readonly [number, number, number, number, Color][] = [
      [8, 13, 5, 2, C.stone3],
      [19, 14, 6, 3, C.stone4],
      [13, 9, 5, 2, C.stone5],
      [24, 9, 3, 2, C.stone2],
      [5, 18, 3, 1, C.stone4],
      [15, 18, 4, 2, C.stone3],
      [25, 18, 3, 1, C.stone5],
    ];
    for (const [x, y, rx, ry, c] of stonesAt) {
      blob(b, r.x + x, r.y + y, rx, ry, c);
      b.hline(r.x + x - rx + 1, r.x + x, r.y + y - ry, light(c, 0.5)).hline(r.x + x - 1, r.x + x + rx - 1, r.y + y + ry, dark(c, 0.2));
    }
    shadow(b, r.x + 4, r.x + r.w - 4, r.y + r.h - 1, 1);
  },
  'lake.tripod': (b, r) => {
    stamp(b, r, (p) => {
      // Three orange legs, planted right across the deck; the level on top, its bubble vial, its lens.
      p.line(11, 13, 2, 42, C.orange).line(12, 13, 3, 42, C.rust2).line(12, 13, 12, 43, C.orange).line(13, 13, 13, 43, C.rust2).line(13, 13, 21, 42, C.orange).line(14, 13, 22, 42, C.rust2);
      p.hline(6, 18, 28, C.iron1).rect(1, 42, 3, 1, C.iron0).rect(11, 43, 3, 1, C.iron0).rect(20, 42, 3, 1, C.iron0);
      p.rect(9, 10, 7, 3, C.iron1);
      p.rect(6, 3, 13, 7, C.yellow).hline(6, 18, 3, light(C.yellow, 0.5)).hline(6, 18, 9, C.gold1).rect(19, 5, 3, 3, C.iron1).set(21, 6, C.glass).rect(3, 5, 3, 3, C.iron0);
      p.rect(9, 0, 7, 2, C.lime).set(12, 0, C.white);
    });
  },
  'lake.case': (b, r, s) => {
    const empty = on(s, 'taken.lake.case');
    stamp(b, r, (p) => {
      if (empty) {
        // Open, the lid up, nothing left inside.
        p.rect(2, 2, 20, 8, C.iron2).rect(4, 4, 16, 5, C.iron1).hline(2, 21, 2, C.iron3);
        p.rect(2, 10, 20, 10, C.iron3).rect(4, 10, 16, 4, C.black).hline(2, 21, 19, C.iron2);
      } else {
        p.rect(2, 8, 20, 12, C.iron3).hline(2, 21, 8, C.chrome).hline(2, 21, 19, C.iron2).vline(21, 9, 19, C.iron2).hline(2, 21, 12, C.iron2);
        p.frame(8, 4, 8, 4, C.iron0).rect(5, 11, 2, 3, C.brass).rect(17, 11, 2, 3, C.brass);
        // The label of the survey report.
        p.rect(8, 14, 9, 4, C.white).hline(9, 15, 15, C.stone1).hline(9, 13, 16, C.stone1);
      }
    });
  },
  'lake.boat': (b, r, s) => {
    stamp(b, r, (p) => {
      // A pedal boat: yellow hull, two red seats, the paddle box at the back.
      trap(p, 15, 24, 3, 41, 7, 37, C.yellow);
      p.hline(3, 41, 15, light(C.yellow, 0.5)).hline(5, 39, 20, C.white).hline(7, 37, 24, C.gold1).hline(6, 38, 23, C.gold1);
      for (const x of [12, 23]) p.rect(x, 6, 8, 9, C.red).rect(x, 6, 8, 2, light(C.red, 0.35)).vline(x + 7, 8, 14, C.redDark);
      p.rect(33, 9, 7, 6, C.white).ellipse(36, 9, 3, 3, C.white).hline(34, 38, 12, C.stone4).vline(36, 7, 11, C.stone4);
      p.vline(9, 9, 14, C.iron1).hline(7, 11, 9, C.iron0);
      if (!on(s, 'e30')) {
        // Chained to the pontoon, with a big padlock.
        for (let x = 0; x <= 11; x++) p.set(x, Math.round(10 + Math.sin((x / 11) * Math.PI) * 6), x % 2 === 0 ? C.iron0 : C.iron3);
        p.rect(4, 17, 5, 5, C.brass).hline(4, 8, 17, C.brassHi).set(6, 19, C.ink).frame(5, 14, 3, 4, C.iron1);
      } else {
        // Free: the chain is coiled on the bow.
        p.hline(3, 7, 14, C.iron1).hline(4, 6, 13, C.iron3);
      }
    });
    for (let x = r.x + 5; x < r.x + 40; x += 3) b.set(x, r.y + 25, C.waterHi).set(x + 1, r.y + 26, C.water3);
  },
  'lake.buoy': (b, r) => {
    const cx = r.x + 11;
    const cy = r.y + 13;
    for (let y = -10; y <= 10; y++) {
      for (let x = -10; x <= 10; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d > 10.4 || d < 3.6) continue;
        const edge = d > 9.4 || d < 4.6;
        b.set(cx + x, cy + y, edge ? C.outline : Math.abs(x) < 3 || Math.abs(y) < 3 ? C.white : d < 6 ? light(C.red, 0.3) : C.red);
      }
    }
    b.set(cx - 5, cy - 6, C.pink).set(cx - 6, cy - 5, C.pink);
  },
};

// ---------- island ----------

// Where the water ends on the left of the island, on row y (the pedal boat lands there).
const coveEdge = (y: number): number => (y <= 116 ? 54 : Math.round(54 - ((y - 116) / 7) ** 2 * 54));

const island: Backdrop = (b) => {
  const g = 110;
  sky(b, 52, 24);
  farTrees(b, 0, W, 53, 11, 5);
  b.rect(0, 52, W, 2, mix(C.green3, C.sky3, 0.3));
  water(b, 0, 54, W, 70, 10);
  // Far away on the shore: the pontoon and the kiosk.
  b.hline(34, 62, 57, C.wood4).set(36, 58, C.wood2).set(60, 58, C.wood2).rect(78, 49, 7, 6, C.cream).rect(77, 47, 9, 2, C.teal);
  lawn(b, g, 11);
  // The cove where the pedal boat lands, and its strip of sand.
  for (let y = g; y < 124; y++) {
    const edge = coveEdge(y);
    for (let x = 0; x < edge + 7; x++) b.set(x, y, x < edge ? (rnd(x >> 1, y, 12) < 0.14 ? C.water3 : C.water2) : rnd(x, y, 13) < 0.2 ? C.ochre2 : C.ochre3);
    if (edge > 0) b.set(edge - 1, y, C.waterHi);
  }
  for (let x = 0; x < 70; x++) for (let y = 124; y < 132; y++) if (rnd(x, y, 14) < 1.1 - (y - 124) * 0.13 - x * 0.01) b.set(x, y, rnd(x, y, 13) < 0.2 ? C.ochre2 : C.ochre3);
  // The grassy edge of the island against the water, with reeds on the right.
  for (let x = 58; x < W; x += 2) if (rnd(x, 2, 15) < 0.55) b.set(x, g - 1, C.green2).set(x + 1, g - 2, C.green3);
  for (let x = 196; x < 250; x += 2) {
    const len = 5 + Math.round(rnd(x, 1, 16) * 9);
    b.line(x, g, x + Math.round((rnd(x, 2, 16) - 0.5) * 4), g - len, rnd(x, 3, 16) < 0.5 ? C.moss1 : C.green2);
  }
  // A few daisies.
  for (let i = 0; i < 14; i++) b.set(60 + Math.floor(rnd(i, 1, 17) * 250), 128 + Math.floor(rnd(i, 2, 17) * 20), i % 3 === 0 ? C.yellow : C.white);
};

const islandProps: Record<string, Prop> = {
  'island.boat': (b, r) => {
    stamp(b, r, (p) => {
      // The pedal boat, its bow on the sand.
      trap(p, 15, 24, 1, 38, 4, 34, C.yellow);
      p.hline(1, 38, 15, light(C.yellow, 0.5)).hline(3, 36, 20, C.white).hline(4, 34, 24, C.gold1).hline(3, 35, 23, C.gold1);
      for (const x of [10, 21]) p.rect(x, 6, 8, 9, C.red).rect(x, 6, 8, 2, light(C.red, 0.35)).vline(x + 7, 8, 14, C.redDark);
      p.rect(2, 9, 7, 6, C.white).ellipse(5, 9, 3, 3, C.white).hline(3, 7, 12, C.stone4).vline(5, 7, 11, C.stone4);
      p.vline(32, 9, 14, C.iron1).hline(30, 34, 9, C.iron0);
    });
    for (let x = r.x + 2; x < r.x + 30; x += 3) b.set(x, r.y + 25, C.waterHi).set(x + 1, r.y + 26, C.water3);
  },
  'island.perch': (b, r) => {
    stamp(b, r, (p) => {
      // An old standing stone with a cross slab on top, older than the park.
      p.rect(15, 16, 11, 54, C.stone3).vline(15, 16, 69, C.stone5).vline(16, 16, 69, C.stone4).rect(23, 16, 3, 54, C.stone2);
      p.rect(3, 9, 34, 7, C.stone4).hline(3, 36, 9, C.stone5).hline(3, 36, 15, C.stone2).rect(34, 10, 3, 6, C.stone2);
      p.rect(12, 64, 17, 6, C.stone3).hline(12, 28, 64, C.stone5);
      for (let y = 22; y < 62; y += 7) p.set(18 + ((y * 3) % 5), y, C.stone1).set(19 + ((y * 3) % 5), y + 1, C.stone1);
      p.rect(15, 44, 4, 6, C.moss1).rect(4, 13, 6, 2, C.moss1).set(20, 60, C.moss2).rect(22, 30, 3, 4, C.moss0);
      // Rings carved by claws, and the council of birds.
      p.frame(18, 26, 5, 5, C.stone1);
      for (const [x, c] of [[8, C.ink], [19, C.wood2], [30, C.ink]] as const) {
        p.ellipse(x, 6, 3, 2, c).ellipse(x + 2, 3, 1, 1, c).set(x + 4, 3, C.orange).set(x - 4, 5, c).set(x - 1, 7, C.white).set(x, 7, C.white);
      }
    });
    shadow(b, r.x + 12, r.x + 30, r.y + r.h - 1, 3);
  },
  'island.stone': (b, r, s) => {
    const pawnIn = on(s, 'e33');
    const done = on(s, 'e34');
    stamp(b, r, (p) => {
      // The boundary stone: a block with a slanted top.
      p.rect(6, 3, 44, 31, C.stone4).rect(6, 3, 44, 2, C.stone5).rect(47, 5, 3, 29, C.stone2).hline(6, 49, 33, C.stone2);
      p.set(6, 3, CLEAR).set(49, 3, CLEAR);
      // The carved board: five squares by five.
      const gx = 9;
      const gy = 6;
      p.rect(gx - 1, gy - 1, 27, 27, C.stone1);
      const path: readonly (readonly [number, number])[] = [[2, 3], [4, 2], [3, 0]];
      for (let j = 0; j < 5; j++) {
        for (let i = 0; i < 5; i++) {
          const pressed = done && path.some(([a, c]) => a === i && c === j);
          p.rect(gx + i * 5 + (i > 0 ? 1 : 0), gy + j * 5 + (j > 0 ? 1 : 0), i > 0 ? 4 : 5, j > 0 ? 4 : 5, pressed ? C.stone2 : (i + j) % 2 === 0 ? C.stone5 : C.stone3);
        }
      }
      // A tower in the corner square, a star in the centre one.
      p.rect(gx + 1, gy + 22, 3, 3, C.stone0).set(gx + 1, gy + 21, C.stone0).set(gx + 3, gy + 21, C.stone0);
      p.hline(gx + 11, gx + 13, gy + 12, C.stone0).vline(gx + 12, gy + 11, gy + 13, C.stone0);
      if (done) p.set(gx + 12, gy + 12, C.gold2);
      // The hole in the shape of a pawn, then the brass pawn in it (E33).
      const hole = pawnIn ? C.brass : C.black;
      p.rect(39, 9, 3, 3, hole).rect(40, 12, 1, 2, hole).rect(38, 14, 5, 2, hole);
      if (pawnIn) p.set(39, 9, C.brassHi).set(38, 14, C.brassHi).set(42, 15, C.bronze0);
      else p.set(41, 11, C.stone0);
      p.rect(37, 20, 7, 1, C.stone2).rect(37, 23, 7, 1, C.stone2);
      // Lichen, and the slab at the foot, slid aside over an empty hiding place (E34).
      p.set(8, 31, C.moss1).set(9, 32, C.moss1).rect(44, 28, 2, 3, C.moss2);
      if (done) {
        p.rect(12, 34, 30, 2, C.stone3);
        p.rect(14, 28, 24, 6, C.black).frame(13, 27, 26, 8, C.stone1).hline(15, 36, 33, C.stone0);
      }
    });
    if (done) {
      const y = r.y + r.h - 1;
      b.rect(r.x + 40, y - 2, 14, 3, C.stone3).hline(r.x + 40, r.x + 53, y - 2, C.stone5).frame(r.x + 39, y - 3, 16, 5, C.outline);
    }
    shadow(b, r.x + 6, r.x + r.w - 6, r.y + r.h - 1, 3);
  },
  'island.heron': (b, r) => {
    const grey = mix(C.blueLight, C.stone3, 0.55);
    stamp(b, r, (p) => {
      // Long legs, a grey body, an S of a neck, a dagger of a beak.
      p.vline(8, 37, 53, C.ochre0).vline(14, 37, 53, C.ochre0).hline(6, 9, 54, C.ochre0).hline(13, 17, 54, C.ochre0).set(8, 45, C.ochre1).set(14, 44, C.ochre1);
      p.ellipse(11, 30, 6, 8, grey).ellipse(9, 31, 4, 6, dark(grey, 0.25)).line(5, 34, 3, 40, dark(grey, 0.4)).line(6, 35, 4, 41, dark(grey, 0.4));
      p.ellipse(13, 26, 3, 3, C.white);
      p.line(14, 24, 16, 19, C.white).line(15, 24, 17, 19, C.white).line(16, 18, 13, 14, C.white).line(17, 18, 14, 14, C.white).line(13, 13, 15, 9, C.white).line(14, 13, 16, 9, C.white);
      p.line(16, 22, 16, 20, C.ink);
      p.ellipse(16, 7, 3, 2, C.white).hline(12, 16, 5, C.ink).set(11, 6, C.ink).set(10, 7, C.ink).set(17, 7, C.ink);
      p.hline(19, 24, 7, C.yellow).hline(19, 22, 8, C.orange);
    });
    shadow(b, r.x + 6, r.x + 18, r.y + r.h - 1, 2);
  },
  'island.willow': (b, r) => {
    stamp(b, r, (p) => {
      // A leaning trunk, a round head, and long strands down to the water.
      for (let y = 26; y < 90; y++) {
        const t = (y - 26) / 63;
        const x = Math.round(22 + t * 9 + Math.sin(t * 3) * 2);
        const w = 4 + Math.round(t * 3);
        p.hline(x, x + w, y, C.wood2).set(x, y, C.wood4).set(x + 1, y, C.wood3).set(x + w, y, C.wood1);
        if (y % 9 === 0) p.set(x + 3, y, C.wood0);
      }
      p.line(24, 34, 12, 22, C.wood2).line(27, 32, 38, 20, C.wood2);
      p.ellipse(24, 17, 23, 15, C.green2).ellipse(18, 12, 14, 8, C.green3).ellipse(34, 20, 9, 7, C.green1);
      for (let x = 1; x < 49; x += 2) {
        const dx = (x - 24) / 24;
        const top = Math.round(17 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 13);
        const len = 22 + Math.round(rnd(x, 1, 31) * 30 * (0.5 + Math.abs(dx) * 0.5));
        const c = [C.green3, C.moss2, C.green2, C.green4][Math.floor(rnd(x, 2, 31) * 4)];
        if (Math.abs(x - 28) < 5 && rnd(x, 3, 31) < 0.6) continue;
        p.vline(x, top - 4, Math.min(88, top + len), c);
        if (rnd(x, 4, 31) < 0.5) p.set(x + 1, top + Math.round(len / 2), C.green1);
      }
    });
    shadow(b, r.x + 28, r.x + 44, r.y + r.h - 1, 3);
  },
};

// ---------- bellevue: the square with a view ----------

const bellevue: Backdrop = (b) => {
  const g = 116;
  sky(b, g, 25);
  // Beyond the balustrade: the plain, the tops of the trees below.
  const far = mix(C.green3, C.sky3, 0.5);
  b.rect(228, 62, W - 228, 40, far);
  speckle(b, 228, 63, W - 228, 38, mix(C.green2, C.sky3, 0.5), 0.1, 3);
  b.hline(228, W - 1, 61, mix(C.blue, C.sky3, 0.6)).hline(228, W - 1, 60, mix(C.blueLight, C.sky3, 0.5));
  bush(b, 228, W, 104, 14, 9);
  // On the left: big trees and a clipped hedge behind the bench.
  tree(b, 14, 104, 20, 44, 6);
  tree(b, 52, 100, 13, 34, 7);
  bush(b, -4, 66, g, 16, 4);
  // The trunk of the lime tree.
  const li = rectOf('bellevue.lime');
  const tx = li.x + 27;
  b.rect(tx, li.y + li.h, 6, g - li.y - li.h + 1, C.wood2).vline(tx, li.y + li.h, g, C.wood4).vline(tx + 1, li.y + li.h, g, C.wood3).vline(tx + 5, li.y + li.h, g, C.wood1);
  b.vline(tx - 1, li.y + li.h, g, C.outline).vline(tx + 6, li.y + li.h, g, C.outline);
  b.line(tx - 1, g - 3, tx - 4, g + 1, C.wood2).line(tx + 6, g - 3, tx + 9, g + 1, C.wood2);
  // The gardener's hut: planks, a felt roof; the window is the hotspot.
  const h = rectOf('bellevue.hut');
  const x0 = h.x - 5;
  const w = h.w + 10;
  b.rect(x0, h.y, w, g - h.y, C.wood4);
  for (let x = x0 + 4; x < x0 + w; x += 5) b.vline(x, h.y, g - 1, C.wood3);
  b.vline(x0 + 1, h.y, g - 1, C.wood5).rect(x0, g - 4, w, 4, C.wood2).frame(x0, h.y, w, g - h.y + 1, C.outline);
  trap(b, h.y - 14, h.y - 1, x0 + 14, x0 + w - 15, x0 - 4, x0 + w + 3, C.iron1);
  b.line(x0 + 14, h.y - 15, x0 - 5, h.y - 1, C.outline).line(x0 + w - 15, h.y - 15, x0 + w + 4, h.y - 1, C.outline).hline(x0 + 14, x0 + w - 15, h.y - 15, C.outline).hline(x0 - 5, x0 + w + 4, h.y, C.outline);
  b.line(x0 + 14, h.y - 14, x0 - 3, h.y - 2, C.iron2);
  for (let y = h.y - 10; y < h.y - 1; y += 4) b.hline(x0 + 10 - (y - h.y + 14), x0 + w - 11 + (y - h.y + 14), y, C.iron0);
  // Flower pots and a watering can at its foot.
  b.rect(x0 + 4, g - 9, 6, 6, C.roof1).rect(x0 + 3, g - 10, 8, 2, C.roof2).frame(x0 + 2, g - 11, 10, 9, C.outline).set(x0 + 6, g - 12, C.green3).set(x0 + 7, g - 13, C.red);
  b.rect(x0 + 16, g - 10, 8, 8, C.iron3).frame(x0 + 15, g - 11, 10, 10, C.outline).line(x0 + 25, g - 6, x0 + 29, g - 10, C.iron2).rect(x0 + 18, g - 13, 4, 2, C.iron2);
  // The balustrade of the viewpoint.
  b.rect(232, 100, W - 232, 16, C.stone4).hline(232, W - 1, 100, C.stone5).hline(232, W - 1, 99, C.outline).vline(232, 100, g - 1, C.outline);
  for (let x = 236; x < W; x += 12) b.rect(x, 104, 6, 10, C.stone2).rect(x + 1, 105, 4, 8, C.stone3);
  b.hline(232, W - 1, 114, C.stone2);
  gravel(b, g, C.pave2, 7);
  // A strip of lawn at the foot of the hedge.
  for (let y = g; y < g + 5; y++) for (let x = 0; x < 180 - (y - g) * 6; x++) if (rnd(x, y, 5) < 0.92 - (y - g) * 0.12) b.set(x, y, rnd(x, y, 6) < 0.2 ? C.green4 : C.green3);
  shadow(b, x0 + 2, x0 + w, g + 1, 2);
};

const bellevueProps: Record<string, Prop> = {
  'bellevue.bench': (b, r) => {
    bench(b, r, C.green2);
    // A carved heart, crossed out.
    const x = r.x + 18;
    const y = r.y + 5;
    b.set(x, y, C.cream).set(x + 2, y, C.cream).hline(x - 1, x + 3, y + 1, C.cream).hline(x, x + 2, y + 2, C.cream).set(x + 1, y + 3, C.cream).line(x - 2, y + 3, x + 4, y - 1, C.green0);
  },
  'bellevue.lamp': (b, r, s) => {
    stamp(b, r, (p) => {
      // Cast-iron post and lantern.
      p.rect(11, 34, 4, 62, C.iron1).vline(11, 34, 95, C.iron2).vline(14, 34, 95, C.iron0);
      p.rect(8, 96, 10, 7, C.iron1).hline(8, 17, 96, C.iron2).rect(9, 60, 8, 2, C.iron0).rect(9, 32, 8, 2, C.iron0);
      trap(p, 18, 31, 7, 18, 9, 16, C.cream);
      p.vline(13, 18, 31, C.iron1).line(7, 18, 9, 31, C.iron0).line(18, 18, 16, 31, C.iron0).set(10, 22, C.white).set(10, 23, C.white);
      trap(p, 14, 17, 10, 15, 5, 20, C.iron1);
      // The magpie's nest on top.
      p.ellipse(13, 10, 10, 4, C.wood3).ellipse(13, 9, 7, 2, C.wood1);
      for (let i = 0; i < 10; i++) {
        const x = 3 + Math.floor(rnd(i, 1, 41) * 19);
        p.line(x, 12 - (i % 3), x + 3, 9 - (i % 3), i % 2 === 0 ? C.wood5 : C.sepia2);
      }
      p.set(1, 9, C.wood5).set(25, 8, C.wood5).set(5, 5, C.wood4).set(21, 5, C.wood4);
      if (!on(s, 'got_keys')) {
        // Something shines in it: a bunch of keys.
        p.rect(14, 7, 3, 3, C.brassHi).set(17, 9, C.brass).set(18, 10, C.brass).set(15, 8, C.wood1).set(12, 8, C.brass);
        p.set(17, 4, C.white).set(17, 3, C.white).set(17, 5, C.white).set(16, 4, C.white).set(18, 4, C.white).set(20, 2, C.white);
      }
    });
    shadow(b, r.x + 8, r.x + 18, r.y + r.h - 1, 2);
  },
  'bellevue.lime': (b, r, s) => {
    stamp(b, r, (p) => {
      p.rect(27, 52, 6, 28, C.wood2).vline(27, 52, 79, C.wood4).vline(28, 52, 79, C.wood3).vline(32, 52, 79, C.wood1);
      p.line(29, 60, 16, 50, C.wood2).line(31, 58, 44, 48, C.wood2);
      p.ellipse(30, 30, 29, 27, C.green2).ellipse(14, 44, 12, 9, C.green2).ellipse(46, 44, 12, 9, C.green2);
      p.ellipse(22, 20, 17, 12, C.green3).ellipse(42, 34, 10, 8, C.green1).ellipse(12, 40, 6, 4, C.green3).ellipse(22, 14, 8, 5, C.green4);
      for (let y = 0; y < 60; y++) {
        for (let x = 0; x < r.w; x++) {
          const c = p.get(x, y);
          if (c === CLEAR || c === C.wood2) continue;
          const n = rnd(x, y, 43);
          // In bloom: pale yellow clusters all over.
          if (n < 0.05) p.set(x, y, C.lamp).set(x + 1, y, C.yellow);
          else if (n < 0.1) p.set(x, y, C.green1);
        }
      }
      if (!on(s, 'taken.bellevue.lime')) {
        // A low branch heavy with blossom, within reach.
        for (const [x, y] of [[8, 50], [12, 53], [16, 51], [10, 56], [15, 56]] as const) p.ellipse(x, y, 2, 2, C.lamp).set(x, y, C.yellow).set(x + 1, y - 1, C.white);
        p.line(6, 47, 17, 49, C.green1).ellipse(5, 52, 2, 1, C.green3).ellipse(19, 54, 2, 1, C.green2).set(13, 58, C.green3);
      }
    });
  },
  'bellevue.hut': (b, r) => {
    // The window, left ajar: the pane swings out on the right. At the back, on a shelf: a tin box.
    const x = r.x + 5;
    const y = r.y + 7;
    b.rect(x, y, 24, 22, C.white).frame(x, y, 24, 22, C.outline);
    b.rect(x + 2, y + 2, 20, 18, C.wood0);
    b.hline(x + 2, x + 21, y + 13, C.wood2).rect(x + 5, y + 8, 8, 5, C.iron3).hline(x + 5, x + 12, y + 8, C.chrome).hline(x + 5, x + 12, y + 10, C.iron2).set(x + 9, y + 11, C.iron1);
    b.rect(x + 16, y + 9, 3, 4, C.roof1).set(x + 17, y + 8, C.green3).line(x + 3, y + 19, x + 6, y + 15, C.wood3);
    b.rect(x + 2, y + 2, 9, 18, mix(C.glass, C.wood0, 0.55)).line(x + 3, y + 10, x + 7, y + 3, C.glass).vline(x + 11, y + 2, y + 19, C.white);
    trap(b, y + 1, y + 21, x + 23, x + 28, x + 23, x + 28, C.glass);
    b.line(x + 28, y, x + 28, y + 22, C.white).line(x + 23, y + 1, x + 28, y, C.white).line(x + 23, y + 21, x + 28, y + 22, C.white).line(x + 24, y + 16, x + 27, y + 5, C.glassHi).vline(x + 29, y, y + 22, C.outline);
    b.rect(x - 1, y + 22, 26, 2, C.wood5).hline(x - 1, x + 24, y + 24, C.outline);
  },
  'bellevue.rake': (b, r) => {
    stamp(b, r, (p) => {
      // Leaning against the hut, teeth up.
      p.line(5, 5, 14, 48, C.wood5).line(6, 5, 15, 48, C.wood3);
      p.rect(0, 2, 13, 3, C.iron2).hline(0, 12, 2, C.iron3);
      for (let x = 0; x < 13; x += 2) p.vline(x, 5, 8, C.iron1);
    });
    shadow(b, r.x + 10, r.x + 18, r.y + r.h - 1, 2);
  },
  'bellevue.view': (b, r) => {
    // The roofs of Bruguières, the bell wall of the church and, far away, the lake.
    const y = r.y + 29;
    const fade = (c: Color) => mix(c, C.sky3, 0.35);
    b.rect(r.x, y - 3, r.w, 3, fade(C.water2)).hline(r.x + 6, r.x + 20, y - 2, fade(C.waterHi)).hline(r.x + 26, r.x + 38, y - 3, fade(C.waterHi));
    for (let x = r.x; x < r.x + r.w; x += 5) b.ellipse(x + 2, y - 3, 3, 2, fade(C.green2));
    b.rect(r.x, y, r.w, 11, fade(C.green3));
    const house = (x: number, w: number, h: number, wall: Color) => {
      b.rect(x, y + 8 - h, w, h, fade(wall)).rect(x - 1, y + 6 - h, w + 2, 2, fade(C.roof1)).hline(x - 1, x + w, y + 6 - h, fade(C.roof2));
      b.set(x + 2, y + 10 - h, fade(C.glassDark)).vline(x + w - 1, y + 8 - h, y + 7, fade(dark(wall, 0.2)));
    };
    house(r.x + 2, 8, 6, C.ochre2);
    house(r.x + 30, 9, 7, C.ochre3);
    house(r.x + 12, 7, 5, C.brick3);
    b.rect(r.x + 21, y - 6, 7, 14, fade(C.brick2)).rect(r.x + 23, y - 8, 3, 2, fade(C.brick2)).set(r.x + 22, y - 3, C.sky2).set(r.x + 24, y - 3, C.sky2).set(r.x + 26, y - 3, C.sky2).vline(r.x + 24, y - 11, y - 9, fade(C.iron0));
    house(r.x + 38, 6, 5, C.ochre1);
    for (let x = r.x + 1; x < r.x + r.w; x += 7) b.ellipse(x, y + 9, 3, 2, fade(C.green2));
    ring(b, r.x + 36, r.y + 8, 1, C.ink);
    b.set(r.x + 34, r.y + 7, C.ink).set(r.x + 38, r.y + 7, C.ink);
  },
  'bellevue.glove': (b, r) => {
    stamp(b, r, (p) => {
      // A lonely woollen glove, striped at the cuff.
      p.rect(7, 9, 9, 8, C.red).rect(7, 4, 2, 5, C.red).rect(10, 3, 2, 6, C.red).rect(13, 4, 2, 5, C.red).rect(4, 10, 3, 3, C.red).set(5, 9, C.red);
      p.rect(8, 17, 7, 3, C.white).hline(8, 14, 18, C.blue);
      p.vline(15, 9, 16, C.redDark).set(8, 5, C.pink).set(11, 4, C.pink).set(8, 10, C.pink);
    });
    shadow(b, r.x + 6, r.x + 16, r.y + r.h - 2, 2);
  },
};

export const OUTDOOR2_BACKDROPS: Partial<Record<PlaceId, Backdrop>> = { park, chess, lake, island, bellevue, ...OUTDOOR3_BACKDROPS };

export const OUTDOOR2_PROPS: Record<string, Prop> = { ...parkProps, ...chessProps, ...lakeProps, ...islandProps, ...bellevueProps, ...OUTDOOR3_PROPS };
