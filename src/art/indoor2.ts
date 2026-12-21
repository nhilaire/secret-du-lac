// The indoor places of chapters 3 and 4: the gym, the dojo, the dressing room of the village hall and the hall on
// the evening of the vote (here), the gallery under the wash-house, the door of the guardians and the chamber
// (indoor3.ts). Same rooms as in chapter 1: seen from the front, a slanted left wall that carries the way out.
import { BELTS } from '../game/data/story';
import { PlaceId } from '../game/types';
import { glyph, UNDER_BACKDROPS, UNDER_PROPS } from './indoor3';
import { Backdrop, box, dark, light, mix, on, pavement, planks, Prop, rectOf, ring, rnd, room, scribble, SH, shadow, SIDE, sideDoor, stamp, trap, W, windowPane } from './kit';
import { C } from './palette';
import { CLEAR, Color, PixelBuffer } from './pixels';

// Where the back wall meets the floor in each room.
const FLOOR = { gym: 112, dojo: 112, backroom: 112, hall: 114 } as const;

// ---------- gym: the sports hall ----------

// A basketball of radius 4.
function basketball(p: PixelBuffer, cx: number, cy: number) {
  p.ellipse(cx, cy, 4, 4, C.orange).hline(cx - 4, cx + 4, cy, C.rust0).vline(cx, cy - 4, cy + 4, C.rust0);
  p.set(cx - 2, cy - 3, C.dusk4).set(cx - 3, cy - 2, C.dusk4).set(cx - 2, cy - 2, C.dusk4).set(cx + 2, cy + 3, C.fire0).set(cx + 3, cy + 2, C.fire0);
}

const gym: Backdrop = (b, s) => {
  const f = FLOOR.gym;
  planks(b, f, C.wood6, C.wood5, 11);
  // The court: the painted lane under the hoop, the base line and the long arc.
  trap(b, f + 1, f + 10, 173, 207, 161, 219, mix(C.wood6, C.blueLight, 0.6));
  b.hline(161, 219, f + 10, C.white).line(173, f + 1, 161, f + 10, C.white).line(207, f + 1, 219, f + 10, C.white).hline(0, W - 1, f + 1, C.white);
  for (let i = 0; i <= 400; i++) {
    const a = (Math.PI * i) / 400;
    const x = 190 + Math.round(Math.cos(a) * 152);
    const y = f + 2 + Math.round(Math.sin(a) * 41);
    if (y < SH) b.set(x, y, C.white).set(x + 1, y, C.white);
  }
  room(b, { wall: C.wallCream, floorY: f, left: true, skirting: C.wood4, seed: 11 });
  // A painted band on the lower wall, high windows above.
  b.rect(SIDE + 1, 88, W - SIDE - 1, f - 92, C.wallBlue).hline(SIDE + 1, W - 1, 87, C.wallBlueDark).hline(SIDE + 1, W - 1, 88, light(C.wallBlue, 0.4));
  for (const x of [58, 120, 228]) windowPane(b, { x, y: 7, w: 34, h: 17 }, C.white);
  // The conduit that feeds the electric cabinet.
  const elec = rectOf('gym.elecCabinet');
  b.rect(elec.x + 13, 4, 3, elec.y - 2, C.iron3).vline(elec.x + 12, 4, elec.y + 1, C.outline).vline(elec.x + 16, 4, elec.y + 1, C.outline).rect(elec.x + 11, 28, 7, 2, C.iron2);
  // Wall bars on the right, a bench under them.
  for (let y = 30; y < 94; y += 6) b.rect(278, y, 36, 2, C.wood6).hline(278, 313, y + 2, C.wood3);
  for (const x of [276, 294, 312]) b.rect(x, 26, 3, 70, C.wood5).vline(x, 26, 95, C.wood6).frame(x - 1, 25, 5, 72, C.outline);
  b.rect(272, 109, 44, 3, C.wood5).hline(272, 315, 109, C.wood6).frame(271, 108, 46, 5, C.outline);
  for (const x of [275, 310]) b.rect(x, 113, 3, 7, C.wood3).frame(x - 1, 112, 5, 9, C.outline);
  shadow(b, 274, 314, 121, 2);
  if (on(s, 'e38')) {
    // The ball that went through the net has rolled to the foot of the wall.
    stamp(b, { x: 205, y: 109, w: 11, h: 11 }, (p) => basketball(p, 5, 5));
    shadow(b, 207, 213, 120, 2);
  }
};

// A mark painted on the floor, flattened by the perspective: two strokes thick, no outline.
function floorMark(shape: 'triangle' | 'square' | 'circle', c: Color): Prop {
  return (b, r) => {
    const cx = r.x + 12;
    const cy = r.y + 11;
    const hi = light(c, 0.35);
    if (shape === 'triangle') {
      for (const d of [0, 1, 2]) b.line(cx, cy - 6 + d, cx - 10 + d * 2, cy + 6, d === 0 ? hi : c).line(cx, cy - 6 + d, cx + 10 - d * 2, cy + 6, c);
      b.hline(cx - 10, cx + 10, cy + 6, c).hline(cx - 9, cx + 9, cy + 5, c);
    } else if (shape === 'square') {
      for (const d of [0, 1, 2]) b.line(cx - 7 + d, cy - 6, cx - 10 + d, cy + 6, d === 0 ? hi : c).line(cx + 7 - d, cy - 6, cx + 10 - d, cy + 6, c);
      b.hline(cx - 7, cx + 7, cy - 6, hi).hline(cx - 7, cx + 7, cy - 5, c).hline(cx - 10, cx + 10, cy + 6, c).hline(cx - 10, cx + 10, cy + 5, c);
    } else {
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        for (const k of [0, 1, 2]) b.set(cx + Math.round(Math.cos(a) * (10 - k)), cy + Math.round(Math.sin(a) * (6 - k * 0.7)), k === 0 && Math.sin(a) < -0.3 ? hi : c);
      }
    }
  };
}

const gymProps: Record<string, Prop> = {
  'gym.door': (b, r) => sideDoor(b, r, FLOOR.gym, { color: C.green2, frame: C.white, glass: true }),
  'gym.elecCabinet': (b, r, s) => {
    const x = r.x + 5;
    const w = r.w - 7;
    box(b, x, r.y + 2, w, r.h - 5, C.iron3);
    if (on(s, 'elec_open')) {
      // Rows of spare fuses; one is missing. The door hangs open on its hinges.
      b.rect(x + 2, r.y + 4, w - 4, r.h - 9, C.iron0);
      for (let j = 0; j < 4; j++) {
        b.hline(x + 2, x + w - 3, r.y + 11 + j * 8, C.iron1);
        for (let i = 0; i < 4; i++) {
          const fx = x + 3 + i * 4;
          const fy = r.y + 5 + j * 8;
          if (j === 1 && i === 2) b.set(fx, fy + 5, C.brass).set(fx + 2, fy + 5, C.brass);
          else b.rect(fx, fy, 3, 6, C.white).hline(fx, fx + 2, fy, C.brass).hline(fx, fx + 2, fy + 5, C.brass).set(fx + 1, fy + 3, C.red);
        }
      }
      box(b, r.x, r.y + 1, 5, r.h - 3, C.iron2);
      b.set(r.x + 2, r.y + 20, C.iron0);
    } else {
      // Shut: the yellow warning triangle, a white label, the lock.
      b.frame(x + 2, r.y + 4, w - 4, r.h - 9, C.iron2);
      const cx = x + Math.floor(w / 2);
      for (let k = 0; k <= 8; k++) b.hline(cx - k, cx + k, r.y + 8 + k, C.yellow);
      b.line(cx, r.y + 7, cx - 9, r.y + 16, C.ink).line(cx, r.y + 7, cx + 9, r.y + 16, C.ink).hline(cx - 9, cx + 9, r.y + 17, C.ink);
      b.line(cx + 1, r.y + 10, cx - 1, r.y + 13, C.ink).line(cx - 1, r.y + 13, cx + 1, r.y + 13, C.ink).line(cx + 1, r.y + 13, cx - 1, r.y + 16, C.ink);
      b.rect(x + 4, r.y + 23, 9, 5, C.white).hline(x + 5, x + 10, r.y + 25, C.stone2);
      b.rect(x + w - 5, r.y + 22, 2, 6, C.iron0).set(x + w - 5, r.y + 22, C.chrome);
      b.rect(x + 1, r.y + 8, 1, 3, C.iron1).rect(x + 1, r.y + 26, 1, 3, C.iron1);
    }
  },
  'gym.whiteboard': (b, r) => {
    // Wiped perfectly clean: just the ghost of the sponge, a marker and the eraser on the tray.
    box(b, r.x, r.y, r.w, r.h - 3, C.chrome);
    b.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 7, C.white).frame(r.x + 1, r.y + 1, r.w - 2, r.h - 5, C.iron2);
    for (const [x, y, len] of [[6, 8, 10], [9, 12, 12], [20, 16, 9], [24, 9, 8]] as const) b.line(r.x + x, r.y + y + 4, r.x + x + len, r.y + y, C.stone5);
    b.set(r.x + 5, r.y + 4, C.red).set(r.x + r.w - 6, r.y + 4, C.blue);
    b.rect(r.x + 3, r.y + r.h - 3, r.w - 6, 2, C.iron3).hline(r.x + 3, r.x + r.w - 4, r.y + r.h - 1, C.outline);
    b.rect(r.x + 8, r.y + r.h - 5, 7, 2, C.red).set(r.x + 8, r.y + r.h - 5, C.ink).rect(r.x + 24, r.y + r.h - 6, 7, 3, C.blueDark).hline(r.x + 24, r.x + 30, r.y + r.h - 4, C.white);
  },
  'gym.balls': (b, r, s) => {
    stamp(b, r, (p) => {
      // A wire cart on wheels, full of basketballs (one fewer once Nico has helped himself).
      for (const x of [8, 18, 28]) basketball(p, x, 14);
      basketball(p, 13, 7);
      if (!on(s, 'taken.gym.balls')) basketball(p, 23, 7);
      p.hline(2, 33, 11, C.iron3).hline(2, 33, 20, C.iron2).hline(3, 32, 16, C.iron2);
      for (let x = 2; x <= 33; x += 5) p.vline(x, 11, 20, C.iron3);
      p.vline(2, 9, 20, C.chrome).vline(33, 9, 20, C.iron2);
      p.vline(5, 21, 23, C.iron2).vline(30, 21, 23, C.iron2).rect(4, 23, 3, 2, C.ink).rect(29, 23, 3, 2, C.ink);
    });
    shadow(b, r.x + 4, r.x + r.w - 2, r.y + r.h - 1, 2);
  },
  'gym.hoop': (b, r, s) => {
    const cx = r.x + 22;
    // The backboard and its bracket.
    box(b, r.x + 3, r.y, 38, 26, C.white);
    b.frame(r.x + 5, r.y + 2, 34, 22, C.red).frame(r.x + 15, r.y + 10, 14, 11, C.red);
    // The net, with something caught in it until the right shot (E38).
    for (let y = r.y + 27; y <= r.y + 38; y++) {
      const half = 9 - Math.round((y - r.y - 27) * 0.4);
      for (let x = cx - half; x <= cx + half; x++) {
        const cross = (x - cx + y) % 4 === 0 || (x - cx - y) % 4 === 0;
        b.set(x, y, x === cx - half || x === cx + half || cross ? C.white : dark(C.wallCream, 0.38));
      }
      b.set(cx - half - 1, y, C.outline).set(cx + half + 1, y, C.outline);
    }
    b.hline(cx - 5, cx + 5, r.y + 39, C.outline);
    if (!on(s, 'e38')) {
      stamp(b, { x: cx - 4, y: r.y + 28, w: 8, h: 11 }, (p) => {
        p.rect(2, 1, 4, 4, C.brassHi).rect(3, 2, 2, 2, C.bronze0).vline(3, 5, 9, C.brass).vline(4, 5, 9, C.brassHi).set(5, 7, C.brass).set(5, 9, C.brass);
      });
    }
    // The rim.
    b.ellipse(cx, r.y + 26, 11, 2, C.outline).ellipse(cx, r.y + 26, 10, 1, C.orange).hline(cx - 7, cx + 7, r.y + 26, C.fire0).hline(cx - 6, cx + 6, r.y + 25, C.dusk4);
    b.rect(cx - 2, r.y + 22, 5, 3, C.orange).frame(cx - 3, r.y + 21, 7, 4, C.outline);
  },
  'gym.markTriangle': floorMark('triangle', C.green2),
  'gym.markSquare': floorMark('square', C.red),
  'gym.markCircle': floorMark('circle', C.blue),
  'gym.trophies': (b, r, s) => {
    const open = on(s, 'trophies_open');
    const clean = on(s, 'e39');
    box(b, r.x, r.y, r.w, r.h, C.wood3);
    // The lower cupboard.
    b.frame(r.x + 3, r.y + 48, 18, 9, C.wood1).frame(r.x + 23, r.y + 48, 18, 9, C.wood1).rect(r.x + 18, r.y + 52, 2, 2, C.brass).rect(r.x + 24, r.y + 52, 2, 2, C.brass);
    // The showcase.
    const gx = r.x + 3;
    const gy = r.y + 3;
    b.rect(gx, gy, 38, 43, C.wood0).frame(gx - 1, gy - 1, 40, 45, C.outline);
    for (const x of [gx, gx + 27]) b.rect(x, gy + 21, 11, 2, C.wood4).hline(x, x + 10, gy + 21, C.wood6);
    b.rect(gx, gy + 41, 38, 2, C.wood4);
    // Small cups and a medal, silver and bronze.
    const cup = (x: number, y: number, c: Color, hi: Color) => {
      b.rect(x, y, 7, 5, c).hline(x, x + 6, y, hi).vline(x, y, y + 4, hi).rect(x + 2, y + 5, 3, 3, c).rect(x + 1, y + 8, 5, 2, c).set(x - 1, y + 1, c).set(x + 7, y + 1, c).set(x - 1, y + 2, c).set(x + 7, y + 2, c);
    };
    cup(gx + 2, gy + 10, C.iron3, C.chrome);
    cup(gx + 29, gy + 10, C.bronze1, C.bronze2);
    cup(gx + 29, gy + 30, C.iron3, C.chrome);
    b.vline(gx + 5, gy + 25, gy + 31, C.blue).vline(gx + 6, gy + 25, gy + 31, C.red).ellipse(gx + 5, gy + 35, 3, 3, C.gold1).set(gx + 4, gy + 34, C.gold3);
    // The enormous golden Pognon cup in the middle.
    const cx = gx + 19;
    for (let y = 0; y < 14; y++) {
      const half = 7 - Math.round((y * y) / 39);
      b.hline(cx - half, cx + half, gy + 7 + y, C.gold2).set(cx - half, gy + 7 + y, C.gold3).set(cx - half + 1, gy + 7 + y, C.gold3).set(cx + half, gy + 7 + y, C.gold1);
    }
    b.hline(cx - 8, cx + 8, gy + 6, C.gold3).hline(cx - 7, cx + 7, gy + 5, C.gold1);
    for (const d of [-1, 1]) b.vline(cx + d * 10, gy + 8, gy + 13, C.gold1).set(cx + d * 9, gy + 7, C.gold1).set(cx + d * 8, gy + 7, C.gold1).set(cx + d * 9, gy + 14, C.gold1).set(cx + d * 8, gy + 15, C.gold1);
    b.rect(cx - 1, gy + 21, 3, 8, C.gold2).vline(cx - 1, gy + 21, gy + 28, C.gold3).rect(cx - 5, gy + 29, 11, 3, C.gold1).hline(cx - 5, cx + 5, gy + 29, C.gold3).rect(cx - 7, gy + 32, 15, 9, C.purple1).hline(cx - 7, cx + 7, gy + 32, C.purple3);
    b.rect(cx - 4, gy + 35, 9, 3, C.gold2);
    if (clean) {
      // The sticker is off: the engraving underneath, four notches, catches the light.
      for (let k = 0; k < 4; k++) b.vline(cx - 4 + k * 3, gy + 10, gy + 14, C.gold0);
      b.hline(cx - 5, cx + 6, gy + 16, C.gold0).set(cx + 5, gy + 8, C.white).set(cx + 6, gy + 9, C.white).set(cx + 5, gy + 10, C.white).set(cx + 4, gy + 9, C.white);
    } else {
      // The "official sponsor" sticker: purple, with a gold disc.
      b.rect(cx - 5, gy + 9, 11, 8, C.purple2).frame(cx - 5, gy + 9, 11, 8, C.purple0).ellipse(cx, gy + 13, 2, 2, C.gold3).set(cx, gy + 13, C.gold1);
    }
    if (open) {
      // The glass door stands open, swung to the right.
      b.rect(r.x + r.w - 6, r.y + 1, 5, 47, C.glass).vline(r.x + r.w - 5, r.y + 3, r.y + 45, C.glassHi).frame(r.x + r.w - 7, r.y, 7, 49, C.outline);
      b.rect(gx, gy + 43, 38, 1, C.black);
    } else {
      // Locked behind its glass: reflections, the middle bar and the little lock.
      for (const [x, len] of [[4, 14], [9, 9], [25, 16], [31, 8]] as const) b.line(gx + x, gy + 3 + len, gx + x + Math.round(len * 0.6), gy + 3, C.glassHi);
      b.vline(gx + 19, gy, gy + 4, C.wood3).vline(gx + 19, gy + 42, gy + 43, C.wood3);
      b.rect(gx + 17, gy + 43, 5, 4, C.brass).set(gx + 19, gy + 45, C.ink).frame(gx + 16, gy + 42, 7, 6, C.outline);
    }
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h, 2);
  },
  'gym.resin': (b, r) => {
    stamp(b, { x: r.x + 5, y: r.y, w: 12, h: 11 }, (p) => {
      // A small white pot with a green lid and an amber drop on its label, left on the bench.
      p.rect(1, 1, 10, 3, C.teal).hline(1, 10, 1, C.water3).hline(1, 10, 3, C.tealDark);
      p.rect(2, 4, 8, 6, C.white).vline(9, 4, 9, C.paperShade).ellipse(5, 7, 2, 1, C.fire1).set(5, 6, C.fire1).set(4, 7, C.fire2);
    });
  },
};

// ---------- dojo ----------

type Belt = (typeof BELTS)[number];

// The six signs of the grades, 7 by 7.
const BELT_SIGNS: Record<Belt, readonly string[]> = {
  wave: ['.......', '.XX..X.', 'X..XX..', '.......', '.XX..X.', 'X..XX..', '.......'],
  leaf: ['....XX.', '..XXXX.', '.XXXXX.', '.XXXX..', '.XXX...', '.X.....', 'X......'],
  sun: ['X..X..X', '.X...X.', '..XXX..', 'X.XXX.X', '..XXX..', '.X...X.', 'X..X..X'],
  moon: ['..XXX..', '.XX....', 'XX.....', 'XX.....', 'XX.....', '.XX....', '..XXX..'],
  mountain: ['.......', '...X...', '..XXX..', '..XXX..', '.XXXXX.', '.XXXXX.', 'XXXXXXX'],
  crane: ['XXX....', '..X....', '..X....', '..XXXX.', '..XXX..', '..X.X..', '..X.X..'],
};
// The colour of each belt goes with its sign, not with its grade.
export const BELT_COLORS: Record<Belt, Color> = { wave: C.blue, leaf: C.green3, sun: C.yellow, moon: C.white, mountain: C.wood3, crane: C.red };
// How the belts hang before anybody greets them in order.
const BELTS_MIXED: readonly Belt[] = ['sun', 'crane', 'wave', 'mountain', 'leaf', 'moon'];

const dojo: Backdrop = (b) => {
  const f = FLOOR.dojo;
  planks(b, f, C.wood5, C.wood3, 13);
  // Straw mats cover the floor from a step in front of the wall.
  pavement(b, f + 5, C.soap, C.soapShade, 13);
  b.hline(0, W - 1, f + 5, C.moss0);
  room(b, { wall: C.wallCream, floorY: f, left: true, skirting: C.wood2, seed: 13 });
  // Dark timber: a rail under the ceiling and two posts.
  b.rect(SIDE + 1, 19, W - SIDE - 1, 4, C.wood2).hline(SIDE + 1, W - 1, 19, C.wood4).hline(SIDE + 1, W - 1, 23, C.outline).hline(SIDE + 1, W - 1, 18, C.outline);
  for (const x of [178, 256]) b.rect(x, 4, 5, f - 8, C.wood2).vline(x, 4, f - 5, C.wood4).vline(x + 5, 4, f - 5, C.outline).vline(x - 1, 4, f - 5, C.outline);
  // A paper screen on the right, the shadow of bamboo behind it.
  box(b, 264, 28, 46, 48, C.wood2);
  b.rect(266, 30, 42, 44, C.white);
  b.line(276, 74, 280, 30, C.stone4).line(292, 74, 290, 30, C.stone4);
  for (const [x, y] of [[278, 44], [279, 58], [291, 38], [291, 52], [290, 66]] as const) b.line(x, y, x + 6, y - 4, C.stone4).line(x, y, x - 5, y - 3, C.stone4);
  for (let x = 273; x < 308; x += 7) b.vline(x, 30, 73, C.wood3);
  for (let y = 41; y < 74; y += 11) b.hline(266, 307, y, C.wood3);
  // A hanging scroll: one brush circle.
  b.rect(128, 27, 20, 27, C.paper).frame(127, 26, 22, 29, C.outline).rect(126, 25, 24, 2, C.wood1).rect(126, 53, 24, 2, C.wood1);
  ring(b, 138, 40, 6, C.ink);
  ring(b, 138, 40, 5, C.ink);
  b.rect(142, 33, 4, 4, C.paper).set(134, 48, C.red).set(135, 48, C.red).set(134, 49, C.red);
  // Shoes left at the edge of the mats.
  b.rect(54, f + 1, 5, 3, C.red).hline(54, 58, f + 1, C.white).rect(61, f + 1, 5, 3, C.red).hline(61, 65, f + 1, C.white).frame(53, f, 14, 5, C.outline).vline(60, f + 1, f + 3, C.outline);
};

const dojoProps: Record<string, Prop> = {
  'dojo.door': (b, r) => sideDoor(b, r, FLOOR.dojo, { color: C.wood4, frame: C.wood1 }),
  'dojo.grades': (b, r) => {
    // The old board of grades: six plaques, one to six pips under each sign. The first and the last have worn away.
    box(b, r.x, r.y, r.w, r.h, C.wood2);
    b.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, C.wood4).hline(r.x + 2, r.x + r.w - 3, r.y + 2, C.wood1);
    BELTS.forEach((belt, i) => {
      const x = r.x + 3 + (i % 3) * 13;
      const y = r.y + 4 + Math.floor(i / 3) * 15;
      b.rect(x, y, 12, 13, C.sepia3).frame(x, y, 12, 13, C.wood1);
      if (i === 0 || i === 5) {
        // Rubbed out: a pale scuff and a few specks of the old paint.
        b.rect(x + 2, y + 2, 8, 6, C.paper);
        for (let k = 0; k < 5; k++) b.set(x + 2 + Math.floor(rnd(k, i, 14) * 8), y + 2 + Math.floor(rnd(k, i, 15) * 6), C.sepia2);
      } else glyph(b, BELT_SIGNS[belt], x + 2, y + 1, C.ink);
      for (let k = 0; k <= i; k++) b.set(x + 6 - i + k * 2, y + 10, C.sepia0);
    });
  },
  'dojo.rack': (b, r, s) => {
    const order = on(s, 'e40') ? BELTS : BELTS_MIXED;
    const neat = on(s, 'e40');
    // The bar and its two brackets.
    b.rect(r.x, r.y + 1, r.w, 3, C.wood3).hline(r.x, r.x + r.w - 1, r.y + 1, C.wood5).frame(r.x - 1, r.y, r.w + 2, 5, C.outline);
    for (const x of [r.x + 1, r.x + r.w - 4]) b.rect(x, r.y + 5, 3, 4, C.wood2).frame(x - 1, r.y + 4, 5, 6, C.outline);
    order.forEach((belt, i) => {
      const c = BELT_COLORS[belt];
      const x = r.x + 6 + i * 10;
      // Greeted in order, the belts hang straight and level; before that, any old way.
      const len = neat ? 22 : 17 + Math.floor(rnd(i, 1, 16) * 8);
      const skew = neat ? 0 : i % 2;
      b.rect(x, r.y + 1, 7, len, c).vline(x, r.y + 1, r.y + len, light(c, 0.4)).vline(x + 3, r.y + 5, r.y + len, dark(c, 0.35)).vline(x + 6, r.y + 1, r.y + len, dark(c, 0.25));
      b.rect(x, r.y + 1, 7, 3, light(c, 0.2)).hline(x, x + 6, r.y + 4, dark(c, 0.3));
      b.rect(x + 4, r.y + len, 3, 2 + skew * 2, c).vline(x + 6, r.y + len, r.y + len + 1 + skew * 2, dark(c, 0.25));
      for (let y = r.y; y <= r.y + len; y++) b.set(x - 1, y, C.outline).set(x + 7, y, C.outline);
      b.hline(x, x + 3, r.y + len + 1, C.outline).hline(x + 4, x + 6, r.y + len + 2 + skew * 2, C.outline).set(x + 3, r.y + len + 1 + skew, C.outline).set(x + 7, r.y + len + 1, C.outline);
      // Its tag on a string, with the little drawing.
      const ty = r.y + 30;
      b.vline(x + 1, r.y + len + 2, ty - 1, C.ochre1);
      b.rect(x - 1, ty, 9, 9, C.cream).frame(x - 2, ty - 1, 11, 11, C.outline);
      glyph(b, BELT_SIGNS[belt], x, ty + 1, C.ink);
    });
  },
  'dojo.diploma': (b, r) => {
    // A diploma in a golden frame, hung too high to be read: a few lines, a black belt, a red seal.
    b.line(r.x + 16, r.y, r.x + 6, r.y + 5, C.iron1).line(r.x + 16, r.y, r.x + 26, r.y + 5, C.iron1).set(r.x + 16, r.y, C.iron3);
    box(b, r.x + 2, r.y + 5, r.w - 4, r.h - 7, C.gold2);
    b.frame(r.x + 3, r.y + 6, r.w - 6, r.h - 9, C.gold3).rect(r.x + 5, r.y + 8, r.w - 10, r.h - 13, C.paper).frame(r.x + 4, r.y + 7, r.w - 8, r.h - 11, C.gold0);
    scribble(b, r.x + 8, r.y + 10, r.w - 16, 5, C.sepia1, 2, 17);
    b.rect(r.x + 7, r.y + 17, 12, 2, C.black).rect(r.x + 12, r.y + 16, 3, 4, C.black).vline(r.x + 12, r.y + 20, r.y + 21, C.black).vline(r.x + 14, r.y + 20, r.y + 22, C.black);
    b.ellipse(r.x + 23, r.y + 19, 2, 2, C.red).set(r.x + 23, r.y + 19, C.redDark);
  },
  'dojo.mat': (b, r) => {
    // The contest area: a red border on the mats, the straw a shade greener inside.
    const top = r.y + 3;
    const bottom = r.y + r.h - 3;
    for (let y = top; y <= bottom; y++) {
      const inset = Math.round(((bottom - y) * 7) / (bottom - top));
      const x0 = r.x + 1 + inset;
      const x1 = r.x + r.w - 2 - inset;
      for (let x = x0; x <= x1; x++) {
        const border = y - top < 2 || bottom - y < 2 || x - x0 < 3 || x1 - x < 3;
        b.set(x, y, border ? (y === top || x === x0 ? light(C.red, 0.25) : C.red) : mix(b.get(x, y), C.green4, 0.3));
      }
    }
  },
  'dojo.flyer': (b, r) => {
    stamp(b, { x: r.x + 4, y: r.y + 1, w: 14, h: 20 }, (p) => {
      // A flyer pinned under the screen: a white jacket and its black belt on a blue panel. No words.
      p.rect(1, 1, 12, 18, C.white).vline(12, 2, 18, C.paperShade).rect(2, 3, 10, 10, C.blue);
      p.rect(4, 5, 6, 2, C.white).rect(5, 5, 4, 7, C.white).hline(6, 7, 5, C.blue).set(6, 6, C.stone3).set(7, 7, C.stone3).hline(5, 8, 9, C.black).set(7, 10, C.black);
      p.hline(3, 10, 15, C.red).hline(3, 8, 17, C.stone2).set(7, 1, C.red).set(6, 1, C.red);
    });
  },
};

// ---------- the Pognon Palace in cardboard ----------

// The model on its board: the golden tower between two purple wings, a big wheel, and a car park where the lake
// was. `base` is the row of the board; the model needs 22 rows above it. A tiny golden Pognon greets the visitors.
function palaceModel(p: PixelBuffer, x: number, base: number, w: number, armless: boolean) {
  p.rect(x, base, w, 3, C.green3).hline(x, x + w - 1, base, C.green4).hline(x, x + w - 1, base + 2, C.green1);
  const cx = x + Math.round(w * 0.3);
  // The car park.
  const px = x + Math.round(w * 0.52);
  const pw = w - Math.round(w * 0.52) - 2;
  p.rect(px, base - 1, pw, 3, C.asphalt1).hline(px, px + pw - 1, base + 1, C.asphalt0);
  for (let i = px + 1; i < px + pw - 1; i += 3) p.set(i, base - 1, C.white);
  p.rect(px + 2, base - 2, 3, 2, C.red).rect(px + 8, base - 2, 3, 2, C.blueLight);
  // The wings and their golden windows.
  p.rect(cx - 10, base - 8, 21, 8, C.purple2).hline(cx - 10, cx + 10, base - 8, C.purple3).vline(cx + 10, base - 7, base - 1, C.purple1);
  for (let i = cx - 8; i <= cx + 8; i += 2) if (Math.abs(i - cx) > 3) p.set(i, base - 5, C.gold3).set(i, base - 3, C.gold3);
  // The tower, its dome and its spire.
  p.rect(cx - 3, base - 17, 7, 17, C.gold2).vline(cx - 3, base - 17, base - 1, C.gold3).vline(cx + 3, base - 17, base - 1, C.gold1);
  for (let y = base - 15; y < base - 4; y += 3) p.set(cx - 1, y, C.purple0).set(cx + 1, y, C.purple0);
  p.ellipse(cx, base - 18, 4, 2, C.gold2).hline(cx - 2, cx + 1, base - 20, C.gold3).vline(cx, base - 22, base - 20, C.gold3).rect(cx - 1, base - 3, 3, 3, C.purple0);
  // The big wheel behind the car park.
  const wx = x + w - 9;
  ring(p, wx, base - 9, 6, C.gold1);
  p.line(wx - 5, base - 9, wx + 5, base - 9, C.gold0).line(wx, base - 14, wx, base - 4, C.gold0).line(wx, base - 9, wx - 3, base - 2, C.iron2).line(wx, base - 9, wx + 3, base - 2, C.iron2);
  for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]] as const) p.set(wx + dx, base - 9 + dy, C.purple3);
  // Pognon himself, in gold.
  const gx = cx + 6;
  p.rect(gx, base - 4, 2, 4, C.gold3).set(gx, base - 5, C.skin).set(gx + 1, base - 5, C.skin).set(gx - 1, base - 3, C.gold3);
  if (!armless) p.set(gx + 2, base - 4, C.gold3);
}

// ---------- backroom: the dressing room of the village hall ----------

const LOGE_WALL = mix(C.wallPeach, C.purple3, 0.3);

const backroom: Backdrop = (b) => {
  const f = FLOOR.backroom;
  planks(b, f, C.wood3, C.wood1, 17);
  room(b, { wall: LOGE_WALL, floorY: f, left: true, skirting: C.wood1, seed: 17 });
  // A gold star on the wall, in case somebody forgot whose room this is.
  for (let k = 0; k < 5; k++) {
    const a = (-90 + k * 144) * (Math.PI / 180);
    const a2 = (-90 + (k + 1) * 144) * (Math.PI / 180);
    b.line(146 + Math.round(Math.cos(a) * 11), 40 + Math.round(Math.sin(a) * 11), 146 + Math.round(Math.cos(a2) * 11), 40 + Math.round(Math.sin(a2) * 11), C.gold2);
  }
  b.ellipse(146, 40, 4, 4, C.gold2).set(145, 39, C.gold3);
  // The edge of the stage curtain, on the right.
  for (let x = 292; x < W; x++) b.vline(x, 4, sideCurtain(x), (x - 292) % 7 < 2 ? C.redDark : (x - 292) % 7 === 4 ? light(C.red, 0.2) : C.red);
  b.vline(291, 4, f + 1, C.outline).rect(292, 4, 28, 4, C.gold1).hline(292, W - 1, 8, C.outline);
  for (let x = 292; x < W; x++) b.set(x, sideCurtain(x) + 1, C.outline);
  // The dressing table under the mirror: bottles, a powder puff, a stool.
  const mirror = rectOf('backroom.mirror');
  const ty = mirror.y + mirror.h + 2;
  box(b, mirror.x - 6, ty, mirror.w + 12, 5, C.wood5);
  box(b, mirror.x - 4, ty + 5, mirror.w + 8, 8, C.wood4);
  b.rect(mirror.x + 15, ty + 8, 6, 2, C.brass);
  for (const x of [mirror.x - 3, mirror.x + mirror.w]) b.rect(x, ty + 13, 3, f + 7 - ty - 13, C.wood3).frame(x - 1, ty + 12, 5, f + 9 - ty - 13, C.outline);
  b.rect(mirror.x - 2, ty - 6, 4, 6, C.gold2).rect(mirror.x - 1, ty - 8, 2, 2, C.gold0).frame(mirror.x - 3, ty - 7, 6, 8, C.outline);
  b.rect(mirror.x + 5, ty - 4, 5, 4, C.purple2).rect(mirror.x + 6, ty - 6, 3, 2, C.gold2).frame(mirror.x + 4, ty - 5, 7, 6, C.outline);
  b.ellipse(mirror.x + 32, ty - 2, 4, 2, C.pink).hline(mirror.x + 29, mirror.x + 35, ty, C.outline);
  box(b, mirror.x + 8, f + 2, 20, 4, C.purple1);
  b.rect(mirror.x + 10, f + 6, 2, 8, C.gold1).rect(mirror.x + 24, f + 6, 2, 8, C.gold1);
  shadow(b, mirror.x - 2, mirror.x + mirror.w + 2, f + 14, 2);
  // The low table the briefcase lies on.
  const bc = rectOf('backroom.briefcase');
  const by = bc.y + bc.h;
  box(b, bc.x - 4, by, bc.w + 8, 4, C.wood4);
  for (const x of [bc.x - 2, bc.x + bc.w - 1]) b.rect(x, by + 4, 3, 6, C.wood2).frame(x - 1, by + 3, 5, 8, C.outline);
  shadow(b, bc.x - 2, bc.x + bc.w + 2, by + 11, 2);
  // Stage clutter: a flight case on wheels, a spotlight on its stand, rolled posters.
  box(b, 294, f - 6, 24, 22, C.iron0);
  b.frame(296, f - 4, 20, 18, C.iron2).rect(294, f - 6, 3, 3, C.chrome).rect(315, f - 6, 3, 3, C.chrome).rect(294, f + 13, 3, 3, C.chrome).rect(315, f + 13, 3, 3, C.chrome).rect(304, f + 3, 5, 3, C.chrome);
  b.rect(296, f + 16, 3, 2, C.ink).rect(313, f + 16, 3, 2, C.ink);
  box(b, 298, f - 19, 12, 9, C.iron1);
  b.rect(299, f - 17, 3, 5, C.lamp).rect(304, f - 10, 2, 4, C.iron2);
  for (const [x, c] of [[186, C.gold2], [190, C.purple2]] as const) b.rect(x, 78, 3, f - 78, c).vline(x, 78, f - 1, light(c, 0.4)).frame(x - 1, 77, 5, f - 76, C.outline);
  shadow(b, 296, 316, f + 18, 2);
};

// The bottom of the stage curtain: gathered, it hangs a little lower towards the viewer.
function sideCurtain(x: number): number {
  return FLOOR.backroom + 4 + Math.round((x - 292) * 0.25) + ((x - 292) % 7 < 3 ? 1 : 0);
}

const backroomProps: Record<string, Prop> = {
  'backroom.door': (b, r) => sideDoor(b, r, FLOOR.backroom, { color: C.purple1, frame: C.gold1 }),
  'backroom.rail': (b, r) => {
    stamp(b, r, (p) => {
      // A rail on wheels and four suits, all golden, all in the same size.
      p.rect(2, 2, 46, 2, C.iron3).hline(2, 47, 2, C.chrome);
      for (const x of [3, 45]) p.rect(x, 4, 2, 62, C.iron2).vline(x, 4, 65, C.iron3);
      p.rect(0, 66, 10, 2, C.iron1).rect(40, 66, 10, 2, C.iron1).rect(1, 68, 2, 2, C.ink).rect(7, 68, 2, 2, C.ink).rect(41, 68, 2, 2, C.ink).rect(47, 68, 2, 2, C.ink);
      [C.gold2, C.gold1, C.gold3, C.gold2].forEach((c, i) => {
        const x = 7 + i * 9;
        const sh = dark(c, 0.3);
        p.vline(x + 4, 4, 6, C.iron3).hline(x + 1, x + 7, 7, C.wood5);
        trap(p, 8, 12, x + 2, x + 6, x, x + 8, c);
        p.rect(x, 13, 9, 26, c).vline(x + 8, 10, 38, sh).vline(x, 12, 38, light(c, 0.35));
        p.line(x + 4, 8, x + 3, 18, sh).line(x + 4, 8, x + 5, 18, sh).set(x + 4, 22, sh).set(x + 4, 27, sh).rect(x + 1, 30, 3, 1, sh).rect(x + 5, 30, 3, 1, sh);
        // Sequins.
        for (let k = 0; k < 4; k++) p.set(x + 1 + Math.floor(rnd(k, i, 18) * 7), 14 + Math.floor(rnd(k, i, 19) * 22), C.white);
        // The trousers folded over the bar of the hanger.
        p.rect(x + 1, 39, 7, 19, dark(c, 0.14)).vline(x + 4, 41, 57, sh).hline(x + 1, x + 7, 57, sh);
      });
      // Golden shoes underneath.
      p.rect(10, 62, 7, 3, C.gold1).hline(10, 13, 61, C.gold1).rect(24, 62, 7, 3, C.gold1).hline(24, 27, 61, C.gold1);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h - 1, 2);
  },
  'backroom.model': (b, r) => {
    stamp(b, r, (p) => {
      palaceModel(p, 3, 22, r.w - 6, false);
      // The table and its purple cloth with a golden fringe.
      p.rect(1, 25, r.w - 2, 3, C.wood5).hline(1, r.w - 2, 25, C.wood6);
      p.rect(3, 28, r.w - 6, 14, C.purple1);
      for (let x = 6; x < r.w - 4; x += 8) p.vline(x, 28, 41, C.purple0).vline(x + 1, 28, 41, C.purple2);
      p.hline(3, r.w - 4, 42, C.gold2);
      for (let x = 3; x < r.w - 3; x += 2) p.set(x, 43, C.gold1);
      p.rect(5, 43, 2, 3, C.wood2).rect(r.w - 7, 43, 2, 3, C.wood2);
      // The red button of the fanfare.
      p.rect(r.w - 9, 23, 3, 2, C.red).set(r.w - 9, 23, C.pink);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h - 1, 2);
  },
  'backroom.briefcase': (b, r, s) => {
    stamp(b, r, (p) => {
      const w = r.w;
      if (on(s, 'e44')) {
        // Open and emptied: the lid stands up, the golden lining shows.
        p.rect(3, 1, w - 6, 13, C.purple1).rect(5, 3, w - 10, 9, C.gold1).hline(5, w - 6, 3, C.gold0).hline(3, w - 4, 1, C.purple3);
        for (let x = 8; x < w - 6; x += 5) p.set(x, 6, C.gold3).set(x + 2, 9, C.gold3);
        p.rect(3, 14, w - 6, 9, C.purple1).rect(5, 14, w - 10, 4, C.black).hline(5, w - 6, 17, C.purple0).hline(3, w - 4, 22, C.purple0);
        for (const x of [3, w - 6]) p.rect(x, 20, 3, 3, C.gold2).rect(x, 1, 3, 3, C.gold2);
        p.rect(w / 2 - 4, 18, 8, 3, C.gold2).rect(w / 2 - 3, 19, 6, 1, C.ink);
      } else {
        // Purple leather, golden corners, a lock with three little wheels.
        p.rect(w / 2 - 5, 2, 10, 2, C.gold2).rect(w / 2 - 5, 4, 2, 3, C.gold1).rect(w / 2 + 3, 4, 2, 3, C.gold1);
        p.rect(3, 7, w - 6, 16, C.purple1).hline(3, w - 4, 7, C.purple3).vline(3, 7, 22, C.purple2).vline(w - 4, 8, 22, C.purple0).hline(3, w - 4, 22, C.purple0).hline(4, w - 5, 12, C.purple0);
        for (const [x, y] of [[3, 7], [w - 6, 7], [3, 20], [w - 6, 20]] as const) p.rect(x, y, 3, 3, C.gold2).set(x, y, C.gold3);
        p.rect(w / 2 - 6, 10, 12, 5, C.gold2).hline(w / 2 - 6, w / 2 + 5, 10, C.gold3);
        for (let k = 0; k < 3; k++) p.rect(w / 2 - 5 + k * 4, 11, 3, 3, C.white).set(w / 2 - 4 + k * 4, 12, C.ink);
      }
    });
  },
  'backroom.mirror': (b, r) => {
    // A mirror ringed with bulbs, and a note of encouragement stuck on it, from himself.
    box(b, r.x, r.y, r.w, r.h, C.gold1);
    b.rect(r.x + 5, r.y + 5, r.w - 10, r.h - 10, C.glass).frame(r.x + 4, r.y + 4, r.w - 8, r.h - 8, C.outline);
    for (let y = r.y + 5; y < r.y + r.h - 5; y++) for (let x = r.x + 5; x < r.x + r.w - 5; x++) if ((x - r.x + (y - r.y)) % 19 < 4) b.set(x, y, C.glassHi);
    // The room in the glass: the purple wall and a golden gleam.
    b.rect(r.x + 5, r.y + r.h - 16, r.w - 10, 11, mix(C.glass, C.purple2, 0.35)).rect(r.x + 9, r.y + r.h - 22, 6, 17, mix(C.glass, C.gold2, 0.5));
    const bulb = (x: number, y: number) => b.rect(x, y, 3, 3, C.lamp).set(x + 1, y + 1, C.white).set(x + 3, y + 1, C.gold3).set(x + 1, y + 3, C.gold3);
    for (let x = r.x + 1; x <= r.x + r.w - 4; x += 8) {
      bulb(x, r.y + 1);
      bulb(x, r.y + r.h - 4);
    }
    for (let y = r.y + 9; y <= r.y + r.h - 10; y += 8) {
      bulb(r.x + 1, y);
      bulb(r.x + r.w - 4, y);
    }
    b.rect(r.x + 16, r.y + 12, 11, 10, C.yellow).hline(r.x + 16, r.x + 26, r.y + 21, C.gold1).vline(r.x + 26, r.y + 12, r.y + 21, C.gold1);
    scribble(b, r.x + 18, r.y + 14, 8, 5, C.blue, 2, 20);
    b.set(r.x + 23, r.y + 19, C.red).set(r.x + 25, r.y + 19, C.red).set(r.x + 24, r.y + 20, C.red);
  },
};

// ---------- hall: the village hall on the evening of the vote ----------

const STAGE_X = 148;
const STAGE_TOP = 108;

const hall: Backdrop = (b) => {
  const f = FLOOR.hall;
  planks(b, f, C.wood5, C.wood3, 51);
  room(b, { wall: C.wallWarm, floorY: f, left: true, skirting: C.wood3, seed: 51 });
  // Two tall windows on the dusk, a lit wall lamp between them.
  for (const x of [52, 100]) {
    windowPane(b, { x, y: 26, w: 34, h: 48 }, C.wood4, (bb, r) => {
      bb.gradient(r.x, r.y, r.w, r.h, [C.dusk0, C.dusk1, C.dusk2, C.dusk3, C.dusk4]);
      bb.rect(r.x, r.y + r.h - 6, r.w, 6, C.night).ellipse(r.x + 8, r.y + r.h - 7, 6, 4, C.night).set(r.x + 20, r.y + 5, C.white).set(r.x + 7, r.y + 11, C.white);
    });
  }
  for (let y = 36; y < 62; y++) {
    const half = 3 + Math.round((y - 36) * 0.22);
    for (let x = 93 - half; x <= 93 + half; x++) if ((x + y) % 2 === 0) b.set(x, y, mix(C.wallWarm, C.lamp, 0.7));
  }
  trap(b, 30, 36, 91, 95, 88, 98, C.gold2);
  b.hline(88, 98, 37, C.outline).line(90, 30, 87, 36, C.outline).line(96, 30, 99, 36, C.outline).hline(90, 96, 29, C.outline).rect(92, 38, 3, 6, C.gold1);
  // The stage: a dark blue back cloth between two red curtains, a scalloped pelmet with a golden fringe.
  b.rect(STAGE_X, 4, W - STAGE_X, STAGE_TOP - 4, C.blueDark);
  for (let x = STAGE_X + 20; x < W - 14; x += 9) b.vline(x, 14, STAGE_TOP - 1, dark(C.blueDark, 0.2));
  for (const x0 of [STAGE_X, W - 15]) {
    for (let x = x0; x < x0 + 15; x++) b.vline(x, 4, STAGE_TOP - 1, (x - x0) % 5 === 0 ? C.redDark : (x - x0) % 5 === 2 ? light(C.red, 0.2) : C.red);
    b.vline(x0 === STAGE_X ? x0 + 15 : x0 - 1, 4, STAGE_TOP - 1, C.outline);
  }
  b.rect(STAGE_X, 4, W - STAGE_X, 7, C.red).hline(STAGE_X, W - 1, 4, light(C.red, 0.25));
  for (let x = STAGE_X; x < W; x += 14) b.ellipse(x + 7, 11, 7, 4, C.red).hline(x + 2, x + 12, 15, C.gold2).set(x + 7, 16, C.gold1);
  b.vline(STAGE_X - 1, 0, f - 1, C.outline);
  // The spotlight on the model.
  const model = rectOf('hall.model');
  const mx = model.x + model.w / 2;
  for (let y = 22; y < STAGE_TOP; y++) {
    const t = (y - 22) / (STAGE_TOP - 22);
    const cx = 304 + (mx - 304) * t;
    const half = 3 + t * 22;
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) if ((x + y) % 2 === 0 && x < W - 15) b.set(x, y, light(b.get(x, y), 0.3));
  }
  box(b, 298, 15, 11, 8, C.iron1);
  b.rect(299, 21, 6, 2, C.lamp).vline(304, 11, 14, C.iron2);
  // The boards of the stage, its front and the three steps on the left.
  trap(b, STAGE_TOP, STAGE_TOP + 9, STAGE_X, W - 1, STAGE_X - 5, W - 1, C.wood6);
  for (let y = STAGE_TOP + 3; y < STAGE_TOP + 10; y += 3) b.hline(STAGE_X - 4, W - 1, y, C.wood5);
  b.hline(STAGE_X, W - 1, STAGE_TOP, C.outline).hline(STAGE_X - 5, W - 1, STAGE_TOP + 10, C.outline);
  b.rect(STAGE_X - 5, STAGE_TOP + 11, W - STAGE_X + 5, 6, C.wood3).hline(STAGE_X - 5, W - 1, STAGE_TOP + 11, C.wood4).hline(STAGE_X - 5, W - 1, STAGE_TOP + 17, C.outline);
  for (let x = STAGE_X + 12; x < W; x += 24) b.vline(x, STAGE_TOP + 12, STAGE_TOP + 16, C.wood2);
  b.line(STAGE_X, STAGE_TOP, STAGE_X - 5, STAGE_TOP + 10, C.outline).vline(STAGE_X - 6, STAGE_TOP + 10, STAGE_TOP + 17, C.outline);
  box(b, STAGE_X - 17, STAGE_TOP + 13, 12, 5, C.wood4);
  for (let x = STAGE_X - 4; x < W; x++) if ((x + STAGE_TOP) % 2 === 0) b.set(x, STAGE_TOP + 18, dark(b.get(x, STAGE_TOP + 18), 0.35));
};

const hallProps: Record<string, Prop> = {
  'hall.doors': (b, r) => sideDoor(b, r, FLOOR.hall, { color: C.wood3, frame: C.wood1, glass: true }),
  'hall.audience': (b, r) => {
    stamp(b, r, (p) => {
      // Two rows of chairs seen from behind, full: dark heads and shoulders, nobody you could name.
      const tones = [C.iron0, C.dusk0, C.wood0, C.iron1, C.night];
      for (const row of [0, 1]) {
        const y0 = row === 0 ? 1 : 8;
        const n = row === 0 ? 8 : 7;
        for (let i = 0; i < n; i++) {
          const x = 1 + i * 11 + row * 6;
          const c = tones[Math.floor(rnd(i, row, 52) * tones.length)];
          const tall = rnd(i, row, 53) < 0.4 ? 1 : 0;
          p.ellipse(x + 4, y0 + 3 - tall, 3, 3 + tall, c).hline(x + 1, x + 7, y0 + 7, c).rect(x, y0 + 8, 9, row === 0 ? 6 : 4, c);
          const style = Math.floor(rnd(i, row, 54) * 4);
          if (style === 0) p.hline(x + 1, x + 7, y0 - tall, c);
          if (style === 1) p.set(x + 4, y0 - 1 - tall, c).set(x + 5, y0 - 1 - tall, c);
          if (style === 2) p.rect(x + 7, y0 + 2, 1, 4, c);
          if (row === 1) {
            // The back of the chair.
            p.rect(x, y0 + 11, 9, 5, C.wood3).hline(x, x + 8, y0 + 11, C.wood5).vline(x + 3, y0 + 12, y0 + 15, C.wood1).vline(x + 6, y0 + 12, y0 + 15, C.wood1);
            p.vline(x, y0 + 16, y0 + 17, C.wood1).vline(x + 8, y0 + 16, y0 + 17, C.wood1);
          }
        }
      }
    });
    shadow(b, r.x + 6, r.x + r.w - 2, r.y + r.h - 1, 2);
  },
  'hall.banner': (b, r) => {
    // The banner of the Pognon Palace, hung crooked: purple and gold, a tower, a slogan in golden dashes.
    const t = new PixelBuffer(r.w, 20);
    t.rect(0, 0, r.w, 20, C.purple1).rect(0, 0, r.w, 2, C.gold2).rect(0, 18, r.w, 2, C.gold2).frame(0, 0, r.w, 20, C.outline);
    for (let x = 6; x < r.w; x += 18) t.vline(x, 2, 17, C.purple0);
    t.rect(10, 6, 5, 10, C.gold2).vline(10, 6, 15, C.gold3).ellipse(12, 5, 3, 1, C.gold2).set(12, 3, C.gold3);
    for (const y of [6, 11]) {
      scribble(t, 22, y, r.w - 44, 1, C.gold3, 1, 55 + y);
      scribble(t, 22, y + 1, r.w - 44, 1, C.gold3, 1, 55 + y);
    }
    for (const x of [r.w - 16, r.w - 9]) t.hline(x - 2, x + 2, 9, C.gold3).vline(x, 7, 11, C.gold3).set(x, 9, C.white);
    for (let x = 0; x < r.w; x++) {
      const dy = 2 + Math.round((x * 7) / r.w);
      for (let y = 0; y < 20; y++) {
        const c = t.get(x, y);
        if (c !== CLEAR) b.set(r.x + x, r.y + dy + y, c);
      }
    }
    b.vline(r.x + 2, r.y, r.y + 2, C.cream).vline(r.x + r.w - 3, r.y, r.y + 8, C.cream);
  },
  'hall.lectern': (b, r) => {
    stamp(b, r, (p) => {
      // All gold, with a purple lozenge, a microphone and, of course, a golden cup holder.
      p.line(12, 8, 15, 3, C.iron1).rect(14, 1, 3, 3, C.iron0).set(14, 1, C.iron3);
      trap(p, 8, 12, 4, 20, 2, 22, C.gold3);
      p.hline(2, 22, 12, C.gold1);
      trap(p, 13, 36, 6, 18, 5, 19, C.gold2);
      p.vline(6, 13, 36, C.gold3).vline(18, 13, 36, C.gold1).frame(8, 16, 9, 17, C.gold1);
      for (let k = 0; k <= 3; k++) p.hline(12 - k, 12 + k, 21 + k, C.purple2).hline(12 - k, 12 + k, 27 - k, C.purple1);
      p.rect(2, 37, 21, 2, C.gold1).hline(2, 22, 37, C.gold3);
      p.rect(21, 15, 4, 1, C.gold1).rect(21, 10, 3, 5, C.white).vline(23, 10, 14, C.paperShade).hline(21, 23, 10, C.gold3);
    });
    shadow(b, r.x + 2, r.x + r.w - 2, r.y + r.h - 1, 2);
  },
  'hall.model': (b, r) => {
    stamp(b, r, (p) => {
      // The same model as in the dressing room, on a draped stand; the little Pognon lost an arm on the way.
      palaceModel(p, 2, 22, r.w - 4, true);
      p.rect(1, 25, r.w - 2, 2, C.wood5).rect(3, 27, r.w - 6, 8, C.purple1);
      for (let x = 6; x < r.w - 4; x += 7) p.vline(x, 27, 34, C.purple0).vline(x + 1, 27, 34, C.purple2);
      p.hline(3, r.w - 4, 34, C.gold2);
    });
    shadow(b, r.x + 2, r.x + r.w - 2, r.y + r.h - 1, 2);
  },
};

export const INDOOR2_BACKDROPS: Partial<Record<PlaceId, Backdrop>> = { gym, dojo, backroom, hall, ...UNDER_BACKDROPS };

export const INDOOR2_PROPS: Record<string, Prop> = { ...gymProps, ...dojoProps, ...backroomProps, ...hallProps, ...UNDER_PROPS };
