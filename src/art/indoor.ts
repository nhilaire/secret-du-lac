// The seven indoor scenes: Nico's home, the bakery, the town hall reception and its archives, the media library,
// the music school and the belfry. Rooms are seen from the front, most with a slanted side wall that carries the door.
import { PlaceId } from '../game/types';
import { Backdrop, blob, books, box, bricks, carpet, corkBoard, dark, light, mix, on, planks, Prop, rectOf, ring, rnd, room, scribble, shadow, sheet, SIDE, sideBase, sideDoor, stamp, stones, tiles, trap, W, windowPane } from './kit';
import { C } from './palette';
import { Color, PixelBuffer } from './pixels';

// Where the back wall meets the floor in each room.
const FLOOR: Partial<Record<PlaceId, number>> = { home: 110, bakery: 112, mairie: 112, archives: 112, mediaIn: 112, music: 112, belfry: 114 };

// A framed picture on a wall.
function picture(b: PixelBuffer, x: number, y: number, w: number, h: number, frame: Color, paint: (x: number, y: number, w: number, h: number) => void) {
  b.rect(x, y, w, h, frame).frame(x, y, w, h, C.outline);
  paint(x + 2, y + 2, w - 4, h - 4);
  b.frame(x + 1, y + 1, w - 2, h - 2, dark(frame, 0.3));
}

// A little landscape of the lake: sky, far shore, water.
function lakeView(b: PixelBuffer, x: number, y: number, w: number, h: number, sepia = false) {
  const sky = sepia ? C.sepia3 : C.sky2;
  const shore = sepia ? C.sepia1 : C.green2;
  const water = sepia ? C.sepia2 : C.water2;
  const hi = sepia ? C.sepia3 : C.waterHi;
  const hz = y + Math.floor(h * 0.45);
  b.rect(x, y, w, h, sky).rect(x, hz, w, y + h - hz, water).hline(x, x + w - 1, hz, shore);
  for (let i = x + 1; i < x + w - 1; i += 3) b.set(i, hz - 1 - (i % 2), shore);
  for (let i = 0; i < Math.floor(w / 4); i++) b.hline(x + 1 + ((i * 7) % (w - 3)), x + 2 + ((i * 7) % (w - 3)), hz + 2 + ((i * 3) % Math.max(1, y + h - hz - 3)), hi);
}

// A pendant lamp hanging from the ceiling.
function pendant(b: PixelBuffer, x: number, len: number, shade: Color) {
  b.vline(x, 0, len, C.ink);
  trap(b, len, len + 5, x - 2, x + 2, x - 6, x + 6, shade);
  b.hline(x - 6, x + 6, len + 6, C.outline).hline(x - 4, x + 4, len + 6, C.lamp).line(x - 3, len, x - 7, len + 5, C.outline).line(x + 3, len, x + 7, len + 5, C.outline).hline(x - 2, x + 2, len - 1, C.outline);
}

// A table seen from the front: a top slab in slight perspective and four legs. Fills the bottom of the rect.
function tableShape(p: PixelBuffer, w: number, h: number, topY: number, wood: Color) {
  trap(p, topY, topY + 4, 3, w - 4, 0, w - 1, light(wood, 0.25));
  p.rect(0, topY + 5, w, 2, wood).hline(0, w - 1, topY + 6, dark(wood, 0.3));
  for (const x of [2, w - 5]) p.rect(x, topY + 7, 3, h - topY - 7, wood).vline(x + 2, topY + 7, h - 1, dark(wood, 0.3));
  for (const x of [8, w - 11]) p.rect(x, topY + 7, 2, h - topY - 10, dark(wood, 0.25));
}

// ---------- home: Nico's living room ----------

const home: Backdrop = (b) => {
  const f = FLOOR.home as number;
  planks(b, f, C.wood5, C.wood3, 1);
  room(b, { wall: C.wallPeach, floorY: f, left: true, skirting: C.white, seed: 1 });
  // Striped wallpaper.
  for (let x = SIDE + 6; x < W; x += 12) b.rect(x, 5, 4, f - 9, light(C.wallPeach, 0.22));
  // A window on the garden, with curtains.
  windowPane(b, { x: 138, y: 34, w: 44, h: 44 }, C.white, (bb, r) => {
    bb.gradient(r.x, r.y, r.w, r.h, [C.sky1, C.sky2, C.sky3]);
    bb.ellipse(r.x + 28, r.y + 26, 12, 12, C.green2).ellipse(r.x + 24, r.y + 22, 6, 6, C.green3).rect(r.x, r.y + r.h - 6, r.w, 6, C.green3);
  });
  for (const x of [130, 180]) {
    b.rect(x, 30, 10, 54, C.red).vline(x + 3, 31, 83, C.redDark).vline(x + 7, 31, 83, C.redDark).frame(x, 30, 10, 54, C.outline);
  }
  b.rect(128, 28, 64, 3, C.wood2).frame(128, 28, 64, 3, C.outline);
  // The lake above the sofa: a family favourite.
  picture(b, 200, 46, 36, 26, C.wood4, (x, y, w, h) => lakeView(b, x, y, w, h));
  // The low cabinet under the television.
  box(b, 250, 90, 40, f + 4 - 90, C.wood3);
  b.hline(252, 287, 101, C.wood1).rect(266, 95, 6, 2, C.brass).rect(266, 105, 6, 2, C.brass);
  // The fridge: a tall one, the magnet lives on its upper door.
  box(b, 290, 46, 27, f + 7 - 46, C.white);
  b.hline(291, 315, 75, C.stone3).hline(291, 315, 76, C.stone4).rect(293, 62, 2, 10, C.chrome).rect(293, 80, 2, 14, C.chrome).vline(295, 62, 71, C.stone2).vline(295, 80, 93, C.stone2);
  for (let x = 294; x < 314; x += 3) b.vline(x, f + 2, f + 4, C.stone3);
  // A round rug.
  b.ellipse(210, 137, 64, 9, C.brick0).ellipse(210, 137, 62, 8, C.brick1).ellipse(210, 137, 50, 6, C.ochre1).ellipse(210, 137, 46, 5, C.brick2);
  for (let i = 0; i < 16; i++) b.set(210 + Math.round(Math.cos(i * 0.4) * 55), 137 + Math.round(Math.sin(i * 0.4) * 7), C.cream);
};

const homeProps: Record<string, Prop> = {
  'home.door': (b, r) => sideDoor(b, r, FLOOR.home as number, { color: C.teal, frame: C.white }),
  'home.coatRack': (b, r, s) => {
    // A board with pegs.
    box(b, r.x, r.y + 1, r.w, 5, C.wood3);
    for (const x of [4, 12, 19]) b.rect(r.x + x, r.y + 4, 2, 4, C.brass).set(r.x + x, r.y + 4, C.brassHi);
    stamp(b, { x: r.x, y: r.y + 7, w: 13, h: 42 }, (p) => {
      // The yellow raincoat, with its hood.
      trap(p, 4, 40, 3, 9, 1, 11, C.yellow);
      p.ellipse(6, 3, 3, 3, C.yellow).set(6, 3, C.gold1).vline(6, 8, 40, C.gold1).vline(10, 12, 40, C.gold1).rect(3, 22, 3, 4, C.gold1).set(7, 12, C.white).set(7, 18, C.white);
    });
    // A striped scarf on the middle peg.
    for (let y = r.y + 8; y < r.y + 34; y++) b.hline(r.x + 12, r.x + 14, y, Math.floor(y / 3) % 2 === 0 ? C.red : C.white);
    b.vline(r.x + 11, r.y + 8, r.y + 33, C.outline).vline(r.x + 15, r.y + 8, r.y + 33, C.outline).hline(r.x + 12, r.x + 14, r.y + 34, C.outline);
    if (!on(s, 'taken.home.coatRack')) {
      // The lonely wire hanger.
      const cx = r.x + 19;
      b.vline(cx, r.y + 8, r.y + 12, C.iron3).line(cx, r.y + 12, cx - 4, r.y + 18, C.iron3).line(cx, r.y + 12, cx + 4, r.y + 18, C.iron3).hline(cx - 4, cx + 4, r.y + 19, C.iron3);
      b.set(cx, r.y + 12, C.chrome).set(cx - 4, r.y + 19, C.iron1).set(cx + 4, r.y + 19, C.iron1);
    }
    // Boots underneath.
    stamp(b, { x: r.x + 2, y: r.y + 49, w: 20, h: 11 }, (p) => {
      p.rect(1, 1, 5, 9, C.green2).rect(1, 7, 8, 3, C.green2).vline(1, 1, 9, C.green3).rect(11, 2, 5, 8, C.green2).rect(11, 7, 8, 3, C.green2).vline(11, 2, 9, C.green3);
    });
  },
  'home.wardrobe': (b, r, s) => {
    const h = r.h - 5;
    box(b, r.x + 1, r.y + 4, r.w - 2, h - 4, C.wood3);
    box(b, r.x, r.y, r.w, 5, C.wood4);
    const mid = r.x + Math.floor(r.w / 2);
    b.vline(mid, r.y + 6, r.y + h - 2, C.wood1);
    for (const x of [r.x + 4, mid + 3]) {
      b.frame(x, r.y + 9, 15, 26, C.wood1).frame(x, r.y + 39, 15, 26, C.wood1);
      b.hline(x + 1, x + 13, r.y + 10, C.wood5).hline(x + 1, x + 13, r.y + 40, C.wood5).rect(x + 4, r.y + 14, 7, 14, C.wood4);
    }
    b.rect(mid - 3, r.y + 36, 2, 4, C.brass).rect(mid + 2, r.y + 36, 2, 4, C.brass).set(mid, r.y + 40, C.black);
    // Feet, and the dark gap underneath.
    b.rect(r.x + 2, r.y + h, r.w - 4, 5, C.black);
    b.rect(r.x + 1, r.y + h, 4, 5, C.wood2).rect(r.x + r.w - 5, r.y + h, 4, 5, C.wood2).frame(r.x + 1, r.y + h, 4, 5, C.outline).frame(r.x + r.w - 5, r.y + h, 4, 5, C.outline);
    if (!on(s, 'e03')) {
      // Something metallic shines far underneath.
      b.set(r.x + 26, r.y + h + 2, C.brassHi).set(r.x + 27, r.y + h + 2, C.white).set(r.x + 27, r.y + h + 1, C.brassHi).set(r.x + 27, r.y + h + 3, C.brassHi).set(r.x + 28, r.y + h + 2, C.brassHi);
    }
  },
  'home.chest': (b, r, s) => {
    const open = on(s, 'e04');
    stamp(b, r, (p) => {
      const w = r.w;
      // The body with its iron bands and corners.
      p.rect(1, 12, w - 2, 13, C.wood2).hline(1, w - 2, 12, C.wood4).rect(1, 22, w - 2, 3, C.wood1);
      for (const x of [5, w - 8]) p.rect(x, 12, 3, 13, C.iron1).vline(x, 12, 24, C.iron2);
      if (open) {
        // The lid stands open against the wall; old maps and the smell of wax inside.
        p.rect(1, 0, w - 2, 9, C.wood3).rect(3, 2, w - 6, 6, C.redDark).hline(1, w - 2, 0, C.wood5);
        for (const x of [5, w - 8]) p.rect(x, 0, 3, 9, C.iron1);
        p.rect(2, 9, w - 4, 3, C.black);
        p.rect(8, 7, 3, 6, C.paper).rect(13, 8, 9, 4, C.sepia3).hline(14, 20, 10, C.sepia1).rect(25, 6, 2, 7, C.paper).set(25, 6, C.red);
      } else {
        // Domed lid, shut, with the old lock.
        p.rect(1, 6, w - 2, 6, C.wood3).rect(3, 4, w - 6, 2, C.wood3).hline(3, w - 4, 4, C.wood5).hline(1, w - 2, 6, C.wood4);
        for (const x of [5, w - 8]) p.rect(x, 4, 3, 8, C.iron1).vline(x, 4, 11, C.iron2);
        p.rect(w / 2 - 3, 10, 6, 7, C.brass).rect(w / 2 - 1, 12, 2, 3, C.black).hline(w / 2 - 3, w / 2 + 2, 10, C.brassHi);
      }
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h - 1, 2);
  },
  'home.sofa': (b, r) => {
    stamp(b, r, (p) => {
      const w = r.w;
      const fab = C.teal;
      p.rect(4, 0, w - 8, 16, fab).hline(4, w - 5, 0, light(fab, 0.3)).hline(4, w - 5, 1, light(fab, 0.3));
      p.vline(Math.floor(w / 2), 2, 14, C.tealDark);
      // Seat cushions: the left one has the exact shape of Nico's back.
      p.rect(6, 14, w - 12, 9, light(fab, 0.12)).hline(6, w - 7, 14, light(fab, 0.35)).vline(Math.floor(w / 2), 14, 22, C.tealDark);
      p.ellipse(16, 18, 7, 3, C.tealDark).ellipse(16, 18, 5, 2, dark(fab, 0.12));
      p.rect(6, 23, w - 12, 4, C.tealDark);
      // Arms and feet.
      for (const x of [0, w - 7]) p.rect(x, 8, 7, 19, fab).rect(x, 8, 7, 3, light(fab, 0.3)).vline(x + 6, 11, 26, C.tealDark);
      p.rect(2, 27, 3, 3, C.wood1).rect(w - 5, 27, 3, 3, C.wood1);
      // A cushion and the remote control.
      p.rect(w - 19, 6, 10, 9, C.yellow).hline(w - 19, w - 10, 6, light(C.yellow, 0.5)).rect(w - 16, 9, 4, 3, C.orange);
      p.rect(27, 16, 6, 2, C.ink).set(28, 16, C.red);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h - 1, 2);
  },
  'home.tv': (b, r) => {
    box(b, r.x, r.y, r.w, r.h - 4, C.iron0);
    const x = r.x + 2;
    const y = r.y + 2;
    const w = r.w - 4;
    const h = r.h - 8;
    // One more report on the Pognon Palace: golden tower, purple sky, a red news banner.
    b.gradient(x, y, w, h, [C.purple1, C.purple2, C.purple3]);
    b.rect(x + 5, y + 6, 7, h - 6, C.gold2).vline(x + 5, y + 6, y + h - 1, C.gold3).ellipse(x + 8, y + 5, 3, 2, C.gold2).set(x + 8, y + 2, C.gold3);
    b.rect(x + 7, y + 9, 1, 2, C.purple0).rect(x + 9, y + 9, 1, 2, C.purple0).rect(x + 7, y + 13, 1, 2, C.purple0).rect(x + 9, y + 13, 1, 2, C.purple0);
    // The man himself in a corner of the screen.
    b.rect(x + 18, y + 4, 6, 6, C.skin).hline(x + 18, x + 23, y + 4, C.hairBlack).hline(x + 19, x + 22, y + 8, C.white).rect(x + 16, y + 10, 10, h - 14, C.gold2).vline(x + 21, y + 10, y + h - 5, C.purple1);
    b.rect(x, y + h - 5, w, 5, C.red).hline(x + 2, x + w - 8, y + h - 3, C.white).set(x + w - 4, y + h - 3, C.yellow);
    b.line(x + 1, y + 6, x + 5, y + 1, C.purple3);
    b.rect(r.x + 12, r.y + r.h - 4, 8, 2, C.iron1).rect(r.x + 8, r.y + r.h - 2, 16, 2, C.iron0).set(r.x + r.w - 4, r.y + r.h - 6, C.green4);
  },
  'home.colander': (b, r) => {
    // A metal colander on the chest of drawers, upside down: a dome full of holes.
    const x = r.x + 4;
    const y = r.y + 10;
    b.rect(x, y + 6, 14, 3, C.iron3).hline(x - 1, x + 14, y + 9, C.iron2);
    b.ellipse(x + 7, y + 6, 7, 5, C.chrome).rect(x, y + 6, 15, 3, C.chrome).hline(x + 2, x + 12, y + 2, C.white);
    for (const [dx, dy] of [[4, 3], [7, 2], [10, 3], [3, 6], [6, 5], [9, 5], [12, 6], [5, 8], [9, 8]] as const) b.set(x + dx, y + dy, C.iron0);
    b.frame(x - 1, y, 17, 11, C.outline);
  },
  'home.magnet': (b, r) => {
    // A souvenir of Bruguières on the fridge door: a tiny postcard of the lake in a red frame.
    const x = r.x + 6;
    const y = r.y + 7;
    b.rect(x, y, 11, 9, C.red).frame(x - 1, y - 1, 13, 11, C.outline);
    b.rect(x + 1, y + 1, 9, 3, C.sky2).rect(x + 1, y + 4, 9, 1, C.green2).rect(x + 1, y + 5, 9, 3, C.water2).set(x + 3, y + 6, C.waterHi).set(x + 7, y + 5, C.waterHi).set(x + 8, y + 2, C.sun);
    b.hline(x, x + 10, y, light(C.red, 0.4));
  },
  'home.fridge': (b, r) => {
    // The lower door: a shopping list that nothing holds any more is tucked in the handle; the motor grille purrs.
    b.rect(r.x + 9, r.y + 6, 9, 11, C.paper).frame(r.x + 9, r.y + 6, 9, 11, C.stone2);
    scribble(b, r.x + 11, r.y + 8, 6, 8, C.blue, 2, 4);
    b.set(r.x + 13, r.y + 5, C.red).set(r.x + 14, r.y + 5, C.red);
    b.hline(r.x + 5, r.x + 20, r.y + 30, C.stone4).hline(r.x + 5, r.x + 20, r.y + 33, C.stone4);
  },
  'home.alarm': (b, r, s) => {
    // Nico's alarm clock on a little wall shelf: red digits, two bells on top; its battery taken, the screen goes dark.
    b.rect(r.x, r.y + r.h - 3, r.w, 3, C.wood3).frame(r.x, r.y + r.h - 3, r.w, 3, C.outline);
    box(b, r.x + 4, r.y + 6, r.w - 8, r.h - 9, C.blue);
    b.rect(r.x + 6, r.y + 8, r.w - 12, 6, C.ink);
    if (!on(s, 'got_battery')) b.hline(r.x + 7, r.x + 9, r.y + 11, C.red).hline(r.x + 11, r.x + 13, r.y + 11, C.red).vline(r.x + 10, r.y + 9, r.y + 12, C.red).set(r.x + 15, r.y + 10, C.red).set(r.x + 15, r.y + 12, C.red);
    else b.rect(r.x + r.w - 8, r.y + 15, 4, 3, C.black);
    b.ellipse(r.x + 6, r.y + 4, 3, 2, C.chrome).ellipse(r.x + r.w - 7, r.y + 4, 3, 2, C.chrome);
  },
};

// ---------- bakery ----------

const bakery: Backdrop = (b, s) => {
  const f = FLOOR.bakery as number;
  tiles(b, f, C.cream, C.roof2);
  room(b, { wall: C.wallWarm, floorY: f, left: true, skirting: C.brick1, seed: 2 });
  // White tiles on the lower wall.
  b.rect(SIDE + 1, 84, W - SIDE - 1, f - 88, C.white);
  for (let x = SIDE + 1; x < W; x += 8) b.vline(x, 84, f - 5, C.stone4);
  for (let y = 84; y < f - 4; y += 8) b.hline(SIDE + 1, W - 1, y, C.stone4);
  b.hline(SIDE + 1, W - 1, 83, C.brick1).hline(SIDE + 1, W - 1, 82, C.outline);
  // The brick oven behind the baker: cold and dark until a coin pays for a batch of chouquettes (E06).
  bricks(b, 118, 22, 64, f - 22, 3, C.brick1);
  b.frame(118, 22, 64, f - 21, C.outline).rect(114, 18, 72, 5, C.stone4).frame(114, 18, 72, 5, C.outline);
  b.rect(128, 4, 44, 14, C.iron1).frame(128, 4, 44, 15, C.outline).vline(132, 5, 17, C.iron2);
  const hot = on(s, 'e06');
  b.ellipse(150, 62, 21, 17, C.stone4).rect(129, 62, 43, 26, C.stone4);
  b.ellipse(150, 63, 18, 14, C.black).rect(132, 63, 37, 23, C.black);
  ring(b, 150, 62, 22, C.outline);
  b.rect(126, 88, 49, 4, C.stone5).frame(126, 88, 49, 4, C.outline);
  if (hot) {
    b.ellipse(150, 72, 15, 10, C.fire0).ellipse(150, 76, 11, 7, C.fire1).ellipse(150, 79, 6, 4, C.fire2);
    for (let i = 0; i < 9; i++) b.vline(138 + i * 3, 66 - ((i * 5) % 7), 72, i % 2 === 0 ? C.fire1 : C.fire2);
    b.rect(134, 84, 33, 2, C.wood1).set(140, 83, C.fire2).set(158, 83, C.fire2);
  } else {
    // Ashes and two cold logs; a cobweb.
    b.rect(138, 82, 24, 4, C.stone1).rect(140, 79, 14, 3, C.wood1).rect(148, 76, 12, 3, C.wood0).set(142, 78, C.stone3).set(155, 75, C.stone3);
    b.line(133, 52, 140, 58, C.stone3).line(133, 58, 138, 52, C.stone2);
  }
  // The baker's peel against the oven.
  b.vline(188, 30, f + 2, C.wood5).vline(189, 30, f + 2, C.wood3).rect(185, 20, 7, 11, C.wood5).frame(184, 19, 9, 13, C.outline);
  // A chalk menu board (doodles only) and two pendant lamps.
  box(b, 196, 34, 44, 28, C.wood3);
  b.rect(198, 36, 40, 24, C.board);
  scribble(b, 201, 40, 22, 17, C.chalk, 4, 2);
  b.line(228, 44, 232, 40, C.crumb).line(232, 40, 235, 44, C.crumb).line(228, 44, 235, 44, C.crumb).hline(227, 235, 52, C.pink).hline(229, 233, 50, C.pink);
  pendant(b, 86, 14, C.red);
  pendant(b, 268, 22, C.red);
  // The tall cash desk that carries the counter bell, and the till.
  const bell = rectOf('bakery.bell');
  const top = bell.y + bell.h;
  box(b, 246, top, 52, f + 8 - top, C.wood4);
  b.rect(244, top - 1, 56, 3, C.wood5).frame(244, top - 2, 56, 4, C.outline);
  b.frame(251, top + 6, 42, f - top - 4, C.wood2).hline(252, 291, top + 7, C.wood6);
  box(b, 281, top - 14, 15, 12, C.iron3);
  b.rect(283, top - 12, 11, 4, C.green0).set(285, top - 10, C.green4).set(288, top - 10, C.green4).set(291, top - 10, C.green4);
  for (let i = 0; i < 3; i++) b.set(284 + i * 4, top - 6, C.white).set(284 + i * 4, top - 4, C.white);
};

// A round country loaf.
function loaf(p: PixelBuffer, cx: number, cy: number, rx: number) {
  p.ellipse(cx, cy, rx, 3, C.crust1).hline(cx - rx + 1, cx + rx - 2, cy - 2, C.crust2).hline(cx - rx + 1, cx + rx - 1, cy + 3, C.crust0);
  p.line(cx - 2, cy - 1, cx - 1, cy + 1, C.crumb).line(cx + 1, cy - 1, cx + 2, cy + 1, C.crumb);
}

const bakeryProps: Record<string, Prop> = {
  'bakery.door': (b, r) => sideDoor(b, r, FLOOR.bakery as number, { color: C.brick0, frame: C.wood5, glass: true }),
  'bakery.shelf': (b, r) => {
    box(b, r.x, r.y, r.w, r.h, C.wood3);
    b.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, C.wood1);
    stamp(b, { x: r.x + 2, y: r.y + 2, w: r.w - 4, h: r.h - 4 }, (p) => {
      const w = r.w - 4;
      // Top: country loaves. Middle: baguettes standing in two baskets. Bottom: brioches and a rye loaf.
      loaf(p, 10, 8, 7);
      loaf(p, 28, 8, 8);
      loaf(p, 46, 8, 6);
      for (const x0 of [3, 30]) {
        for (let i = 0; i < 6; i++) {
          const x = x0 + 2 + i * 3;
          p.rect(x, 15 + (i % 2), 2, 9, C.crust2).vline(x + 1, 16 + (i % 2), 23, C.crust1).set(x, 17 + (i % 2), C.crumb).set(x, 20 + (i % 2), C.crumb);
        }
        p.rect(x0, 22, 23, 5, C.wood5);
        for (let x = x0 + 1; x < x0 + 22; x += 2) p.set(x, 23, C.wood3).set(x + 1, 25, C.wood3);
      }
      for (let i = 0; i < 4; i++) {
        const x = 5 + i * 13;
        if (i === 3) loaf(p, x + 3, 35, 6);
        else p.ellipse(x + 2, 35, 4, 3, C.crust1).ellipse(x + 2, 32, 2, 2, C.crust2).set(x + 1, 31, C.crumb);
      }
      for (const y of [12, 27]) p.rect(0, y, w, 2, C.wood4).hline(0, w - 1, y, C.wood6);
    });
    b.frame(r.x + 1, r.y + 1, r.w - 2, r.h - 2, C.outline);
  },
  'bakery.baguette': (b, r) => {
    stamp(b, r, (p) => {
      // Yesterday's baguettes, fanned out in a wicker basket on the floor.
      for (let i = 0; i < 5; i++) {
        const x0 = 6 + i * 3;
        const x1 = 2 + i * 5;
        const top = 1 + (i % 2) * 2;
        p.line(x0, 13, x1, top, C.crust2).line(x0 + 1, 13, x1 + 1, top, C.crust1).line(x0 + 2, 13, x1 + 2, top, C.crust0);
        for (const k of [0.3, 0.6]) p.set(Math.round(x0 + (x1 - x0) * k) + 1, Math.round(13 + (top - 13) * k), C.crumb);
      }
      trap(p, 14, 24, 3, 22, 5, 20, C.wood5);
      for (let y = 14; y <= 24; y++) for (let x = 3; x <= 22; x++) if (p.get(x, y) === C.wood5 && (x + (y >> 1) * 2) % 4 < 2 && y % 2 === 0) p.set(x, y, C.wood3);
      p.rect(2, 12, 22, 2, C.wood6).hline(2, 23, 13, C.wood4).hline(5, 20, 24, C.wood2);
    });
    shadow(b, r.x + 5, r.x + 21, r.y + r.h - 1, 2);
  },
  'bakery.string': (b, r) => {
    stamp(b, r, (p) => {
      // A spool of white kitchen string standing on the glass case, its end hanging loose.
      p.rect(10, 6, 2, 2, C.wood3).rect(6, 8, 10, 2, C.wood5).hline(6, 15, 8, C.wood6);
      p.rect(7, 10, 8, 9, C.white).vline(14, 10, 18, C.paperShade);
      for (let y = 11; y <= 17; y += 2) p.hline(7, 13, y, C.paperShade);
      p.rect(6, 19, 10, 2, C.wood4).hline(6, 15, 20, C.wood2);
      p.set(15, 12, C.white).set(16, 13, C.white).set(17, 14, C.white).vline(18, 15, 20, C.white);
    });
  },
  'bakery.counter': (b, r, s) => {
    // The glass case: croissants, strawberry tarts, eclairs... and the chouquette tray on the right.
    box(b, r.x, r.y + 15, r.w, r.h - 15, C.wood4);
    b.frame(r.x + 4, r.y + 18, r.w - 8, r.h - 21, C.wood2).hline(r.x + 5, r.x + r.w - 6, r.y + 19, C.wood6);
    b.rect(r.x, r.y, r.w, 16, C.glassHi).frame(r.x, r.y, r.w, 16, C.iron1);
    b.rect(r.x + 1, r.y + 1, r.w - 2, 2, C.white).hline(r.x + 1, r.x + r.w - 2, r.y + 8, C.chrome);
    for (let i = 0; i < 4; i++) {
      const x = r.x + 4 + i * 8;
      // Croissants on the upper shelf.
      b.hline(x, x + 4, r.y + 6, C.crust2).hline(x + 1, x + 3, r.y + 5, C.crust1).set(x, r.y + 7, C.crust0).set(x + 4, r.y + 7, C.crust0);
      // Tarts below.
      b.rect(x, r.y + 12, 5, 2, C.crust2).hline(x + 1, x + 3, r.y + 11, C.red).set(x + 2, r.y + 11, C.pink);
    }
    for (let i = 0; i < 2; i++) b.rect(r.x + 37 + i * 4, r.y + 4, 3, 4, C.wood2).hline(r.x + 37 + i * 4, r.x + 39 + i * 4, r.y + 4, C.wood0);
    // The tray.
    const tx = r.x + r.w - 21;
    b.rect(tx, r.y + 12, 17, 2, C.iron3).hline(tx, tx + 16, r.y + 12, C.chrome).rect(tx + 1, r.y + 10, 1, 2, C.iron2).rect(tx + 15, r.y + 10, 1, 2, C.iron2);
    if (on(s, 'e06')) {
      // Freshly baked, sprinkled with pearl sugar.
      for (let i = 0; i < 5; i++) b.rect(tx + 1 + i * 3, r.y + 10, 3, 2, i % 2 === 0 ? C.crust2 : C.crust1).set(tx + 2 + i * 3, r.y + 9, C.crust2).set(tx + 2 + i * 3, r.y + 10, C.white);
      for (let i = 0; i < 3; i++) b.rect(tx + 3 + i * 3, r.y + 7, 3, 2, C.crust2).set(tx + 4 + i * 3, r.y + 7, C.white);
      b.rect(tx + 6, r.y + 5, 3, 2, C.crust1).set(tx + 7, r.y + 5, C.white);
    } else {
      // Empty, except three crumbs of sugar.
      b.set(tx + 4, r.y + 11, C.white).set(tx + 9, r.y + 11, C.crumb).set(tx + 12, r.y + 11, C.white);
    }
    b.line(r.x + 3, r.y + 13, r.x + 12, r.y + 2, C.white);
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h, 2);
  },
  'bakery.bell': (b, r) => {
    stamp(b, r, (p) => {
      // A brass counter bell: plunger, dome, base.
      p.rect(10, 4, 2, 4, C.iron2).rect(9, 3, 4, 2, C.iron3);
      for (let j = 0; j < 10; j++) {
        const half = Math.round(Math.sqrt(1 - Math.pow((9 - j) / 10, 2)) * 9);
        p.hline(11 - half, 10 + half, 8 + j, C.brass);
        p.set(11 - half, 8 + j, C.brassHi).set(10 + half, 8 + j, C.bronze1);
      }
      p.line(6, 12, 8, 9, C.white).set(5, 14, C.brassHi);
      p.rect(1, 18, 20, 3, C.wood1).hline(1, 20, 18, C.wood3);
    });
  },
};

// ---------- mairie: the town hall reception ----------

const mairie: Backdrop = (b) => {
  const f = FLOOR.mairie as number;
  tiles(b, f, C.stone5, C.wallBlueDark);
  room(b, { wall: C.wallBlue, floorY: f, left: true, right: true, skirting: C.wood2, seed: 3 });
  // Wood panelling on the lower wall.
  b.rect(SIDE + 1, 86, W - 2 * SIDE - 2, f - 90, C.wood4).hline(SIDE + 1, W - SIDE - 2, 86, C.wood6).hline(SIDE + 1, W - SIDE - 2, 85, C.outline);
  for (let x = SIDE + 6; x < W - SIDE - 8; x += 22) b.frame(x, 90, 18, f - 97, C.wood2).hline(x + 1, x + 16, 91, C.wood5);
  // The two flags on their stand.
  b.vline(108, 28, f - 2, C.wood5).vline(116, 32, f - 2, C.wood5).rect(104, f - 4, 16, 4, C.wood2).frame(104, f - 4, 16, 5, C.outline);
  b.rect(96, 30, 4, 20, C.blue).rect(100, 30, 4, 21, C.white).rect(104, 30, 4, 22, C.red).frame(95, 29, 14, 24, C.outline);
  b.rect(117, 34, 12, 18, C.blueDark).frame(116, 33, 14, 20, C.outline);
  for (let i = 0; i < 8; i++) b.set(123 + Math.round(Math.cos((i * Math.PI) / 4) * 3), 43 + Math.round(Math.sin((i * Math.PI) / 4) * 4), C.yellow);
  // The official portrait (a very neutral gentleman) and the clock.
  picture(b, 146, 30, 22, 28, C.gold1, (x, y, w, h) => {
    b.rect(x, y, w, h, C.wallBlueDark).rect(x + 6, y + 5, 6, 7, C.skin).hline(x + 6, x + 11, y + 4, C.hairGrey).rect(x + 3, y + 13, 12, h - 13, C.blueDark).vline(x + 9, y + 13, y + h - 1, C.white);
    b.set(x + 9, y + 15, C.red);
  });
  blob(b, 196, 48, 8, 8, C.white);
  ring(b, 196, 48, 8, C.wood2);
  b.line(196, 48, 196, 43, C.ink).line(196, 48, 200, 50, C.ink).set(196, 41, C.ink).set(203, 48, C.ink).set(196, 55, C.ink).set(189, 48, C.ink);
  // A ticket dispenser nobody uses, and a rubber plant.
  box(b, 222, 84, 10, 28, C.red);
  b.rect(224, 87, 6, 5, C.white).rect(225, 96, 4, 2, C.ink).rect(225, 98, 4, 4, C.paper);
  stamp(b, { x: 252, y: 72, w: 22, h: 44 }, (p) => {
    trap(p, 32, 42, 5, 16, 7, 14, C.roof1);
    p.hline(5, 16, 32, C.roof2).vline(11, 14, 32, C.green1);
    p.ellipse(6, 16, 4, 6, C.green2).ellipse(15, 12, 4, 7, C.green2).ellipse(11, 6, 4, 5, C.green3).ellipse(5, 25, 3, 4, C.green3).ellipse(17, 23, 3, 5, C.green2);
    p.vline(6, 12, 20, C.green1).vline(15, 7, 17, C.green1).vline(11, 3, 9, C.green2);
  });
};

const mairieProps: Record<string, Prop> = {
  'mairie.door': (b, r) => sideDoor(b, r, FLOOR.mairie as number, { color: C.blueDark, frame: C.stone4 }),
  'mairie.files': (b, r) => {
    stamp(b, r, (p) => {
      // Three piles of "Pognon Palace" folders; the middle one is taller than Nico and leans.
      const pile = (x: number, w: number, n: number, lean: number, seed: number) => {
        for (let i = 0; i < n; i++) {
          const y = r.h - 3 - i * 3;
          const dx = Math.round((lean * i) / n) + (rnd(i, seed, 3) < 0.3 ? 1 : 0);
          const c = [C.gold2, C.purple2, C.gold1, C.cream, C.purple1][Math.floor(rnd(i, seed, 4) * 5)];
          p.rect(x + dx, y, w, 3, c).hline(x + dx, x + dx + w - 1, y, light(c, 0.4)).set(x + dx + w - 1, y + 1, dark(c, 0.3));
          if (rnd(i, seed, 6) < 0.3) p.rect(x + dx + w, y + 1, 2, 1, C.white);
        }
      };
      pile(2, 11, 9, 0, 1);
      pile(14, 12, 14, 3, 2);
      pile(28, 10, 6, 0, 3);
      p.rect(31, r.h - 22, 5, 4, C.white).set(33, r.h - 21, C.red);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h - 1, 2);
  },
  'mairie.inkpad': (b, r) => {
    stamp(b, r, (p) => {
      // A flat ink pad tin on the desk, its lid standing open; the purple pad has dried and cracked.
      p.rect(4, 9, 14, 6, C.iron3).hline(4, 17, 9, C.chrome).rect(5, 11, 12, 3, C.iron2).hline(5, 16, 11, C.iron1);
      p.rect(4, 15, 14, 6, C.iron2).hline(4, 17, 20, C.iron1).rect(5, 15, 12, 4, C.purple1).hline(5, 16, 15, C.purple0);
      p.set(7, 17, C.purple3).set(8, 16, C.purple3).set(11, 17, C.purple3).set(12, 18, C.purple0).set(14, 16, C.purple3).set(15, 17, C.purple0);
    });
  },
  'mairie.desk': (b, r, s) => {
    const away = on(s, 'e07');
    box(b, r.x, r.y + 8, r.w, r.h - 8, C.wood3);
    b.rect(r.x - 1, r.y + 6, r.w + 2, 3, C.wood5).frame(r.x - 1, r.y + 5, r.w + 2, 4, C.outline);
    b.frame(r.x + 4, r.y + 12, r.w - 8, r.h - 15, C.wood1).hline(r.x + 5, r.x + r.w - 6, r.y + 13, C.wood5);
    // A marianne-blue plate on the front.
    b.rect(r.x + 20, r.y + 15, 14, 6, C.blue).hline(r.x + 22, r.x + 31, r.y + 17, C.white).hline(r.x + 23, r.x + 29, r.y + 19, C.white);
    // The rubber stamp (its ink pad, on the left, is a hotspot of its own) and the bell.
    b.rect(r.x + 23, r.y + 1, 3, 3, C.wood2).rect(r.x + 22, r.y + 4, 5, 2, C.wood1);
    b.ellipse(r.x + 31, r.y + 4, 3, 2, C.brass).set(r.x + 31, r.y + 1, C.brassHi).hline(r.x + 28, r.x + 34, r.y + 5, C.bronze1);
    if (away) {
      // "On a break": a tent card with a steaming cup. The mug went with her.
      trap(b, r.y - 2, r.y + 5, r.x + 38, r.x + 48, r.x + 36, r.x + 50, C.white);
      b.frame(r.x + 36, r.y - 3, 15, 9, C.outline).rect(r.x + 41, r.y + 1, 4, 3, C.wood2).set(r.x + 45, r.y + 2, C.wood2).set(r.x + 42, r.y - 1, C.stone3).set(r.x + 43, r.y, C.stone3);
    } else {
      // The mug of the well-earned break.
      b.rect(r.x + 41, r.y, 6, 6, C.white).frame(r.x + 40, r.y - 1, 8, 7, C.outline).set(r.x + 48, r.y + 1, C.outline).set(r.x + 49, r.y + 2, C.outline).set(r.x + 48, r.y + 3, C.outline);
      b.rect(r.x + 43, r.y + 2, 2, 2, C.red).set(r.x + 42, r.y - 3, C.stone4).set(r.x + 44, r.y - 4, C.stone4);
    }
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h, 2);
  },
  'mairie.ribbon': (b, r) => {
    // A roll of red and white striped ribbon on a hook, left over from Pognon's ribbon cutting.
    const x = r.x + 6;
    const y = r.y + 4;
    b.vline(x + 5, y - 2, y + 1, C.iron2);
    b.ellipse(x + 5, y + 6, 5, 5, C.red).ellipse(x + 5, y + 6, 2, 2, C.wood2);
    for (const [dx, dy] of [[2, 3], [8, 3], [1, 7], [9, 8], [5, 10]] as const) b.set(x + dx, y + dy, C.white);
    for (let i = 0; i < 7; i++) b.set(x + 9 + (i % 2), y + 9 + i, i % 2 === 0 ? C.red : C.white);
  },
  'mairie.board': (b, r) => {
    corkBoard(b, r.x, r.y, r.w, r.h);
    // The official notice: nothing is decided yet. Someone added a word in blue pen.
    sheet(b, r.x + 4, r.y + 4, 20, 26, C.white, C.stone1, C.red);
    b.rect(r.x + 7, r.y + 7, 5, 4, C.gold2).rect(r.x + 14, r.y + 8, 6, 2, C.purple1);
    b.line(r.x + 12, r.y + 25, r.x + 15, r.y + 27, C.blue).line(r.x + 15, r.y + 27, r.x + 20, r.y + 23, C.blue).hline(r.x + 10, r.x + 21, r.y + 28, C.blue);
    sheet(b, r.x + 26, r.y + 5, 10, 12, C.gold2, C.purple1, C.purple2);
    sheet(b, r.x + 27, r.y + 20, 9, 11, C.wallMint, C.green1, C.blue);
  },
  'mairie.archivesDoor': (b, r, s) => {
    const open = on(s, 'e07');
    sideDoor(b, r, FLOOR.mairie as number, { color: C.wood2, frame: C.stone4, open, inside: C.wood1 });
    if (open) {
      // A glimpse of the archive shelves.
      for (let y = r.y + 22; y < r.y + 52; y += 9) b.hline(r.x + 12, r.x + 20, y, C.wood4).rect(r.x + 13, y - 5, 2, 5, C.cream).rect(r.x + 16, y - 4, 3, 4, C.ochre0);
    } else {
      // Staff only: a no-entry disc.
      blob(b, r.x + 15, r.y + 26, 4, 4, C.red);
      b.hline(r.x + 13, r.x + 17, r.y + 26, C.white);
    }
  },
};

// ---------- archives ----------

const ARCHIVE_WALL = mix(C.ochre1, C.stone3, 0.5);

const archives: Backdrop = (b) => {
  const f = FLOOR.archives as number;
  planks(b, f, C.wood3, C.wood1, 4);
  room(b, { wall: ARCHIVE_WALL, floorY: f, left: true, skirting: C.wood1, seed: 4 });
  // A small high window and its dusty beam of light falling on the table.
  windowPane(b, { x: 226, y: 14, w: 30, h: 24 }, C.wood3);
  for (let y = 38; y < f + 24; y++) {
    const t = (y - 38) / (f + 24 - 38);
    for (let x = Math.round(226 - t * 30); x < Math.round(256 + t * 4); x++) {
      if ((x + y) % 2 === 0 && rnd(x, y, 3) < 0.85) {
        const c = b.get(x, y);
        if (c >= 0) b.set(x, y, light(c, 0.13));
      }
    }
  }
  // Pipes under the ceiling, boxes on a high shelf.
  b.rect(SIDE + 1, 7, W - SIDE - 1, 3, C.iron2).hline(SIDE + 1, W - 1, 7, C.iron3).hline(SIDE + 1, W - 1, 10, C.outline);
  for (let x = 70; x < W; x += 60) b.rect(x, 6, 3, 5, C.iron1);
  // Binders on a low shelf under the photos.
  box(b, 50, 78, 52, f + 2 - 78, C.wood2);
  b.rect(52, 80, 48, 13, C.wood0).rect(52, 96, 48, 13, C.wood0);
  for (let i = 0; i < 12; i++) {
    const c = [C.stone2, C.brick1, C.green1, C.blueDark][i % 4];
    b.rect(53 + i * 4, 81 + (i % 3 === 0 ? 1 : 0), 3, 12 - (i % 3 === 0 ? 1 : 0), c).set(54 + i * 4, 84, C.white);
    b.rect(53 + i * 4, 97, 3, 12, [C.blueDark, C.stone2, C.brick1, C.green1][i % 4]).set(54 + i * 4, 100, C.white);
  }
  // The side cabinet the green lamp stands on, and cardboard boxes.
  const lamp = rectOf('archives.lamp');
  box(b, 270, lamp.y + lamp.h, 44, f + 6 - lamp.y - lamp.h, C.wood2);
  b.frame(274, lamp.y + lamp.h + 4, 36, 9, C.wood1).rect(289, lamp.y + lamp.h + 7, 6, 2, C.brass).frame(274, lamp.y + lamp.h + 15, 36, 9, C.wood1).rect(289, lamp.y + lamp.h + 18, 6, 2, C.brass);
  box(b, 206, 60, 20, 14, C.cork);
  box(b, 208, 48, 16, 12, C.corkDark);
  b.rect(212, 64, 8, 4, C.white).rect(213, 52, 6, 3, C.white).rect(204, 74, 26, 3, C.wood2).frame(204, 74, 26, 3, C.outline);
};

const archivesProps: Record<string, Prop> = {
  'archives.door': (b, r) => sideDoor(b, r, FLOOR.archives as number, { color: C.wood2, frame: C.stone4 }),
  'archives.tornPhoto': (b, r) => {
    // A torn piece of an old photo pinned under the others: the corner of a stone table and a chessboard.
    const x = r.x + 5;
    const y = r.y + 5;
    b.rect(x, y, 12, 10, C.sepia3).rect(x + 1, y + 4, 7, 5, C.sepia2).hline(x + 2, x + 7, y + 7, C.sepia0).rect(x + 3, y + 5, 2, 2, C.sepia1);
    b.frame(x - 1, y - 1, 14, 12, C.outline);
    for (let i = 0; i < 10; i += 2) b.set(x + 12, y + i, C.sepia1);
    b.rect(x + 5, y - 1, 2, 2, C.red);
    // Archibald's note pinned beside it: found last night while tidying up.
    b.rect(x, y + 12, 9, 6, C.white).hline(x + 1, x + 7, y + 14, C.ink).hline(x + 1, x + 5, y + 16, C.ink).frame(x - 1, y + 11, 11, 8, C.outline);
  },
  'archives.photos': (b, r) => {
    // Old photos of the lake: families, picnics, ducks. Not a single casino.
    const frames: [number, number, number, number][] = [
      [0, 0, 20, 15],
      [22, 1, 20, 13],
      [2, 17, 17, 15],
      [21, 16, 21, 16],
    ];
    frames.forEach(([dx, dy, w, h], i) => {
      picture(b, r.x + dx, r.y + dy, w, h, i % 2 === 0 ? C.wood1 : C.iron0, (x, y, pw, ph) => {
        lakeView(b, x, y, pw, ph, true);
        const hz = y + Math.floor(ph * 0.45);
        if (i === 0) b.rect(x + 4, hz - 3, 2, 5, C.sepia0).rect(x + 8, hz - 4, 2, 6, C.sepia0).rect(x + 11, hz - 2, 2, 4, C.sepia0);
        if (i === 1) b.rect(x + 3, hz + 3, 9, 3, C.sepia3).rect(x + 5, hz + 1, 2, 2, C.sepia0).rect(x + 9, hz + 1, 2, 2, C.sepia0);
        if (i === 2) b.rect(x + 4, hz + 2, 3, 2, C.sepia0).set(x + 7, hz + 1, C.sepia0).rect(x + 9, hz + 4, 2, 1, C.sepia0);
        if (i === 3) b.ellipse(x + 12, hz - 4, 3, 3, C.sepia1).vline(x + 12, hz - 2, hz, C.sepia0).rect(x + 3, hz + 2, 6, 2, C.sepia0).vline(x + 6, hz - 2, hz + 2, C.sepia0);
      });
    });
  },
  'archives.cabinet': (b, r, s) => {
    box(b, r.x, r.y, r.w, r.h, C.wood2);
    b.rect(r.x + 1, r.y + 1, r.w - 2, 3, C.wood4).rect(r.x + 2, r.y + r.h - 4, r.w - 4, 3, C.wood0);
    // Twenty-four drawers, four rows of six, numbered from the bottom row up and from left to right (19 to 24 on
    // top), each with a label holder and a brass pull.
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 6; i++) {
        const n = (3 - j) * 6 + i + 1;
        const x = r.x + 3 + i * 14;
        const y = r.y + 5 + j * 17;
        const pulled = n === 21 && on(s, 'e09');
        if (pulled) {
          // Drawer 21 gave its plan and was left ajar.
          b.rect(x, y, 13, 16, C.black);
          box(b, x, y + 3, 13, 16, C.wood5);
          b.rect(x + 1, y + 1, 11, 2, C.wood1);
          b.rect(x + 3, y + 7, 7, 3, C.paper).rect(x + 5, y + 13, 3, 2, C.brassHi);
          continue;
        }
        box(b, x, y, 13, 16, rnd(i, j, 2) < 0.3 ? C.wood3 : C.wood4);
        b.rect(x + 3, y + 3, 7, 4, C.paper).frame(x + 2, y + 2, 9, 6, C.brass);
        // Tally marks stand for the number.
        for (let k = 0; k < 1 + (n % 3); k++) b.set(x + 4 + k * 2, y + 4, C.ink).set(x + 4 + k * 2, y + 5, C.ink);
        b.rect(x + 5, y + 10, 3, 2, C.brass).set(x + 5, y + 10, C.brassHi);
      }
    }
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h, 2);
    if (on(s, 'e08')) {
      // Nico's stepladder stands open against the cabinet: the two upper rows are within reach (E08).
      const lad = { x: r.x + 52, y: r.y + 22, w: 20, h: r.h - 22 + 9 };
      stamp(b, lad, (p) => {
        for (let y = 3; y < lad.h - 1; y++) {
          const k = (y - 3) / (lad.h - 5);
          const xl = Math.round(7 - k * 5);
          const xr = Math.round(11 + k * 5);
          p.set(xl, y, C.wood6).set(xl + 1, y, C.wood5).set(xr, y, C.wood5).set(xr + 1, y, C.wood3);
          if ((y - 3) % 9 === 6) p.hline(xl + 2, xr - 1, y, C.wood6).hline(xl + 2, xr - 1, y + 1, C.wood3);
        }
        p.rect(4, 1, 12, 3, C.wood6).hline(4, 15, 3, C.wood4);
      });
      shadow(b, lad.x + 2, lad.x + 18, lad.y + lad.h - 1, 2);
    }
  },
  'archives.table': (b, r) => {
    stamp(b, r, (p) => {
      tableShape(p, r.w, r.h, 4, C.wood4);
      // An open register, biscuit crumbs, a well-chewed pencil.
      p.rect(8, 2, 9, 4, C.paper).rect(18, 2, 9, 4, C.paper).vline(17, 2, 5, C.sepia1).hline(9, 15, 4, C.sepia1).hline(19, 25, 4, C.sepia1);
      p.set(32, 6, C.crumb).set(35, 5, C.crumb).set(37, 7, C.crumb).set(34, 7, C.crust2).set(40, 6, C.crumb);
      p.line(42, 7, 49, 5, C.yellow).set(41, 7, C.wood5).set(50, 5, C.pink);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h - 1, 2);
  },
  'archives.lamp': (b, r) => {
    const cx = r.x + 12;
    // The pool of light on the wall first, then the lamp over it.
    for (let y = r.y + 14; y < r.y + r.h - 3; y++) {
      const half = 4 + Math.round((y - r.y - 14) * 0.3);
      for (let x = cx - half; x <= cx + half; x++) if ((x + y) % 2 === 0) b.set(x, y, mix(ARCHIVE_WALL, C.lamp, 0.7));
    }
    stamp(b, r, (p) => {
      // Green glass shade, brass arm and foot, a pull chain.
      trap(p, 5, 12, 5, 18, 2, 21, C.green2);
      p.hline(5, 18, 5, C.green4).hline(4, 12, 7, C.green3).hline(2, 21, 13, C.lamp).hline(3, 20, 12, C.green1);
      p.rect(11, 14, 2, 20, C.brass).vline(11, 14, 33, C.brassHi).rect(5, 34, 14, 4, C.brass).hline(5, 18, 34, C.brassHi).rect(4, 38, 16, 2, C.bronze0);
      p.vline(17, 14, 19, C.brassHi).set(17, 20, C.brass);
    });
  },
};

// ---------- mediaIn: the media library ----------

const mediaIn: Backdrop = (b) => {
  const f = FLOOR.mediaIn as number;
  carpet(b, f, 0x6c88a8, 5);
  room(b, { wall: C.wallCream, floorY: f, left: true, skirting: C.wood4, seed: 5 });
  // A big sunny window above the reading table.
  windowPane(b, { x: 212, y: 22, w: 54, h: 50 }, C.white, (bb, r) => {
    bb.gradient(r.x, r.y, r.w, r.h, [C.sky1, C.sky2, C.sky3]);
    bb.ellipse(r.x + 10, r.y + 30, 12, 14, C.green2).ellipse(r.x + 7, r.y + 24, 6, 7, C.green3).ellipse(r.x + 40, r.y + 14, 9, 3, C.cloud).rect(r.x, r.y + r.h - 5, r.w, 5, C.green3);
  });
  // The "quiet please" poster: a face with a finger on its lips.
  picture(b, 144, 32, 22, 26, C.teal, (x, y, w, h) => {
    b.rect(x, y, w, h, C.white).ellipse(x + 9, y + 10, 5, 6, C.skin).set(x + 7, y + 8, C.ink).set(x + 11, y + 8, C.ink).vline(x + 9, y + 10, y + 16, C.skinDark).hline(x + 8, x + 10, y + 13, C.redDark);
  });
  // The armchair where the professor dozes.
  stamp(b, { x: 166, y: 74, w: 44, h: 44 }, (p) => {
    p.rect(6, 0, 32, 30, C.brick1).rect(6, 0, 32, 3, C.brick3).vline(37, 3, 29, C.brick0);
    for (let y = 6; y < 26; y += 7) for (let x = 11; x < 34; x += 7) p.set(x, y, C.brick0);
    p.rect(0, 20, 8, 20, C.brick1).rect(36, 20, 8, 20, C.brick1).rect(0, 20, 8, 3, C.brick3).rect(36, 20, 8, 3, C.brick3);
    p.rect(8, 28, 28, 10, C.brick2).rect(2, 40, 4, 3, C.wood1).rect(38, 40, 4, 3, C.wood1);
  });
  // A second bookcase, lower, with a globe on it; the desk of the catalogue computer.
  box(b, 136, 66, 30, f + 2 - 66, C.wood4);
  b.rect(138, 68, 26, 13, C.wood1).rect(138, 84, 26, 13, C.wood1).rect(138, 100, 26, 11, C.wood1);
  books(b, 139, 163, 69, 12, 31);
  books(b, 139, 163, 85, 12, 32);
  books(b, 139, 160, 101, 10, 33);
  blob(b, 151, 58, 5, 5, C.water2);
  b.rect(148, 56, 3, 3, C.green3).rect(152, 59, 3, 2, C.green3).rect(150, 64, 3, 2, C.brass).line(146, 54, 156, 62, C.brass);
  const pc = rectOf('mediaIn.computer');
  box(b, pc.x - 6, pc.y + pc.h, pc.w + 12, 4, C.wood5);
  b.rect(pc.x - 4, pc.y + pc.h + 4, 3, f + 6 - pc.y - pc.h - 4, C.wood3).rect(pc.x + pc.w + 1, pc.y + pc.h + 4, 3, f + 6 - pc.y - pc.h - 4, C.wood3);
  b.frame(pc.x - 5, pc.y + pc.h + 3, 5, f + 4 - pc.y - pc.h, C.outline).frame(pc.x + pc.w, pc.y + pc.h + 3, 5, f + 4 - pc.y - pc.h, C.outline);
  shadow(b, pc.x - 4, pc.x + pc.w + 4, f + 7, 2);
};

const mediaInProps: Record<string, Prop> = {
  'mediaIn.door': (b, r) => sideDoor(b, r, FLOOR.mediaIn as number, { color: C.iron2, frame: C.iron1, glass: true }),
  'mediaIn.shelves': (b, r) => {
    box(b, r.x, r.y, r.w, r.h, C.wood4);
    const mid = r.x + Math.floor(r.w / 2);
    for (let j = 0; j < 5; j++) {
      const y = r.y + 3 + j * 13;
      b.rect(r.x + 3, y, r.w - 6, 12, C.wood1);
      books(b, r.x + 3, mid - 1, y + 1, 11, j * 2 + 1);
      books(b, mid + 1, r.x + r.w - 3, y + 1, 11, j * 2 + 2);
      b.hline(r.x + 3, r.x + r.w - 4, y + 12, C.wood6);
    }
    b.rect(mid - 1, r.y + 3, 2, r.h - 6, C.wood3);
    // Section labels (local history, cooking, crime) as coloured tabs; a book lying flat; a little step stool.
    b.rect(r.x + 6, r.y + 15, 6, 2, C.yellow).rect(mid + 5, r.y + 28, 6, 2, C.pink).rect(r.x + 20, r.y + 41, 6, 2, C.blueLight);
    b.rect(mid + 22, r.y + 62, 12, 3, C.red).hline(mid + 22, mid + 33, r.y + 62, C.pink);
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h, 2);
  },
  'mediaIn.table': (b, r, s) => {
    stamp(b, r, (p) => {
      tableShape(p, r.w, r.h, 10, C.wood5);
      // A rampart of books, an open book, crumbs, the same chewed pencil as in the archives.
      const stack = (x: number, w: number, n: number, seed: number) => {
        for (let i = 0; i < n; i++) {
          const c = [C.red, C.blue, C.green2, C.gold1, C.violet, C.brick1, C.teal][Math.floor(rnd(i, seed, 5) * 7)];
          const dx = Math.floor(rnd(i, seed, 6) * 2);
          p.rect(x + dx, 9 - i * 2, w, 2, c).set(x + dx + w - 1, 9 - i * 2, C.paper).set(x + dx + 1, 9 - i * 2, light(c, 0.4));
        }
      };
      stack(3, 9, 5, 1);
      stack(13, 8, 3, 2);
      stack(22, 9, 4, 3);
      p.rect(32, 7, 7, 4, C.paper).rect(40, 7, 7, 4, C.paper).vline(39, 6, 10, C.sepia1).hline(33, 37, 8, C.sepia2).hline(41, 45, 8, C.sepia2).hline(32, 38, 10, C.paperShade).hline(40, 46, 10, C.paperShade);
      if (!on(s, 'taken.mediaIn.table')) {
        // Its bookmark: half a sheet of music, torn down its left edge, sticking out of the spine.
        for (let y = 0; y <= 6; y++) p.hline(37 + (y % 2), 43, y, C.white);
        for (let y = 1; y <= 5; y += 2) p.hline(39, 42, y, C.stone3);
        p.set(40, 2, C.ink).set(42, 4, C.ink).vline(43, 1, 6, C.paperShade);
      }
      p.set(45, 11, C.crumb).set(47, 12, C.crumb).set(46, 13, C.crust2);
      p.line(40, 13, 47, 14, C.yellow).set(48, 14, C.pink);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h - 1, 2);
  },
  'mediaIn.computer': (b, r) => {
    stamp(b, r, (p) => {
      // A beige veteran: fat screen, green catalogue lines, keyboard.
      p.rect(2, 1, 24, 20, C.cream).hline(2, 25, 1, C.white).vline(25, 2, 20, C.paperShade).hline(2, 25, 20, C.paperShade);
      p.rect(5, 4, 18, 12, C.green0);
      for (let y = 6; y < 15; y += 2) p.hline(7, 12 + ((y * 5) % 9), y, C.green4);
      p.rect(20, 13, 2, 2, C.green5).set(23, 18, C.green4).rect(5, 18, 6, 1, C.stone3);
      p.rect(10, 21, 8, 3, C.paperShade);
      p.rect(1, 25, 26, 6, C.cream).hline(1, 26, 25, C.white);
      for (let x = 3; x < 25; x += 2) p.set(x, 27, C.stone2).set(x + 1, 29, C.stone2);
    });
  },
};

// ---------- music: the music school ----------

// The colours of the seven note stickers (do to si), shared by the piano keys and the poster.
export const NOTE_COLORS: readonly Color[] = [C.red, C.orange, C.yellow, C.green3, C.blueLight, C.blue, C.violet];

const music: Backdrop = (b) => {
  const f = FLOOR.music as number;
  planks(b, f, C.wood6, C.wood4, 6);
  room(b, { wall: C.wallMint, floorY: f, skirting: C.white, seed: 6 });
  // A stave running along the wall like a frieze, with a tune of round notes.
  for (let k = 0; k < 5; k++) b.hline(0, W - 1, 8 + k * 3, C.wallMintDark);
  for (let i = 0; i < 26; i++) {
    const x = 6 + i * 12 + Math.floor(rnd(i, 1, 2) * 4);
    const y = 9 + Math.floor(rnd(i, 2, 2) * 5) * 3 - 1;
    b.ellipse(x, y + 1, 2, 1, dark(C.wallMintDark, 0.35)).vline(x + 2, y - 5, y + 1, dark(C.wallMintDark, 0.35));
  }
  // A window above the piano, with a curtain tied back.
  windowPane(b, { x: 44, y: 26, w: 42, h: 38 }, C.white, (bb, r) => {
    bb.gradient(r.x, r.y, r.w, r.h, [C.sky1, C.sky2, C.sky3]);
    bb.rect(r.x, r.y + r.h - 9, r.w, 9, C.brick2).rect(r.x, r.y + r.h - 12, r.w, 3, C.roof1).ellipse(r.x + 28, r.y + 8, 7, 3, C.cloud);
  });
  for (let y = 24; y < 68; y++) {
    const wdt = y < 44 ? 9 - Math.round((y - 24) / 4) : 4 + Math.round((y - 44) / 5);
    b.hline(36, 36 + wdt, y, y % 4 === 0 ? C.orange : C.yellow);
  }
  b.rect(34, 22, 62, 3, C.wood3).frame(34, 22, 62, 3, C.outline).rect(36, 43, 6, 2, C.red);
  // A guitar on the wall and a drum in the corner.
  stamp(b, { x: 282, y: 26, w: 20, h: 50 }, (p) => {
    p.rect(8, 2, 3, 24, C.wood2).rect(7, 0, 5, 5, C.wood1);
    p.ellipse(9, 30, 6, 6, C.wood5).ellipse(9, 40, 8, 8, C.wood5).ellipse(9, 36, 3, 3, C.wood0).rect(6, 43, 7, 2, C.wood1);
    p.vline(9, 4, 43, C.chrome);
  });
  // The piano stool.
  const piano = rectOf('music.piano');
  box(b, piano.x + 22, f + 2, 20, 4, C.redDark);
  b.rect(piano.x + 24, f + 6, 2, 9, C.wood1).rect(piano.x + 38, f + 6, 2, 9, C.wood1).hline(piano.x + 23, piano.x + 40, f + 3, C.red);
  shadow(b, piano.x + 22, piano.x + 42, f + 15, 2);
};

const musicProps: Record<string, Prop> = {
  'music.fork': (b, r) => {
    stamp(b, r, (p) => {
      // A tuning fork lying on top of the piano: two prongs, the stem and its little ball.
      p.hline(9, 19, 16, C.chrome).hline(9, 19, 20, C.iron3).vline(8, 16, 20, C.iron3).hline(4, 7, 18, C.iron3).rect(2, 17, 2, 3, C.chrome);
      p.hline(12, 16, 16, C.white).set(2, 17, C.white);
    });
    b.hline(r.x + 13, r.x + 15, r.y + 11, C.white).vline(r.x + 14, r.y + 10, r.y + 12, C.white);
  },
  'music.piano': (b, r) => {
    stamp(b, r, (p) => {
      const w = r.w;
      // Upright piano: case, lid, music desk, keyboard, pedals.
      p.rect(1, 2, w - 2, r.h - 4, C.wood2).rect(0, 0, w, 3, C.wood3).hline(0, w - 1, 0, C.wood5);
      p.frame(4, 5, w - 8, 12, C.wood1).hline(5, w - 6, 6, C.wood4);
      p.rect(22, 8, 18, 8, C.wood3).rect(24, 9, 14, 6, C.white).hline(26, 35, 11, C.stone2).hline(26, 33, 13, C.stone2);
      // A metronome on top would fall: it sits on the desk ledge.
      p.rect(8, 10, 5, 7, C.wood4).line(10, 16, 11, 9, C.chrome);
      p.rect(0, 19, w, 3, C.wood3).hline(0, w - 1, 19, C.wood5);
      p.rect(2, 22, w - 4, 6, C.white);
      // Seven white keys per octave, each with its coloured note sticker; black keys in twos and threes.
      for (let x = 2; x < w - 2; x += 4) p.vline(x, 22, 27, C.stone3);
      for (let k = 0; k < 14; k++) {
        const kx = 3 + k * 4;
        p.rect(kx, 26, 3, 1, NOTE_COLORS[k % 7]);
        if (k % 7 !== 2 && k % 7 !== 6) p.rect(kx + 2, 22, 3, 3, C.ink);
      }
      p.rect(0, 28, w, 2, C.wood1);
      p.frame(4, 31, w - 8, 8, C.wood1).hline(5, w - 6, 32, C.wood4);
      p.rect(0, 20, 3, r.h - 22, C.wood3).rect(w - 3, 20, 3, r.h - 22, C.wood1);
      p.rect(27, 40, 3, 2, C.brass).rect(33, 40, 3, 2, C.brass);
      p.rect(0, r.h - 2, w, 2, C.wood0);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h - 1, 2);
  },
  'music.stand': (b, r, s) => {
    stamp(b, r, (p) => {
      // Tripod, stem, the tray with its lip, and a luggage label on a string for the name.
      p.vline(12, 18, 41, C.iron2).vline(11, 18, 41, C.iron3);
      p.line(12, 40, 4, 47, C.iron2).line(12, 40, 20, 47, C.iron2).line(12, 40, 12, 47, C.iron1);
      p.rect(2, 2, 20, 16, C.iron1).frame(2, 2, 20, 16, C.iron2).rect(1, 17, 22, 2, C.iron2);
      for (let x = 5; x < 20; x += 4) p.vline(x, 4, 15, C.iron0);
      p.line(21, 18, 22, 23, C.ochre1).rect(20, 23, 4, 5, C.cream).set(21, 25, C.ink);
      if (!on(s, 'taken.music.stand')) {
        // Half of a handwritten score, torn down the middle: a stave and two notes.
        for (let y = 3; y <= 16; y++) p.hline(4, 11 + ((y * 5) % 3), y, C.white);
        for (let y = 6; y <= 14; y += 2) p.hline(5, 10, y, C.stone3);
        p.rect(6, 7, 2, 2, C.ink).rect(9, 11, 2, 2, C.ink);
      }
    });
  },
  'music.lockers': (b, r, s) => {
    const open = on(s, 'e14');
    box(b, r.x, r.y, r.w, r.h, C.iron1);
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 3; i++) {
        const x = r.x + 2 + i * 16;
        const y = r.y + 2 + j * 33;
        const c = [C.blueLight, C.pink, C.green4, C.yellow, C.orange, C.blueLight][j * 3 + i];
        const prof = j === 1 && i === 1;
        if (prof && open) {
          // The professor's locker, open: nothing left but one striped sock.
          b.rect(x, y, 16, 32, C.black).frame(x, y, 16, 32, C.outline);
          b.hline(x + 1, x + 14, y + 12, C.iron1);
          b.rect(x + 7, y + 20, 3, 6, C.red).rect(x + 7, y + 26, 6, 3, C.red).hline(x + 7, x + 9, y + 21, C.white).hline(x + 7, x + 9, y + 23, C.white).set(x + 12, y + 27, C.white);
          // The door swung to the left.
          b.rect(x - 5, y + 1, 5, 30, dark(c, 0.3)).frame(x - 6, y, 7, 32, C.outline);
          continue;
        }
        box(b, x, y, 16, 32, c);
        for (let k = 0; k < 3; k++) b.hline(x + 4, x + 11, y + 4 + k * 2, dark(c, 0.45));
        b.rect(x + 4, y + 12, 8, 4, C.white).hline(x + 5, x + 9 - (i % 2), y + 14, C.stone2);
        b.rect(x + 12, y + 19, 2, 4, C.iron3);
        if (prof) {
          // The four-digit padlock.
          b.rect(x + 9, y + 21, 6, 6, C.brass).frame(x + 9, y + 21, 6, 6, C.outline).frame(x + 10, y + 17, 4, 5, C.iron3);
          b.hline(x + 10, x + 13, y + 23, C.ink).hline(x + 10, x + 13, y + 25, C.brassHi);
        }
        // Stickers on the pupils' lockers.
        if (!prof) b.rect(x + 3 + ((i * 5 + j * 3) % 6), y + 24, 3, 3, [C.red, C.violet, C.teal][(i + j) % 3]);
      }
    }
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h, 2);
  },
  'music.poster': (b, r) => {
    b.rect(r.x, r.y, r.w, r.h, C.white).frame(r.x, r.y, r.w, r.h, C.outline);
    b.vline(r.x + r.w - 2, r.y + 1, r.y + r.h - 2, C.paperShade).hline(r.x + 1, r.x + r.w - 2, r.y + r.h - 2, C.paperShade);
    // A stave with the seven notes climbing, and under each its coloured sticker.
    for (let k = 0; k < 5; k++) b.hline(r.x + 3, r.x + r.w - 4, r.y + 6 + k * 3, C.stone3);
    for (let i = 0; i < 7; i++) {
      const x = r.x + 4 + i * 4;
      const y = r.y + 19 - i * 2;
      b.rect(x, y, 3, 2, C.ink).vline(x + 2, y - 5, y, C.ink);
      b.rect(x, r.y + 25, 3, 4, NOTE_COLORS[i]).set(x, r.y + 25, light(NOTE_COLORS[i], 0.5));
      // One to seven dots: the number of the note.
      for (let d = 0; d <= i; d++) b.set(x + (d % 3), r.y + 31 + Math.floor(d / 3), C.ink);
    }
    b.set(r.x + 4, r.y + 1, C.red).set(r.x + r.w - 5, r.y + 1, C.red);
  },
  'music.oil': (b, r) => {
    stamp(b, r, (p) => {
      // A small bottle of valve oil on the floor: dropper cap, golden oil, a white label with a red dot.
      p.rect(8, 10, 7, 11, C.gold1).rect(8, 10, 7, 2, C.glassHi).vline(8, 10, 20, C.gold3).vline(14, 12, 20, C.gold0).rect(9, 14, 5, 4, C.white).rect(11, 15, 2, 2, C.red);
      p.rect(10, 6, 3, 4, C.iron2).rect(11, 3, 1, 3, C.iron3).set(10, 6, C.chrome);
    });
    shadow(b, r.x + 8, r.x + 15, r.y + r.h - 1, 2);
  },
  'music.tuba': (b, r) => {
    stamp(b, r, (p) => {
      // A dented tuba standing on its bow: bell on top, coils, three valves, the owner's tag.
      p.ellipse(13, 6, 11, 5, C.brass).ellipse(13, 6, 8, 3, C.bronze0).ellipse(11, 6, 4, 2, C.black);
      p.hline(3, 22, 3, C.brassHi).set(5, 4, C.white);
      trap(p, 10, 18, 7, 19, 10, 16, C.brass);
      p.rect(8, 16, 12, 13, C.brass).rect(10, 18, 8, 9, C.bronze1).rect(11, 19, 6, 7, C.brass).rect(12, 20, 4, 5, C.bronze0);
      p.vline(8, 11, 28, C.brassHi).vline(19, 16, 28, C.bronze1);
      p.rect(6, 28, 16, 3, C.bronze1).hline(7, 20, 28, C.brass);
      for (let i = 0; i < 3; i++) p.rect(20, 13 + i * 4, 4, 2, C.chrome).set(24, 13 + i * 4, C.iron2);
      // Dents.
      p.set(15, 13, C.bronze0).set(16, 14, C.bronze0).set(10, 12, C.bronze0).rect(4, 22, 2, 2, C.bronze0);
      p.line(4, 14, 2, 19, C.ochre1).rect(0, 19, 5, 4, C.cream).set(2, 21, C.ink);
    });
    shadow(b, r.x + 4, r.x + r.w - 2, r.y + r.h - 1, 2);
  },
};

// ---------- belfry ----------

const belfry: Backdrop = (b) => {
  const f = FLOOR.belfry as number;
  planks(b, f, C.wood4, C.wood1, 7);
  stones(b, 0, 0, W, f, 21, C.stone3, C.stone1, 9);
  // The left wall, in shadow, slanting towards the viewer.
  for (let x = 0; x < SIDE; x++) {
    const base = sideBase(f, x);
    for (let y = 0; y <= base; y++) {
      const c = y < f ? b.get(x, y) : mix(C.stone3, C.stone1, rnd(x >> 3, y >> 3, 4));
      b.set(x, y, dark(c, 0.3));
    }
    b.set(x, base + 1, C.outline);
  }
  b.vline(SIDE, 0, f - 1, C.stone0).hline(SIDE, W - 1, f - 1, C.outline);
  // The timber floor of the bells above: joists, planks, the three holes of the ropes, a brace.
  b.rect(0, 0, W, 12, C.wood2).hline(0, W - 1, 12, C.outline).hline(0, W - 1, 11, C.wood0);
  for (let x = 10; x < W; x += 34) b.rect(x, 12, 8, 6, C.wood3).frame(x, 12, 8, 7, C.outline).hline(x + 1, x + 6, 13, C.wood5);
  for (let x = 0; x < W; x += 20) b.vline(x, 0, 10, C.wood0);
  b.line(SIDE + 2, 44, SIDE + 30, 18, C.wood1).line(SIDE + 3, 44, SIDE + 31, 18, C.wood3).line(SIDE + 4, 44, SIDE + 32, 18, C.wood1);
  // A cobweb in the corner, pigeon droppings and a few feathers on the floor.
  for (let i = 1; i <= 3; i++) b.line(W - 1, 19 + i * 7, W - 1 - i * 9, 19, C.stone5);
  b.line(W - 1, 19, W - 22, 40, C.stone5).line(W - 12, 19, W - 1, 30, C.stone5);
  b.set(226, f + 12, C.white).set(250, f + 8, C.white).set(252, f + 9, C.white).line(196, f + 14, 201, f + 12, C.stone5).line(264, f + 20, 268, f + 18, C.stone4);
  // The narrow sound opening with its louvres; its ledge is where the pigeon sits.
  const sill = rectOf('belfry.sill');
  const ox = sill.x + 4;
  const ow = sill.w - 8;
  const top = sill.y - 16;
  const ledge = sill.y + 17;
  b.rect(ox - 2, top - 2, ow + 4, ledge - top + 2, C.stone5).frame(ox - 2, top - 2, ow + 4, ledge - top + 3, C.outline);
  b.rect(ox, top, ow, ledge - top, C.sky1);
  for (let y = top + 2; y < ledge - 12; y += 5) b.rect(ox, y, ow, 2, C.wood2).hline(ox, ox + ow - 1, y, C.wood4);
  b.rect(sill.x, ledge, sill.w, 5, C.stone4).hline(sill.x, sill.x + sill.w - 1, ledge, C.white).frame(sill.x, ledge, sill.w, 5, C.outline);
  b.rect(sill.x + 2, ledge + 5, sill.w - 4, 2, C.stone1);
  // A coil of spare rope and an oil lantern near the door.
  blob(b, 112, f + 4, 9, 4, C.ochre1);
  b.ellipse(112, f + 4, 5, 2, C.ochre0).ellipse(112, f + 4, 2, 1, C.wood1).hline(105, 119, f + 2, C.ochre2);
  shadow(b, 104, 120, f + 9, 2);
};

const belfryProps: Record<string, Prop> = {
  'belfry.door': (b, r) => sideDoor(b, r, FLOOR.belfry as number, { color: C.wood2, frame: C.stone4 }),
  'belfry.wall': (b, r, s) => {
    const sx = r.x + 14;
    const sy = r.y + 18;
    if (on(s, 'e18')) {
      // The stone has slid aside: an empty little hiding place behind it.
      b.rect(sx, sy, 18, 9, C.black).frame(sx - 1, sy - 1, 20, 11, C.outline);
      b.hline(sx + 1, sx + 16, sy + 8, C.stone0).set(sx + 4, sy + 7, C.stone2).set(sx + 11, sy + 7, C.stone2);
      box(b, sx + 13, sy + 2, 18, 9, C.stone5);
      b.hline(sx + 14, sx + 29, sy + 11, C.stone0);
      // Dust on the floor of the wall.
      b.set(sx + 3, sy + 11, C.stone5).set(sx + 6, sy + 12, C.stone5).set(sx + 9, sy + 11, C.stone5);
    } else {
      // One stone sits badly: paler, proud of the wall, with open joints all around.
      box(b, sx, sy, 18, 9, C.stone5);
      b.frame(sx - 1, sy - 1, 20, 11, C.stone0).hline(sx, sx + 18, sy + 10, C.black).vline(sx + 19, sy, sy + 9, C.black);
      b.set(sx + 4, sy + 3, C.stone3).set(sx + 12, sy + 5, C.stone3);
    }
    // Moss and an iron ring higher up.
    b.rect(r.x + 3, r.y + 36, 5, 2, C.moss1).set(r.x + 5, r.y + 35, C.moss2).rect(r.x + 34, r.y + 6, 4, 2, C.moss0);
    ring(b, r.x + 9, r.y + 8, 3, C.iron0);
    b.set(r.x + 9, r.y + 4, C.iron2);
  },
  'belfry.ropes': (b, r) => {
    // Thick, thin and medium: each rope comes down through its hole and ends with a handle carved like its bell.
    const rope = (cx: number, thick: number, size: number) => {
      b.ellipse(cx, r.y - 4, thick + 2, 2, C.black);
      const bottom = r.y + 62;
      for (let y = r.y - 4; y < bottom; y++) {
        for (let k = 0; k < thick; k++) b.set(cx - Math.floor(thick / 2) + k, y, (y + k * 2) % 4 < 2 ? C.ochre2 : C.ochre0);
        b.set(cx - Math.floor(thick / 2) - 1, y, C.outline).set(cx - Math.floor(thick / 2) + thick, y, C.outline);
      }
      // The handle: a wooden bell, large / small / medium.
      const hw = size;
      const hh = Math.round(size * 1.6);
      stamp(b, { x: cx - hw - 2, y: bottom, w: hw * 2 + 5, h: hh + 6 }, (p) => {
        const c = hw + 2;
        for (let j = 0; j < hh; j++) {
          const t = j / (hh - 1);
          const half = Math.max(1, Math.round(hw * (0.4 + 0.6 * t * t)));
          p.hline(c - half, c + half, 1 + j, C.wood4);
          p.set(c - half, 1 + j, C.wood6).set(c + half, 1 + j, C.wood2);
        }
        p.hline(c - hw - 1, c + hw + 1, hh + 1, C.wood3).rect(c - 1, hh + 2, 2, 2, C.wood1);
      });
      // The frayed end.
      b.vline(cx, bottom + hh + 6, bottom + hh + 12, C.ochre1).set(cx - 1, bottom + hh + 12, C.ochre0).set(cx + 1, bottom + hh + 11, C.ochre0);
    };
    rope(r.x + 12, 4, 8);
    rope(r.x + 32, 2, 4);
    rope(r.x + 52, 3, 6);
  },
  'belfry.pigeon': (b, r) => {
    // He sits on a sheet of paper and does not intend to move.
    b.rect(r.x + 3, r.y + 14, 19, 3, C.paper).hline(r.x + 3, r.x + 21, r.y + 16, C.paperShade).set(r.x + 5, r.y + 15, C.sepia1).set(r.x + 19, r.y + 15, C.sepia1);
    stamp(b, { x: r.x + 2, y: r.y, w: 22, h: 16 }, (p) => {
      p.ellipse(10, 9, 7, 5, C.iron3).ellipse(8, 10, 5, 3, C.iron2).hline(4, 11, 12, C.iron1).hline(5, 10, 10, C.iron1);
      p.rect(0, 9, 4, 3, C.iron2).set(0, 12, C.iron1);
      p.ellipse(16, 4, 3, 3, C.iron3).rect(14, 6, 4, 3, C.green2).set(15, 7, C.violet).set(16, 8, C.violet);
      p.set(17, 3, C.orange).set(17, 4, C.ink).rect(19, 4, 2, 1, C.yellow);
      p.set(8, 6, C.chrome).set(10, 5, C.chrome);
    });
  },
  'belfry.sill': (b, r) => {
    // The sheet he was sitting on, a little crumpled, and one feather.
    trap(b, r.y + 12, r.y + 16, r.x + 5, r.x + 19, r.x + 3, r.x + 20, C.paper);
    b.hline(r.x + 5, r.x + 19, r.y + 11, C.outline).line(r.x + 4, r.y + 12, r.x + 2, r.y + 16, C.outline).line(r.x + 20, r.y + 12, r.x + 21, r.y + 16, C.outline);
    b.hline(r.x + 7, r.x + 16, r.y + 13, C.sepia1).hline(r.x + 6, r.x + 14, r.y + 15, C.sepia1).set(r.x + 19, r.y + 12, C.paperShade);
    b.line(r.x + 14, r.y + 9, r.x + 22, r.y + 5, C.iron3).line(r.x + 15, r.y + 10, r.x + 22, r.y + 6, C.chrome).set(r.x + 13, r.y + 10, C.iron1);
  },
  'belfry.window': (b, r) => {
    // An arched opening: the whole town below and, far away, the lake shining in the sun.
    const rad = r.w / 2;
    const inside = (x: number, y: number, inset: number) => {
      if (x < r.x + inset || x >= r.x + r.w - inset || y >= r.y + r.h - inset) return false;
      const dy = r.y + rad - y;
      if (dy <= 0) return true;
      const dx = x - (r.x + rad - 0.5);
      return dx * dx + dy * dy <= (rad - inset) * (rad - inset);
    };
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        if (!inside(x, y, 0)) continue;
        if (!inside(x, y, 1)) b.set(x, y, C.outline);
        else if (!inside(x, y, 4)) b.set(x, y, (x + y) % 7 === 0 ? C.stone4 : C.stone5);
        else {
          const v = y - r.y;
          let c: Color = v < 20 ? C.sky1 : v < 25 ? C.sky3 : v < 28 ? C.water3 : v < 31 ? C.green3 : C.ochre2;
          if (v >= 25 && v < 28 && (x * 3 + y) % 5 === 0) c = C.waterHi;
          if (v >= 31) c = rnd(x >> 2, y >> 2, 9) < 0.5 ? C.roof1 : rnd(x >> 1, y >> 1, 8) < 0.4 ? C.ochre3 : C.roof2;
          if (v >= 28 && v < 31 && x % 6 === 0) c = C.green1;
          b.set(x, y, c);
        }
      }
    }
    b.ellipse(r.x + 12, r.y + 12, 5, 2, C.cloud);
    for (let x = r.x + 4; x < r.x + r.w - 4; x++) if (inside(x, r.y + r.h - 5, 4)) b.set(x, r.y + r.h - 5, C.stone5).set(x, r.y + r.h - 4, C.stone3);
  },
};

export const INDOOR_BACKDROPS: Partial<Record<PlaceId, Backdrop>> = { home, bakery, mairie, archives, mediaIn, music, belfry };
export const INDOOR_PROPS: Record<string, Prop> = { ...homeProps, ...bakeryProps, ...mairieProps, ...archivesProps, ...mediaInProps, ...musicProps, ...belfryProps };
