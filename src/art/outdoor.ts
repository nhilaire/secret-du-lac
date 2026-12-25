// The six outdoor scenes: Nico's street, the town centre, the lavoir, the front of the media library, the school
// gate and the church. Drawn from imagination (no photo yet, PRD "World and rendering"), on a sunny day.
import { PlaceId, Rect } from '../game/types';
import { Backdrop, blob, box, bricks, bush, corkBoard, cypress, dark, door, grass, light, mix, on, pavement, plaster, Prop, rectOf, ring, rnd, roof, shadow, sheet, sky, speckle, stamp, stones, trap, tree, W } from './kit';
import { C } from './palette';
import { Color, PixelBuffer } from './pixels';

// Where the ground starts in each outdoor scene.
const GROUND: Partial<Record<PlaceId, number>> = { street: 112, centre: 116, lavoir: 98, mediaOut: 116, school: 116, church: 116 };

// A small rectangular window of a house in the distance or on a facade.
function houseWindow(b: PixelBuffer, x: number, y: number, w: number, h: number, shutter: Color) {
  b.rect(x, y, w, h, C.glassDark).frame(x - 1, y - 1, w + 2, h + 2, C.outline);
  b.vline(x + Math.floor(w / 2), y, y + h - 1, C.white).set(x + 1, y + 1, C.glassHi);
  b.rect(x - 4, y - 1, 3, h + 2, shutter).rect(x + w + 1, y - 1, 3, h + 2, shutter);
  b.rect(x - 1, y + h + 1, w + 2, 1, C.stone4);
}

// A notice board on two posts standing on the ground; the board itself fills the top of the rect.
function standingBoard(b: PixelBuffer, r: Rect, ground: number, fill: (x: number, y: number, w: number, h: number) => void) {
  const bh = r.h - 10;
  b.rect(r.x + 3, r.y + bh, 2, ground - r.y - bh, C.wood2).rect(r.x + r.w - 5, r.y + bh, 2, ground - r.y - bh, C.wood2);
  b.vline(r.x + 5, r.y + bh, ground - 1, C.outline).vline(r.x + r.w - 3, r.y + bh, ground - 1, C.outline);
  // A little roof against the rain.
  corkBoard(b, r.x, r.y + 3, r.w, bh - 3);
  b.rect(r.x - 1, r.y, r.w + 2, 4, C.roof1).hline(r.x - 1, r.x + r.w, r.y, C.roof2).frame(r.x - 1, r.y, r.w + 2, 4, C.outline);
  fill(r.x + 3, r.y + 6, r.w - 6, bh - 9);
  shadow(b, r.x + 2, r.x + r.w, ground, 2);
}

// A garden bench seen from the front: slats, iron legs.
function parkBench(b: PixelBuffer, r: Rect, slat: Color) {
  stamp(b, r, (p) => {
    for (let j = 0; j < 3; j++) p.rect(1, 2 + j * 3, r.w - 2, 2, j === 0 ? light(slat, 0.3) : slat);
    p.rect(0, 12, r.w, 3, light(slat, 0.15)).hline(0, r.w - 1, 14, dark(slat, 0.3));
    for (const x of [3, r.w - 5]) p.rect(x, 1, 2, r.h - 2, C.iron1).rect(x - 1, r.h - 2, 4, 1, C.iron1);
  });
  shadow(b, r.x + 2, r.x + r.w, r.y + r.h - 1, 2);
}

// ---------- street: in front of Nico's house ----------

const street: Backdrop = (b) => {
  const g = 112;
  sky(b, g, 1);
  // The neighbour's garden: a tree behind a wooden fence.
  tree(b, 34, g, 24, 40, 3);
  for (let x = 0; x < 94; x += 8) {
    b.rect(x, 72 + (x % 16 === 0 ? 0 : 1), 7, g - 72, x % 16 === 0 ? C.wood5 : C.wood4);
    b.vline(x + 7, 73, g - 1, C.wood2).set(x + 3, 71, C.wood5);
  }
  b.hline(0, 93, 80, C.wood3).hline(0, 93, 102, C.wood3);
  // Far away on the right: a hedge and the top of the church bell wall.
  b.rect(296, 62, 14, 30, C.brick2).rect(300, 56, 6, 6, C.brick2).rect(299, 68, 3, 5, C.sky2).rect(304, 68, 3, 5, C.sky2);
  bush(b, 276, 316, g, 26, 5);
  // The house: ochre render, brick base and corners, canal-tile roof, a chimney.
  bricks(b, 238, 2, 14, 14, 2);
  b.frame(238, 2, 14, 13, C.outline).rect(236, 1, 18, 3, C.stone4).frame(236, 1, 18, 3, C.outline);
  roof(b, 88, 14, 196, 16);
  plaster(b, 94, 31, 184, g - 31, C.ochre2, 4);
  b.rect(94, 31, 184, 3, dark(C.ochre2, 0.25));
  bricks(b, 94, 98, 184, 14, 6);
  for (let y = 34; y < 98; y += 8) {
    b.rect(94, y, y % 16 === 2 ? 8 : 5, 7, C.brick2).rect(278 - (y % 16 === 2 ? 8 : 5), y, y % 16 === 2 ? 8 : 5, 7, C.brick2);
  }
  b.vline(93, 31, g - 1, C.outline).vline(278, 31, g - 1, C.outline);
  // Brick surround of the door, the lamp, the blue number plate.
  const d = rectOf('street.door');
  bricks(b, d.x - 5, d.y - 6, d.w + 10, d.h + 6, 8, C.brick1);
  b.frame(d.x - 5, d.y - 6, d.w + 10, d.h + 7, C.outline);
  b.rect(d.x - 7, g - 3, d.w + 14, 3, C.stone4).frame(d.x - 7, g - 3, d.w + 14, 4, C.outline);
  b.rect(183, 56, 5, 7, C.lamp).frame(182, 55, 7, 9, C.iron0).rect(183, 53, 5, 2, C.iron0).set(185, 58, C.white);
  b.rect(126, 62, 8, 6, C.blue).frame(125, 61, 10, 8, C.white).set(128, 64, C.white).set(131, 64, C.white).set(129, 66, C.white);
  // Shutters and sill of the window.
  const w = rectOf('street.window');
  b.rect(w.x - 8, w.y - 1, 7, w.h + 2, C.green2).frame(w.x - 8, w.y - 1, 7, w.h + 2, C.outline);
  b.rect(w.x + w.w + 1, w.y - 1, 7, w.h + 2, C.green2).frame(w.x + w.w + 1, w.y - 1, 7, w.h + 2, C.outline);
  for (let y = w.y + 2; y < w.y + w.h; y += 3) b.hline(w.x - 6, w.x - 4, y, C.green1).hline(w.x + w.w + 3, w.x + w.w + 5, y, C.green1);
  b.rect(w.x - 2, w.y + w.h, w.w + 4, 3, C.stone4).frame(w.x - 2, w.y + w.h, w.w + 4, 3, C.outline);
  // Pavement, kerb and road.
  pavement(b, g, C.pave2, C.pave0, 1, 136);
  b.rect(0, 134, W, 3, C.stone4).hline(0, W - 1, 134, C.stone5).hline(0, W - 1, 137, C.outline);
  b.rect(0, 138, W, 14, C.asphalt1);
  speckle(b, 0, 138, W, 14, C.asphalt0, 0.2, 2);
  speckle(b, 0, 138, W, 14, light(C.asphalt1, 0.2), 0.06, 3);
  for (let x = 10; x < W; x += 46) b.rect(x, 146, 22, 2, C.stone5);
  // The doormat, always there (the envelope lies on it at the start).
  const m = rectOf('street.doormat');
  trap(b, m.y + 2, m.y + 12, m.x + 3, m.x + m.w - 4, m.x, m.x + m.w - 1, C.wood4);
  trap(b, m.y + 4, m.y + 10, m.x + 5, m.x + m.w - 6, m.x + 3, m.x + m.w - 4, C.wood5);
  for (let x = m.x + 6; x < m.x + m.w - 6; x += 3) b.set(x, m.y + 7, C.rust1).set(x + 1, m.y + 6, C.rust1);
  b.hline(m.x + 3, m.x + m.w - 4, m.y + 1, C.outline).hline(m.x, m.x + m.w - 1, m.y + 13, C.outline);
  b.line(m.x + 2, m.y + 2, m.x - 1, m.y + 12, C.outline).line(m.x + m.w - 3, m.y + 2, m.x + m.w, m.y + 12, C.outline);
  shadow(b, m.x + 2, m.x + m.w - 2, m.y + 14, 2);
  // The saucer of the flowerpot: it stays behind when the pot is taken.
  const fp = rectOf('street.flowerpot');
  b.rect(fp.x + 5, fp.y + 21, 12, 2, C.roof0).hline(fp.x + 5, fp.x + 16, fp.y + 21, C.roof2).frame(fp.x + 4, fp.y + 20, 14, 4, C.outline);
};

const streetProps: Record<string, Prop> = {
  'street.door': (b, r) => {
    door(b, r, { color: C.teal, frame: C.stone5 });
    // A brass knocker and the letter slot.
    ring(b, r.x + Math.floor(r.w / 2), r.y + 12, 2, C.brassHi);
    b.rect(r.x + 12, r.y + 27, 12, 2, C.brass).hline(r.x + 13, r.x + 22, r.y + 28, C.ink);
  },
  'street.envelope': (b, r) => {
    trap(b, r.y + 3, r.y + 9, r.x + 8, r.x + 20, r.x + 6, r.x + 21, C.white);
    b.line(r.x + 8, r.y + 3, r.x + 14, r.y + 6, C.paperShade).line(r.x + 20, r.y + 3, r.x + 14, r.y + 6, C.paperShade);
    b.hline(r.x + 7, r.x + 21, r.y + 2, C.outline).hline(r.x + 5, r.x + 22, r.y + 10, C.outline);
    b.line(r.x + 7, r.y + 3, r.x + 5, r.y + 9, C.outline).line(r.x + 21, r.y + 3, r.x + 22, r.y + 9, C.outline);
    b.set(r.x + 14, r.y + 7, C.purple2).set(r.x + 13, r.y + 7, C.purple2);
  },
  'street.doormat': () => undefined,
  'street.mailbox': (b, r) => {
    // The post goes down to the pavement.
    b.rect(r.x + 10, r.y + 22, 4, 112 - r.y - 22, C.iron1).vline(r.x + 10, r.y + 22, 111, C.iron2).vline(r.x + 14, r.y + 22, 111, C.outline).vline(r.x + 9, r.y + 22, 111, C.outline);
    stamp(b, r, (p) => {
      p.rect(2, 8, 20, 15, C.yellow).rect(2, 8, 20, 3, light(C.yellow, 0.4)).vline(21, 9, 22, C.gold1).hline(2, 21, 22, C.gold1);
      p.rect(5, 13, 14, 2, C.ink);
      p.rect(9, 18, 6, 3, C.blue).set(11, 19, C.yellow);
      // Golden leaflets pouring out of the slot and off the top.
      p.rect(6, 4, 5, 9, C.gold2).rect(10, 2, 5, 11, C.gold3).rect(14, 5, 5, 8, C.gold2);
      p.hline(6, 10, 6, C.purple1).hline(10, 14, 4, C.purple1).hline(14, 18, 7, C.purple1).set(12, 7, C.purple2).set(8, 9, C.purple2);
      p.rect(17, 13, 4, 6, C.gold3).hline(17, 20, 15, C.purple1);
    });
  },
  'street.stepladder': (b, r) => {
    stamp(b, r, (p) => {
      const h = r.h - 1;
      // Back legs.
      p.line(10, 3, 7, h, C.wood2).line(17, 3, 21, h, C.wood2).line(11, 3, 8, h, C.wood2).line(16, 3, 20, h, C.wood2);
      // Front rails and steps.
      for (let y = 3; y <= h; y++) {
        const t = (y - 3) / (h - 3);
        const xl = Math.round(8 - t * 6);
        const xr = Math.round(17 + t * 6);
        p.set(xl, y, C.wood6).set(xl + 1, y, C.wood5).set(xr, y, C.wood4).set(xr + 1, y, C.wood3);
        if ((y - 3) % 10 === 8) p.hline(xl + 2, xr - 1, y, C.wood6).hline(xl + 2, xr - 1, y + 1, C.wood3);
      }
      p.rect(6, 1, 14, 3, C.wood5).hline(6, 19, 1, C.wood6);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h, 2);
  },
  'street.window': (b, r) => {
    b.rect(r.x, r.y, r.w, r.h, C.white).frame(r.x, r.y, r.w, r.h, C.outline);
    const x = r.x + 3;
    const y = r.y + 3;
    const w = r.w - 6;
    const h = r.h - 6;
    // Nico's mess, seen from outside: a leaning pile of boxes, a lamp, a sock on the handle, a poster.
    b.rect(x, y, w, h, C.wood1);
    b.rect(x + 2, y + 16, 9, 14, C.wood4).rect(x + 4, y + 9, 8, 7, C.ochre1).rect(x + 3, y + 4, 7, 5, C.brick1).hline(x + 2, x + 10, y + 16, C.wood6);
    b.rect(x + 22, y + 3, 9, 12, C.purple1).rect(x + 24, y + 5, 5, 4, C.gold2).rect(x + 24, y + 11, 5, 1, C.gold2);
    b.rect(x + 14, y + 18, 2, 12, C.iron2).rect(x + 11, y + 13, 8, 5, C.lamp).hline(x + 12, x + 17, y + 12, C.lampGlow);
    b.rect(x + 26, y + 20, 6, 10, C.green2).rect(x + 25, y + 18, 3, 3, C.green3).rect(x + 30, y + 17, 3, 4, C.green3);
    b.rect(x + 18, y + 15, 2, 6, C.red).rect(x + 18, y + 21, 4, 2, C.red).hline(x + 18, x + 19, y + 17, C.white).hline(x + 18, x + 19, y + 19, C.white);
    b.frame(x - 1, y - 1, w + 2, h + 2, C.stone2);
    b.vline(r.x + Math.floor(r.w / 2), y, y + h - 1, C.white).hline(x, x + w - 1, r.y + Math.floor(r.h / 2), C.white);
    b.line(x + 1, y + 8, x + 7, y + 1, C.glassHi).line(x + 20, y + 28, x + 28, y + 19, C.glassHi);
  },
  'street.flowerpot': (b, r) => {
    stamp(b, r, (p) => {
      trap(p, 14, 22, 4, 17, 6, 15, C.roof1);
      p.rect(3, 12, 16, 3, C.roof2).vline(15, 15, 22, C.roof0).vline(16, 15, 21, C.roof0);
      // The brave geranium: thirsty leaves, three red heads.
      p.line(11, 12, 8, 5, C.green1).line(11, 12, 14, 4, C.green1).line(11, 12, 11, 3, C.green1);
      p.ellipse(6, 9, 2, 1, C.green3).ellipse(15, 9, 2, 1, C.green2).ellipse(10, 10, 2, 1, C.green3).set(17, 11, C.ochre1).set(4, 11, C.ochre1);
      p.ellipse(7, 4, 2, 2, C.red).ellipse(14, 3, 2, 2, C.red).ellipse(11, 2, 2, 1, C.red).set(7, 3, C.pink).set(14, 2, C.pink).set(10, 1, C.pink);
    });
    shadow(b, r.x + 6, r.x + 18, r.y + r.h - 1, 2);
  },
};

// ---------- centre: the town square ----------

function farHouse(b: PixelBuffer, x: number, w: number, top: number, base: number, wall: Color, shutter: Color, seed: number) {
  const c = mix(wall, C.sky3, 0.18);
  plaster(b, x, top + 7, w, base - top - 7, c, seed);
  roof(b, x - 2, top, w + 4, 7);
  b.vline(x, top + 8, base - 1, dark(c, 0.3)).vline(x + w - 1, top + 8, base - 1, dark(c, 0.3));
  for (let wx = x + 8; wx + 8 < x + w; wx += 16) {
    houseWindow(b, wx, top + 13, 5, 8, shutter);
    if (base - top > 46) houseWindow(b, wx, top + 30, 5, 8, shutter);
  }
}

const centre: Backdrop = (b) => {
  const g = 116;
  sky(b, g, 2);
  // The houses across the square, and two plane trees.
  farHouse(b, 44, 56, 54, 106, C.ochre2, C.green2, 1);
  farHouse(b, 100, 52, 44, 106, C.brick3, C.white, 2);
  farHouse(b, 152, 56, 58, 106, C.ochre3, C.blue, 3);
  farHouse(b, 208, 82, 48, 106, C.ochre1, C.brick1, 4);
  b.rect(44, 106, 246, 4, C.stone3).hline(44, 289, 106, C.stone5).rect(44, 110, 246, 6, C.pave1);
  tree(b, 92, 110, 13, 22, 6);
  tree(b, 198, 110, 12, 20, 7);
  // Left: the bakery front with its striped awning and a baguette for a sign.
  plaster(b, 0, 0, 50, g, C.wallCream, 5);
  bricks(b, 0, 104, 50, 12, 3);
  b.vline(50, 0, g - 1, C.outline).vline(49, 0, g - 1, dark(C.wallCream, 0.25));
  box(b, 6, 12, 38, 18, C.wood3);
  b.line(12, 25, 36, 16, C.crust1).line(12, 24, 36, 15, C.crust2).line(13, 26, 37, 17, C.crust0);
  for (let i = 0; i < 4; i++) b.line(16 + i * 5, 22 - i * 2, 18 + i * 5, 23 - i * 2, C.crumb);
  for (let x = 0; x < 54; x++) {
    const c = Math.floor(x / 6) % 2 === 0 ? C.red : C.white;
    b.vline(x, 36, 46, c).set(x, 47 + (x % 6 < 3 ? 1 : 0), c);
  }
  b.hline(0, 53, 35, C.outline).hline(0, 53, 49, dark(C.red, 0.4)).vline(54, 36, 48, C.outline);
  // Right: the town hall, stone front, pediment and flag.
  stones(b, 282, 0, 38, g, 4, C.stone5, C.stone3, 9);
  b.vline(281, 0, g - 1, C.outline);
  const md = rectOf('centre.mairieDoor');
  b.rect(md.x - 4, md.y - 9, md.w + 8, 9, C.stone4).frame(md.x - 4, md.y - 9, md.w + 8, 9, C.outline);
  trap(b, md.y - 18, md.y - 10, md.x + 12, md.x + 14, md.x - 4, md.x + md.w + 3, C.stone4);
  b.line(md.x + 12, md.y - 19, md.x - 5, md.y - 10, C.outline).line(md.x + 14, md.y - 19, md.x + md.w + 4, md.y - 10, C.outline);
  b.line(284, 40, 268, 22, C.iron1);
  b.rect(262, 12, 4, 10, C.blue).rect(266, 13, 4, 10, C.white).rect(270, 14, 4, 10, C.red).frame(261, 11, 14, 14, C.outline);
  b.set(262, 11, C.sky1).set(273, 24, C.sky2);
  pavement(b, g, C.pave2, C.pave0, 2);
  // The posts of the billboard, the glue pot, and the crate Bernard stands on.
  const bb = rectOf('centre.billboard');
  for (const x of [bb.x + 6, bb.x + bb.w - 9]) b.rect(x, bb.y + bb.h, 3, g - bb.y - bb.h + 2, C.wood3).vline(x + 3, bb.y + bb.h, g + 1, C.outline).vline(x - 1, bb.y + bb.h, g + 1, C.outline);
  box(b, 222, 110, 9, 9, C.iron3);
  b.rect(223, 111, 7, 2, C.white).line(226, 110, 231, 103, C.wood4).rect(230, 101, 3, 3, C.cream);
  const be = rectOf('centre.bernard');
  // The wobbly crate, tilted.
  const cx = be.x - 3;
  trap(b, 108, 121, cx + 2, cx + 31, cx, cx + 29, C.wood4);
  b.line(cx + 2, 108, cx + 31, 108, C.wood6).line(cx, 121, cx + 29, 121, C.outline).hline(cx + 1, cx + 30, 107, C.outline);
  b.line(cx + 1, 108, cx - 1, 121, C.outline).line(cx + 32, 108, cx + 30, 121, C.outline);
  b.hline(cx + 1, cx + 30, 112, C.wood2).hline(cx, cx + 29, 117, C.wood2).vline(cx + 9, 108, 120, C.wood3).vline(cx + 22, 108, 120, C.wood3);
  b.rect(cx + 30, 120, 3, 2, C.stone2);
  shadow(b, cx, cx + 30, 122, 2);
};

const centreProps: Record<string, Prop> = {
  'centre.bakeryDoor': (b, r) => {
    door(b, r, { color: C.brick0, glass: true, frame: C.wood5 });
    // A wreath of wheat on the glass.
    ring(b, r.x + Math.floor(r.w / 2), r.y + 18, 4, C.crust2);
  },
  'centre.mairieDoor': (b, r) => {
    door(b, r, { color: C.blueDark, frame: C.stone4 });
    b.vline(r.x + Math.floor(r.w / 2), r.y + 2, r.y + r.h - 1, C.ink);
    b.rect(r.x + 5, r.y + 4, r.w - 10, 6, C.brass).frame(r.x + 5, r.y + 4, r.w - 10, 6, C.outline).hline(r.x + 7, r.x + r.w - 8, r.y + 6, C.gold0).hline(r.x + 8, r.x + r.w - 10, r.y + 8, C.gold0);
  },
  'centre.bench': (b, r) => {
    parkBench(b, r, C.green2);
    // Free, for now: M. Pognon's golden price tag is already hanging.
    b.vline(r.x + r.w - 9, r.y + 3, r.y + 7, C.ink).rect(r.x + r.w - 11, r.y + 7, 5, 4, C.gold2).set(r.x + r.w - 9, r.y + 9, C.purple1);
  },
  // Painted by the fountain, which is drawn after it and overlaps its rect.
  'centre.coin': () => undefined,
  'centre.fountain': (b, r, s) => {
    stamp(b, r, (p) => {
      const cx = Math.floor(r.w / 2);
      // The basin.
      p.rect(0, 26, r.w, 10, C.stone4).hline(0, r.w - 1, 26, C.stone5).rect(0, 33, r.w, 3, C.stone2);
      p.rect(3, 27, r.w - 6, 4, C.water2);
      for (let x = 5; x < r.w - 6; x += 5) p.hline(x, x + 2, 28 + (x % 2), C.water3);
      // Four steps going up to the spout; the water comes down the middle.
      for (let k = 0; k < 4; k++) {
        const w = r.w - 14 - k * 12;
        const y = 20 - k * 6;
        p.rect(cx - w / 2, y, w, 7, k % 2 === 0 ? C.stone5 : C.stone4).hline(cx - w / 2, cx + w / 2 - 1, y, C.white).rect(cx + w / 2 - 3, y + 1, 3, 6, C.stone3);
        p.rect(cx - 4, y, 8, 7, C.water2).vline(cx - 3, y, y + 6, C.waterHi).vline(cx + 1, y + 1, y + 6, C.water3).hline(cx - 4, cx + 3, y, C.waterHi);
      }
      p.rect(cx - 2, 0, 4, 3, C.stone3).set(cx - 3, 3, C.waterHi).set(cx + 2, 3, C.waterHi).set(cx - 5, 5, C.water3).set(cx + 4, 5, C.water3);
      p.set(cx - 7, 25, C.waterHi).set(cx + 6, 25, C.waterHi).set(cx - 9, 27, C.waterHi).set(cx + 8, 27, C.waterHi);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h, 2);
    if (!on(s, 'e17')) {
      // Something glints at the bottom of the water: an old key, until it is fished out (E17).
      const kx = r.x + 42;
      const ky = r.y + 29;
      b.rect(kx, ky - 1, 2, 2, C.brass).hline(kx + 2, kx + 6, ky, C.brassHi).set(kx + 5, ky + 1, C.brass).set(kx + 6, ky + 1, C.brass);
      b.set(kx + 3, ky - 1, C.white).set(kx + 3, ky - 2, C.white).set(kx + 2, ky - 1, C.waterHi).set(kx + 4, ky - 1, C.waterHi);
    }
    if (!on(s, 'taken.centre.coin')) {
      // A coin forgotten on the rim of the basin, shining in the sun.
      const c = rectOf('centre.coin');
      const x = c.x + 7;
      const y = c.y + 6;
      blob(b, x, y, 3, 3, C.gold2);
      b.ellipse(x, y, 1, 1, C.gold1).set(x, y, C.gold3).set(x - 1, y - 3, C.gold3).set(x - 2, y - 2, C.gold3).set(x - 3, y - 1, C.gold3).set(x + 2, y + 2, C.gold0).set(x + 3, y + 1, C.gold0).set(x + 1, y + 3, C.gold0);
      b.hline(x - 5, x - 3, y - 5, C.white).vline(x - 4, y - 6, y - 4, C.white).set(x + 4, y - 4, C.white);
    }
  },
  'centre.billboard': (b, r, s) => {
    box(b, r.x, r.y, r.w, r.h, C.wood3);
    const x = r.x + 3;
    const y = r.y + 3;
    const w = r.w - 6;
    const h = r.h - 6;
    // Underneath: the old poster of the lake, crossed out in red.
    b.gradient(x, y, w, h, [C.sky2, C.sky3, C.water2, C.water1]);
    b.rect(x, y + h - 14, w, 3, C.green3).ellipse(x + w - 16, y + 12, 5, 4, C.green2).rect(x + w - 17, y + 15, 2, 7, C.wood2);
    b.line(x + w - 26, y + 3, x + w - 3, y + h - 4, C.red).line(x + w - 25, y + 3, x + w - 2, y + h - 4, C.red);
    b.line(x + w - 3, y + 3, x + w - 26, y + h - 4, C.red).line(x + w - 2, y + 3, x + w - 25, y + h - 4, C.red);
    // On top: the Pognon Palace, gold on purple. Bernard has not finished pasting, and never will.
    const pw = w - 28;
    b.gradient(x, y, pw, h, [C.purple0, C.purple1, C.purple2]);
    for (let i = 0; i < 7; i++) b.line(x + 20, y + h - 6, x + Math.round((i * pw) / 6), y, C.purple2);
    // The palace: a golden tower with a dome, wings, lit windows, a giant coin.
    b.rect(x + 14, y + 12, 12, h - 12, C.gold2).rect(x + 14, y + 12, 3, h - 12, C.gold3).rect(x + 23, y + 12, 3, h - 12, C.gold1);
    b.ellipse(x + 20, y + 11, 6, 4, C.gold2).rect(x + 19, y + 3, 2, 5, C.gold3).set(x + 19, y + 2, C.white);
    b.rect(x + 4, y + 26, 10, h - 26, C.gold1).rect(x + 26, y + 26, 10, h - 26, C.gold1).hline(x + 4, x + 35, y + 26, C.gold3);
    for (let yy = y + 16; yy < y + h - 4; yy += 5) b.rect(x + 17, yy, 2, 3, C.purple0).rect(x + 21, yy, 2, 3, C.purple0);
    for (let xx = x + 6; xx < x + 13; xx += 3) b.rect(xx, y + 30, 2, 3, C.purple0).rect(xx + 22, y + 30, 2, 3, C.purple0);
    b.ellipse(x + 34, y + 10, 5, 5, C.gold0).ellipse(x + 34, y + 10, 4, 4, C.gold3).vline(x + 34, y + 8, y + 12, C.gold0).hline(x + 33, x + 35, y + 9, C.gold0).hline(x + 33, x + 35, y + 11, C.gold0);
    b.set(x + 6, y + 6, C.gold3).set(x + 9, y + 14, C.gold3).set(x + 30, y + 20, C.gold3).set(x + 40, y + 18, C.gold3);
    // The ragged edge of the fresh sheet, glue still wet.
    for (let yy = y; yy < y + h; yy++) b.set(x + pw + (rnd(yy, 1, 3) < 0.5 ? 0 : 1), yy, C.white);
    b.vline(x + pw - 1, y, y + h - 1, C.purple3);
    // The band pasted across overnight: orange two days before the presentation, red the day before.
    if (on(s, 'e20') || on(s, 'e34')) {
      const band = on(s, 'e34') ? C.red : C.orange;
      b.rect(x, y + h - 11, w, 7, band).hline(x, x + w - 1, y + h - 11, light(band, 0.4)).hline(x, x + w - 1, y + h - 5, dark(band, 0.3));
      for (let xx = x + 4; xx < x + w - 4; xx += 4) b.rect(xx, y + h - 9, 2, 3, C.white);
    }
    b.frame(x - 1, y - 1, w + 2, h + 2, C.outline);
  },
};

// ---------- lavoir: the old wash-house ----------

const lavoir: Backdrop = (b, s) => {
  const g = 98;
  sky(b, 46, 3);
  tree(b, 56, 60, 16, 14, 2);
  tree(b, 204, 58, 14, 12, 4);
  tree(b, 286, 62, 17, 14, 5);
  bush(b, 0, 316, 48, 12, 6);
  // The back wall, with its stone coping.
  bricks(b, 0, 46, W, g - 46, 9);
  b.rect(0, 43, W, 4, C.stone4).hline(0, W - 1, 43, C.stone5).hline(0, W - 1, 47, C.outline).hline(0, W - 1, 42, C.outline);
  // Damp and moss at the foot of the wall.
  b.rect(0, g - 3, W, 3, C.brick0);
  for (let x = 3; x < W; x += 7) if (rnd(x, 1, 5) < 0.5) b.rect(x, g - 4 - Math.floor(rnd(x, 2, 5) * 3), 3, 2, C.moss1);
  // A stone ledge on the wall, where the soap dries.
  const so = rectOf('lavoir.soap');
  box(b, so.x - 1, so.y + so.h - 4, so.w + 2, 4, C.stone4);
  b.rect(so.x + 2, so.y + so.h, 2, 2, C.stone2).rect(so.x + so.w - 4, so.y + so.h, 2, 2, C.stone2);
  // The roof on its two timber posts, tie beam and braces.
  roof(b, 0, 0, W, 16);
  b.rect(0, 17, W, 6, C.wood3).hline(0, W - 1, 17, C.wood5).hline(0, W - 1, 23, C.outline).hline(0, W - 1, 22, C.wood1);
  pavement(b, g, C.stone4, C.stone2, 3);
  for (const x of [1, 312]) {
    b.rect(x, 24, 7, 118, C.wood3).vline(x, 24, 141, C.wood5).vline(x + 6, 24, 141, C.wood1).vline(x + 7, 24, 141, C.outline).vline(x - 1, 24, 141, C.outline);
    box(b, x - 2, 140, 11, 8, C.stone3);
  }
  b.line(8, 50, 34, 24, C.wood2).line(8, 49, 33, 24, C.wood4).line(311, 50, 285, 24, C.wood2).line(311, 49, 286, 24, C.wood4);
  // The spout that feeds the basin.
  const ba = rectOf('lavoir.basin');
  b.rect(ba.x + 30, ba.y - 12, 8, 4, C.stone2).frame(ba.x + 30, ba.y - 12, 8, 4, C.outline).rect(ba.x + 33, ba.y - 8, 2, 3, C.iron1);
  b.vline(ba.x + 33, ba.y - 5, ba.y + 6, C.water3).vline(ba.x + 34, ba.y - 5, ba.y + 5, C.waterHi);
  // Chapter 4: the chain of Pognon's padlock, dropped on the paving once Bernard's key has opened it.
  if (on(s, 'lavoir_open')) {
    for (let i = 0; i < 16; i += 2) b.set(272 + i, 131 + (i % 4 === 0 ? 0 : 1), C.chrome).set(273 + i, 132, C.iron2);
    b.rect(288, 129, 5, 4, C.gold2).frame(288, 129, 5, 4, C.outline).set(289, 128, C.chrome).set(291, 127, C.chrome);
  }
};

// The trough at the foot of the engraved stone: full to the brim until the sluice is opened (E15), then nearly dry,
// with two stones on its bottom. Painted with the mossy stone because the water covers the lower line.
function trough(b: PixelBuffer, slab: Rect, drained: boolean) {
  const x0 = slab.x - 4;
  const x1 = slab.x + slab.w + 3;
  const yBack = slab.y + 22;
  const yFront = 119;
  // Side kerbs and front kerb.
  box(b, x0 - 6, yBack - 4, 7, yFront + 5 - yBack + 4, C.stone3);
  box(b, x1, yBack - 4, 7, yFront + 5 - yBack + 4, C.stone3);
  if (drained) {
    // Wet bottom, the water mark on the stone, a last puddle.
    b.rect(x0 + 1, slab.y + slab.h, x1 - x0 - 1, yFront - slab.y - slab.h, C.stone1);
    speckle(b, x0 + 1, slab.y + slab.h, x1 - x0 - 1, yFront - slab.y - slab.h, C.stone0, 0.25, 7);
    b.hline(slab.x, slab.x + slab.w - 1, yBack, C.moss0);
    b.rect(x0 + 30, 110, 22, 6, C.water1).hline(x0 + 33, x0 + 44, 112, C.water2).hline(x0 + 38, x0 + 41, 114, C.water3);
    // The two stones (the tube is wedged between them).
    const t = rectOf('lavoir.tube');
    blob(b, t.x + 5, t.y + 13, 4, 4, C.stone2);
    blob(b, t.x + 18, t.y + 13, 4, 5, C.stone3);
    b.set(t.x + 4, t.y + 11, C.stone4).set(t.x + 17, t.y + 10, C.stone5);
  } else {
    for (let y = yBack; y < yFront; y++) {
      for (let x = x0 + 1; x < x1; x++) {
        const depth = (y - yBack) / (yFront - yBack);
        b.set(x, y, rnd(x >> 2, y, 3) < 0.16 ? C.water3 : depth < 0.25 ? C.water1 : C.water2);
      }
    }
    b.hline(x0 + 1, x1 - 1, yBack, C.water0);
    for (let i = 0; i < 6; i++) b.hline(x0 + 5 + i * 9, x0 + 9 + i * 9, yBack + 3 + ((i * 7) % 20), C.waterHi);
    // A hint of the stone under the surface.
    for (let x = slab.x + 2; x < slab.x + slab.w - 2; x += 2) b.set(x, yBack + 1, C.stone2);
  }
  box(b, x0 - 6, yFront, x1 - x0 + 13, 5, C.stone4);
}

const lavoirProps: Record<string, Prop> = {
  'lavoir.brush': (b, r) => {
    b.set(r.x + 11, r.y + 1, C.iron0).set(r.x + 11, r.y + 2, C.iron2);
    b.line(r.x + 11, r.y + 2, r.x + 7, r.y + 7, C.ochre0).line(r.x + 11, r.y + 2, r.x + 15, r.y + 7, C.ochre0);
    stamp(b, { x: r.x, y: r.y + 7, w: r.w, h: r.h - 7 }, (p) => {
      p.rect(3, 1, 16, 5, C.wood4).hline(3, 18, 1, C.wood6).hline(3, 18, 5, C.wood2);
      p.rect(4, 6, 14, 7, C.cream);
      for (let x = 4; x < 18; x += 2) p.vline(x, 6, 12, C.ochre0);
      p.hline(4, 17, 12, C.ochre1);
    });
  },
  'lavoir.washStones': (b, r) => {
    stamp(b, r, (p) => {
      // Three sloping slabs, worn hollow in the middle by generations of laundry.
      for (let k = 0; k < 3; k++) {
        const x = k * 15;
        trap(p, 3, 18, x + 3, x + 13, x, x + 12, k === 1 ? C.stone5 : C.stone4);
        trap(p, 7, 14, x + 5, x + 10, x + 4, x + 9, light(C.stone5, 0.4));
        p.rect(x, 18, 13, 3, C.stone2);
        p.line(x + 3, 3, x + 13, 3, C.white);
      }
      // Two soap bubbles left by the last wash.
      p.set(27, 7, C.waterHi).set(29, 5, C.waterHi).set(28, 6, C.glass);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h, 2);
  },
  'lavoir.soap': (b, r) => {
    // A cube of Marseille soap on the ledge, its face stamped.
    stamp(b, { x: r.x, y: r.y, w: r.w, h: r.h - 4 }, (p) => {
      p.rect(5, 10, 10, 7, C.soap).hline(5, 14, 10, light(C.soap, 0.5)).vline(5, 10, 16, light(C.soap, 0.5)).hline(5, 14, 16, C.soapShade);
      p.hline(6, 15, 9, C.white).hline(7, 16, 8, C.white).vline(15, 9, 15, C.soapShade).vline(16, 8, 14, C.soapShade);
      p.frame(7, 12, 6, 3, C.soapShade);
    });
    b.set(r.x + 18, r.y + 5, C.waterHi).set(r.x + 20, r.y + 3, C.white).set(r.x + 19, r.y + 4, C.glass);
  },
  'lavoir.slate': (b, r) => {
    // A thin flat stone fallen from the washing stones.
    const x = r.x + 3;
    const y = r.y + 14;
    b.rect(x, y, 15, 3, C.stone4).hline(x + 1, x + 13, y, C.stone5).hline(x, x + 14, y + 3, C.stone2).set(x + 4, y + 1, C.stone3).set(x + 10, y + 2, C.stone3);
    b.frame(x - 1, y - 1, 17, 6, C.outline);
    shadow(b, r.x + 3, r.x + 18, r.y + r.h - 2, 2);
  },
  'lavoir.oilCan': (b, r) => {
    stamp(b, r, (p) => {
      // An old oil can gone rusty: squat body, conical top, a long thin spout, a handle at the back.
      p.rect(5, 12, 11, 9, C.rust1).rect(5, 12, 2, 9, C.rust2).rect(14, 12, 2, 9, C.rust0).hline(5, 15, 20, C.rust0).hline(5, 15, 15, C.iron2);
      trap(p, 8, 11, 9, 11, 5, 15, C.iron2);
      p.hline(6, 13, 11, C.iron3).rect(9, 6, 3, 2, C.iron3).set(9, 6, C.chrome);
      p.line(11, 8, 19, 1, C.iron3).line(12, 8, 20, 1, C.iron2);
      p.vline(3, 13, 18, C.iron1).set(4, 12, C.iron1).set(4, 19, C.iron1);
      p.set(8, 17, C.rust0).set(11, 13, C.rust2).set(9, 19, C.rust0).set(12, 18, C.rust2);
    });
    shadow(b, r.x + 6, r.x + 17, r.y + r.h - 1, 2);
  },
  'lavoir.mossStone': (b, r, s) => {
    stones(b, r.x, r.y, r.w, r.h, 12, C.stone4, C.stone4, 40);
    b.rect(r.x + 1, r.y + 1, r.w - 2, 2, C.stone5).rect(r.x + r.w - 3, r.y + 2, 2, r.h - 2, C.stone3);
    b.frame(r.x, r.y, r.w, r.h, C.outline);
    // Two carved lines (strokes, never real letters): the lower one stays under water until E15.
    const carve = (y: number, seed: number) => {
      for (let x = r.x + 5; x < r.x + r.w - 6; x += 4) {
        const k = Math.floor(rnd(x, seed, 4) * 4);
        if (k === 3 && rnd(x, seed, 5) < 0.5) continue;
        b.vline(x, y, y + 4, C.stone1).set(x + 1, y + (k === 0 ? 0 : k === 1 ? 2 : 4), C.stone1).set(x + 1, y + (k === 2 ? 0 : 4), C.stone1);
        b.set(x + 1, y + 5, C.white);
      }
    };
    if (on(s, 'e11')) {
      carve(r.y + 7, 1);
      carve(r.y + 24, 2);
      // What the brush left: a few tufts in the corners.
      b.rect(r.x + 1, r.y + 1, 4, 2, C.moss1).rect(r.x + r.w - 6, r.y + 1, 5, 3, C.moss0).set(r.x + 2, r.y + 3, C.moss2).rect(r.x + 1, r.y + 18, 2, 3, C.moss1);
    } else {
      // A thick coat of moss; grooves can just be guessed under it.
      for (let y = r.y + 1; y < r.y + r.h - 1; y++) {
        for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
          const n = rnd(x >> 1, y >> 1, 8);
          const edge = Math.min(x - r.x, r.x + r.w - 1 - x, y - r.y) < 3 && rnd(x, y, 9) < 0.35;
          if (!edge) b.set(x, y, n < 0.3 ? C.moss0 : n < 0.75 ? C.moss1 : C.moss2);
        }
      }
      for (let x = r.x + 6; x < r.x + r.w - 8; x += 5) b.vline(x, r.y + 8, r.y + 11, C.moss0).set(x + 1, r.y + 8 + (x % 3), C.moss0);
      b.set(r.x + 9, r.y + 5, C.yellow).set(r.x + 30, r.y + 16, C.yellow).set(r.x + 38, r.y + 6, C.white);
    }
    trough(b, r, on(s, 'e15'));
  },
  'lavoir.tube': (b, r) => {
    // A sealed tube stuck between the two stones.
    b.line(r.x + 8, r.y + 15, r.x + 16, r.y + 7, C.outline).line(r.x + 9, r.y + 17, r.x + 18, r.y + 8, C.outline).line(r.x + 7, r.y + 14, r.x + 15, r.y + 6, C.outline);
    b.line(r.x + 8, r.y + 14, r.x + 16, r.y + 6, C.brassHi).line(r.x + 9, r.y + 15, r.x + 17, r.y + 7, C.brass).line(r.x + 9, r.y + 16, r.x + 17, r.y + 8, C.bronze1);
    b.rect(r.x + 16, r.y + 5, 3, 3, C.red).set(r.x + 17, r.y + 5, C.pink).rect(r.x + 7, r.y + 15, 2, 2, C.red);
    b.set(r.x + 13, r.y + 3, C.white).set(r.x + 11, r.y + 5, C.waterHi);
  },
  'lavoir.basin': (b, r) => {
    box(b, r.x, r.y, r.w, r.h, C.stone4);
    b.rect(r.x + 1, r.y + 1, r.w - 2, 3, C.stone5);
    b.rect(r.x + 4, r.y + 4, r.w - 8, r.h - 11, C.water2).frame(r.x + 3, r.y + 3, r.w - 6, r.h - 9, C.stone1);
    b.hline(r.x + 4, r.x + r.w - 5, r.y + 4, C.water0).hline(r.x + 4, r.x + r.w - 5, r.y + 5, C.water1);
    for (let i = 0; i < 9; i++) b.hline(r.x + 7 + ((i * 17) % (r.w - 20)), r.x + 11 + ((i * 17) % (r.w - 20)), r.y + 7 + ((i * 5) % 9), i % 3 === 0 ? C.waterHi : C.water3);
    // Rings where the spout falls, and a floating leaf.
    b.hline(r.x + 30, r.x + 37, r.y + 7, C.waterHi).hline(r.x + 28, r.x + 39, r.y + 9, C.water3);
    b.rect(r.x + 52, r.y + 11, 3, 2, C.green3).set(r.x + 55, r.y + 11, C.green1);
    b.rect(r.x + 1, r.y + r.h - 5, r.w - 2, 4, C.stone3).hline(r.x + 1, r.x + r.w - 2, r.y + r.h - 6, C.stone5);
    for (let x = r.x + 12; x < r.x + r.w - 4; x += 14) b.vline(x, r.y + r.h - 5, r.y + r.h - 2, C.stone1);
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h, 2);
  },
  'lavoir.sluice': (b, r, s) => {
    const open = on(s, 'e15');
    const cx = r.x + 15;
    // Iron frame, the gate on its screw, the hand wheel on top.
    b.rect(r.x + 4, r.y + 12, 3, 24, C.iron1).rect(r.x + 23, r.y + 12, 3, 24, C.iron1).rect(r.x + 4, r.y + 12, 22, 3, C.iron1);
    b.frame(r.x + 3, r.y + 11, 24, 26, C.outline);
    b.rect(r.x + 7, r.y + 15, 16, 21, C.black);
    const gy = open ? r.y + 15 : r.y + 22;
    b.rect(r.x + 7, gy, 16, 12, C.rust1).hline(r.x + 7, r.x + 22, gy, C.rust2).hline(r.x + 7, r.x + 22, gy + 11, C.rust0);
    speckle(b, r.x + 7, gy, 16, 12, C.rust0, 0.2, 2);
    b.rect(cx - 1, r.y + 8, 2, gy - r.y - 8, C.iron2);
    if (open) {
      // The water runs out underneath, and a drop of valve oil still shines on the hub.
      for (let y = gy + 12; y < r.y + r.h; y++) for (let x = r.x + 8; x < r.x + 22; x++) b.set(x, y, rnd(x, y, 6) < 0.3 ? C.waterHi : C.water2);
    } else b.rect(r.x + 7, r.y + 34, 16, 2, C.water0);
    // The wheel: rusty and stuck with its spokes upright, turned a quarter of a spoke once oiled.
    const rim = open ? C.iron2 : C.rust1;
    ring(b, cx, r.y + 6, 6, C.outline);
    ring(b, cx, r.y + 6, 5, rim);
    const a0 = open ? Math.PI / 4 : 0;
    for (let k = 0; k < 4; k++) {
      const a = a0 + (k * Math.PI) / 2;
      b.line(cx, r.y + 6, Math.round(cx + Math.cos(a) * 5), Math.round(r.y + 6 + Math.sin(a) * 5), rim);
    }
    b.rect(cx - 1, r.y + 5, 2, 2, open ? C.gold3 : C.rust0);
    if (!open) b.set(cx - 4, r.y + 3, C.rust2).set(cx + 3, r.y + 9, C.rust2).set(cx + 5, r.y + 5, C.rust0);
  },
};

// ---------- mediaOut: in front of the media library ----------

const mediaOut: Backdrop = (b) => {
  const g = 116;
  sky(b, g, 4);
  tree(b, 22, 106, 20, 26, 2);
  tree(b, 112, 104, 12, 20, 9);
  bush(b, 0, 118, 106, 10, 2);
  // The building: brick base, a long band of glass, a flat roof and a canopy over the entrance.
  const x0 = 124;
  plaster(b, x0, 20, W - x0, g - 20, C.wallCream, 3);
  b.rect(x0 - 3, 16, W - x0 + 3, 5, C.stone2).hline(x0 - 3, W - 1, 16, C.stone4).frame(x0 - 3, 16, W - x0 + 4, 5, C.outline);
  bricks(b, x0, 100, W - x0, 16, 4);
  b.vline(x0, 21, g - 1, C.outline);
  const glassBand = (x: number, w: number) => {
    b.rect(x, 48, w, 52, C.glass).frame(x - 1, 47, w + 2, 54, C.iron1);
    // Shelves full of books behind the glass.
    for (let y = 62; y < 98; y += 13) {
      b.hline(x, x + w - 1, y + 10, C.wood3);
      for (let xx = x + 1; xx < x + w - 1; xx += 2) if (rnd(xx, y, 2) < 0.8) b.vline(xx, y + 3 + Math.floor(rnd(xx, y, 3) * 3), y + 9, mix([C.red, C.blue, C.green2, C.gold1, C.violet][Math.floor(rnd(xx, y, 4) * 5)], C.glass, 0.45));
    }
    for (let xx = x + 22; xx < x + w; xx += 23) b.vline(xx, 48, 99, C.iron1);
    b.line(x + 3, 70, x + 14, 50, C.glassHi).line(x + 6, 70, x + 17, 50, C.glassHi);
  };
  glassBand(190, 68);
  glassBand(266, 54);
  const e = rectOf('mediaOut.entrance');
  b.rect(e.x - 10, e.y - 8, e.w + 20, 6, C.teal).hline(e.x - 10, e.x + e.w + 9, e.y - 8, light(C.teal, 0.4)).frame(e.x - 10, e.y - 8, e.w + 20, 6, C.outline);
  b.dither(e.x - 8, e.y - 2, e.w + 16, 2, dark(C.wallCream, 0.3), C.wallCream);
  // The sign: an open book, no words.
  box(b, e.x + 8, 24, 24, 12, C.teal);
  b.rect(e.x + 12, 27, 7, 6, C.white).rect(e.x + 21, 27, 7, 6, C.white).vline(e.x + 20, 27, 33, C.tealDark).hline(e.x + 13, e.x + 17, 29, C.stone3).hline(e.x + 22, e.x + 26, 29, C.stone3).hline(e.x + 13, e.x + 17, 31, C.stone3).hline(e.x + 22, e.x + 26, 31, C.stone3);
  pavement(b, g, C.pave2, C.pave0, 4);
  grass(b, 0, 106, 122, 12, 3);
  b.hline(0, 121, 118, C.stone3).set(20, 110, C.white).set(23, 111, C.yellow).set(100, 112, C.pink).set(48, 109, C.white);
};

const mediaOutProps: Record<string, Prop> = {
  'mediaOut.bikeRack': (b, r) => {
    stamp(b, r, (p) => {
      // The rack hoops.
      for (const x of [2, 13, 24]) {
        p.vline(x, 8, 23, C.iron3).vline(x + 8, 8, 23, C.iron3).hline(x + 1, x + 7, 7, C.iron3);
      }
    });
    stamp(b, r, (p) => {
      // The only bike: red frame, a basket full of books, three padlocks.
      ring(p, 9, 16, 6, C.iron0);
      ring(p, 27, 16, 6, C.iron0);
      p.set(9, 16, C.iron3).set(27, 16, C.iron3);
      p.line(9, 16, 15, 8, C.red).line(15, 8, 24, 8, C.red).line(15, 8, 18, 16, C.red).line(18, 16, 9, 16, C.red).line(24, 8, 27, 16, C.red).line(24, 8, 18, 16, C.red);
      p.rect(13, 5, 5, 2, C.ink).vline(24, 3, 8, C.iron2).hline(22, 26, 3, C.ink);
      p.rect(26, 4, 8, 6, C.wood5).hline(26, 33, 6, C.wood3).vline(29, 4, 9, C.wood3);
      p.rect(27, 1, 2, 3, C.red).rect(29, 0, 2, 4, C.blue).rect(31, 2, 2, 2, C.green2);
      p.rect(8, 19, 3, 3, C.gold2).rect(17, 17, 3, 3, C.gold2).rect(26, 19, 3, 3, C.gold2);
    });
    shadow(b, r.x + 2, r.x + r.w - 2, r.y + r.h, 2);
  },
  'mediaOut.elephant': (b, r) => {
    stamp(b, r, (p) => {
      const s3 = C.stone3;
      // Plinth.
      p.rect(3, 39, 50, 7, C.stone4).hline(3, 52, 39, C.stone5).rect(3, 44, 50, 2, C.stone2);
      // Legs, body, head, ear, trunk.
      for (const x of [10, 17, 30, 37]) p.rect(x, 24, 6, 15, x === 17 || x === 37 ? C.stone2 : s3).hline(x, x + 5, 38, C.stone5);
      p.ellipse(24, 19, 17, 11, s3);
      p.ellipse(20, 14, 12, 5, C.stone4);
      p.ellipse(42, 14, 8, 9, s3).ellipse(40, 10, 5, 3, C.stone4);
      p.ellipse(34, 15, 5, 9, C.stone2).ellipse(33, 14, 3, 7, s3);
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const x = Math.round(48 + Math.sin(t * 2.6) * 3 - t * 2);
        const y = Math.round(16 + t * 20);
        p.rect(x, y, t < 0.5 ? 4 : 3, 2, s3).set(x, y, C.stone4);
      }
      p.rect(49, 34, 4, 2, s3).set(52, 33, s3);
      // Tusk, eye, tail, a few chisel marks.
      p.line(44, 21, 47, 24, C.white).set(44, 22, C.white);
      p.set(44, 12, C.ink).set(44, 11, C.white);
      p.line(7, 14, 4, 22, C.stone2).set(4, 23, C.stone1).set(3, 24, C.stone1);
      p.set(15, 22, C.stone2).set(22, 25, C.stone2).set(28, 17, C.stone2).set(12, 17, C.stone4).hline(18, 24, 29, C.stone2);
    });
    shadow(b, r.x + 4, r.x + r.w - 2, r.y + r.h, 2);
  },
  'mediaOut.entrance': (b, r) => {
    // Sliding glass doors, half open on the warm inside.
    b.rect(r.x, r.y, r.w, r.h, C.iron1).frame(r.x, r.y, r.w, r.h, C.outline);
    const x = r.x + 2;
    const w = r.w - 4;
    b.rect(x, r.y + 2, w, r.h - 2, C.wallWarm);
    for (let y = r.y + 10; y < r.y + 50; y += 12) {
      b.rect(x + 9, y, w - 18, 10, C.wood4);
      for (let xx = x + 10; xx < x + w - 10; xx += 2) b.vline(xx, y + 1 + (xx % 3), y + 8, [C.red, C.blue, C.green2, C.gold1, C.cream][(xx + y) % 5]);
    }
    b.rect(x + 9, r.y + 56, w - 18, r.h - 56, C.wallWarmDark).rect(x + 9, r.y + r.h - 8, w - 18, 8, C.brick1);
    for (const gx of [x, x + w - 10]) {
      b.rect(gx, r.y + 2, 10, r.h - 2, C.glass).frame(gx, r.y + 2, 10, r.h - 2, C.iron2);
      b.line(gx + 2, r.y + 30, gx + 7, r.y + 8, C.glassHi).rect(gx + (gx === x ? 7 : 1), r.y + 34, 2, 8, C.chrome);
    }
    b.rect(x, r.y + 2, w, 5, C.iron2).rect(x + w / 2 - 3, r.y + 3, 6, 3, C.green4);
  },
  'mediaOut.chessTable': (b, r) => {
    stamp(b, r, (p) => {
      // Stools.
      for (const x of [1, 35]) p.rect(x, 13, 8, 12, C.stone3).rect(x, 12, 8, 3, C.stone5).vline(x + 7, 15, 24, C.stone2);
      // Foot and top, with its board.
      p.rect(18, 10, 8, 15, C.stone3).vline(25, 10, 24, C.stone2).rect(15, 23, 14, 3, C.stone4);
      trap(p, 2, 8, 9, 34, 6, 37, C.stone5);
      p.rect(6, 9, 32, 2, C.stone2);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2 === 0) p.rect(11 + i * 3 - (2 - j) + Math.round((i * (j - 1)) / 8), 3 + j * 2, 3, 2, C.stone1);
      // A forgotten rook (the white pawn has rolled off: it is a hotspot of its own).
      p.rect(28, 0, 3, 4, C.ink).set(29, 0, -1);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h, 2);
  },
  'mediaOut.pawn': (b, r) => {
    stamp(b, r, (p) => {
      // A white chess pawn standing on the pavement: head, collar, body, wide base.
      p.ellipse(10, 7, 3, 3, C.white).hline(7, 13, 11, C.white).rect(8, 12, 5, 5, C.white).hline(7, 13, 17, C.white).rect(5, 18, 11, 3, C.white);
      p.set(12, 9, C.paperShade).set(13, 8, C.paperShade).set(13, 7, C.paperShade).vline(12, 12, 16, C.paperShade).set(13, 17, C.paperShade).hline(6, 15, 20, C.paperShade).vline(15, 18, 19, C.paperShade);
      p.hline(8, 12, 11, C.stone4);
    });
    shadow(b, r.x + 5, r.x + 15, r.y + r.h - 1, 2);
  },
  'mediaOut.board': (b, r) =>
    standingBoard(b, r, GROUND.mediaOut as number, (x, y, w, h) => {
      sheet(b, x, y, w, h, C.white, C.stone1, C.red);
      // A book with wings flying back home, and an underlined reminder.
      b.rect(x + 6, y + 3, 5, 4, C.red).rect(x + 12, y + 3, 5, 4, C.red).vline(x + 11, y + 3, y + 6, C.white).line(x + 3, y + 2, x + 5, y + 4, C.stone2).line(x + 19, y + 2, x + 17, y + 4, C.stone2);
      b.hline(x + 3, x + w - 4, y + h - 3, C.red);
    }),
};

// ---------- school: the gate of Les 4 Saisons ----------

const school: Backdrop = (b) => {
  const g = 116;
  sky(b, g, 5);
  // The school building behind the yard: ochre, with window frames in the colours of the four seasons.
  plaster(b, 0, 30, W, 60, C.ochre3, 6);
  roof(b, 0, 20, W, 10);
  const season = [C.pink, C.yellow, C.orange, C.blueLight];
  for (let i = 0; i < 9; i++) {
    const x = 8 + i * 36;
    b.rect(x, 40, 18, 20, season[i % 4]).frame(x, 40, 18, 20, C.outline).rect(x + 2, 42, 14, 16, C.glassDark).vline(x + 9, 42, 57, season[i % 4]).hline(x + 2, x + 15, 49, season[i % 4]);
    b.set(x + 3, 43, C.glassHi).set(x + 4, 43, C.glassHi);
    // Paper cut-outs stuck inside.
    b.rect(x + 4, 52, 3, 3, [C.white, C.red, C.green4][i % 3]).rect(x + 11, 44, 3, 3, [C.yellow, C.white, C.pink][i % 3]);
  }
  tree(b, 296, 100, 20, 30, 8);
  // The front wall, the two pillars of the gate.
  bricks(b, 0, 72, W, g - 72, 7);
  b.rect(0, 69, W, 4, C.stone4).hline(0, W - 1, 69, C.stone5).hline(0, W - 1, 68, C.outline).hline(0, W - 1, 73, C.outline);
  const gt = rectOf('school.gate');
  for (const x of [gt.x - 10, gt.x + gt.w]) {
    stones(b, x, 46, 10, g - 46, x, C.stone5, C.stone3, 7);
    b.frame(x, 46, 10, g - 45, C.outline).rect(x - 2, 42, 14, 5, C.stone4).hline(x - 2, x + 11, 42, C.white).frame(x - 2, 42, 14, 5, C.outline);
  }
  // The arch that carries the sign.
  const sg = rectOf('school.sign');
  b.vline(gt.x - 5, sg.y + 10, 42, C.iron1).vline(gt.x + gt.w + 4, sg.y + 10, 42, C.iron1).vline(gt.x - 4, sg.y + 10, 42, C.iron0).vline(gt.x + gt.w + 5, sg.y + 10, 42, C.iron0);
  b.line(gt.x - 5, sg.y + 10, sg.x, sg.y + 14, C.iron1).line(gt.x + gt.w + 4, sg.y + 10, sg.x + sg.w - 1, sg.y + 14, C.iron1);
  pavement(b, g, C.pave1, C.pave0, 5);
  // M. Balai's tools against the wall: a mop and a broom (his metal bucket is a hotspot of its own).
  b.line(40, 78, 37, 108, C.wood5).line(41, 78, 38, 108, C.wood3);
  b.rect(33, 109, 9, 7, C.cream).frame(32, 108, 11, 9, C.outline);
  for (let x = 34; x < 42; x += 2) b.vline(x, 111, 115, C.stone4);
  b.line(54, 76, 51, 108, C.wood5).rect(46, 108, 10, 3, C.ochre1).rect(46, 111, 10, 5, C.ochre0).frame(45, 107, 12, 10, C.outline);
  for (let x = 47; x < 56; x += 2) b.vline(x, 111, 115, C.ochre2);
  shadow(b, 34, 56, g + 1, 2);
};

// A golden poster of the Pognon Palace, with a tower and a coin.
function pognonPoster(b: PixelBuffer, x: number, y: number, w: number, h: number, tilt: number) {
  b.rect(x, y, w, h, C.purple1).frame(x, y, w, h, C.gold2);
  b.rect(x + 2 + tilt, y + Math.floor(h / 2) - 2, Math.max(3, Math.floor(w / 3)), Math.ceil(h / 2), C.gold2).vline(x + 2 + tilt, y + Math.floor(h / 2) - 2, y + h - 2, C.gold3);
  b.ellipse(x + w - 5, y + 5, 2, 2, C.gold3).set(x + w - 5, y + 5, C.gold0);
  b.hline(x + 2, x + w - 3, y + h - 3, C.gold3);
}

const schoolProps: Record<string, Prop> = {
  'school.hopscotch': (b, r) => {
    // Chalk squares on the pavement, from "earth" on the left to "sky" on the right, leaning with the perspective.
    const top = r.y + 4;
    const bottom = r.y + 18;
    const skew = 4;
    const edge = (x: number, c: Color) => b.line(x + skew, top, x, bottom, c);
    const cells = [C.chalk, C.pink, C.chalk, C.blueLight, C.chalk];
    let x = r.x + 2;
    cells.forEach((c, k) => {
      const double = k % 2 === 1;
      const w = double ? 7 : 6;
      b.hline(x + skew, x + skew + w, top, c).hline(x, x + w, bottom, c);
      edge(x, c);
      edge(x + w, c);
      if (double) b.hline(x + 2, x + 2 + w, top + 7, c);
      // Dots instead of numbers.
      for (let d = 0; d <= k % 3; d++) b.set(x + 3 + d * 2, double ? top + 3 : top + 7, c);
      x += w;
    });
    // The sky: a half circle with a little sun in it.
    for (let i = 0; i <= 14; i++) {
      const t = (i / 14) * Math.PI;
      b.set(Math.round(x + 2 + Math.sin(t) * 6 + (skew * (14 - i)) / 14), Math.round(top + i), C.yellow);
    }
    b.rect(x + 3, top + 6, 2, 2, C.yellow).set(x + 6, top + 7, C.orange).set(x + 2, top + 4, C.orange);
    // The pebble.
    b.rect(r.x + 13, r.y + 12, 3, 2, C.stone1).set(r.x + 13, r.y + 12, C.stone3);
  },
  'school.bucket': (b, r) => {
    // M. Balai's metal bucket, empty.
    stamp(b, r, (p) => {
      trap(p, 7, 20, 4, 17, 6, 15, C.iron3);
      for (let y = 7; y <= 20; y++) {
        const t = (y - 7) / 13;
        p.set(Math.round(4 + t * 2) + 1, y, C.chrome).set(Math.round(17 - t * 2) - 1, y, C.iron2).set(Math.round(17 - t * 2) - 2, y, C.iron2);
      }
      p.hline(5, 16, 12, C.iron2).hline(4, 17, 7, C.chrome).hline(5, 16, 8, C.iron0);
      for (let i = 0; i <= 12; i++) p.set(4 + i + (i > 6 ? 1 : 0), 6 - Math.round(Math.sin((i / 12) * Math.PI) * 5), C.iron1);
    });
    shadow(b, r.x + 6, r.x + 18, r.y + r.h - 1, 2);
  },
  'school.sign': (b, r) => {
    box(b, r.x, r.y, r.w, r.h, C.blue);
    b.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, C.cream).frame(r.x + 2, r.y + 2, r.w - 4, r.h - 4, C.blueDark);
    const cy = r.y + Math.floor(r.h / 2);
    // Spring flower, summer sun, autumn leaf, winter snowflake.
    let cx = r.x + 10;
    b.rect(cx - 1, cy - 3, 3, 7, C.pink).rect(cx - 3, cy - 1, 7, 3, C.pink).rect(cx - 1, cy - 1, 3, 3, C.yellow).vline(cx, cy + 4, cy + 6, C.green2);
    cx += 12;
    b.ellipse(cx, cy, 3, 3, C.yellow).set(cx, cy - 5, C.orange).set(cx, cy + 5, C.orange).set(cx - 5, cy, C.orange).set(cx + 5, cy, C.orange).set(cx - 4, cy - 4, C.orange).set(cx + 4, cy - 4, C.orange).set(cx - 4, cy + 4, C.orange).set(cx + 4, cy + 4, C.orange);
    cx += 12;
    b.ellipse(cx, cy - 1, 3, 4, C.orange).line(cx, cy - 4, cx, cy + 6, C.rust0).set(cx - 1, cy - 2, C.red).set(cx + 2, cy, C.red).set(cx - 2, cy + 1, C.yellow);
    cx += 12;
    b.vline(cx, cy - 5, cy + 5, C.blueLight).hline(cx - 5, cx + 5, cy, C.blueLight).line(cx - 3, cy - 3, cx + 3, cy + 3, C.blueLight).line(cx + 3, cy - 3, cx - 3, cy + 3, C.blueLight).set(cx, cy, C.white);
  },
  'school.gate': (b, r) => {
    // The yard seen through the bars: ground, a far door, a ball left behind.
    b.rect(r.x, r.y, r.w, 34, mix(C.ochre3, C.sky3, 0.2)).rect(r.x, r.y + 34, r.w, r.h - 34, C.pave2);
    b.rect(r.x + 28, r.y + 12, 14, 22, C.brick1).frame(r.x + 28, r.y + 12, 14, 23, C.brick0).ellipse(r.x + 52, r.y + 44, 3, 3, C.red).set(r.x + 51, r.y + 43, C.white);
    b.hline(r.x, r.x + r.w - 1, r.y + 34, C.stone3);
    // Two leaves of bars painted like coloured pencils, closed with a chain.
    const colors = [C.red, C.orange, C.yellow, C.green3, C.blueLight, C.violet];
    const mid = r.x + Math.floor(r.w / 2);
    for (let x = r.x + 2, i = 0; x < r.x + r.w - 2; x += 5, i++) {
      const dx = Math.abs(x + 1 - mid);
      const top = r.y + 12 - Math.round(Math.cos((dx / (r.w / 2)) * Math.PI) * 5) - 5;
      const c = colors[i % colors.length];
      b.rect(x, top + 3, 3, r.y + r.h - top - 3, c).vline(x + 2, top + 3, r.y + r.h - 1, dark(c, 0.3)).vline(x + 3, top + 3, r.y + r.h - 1, C.outline).vline(x - 1, top + 3, r.y + r.h - 1, C.outline);
      b.set(x + 1, top, C.outline).hline(x, x + 2, top + 1, C.wood6).hline(x, x + 2, top + 2, C.wood6).set(x + 1, top + 1, C.ink);
    }
    for (const y of [r.y + 22, r.y + r.h - 8]) b.rect(r.x, y, r.w, 3, C.iron1).hline(r.x, r.x + r.w - 1, y, C.iron3).hline(r.x, r.x + r.w - 1, y + 3, C.outline);
    b.rect(mid - 1, r.y + 8, 2, r.h - 8, C.iron0);
    b.rect(mid - 3, r.y + 36, 6, 6, C.brass).frame(mid - 3, r.y + 36, 6, 6, C.outline).frame(mid - 2, r.y + 32, 4, 5, C.iron3).set(mid, r.y + 39, C.ink);
  },
  'school.board': (b, r, s) => {
    box(b, r.x, r.y, r.w, r.h, C.green2);
    const x = r.x + 3;
    const y = r.y + 3;
    const w = r.w - 6;
    const h = r.h - 6;
    if (on(s, 'e16')) {
      // Scrubbed clean: the old drawing of the three guardians (a tower with three bells, a chessboard, a star).
      b.rect(x, y, w, h, C.paper);
      speckle(b, x, y, w, h, C.paperShade, 0.08, 3);
      b.rect(x + 4, y + 12, 12, h - 16, C.brick2).rect(x + 3, y + 9, 14, 3, C.brick1).rect(x + 5, y + 5, 2, 4, C.brick1).rect(x + 9, y + 5, 2, 4, C.brick1).rect(x + 13, y + 5, 2, 4, C.brick1);
      b.rect(x + 5, y + 15, 4, 5, C.gold1).rect(x + 10, y + 17, 2, 3, C.gold1).rect(x + 13, y + 16, 3, 4, C.gold1);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) b.rect(x + 21 + i * 3, y + 22 + j * 3, 3, 3, (i + j) % 2 === 0 ? C.ink : C.white);
      b.frame(x + 20, y + 21, 14, 14, C.ink);
      const sx = x + 31;
      const sy = y + 10;
      b.hline(sx - 5, sx + 5, sy, C.yellow).vline(sx, sy - 5, sy + 5, C.yellow).line(sx - 3, sy - 3, sx + 3, sy + 3, C.yellow).line(sx + 3, sy - 3, sx - 3, sy + 3, C.yellow).rect(sx - 1, sy - 1, 3, 3, C.orange);
      b.hline(x + 2, x + w - 3, y + h - 3, C.water2);
      // Still dripping; a last scrap of gold paper in the corner.
      b.vline(x + 8, r.y + r.h - 3, r.y + r.h - 1, C.water3).vline(x + 26, r.y + r.h - 3, r.y + r.h - 2, C.water3).rect(x + w - 6, y, 6, 4, C.gold1);
    } else {
      // Smothered in overlapping Pognon posters; one corner of the old drawing shows.
      b.rect(x, y, w, h, C.paper);
      b.rect(x + 1, y + h - 8, 6, 3, C.brick2).set(x + 9, y + h - 4, C.yellow);
      pognonPoster(b, x, y, 20, 18, 0);
      pognonPoster(b, x + 17, y + 2, 25, 16, 3);
      pognonPoster(b, x + 6, y + 16, 22, 20, 1);
      pognonPoster(b, x + 24, y + 19, 18, 21, 4);
      pognonPoster(b, x - 1, y + 27, 12, 10, 0);
      b.frame(r.x + 2, r.y + 2, r.w - 4, r.h - 4, C.outline);
    }
  },
};

// ---------- church: the brick front and its bell wall ----------

const church: Backdrop = (b) => {
  const g = 116;
  sky(b, g, 6);
  cypress(b, 22, g, 62);
  cypress(b, 300, g, 70);
  cypress(b, 312, g, 48);
  bush(b, 244, 290, g, 14, 3);
  const bw = rectOf('church.bellWall');
  const p = rectOf('church.porch');
  // The side aisle on the left with a round-headed window, and the stair turret on the right.
  bricks(b, 52, 74, 54, g - 74, 3, C.brick1);
  roof(b, 48, 66, 60, 8);
  b.vline(52, 75, g - 1, C.outline);
  b.rect(72, 86, 10, 18, C.glassDark).ellipse(77, 86, 5, 5, C.glassDark).vline(77, 82, 103, C.stone4).hline(73, 81, 92, C.stone4).frame(72, 86, 10, 19, C.outline);
  const d = rectOf('church.belfryDoor');
  plaster(b, d.x - 6, 50, d.w + 14, g - 50, C.ochre2, 8);
  b.frame(d.x - 6, 50, d.w + 14, g - 49, C.outline);
  trap(b, 38, 49, d.x + 7, d.x + 9, d.x - 9, d.x + d.w + 10, C.roof1);
  b.line(d.x + 7, 37, d.x - 10, 49, C.outline).line(d.x + 9, 37, d.x + d.w + 11, 49, C.outline).hline(d.x - 10, d.x + d.w + 11, 50, C.outline);
  for (let y = 40; y < 49; y += 3) b.hline(d.x + 8 - (y - 38) * 1, d.x + 8 + (y - 38) * 1, y, C.roof0);
  b.rect(d.x + 11, 54, 4, 7, C.black).frame(d.x + 10, 53, 6, 9, C.stone2);
  // The main front: Toulouse brick, stone base, shoulders sloping up to the bell wall.
  bricks(b, 106, bw.y + bw.h, 100, g - bw.y - bw.h, 5);
  b.frame(106, bw.y + bw.h - 1, 100, g - bw.y - bw.h + 2, C.outline);
  trap(b, bw.y + 30, bw.y + bw.h - 1, bw.x + 2, bw.x + bw.w - 3, 104, 207, C.brick2);
  b.line(bw.x + 1, bw.y + 30, 103, bw.y + bw.h - 1, C.outline).line(bw.x + bw.w - 2, bw.y + 30, 208, bw.y + bw.h - 1, C.outline);
  b.rect(103, bw.y + bw.h - 1, 106, 3, C.stone4).frame(103, bw.y + bw.h - 1, 106, 3, C.outline);
  stones(b, 106, 106, 100, 10, 2, C.stone4, C.stone2, 5);
  b.hline(106, 205, 105, C.outline);
  // Stone surround of the porch and two slit windows.
  b.rect(p.x - 5, p.y + 14, p.w + 10, p.h - 14, C.stone5).ellipse(p.x + p.w / 2 - 0.5, p.y + 18, p.w / 2 + 5, p.w / 2 + 5, C.stone5);
  b.frame(p.x - 5, p.y + 22, p.w + 10, p.h - 21, C.outline);
  ring(b, Math.floor(p.x + p.w / 2), p.y + 18, p.w / 2 + 5, C.outline);
  b.rect(p.x - 4, p.y + 23, p.w + 8, p.h - 23, C.stone5);
  for (const x of [116, 192]) b.rect(x, 62, 5, 16, C.glassDark).frame(x - 1, 61, 7, 18, C.stone4).set(x + 1, 64, C.glassHi);
  pavement(b, g, C.pave2, C.pave0, 6);
  b.rect(p.x - 8, g - 3, p.w + 16, 3, C.stone4).frame(p.x - 8, g - 3, p.w + 16, 4, C.outline);
};

// A bronze bell hanging in an opening of half-width `hw`, mouth at y.
function bell(b: PixelBuffer, cx: number, y: number, hw: number) {
  const h = Math.round(hw * 1.5);
  for (let j = 0; j < h; j++) {
    const t = j / (h - 1);
    const half = Math.max(1, Math.round(hw * (0.45 + 0.55 * t * t)));
    b.hline(cx - half, cx + half, y - h + j, C.bronze1);
    b.set(cx - half, y - h + j, C.bronze2).set(cx + half, y - h + j, C.bronze0);
    if (half > 2) b.set(cx - half + 1, y - h + j, C.brassHi);
  }
  b.hline(cx - hw - 1, cx + hw + 1, y, C.bronze0).rect(cx - 1, y + 1, 2, 2, C.iron0);
  b.vline(cx, y - h - 3, y - h, C.wood1);
}

const churchProps: Record<string, Prop> = {
  'church.rake': (b, r) => {
    stamp(b, r, (p) => {
      // The parish gardener's rake, leaning against the wall, teeth up.
      p.line(5, 5, 14, 48, C.wood5).line(6, 5, 15, 48, C.wood3);
      p.rect(0, 2, 13, 3, C.iron2).hline(0, 12, 2, C.iron3);
      for (let x = 0; x < 13; x += 2) p.vline(x, 5, 8, C.iron1);
    });
    shadow(b, r.x + 10, r.x + 18, r.y + r.h - 1, 2);
  },
  'church.bench': (b, r, s) => {
    // From chapter 2 on: the heap of leaves the town gardener raked this morning, by the wall where he left his rake.
    if (on(s, 'e20')) {
      b.ellipse(89, 115, 8, 4, C.wood3).ellipse(88, 114, 6, 3, C.orange).ellipse(91, 113, 3, 2, C.ochre2);
      for (const [dx, dy] of [[-5, 1], [-2, -1], [2, 0], [5, 2], [0, 2], [-7, 3], [7, 3]] as const) b.set(89 + dx, 114 + dy, dy % 2 === 0 ? C.red : C.ochre2);
      b.set(80, 118, C.orange).set(97, 119, C.ochre2);
    }
    stamp(b, r, (p) => {
      p.rect(0, 5, r.w, 5, C.stone5).hline(0, r.w - 1, 5, C.white).hline(0, r.w - 1, 9, C.stone3);
      for (const x of [4, r.w - 11]) p.rect(x, 10, 7, r.h - 11, C.stone4).vline(x + 6, 10, r.h - 2, C.stone2);
      p.set(10, 7, C.stone3).set(25, 6, C.stone3).rect(30, 3, 3, 2, C.green3);
    });
    shadow(b, r.x + 2, r.x + r.w, r.y + r.h - 1, 2);
  },
  'church.bellWall': (b, r) => {
    // The clocher-mur: a flat brick gable pierced with three arches, one bell in each (large, small, medium).
    const top = r.y + 1;
    const cx = r.x + Math.floor(r.w / 2);
    for (let y = top; y < r.y + r.h; y++) {
      const half = y < r.y + 12 ? Math.round(6 + ((y - top) * (r.w / 2 - 8)) / 11) : Math.floor(r.w / 2) - 2;
      for (let x = cx - half; x <= cx + half; x++) {
        const row = Math.floor((y - top) / 4);
        const jointV = (x + (row % 2) * 5) % 10 === 0;
        const jointH = (y - top) % 4 === 3;
        b.set(x, y, jointV || jointH ? C.mortar : rnd(Math.floor((x + (row % 2) * 5) / 10), row, 7) < 0.25 ? C.brick1 : C.brick2);
      }
      b.set(cx - half - 1, y, C.outline).set(cx + half + 1, y, C.outline);
    }
    b.hline(cx - 6, cx + 6, top - 1, C.outline).rect(cx - 7, top, 15, 2, C.stone4);
    b.rect(r.x, r.y + 12, r.w, 2, C.stone4).hline(r.x, r.x + r.w - 1, r.y + 14, C.outline).hline(r.x, r.x + r.w - 1, r.y + 11, C.outline);
    // Iron cross.
    b.vline(cx, r.y - 4, top, C.iron0).hline(cx - 2, cx + 2, r.y - 2, C.iron0);
    const arch = (ax: number, hw: number, ay: number) => {
      const base = r.y + r.h - 4;
      for (let y = ay - hw; y <= base; y++) {
        for (let x = ax - hw; x <= ax + hw; x++) {
          const dy = ay - y;
          if (dy > 0 && (x - ax) * (x - ax) + dy * dy > hw * hw) continue;
          b.set(x, y, y < ay ? C.sky1 : C.sky2);
        }
      }
      ring(b, ax, ay, hw + 1, C.stone4);
      b.rect(ax - hw - 1, ay, 2 * hw + 3, 1, C.sky1);
      for (let x = ax - hw; x <= ax + hw; x++) b.set(x, ay, C.sky1);
      b.vline(ax - hw - 1, ay, base, C.outline).vline(ax + hw + 1, ay, base, C.brick0);
      b.hline(ax - hw - 1, ax + hw + 1, base + 1, C.stone4);
      b.hline(ax - hw, ax + hw, ay - hw + 2, C.wood1);
      bell(b, ax, base - 2, hw - 3);
    };
    arch(r.x + 15, 9, r.y + 24);
    arch(r.x + 35, 5, r.y + 30);
    arch(r.x + 54, 7, r.y + 27);
  },
  'church.porch': (b, r) => {
    door(b, r, { color: C.wood3, arch: true, frame: C.stone4 });
    const mid = r.x + Math.floor(r.w / 2);
    b.vline(mid, r.y + 2, r.y + r.h - 1, C.wood1).vline(mid - 1, r.y + 2, r.y + r.h - 1, C.wood4);
    // Iron hinges and studs.
    for (const y of [r.y + 24, r.y + 46]) b.hline(r.x + 3, r.x + 12, y, C.iron0).hline(r.x + r.w - 13, r.x + r.w - 4, y, C.iron0).set(r.x + 13, y - 1, C.iron0).set(r.x + r.w - 14, y - 1, C.iron0);
    for (let y = r.y + 30; y < r.y + r.h - 4; y += 8) b.set(r.x + 6, y, C.iron2).set(r.x + r.w - 7, y, C.iron2).set(mid - 5, y, C.iron2).set(mid + 5, y, C.iron2);
  },
  'church.belfryDoor': (b, r, s) => {
    const open = on(s, 'belfry_open');
    door(b, r, { color: C.wood2, arch: true, frame: C.stone4, open, inside: C.stone0 });
    if (open) {
      // The first steps of the spiral stairs catch the light.
      for (let k = 0; k < 5; k++) {
        const y = r.y + r.h - 5 - k * 7;
        b.rect(r.x + 10 + k, y, r.w - 14 - k * 2, 3, k % 2 === 0 ? C.stone3 : C.stone2).hline(r.x + 10 + k, r.x + r.w - 5 - k, y, C.stone5);
      }
      b.set(r.x + 16, r.y + 14, C.lampGlow).set(r.x + 17, r.y + 15, C.lamp);
    } else {
      // Iron bands and a big keyhole.
      for (const y of [r.y + 20, r.y + 40]) b.hline(r.x + 3, r.x + r.w - 4, y, C.iron0).hline(r.x + 3, r.x + r.w - 4, y + 1, C.iron1);
      b.rect(r.x + r.w - 10, r.y + 27, 5, 8, C.iron1).frame(r.x + r.w - 10, r.y + 27, 5, 8, C.outline).rect(r.x + r.w - 8, r.y + 29, 1, 3, C.black).set(r.x + r.w - 8, r.y + 29, C.black);
      b.set(r.x + 5, r.y + 30, C.rust1).set(r.x + 7, r.y + 48, C.rust1);
    }
  },
  'church.board': (b, r) =>
    standingBoard(b, r, GROUND.church as number, (x, y, w, h) => {
      sheet(b, x, y, w, h, C.cream, C.sepia1, C.blue);
      // The village concert: a tuba, three notes, and a pair of ear plugs.
      b.ellipse(x + 7, y + 6, 4, 3, C.brass).ellipse(x + 7, y + 6, 2, 1, C.bronze0).rect(x + 9, y + 8, 3, 6, C.brass).rect(x + 5, y + 12, 5, 2, C.brass);
      for (let i = 0; i < 3; i++) b.rect(x + 15 + i * 3, y + 6 - i * 2 + 4, 2, 2, C.ink).vline(x + 16 + i * 3, y + 2 - i * 2 + 4, y + 6 - i * 2 + 4, C.ink);
      b.rect(x + 16, y + h - 4, 2, 2, C.orange).rect(x + 20, y + h - 4, 2, 2, C.orange);
    }),
};

export const OUTDOOR_BACKDROPS: Partial<Record<PlaceId, Backdrop>> = { street, centre, lavoir, mediaOut, school, church };
export const OUTDOOR_PROPS: Record<string, Prop> = { ...streetProps, ...centreProps, ...lavoirProps, ...mediaOutProps, ...schoolProps, ...churchProps };
