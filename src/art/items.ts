// Inventory icons, 16x16, drawn in code with a dark outline. No icon carries any text.
import { ItemId } from '../game/types';
import { C } from './palette';
import { CLEAR, Color, fromAscii, PixelBuffer } from './pixels';

export const ICON_SIZE = 16;

type Draw = (b: PixelBuffer) => void;

// A torn sheet of the professor's notes; `mark` draws what tells the four notes apart.
function note(tornLeft: boolean, tornTop: boolean, mark: Draw): Draw {
  return (b) => {
    b.rect(3, 2, 10, 12, C.paper);
    b.vline(12, 3, 13, C.paperShade).hline(4, 12, 13, C.paperShade);
    // The torn corner: a ragged diagonal bite.
    const cx = tornLeft ? 3 : 12;
    const cy = tornTop ? 2 : 13;
    const dx = tornLeft ? 1 : -1;
    const dy = tornTop ? 1 : -1;
    b.set(cx, cy, -1).set(cx + dx, cy, -1).set(cx, cy + dy, -1).set(cx + 2 * dx, cy, -1).set(cx, cy + 2 * dy, -1).set(cx + dx, cy + dy, -1).set(cx + 3 * dx, cy, -1);
    for (let y = 5; y <= 9; y += 2) b.hline(5, 10 - (y % 3), y, C.sepia1);
    mark(b);
  };
}

function bucket(content: 'empty' | 'water' | 'soapy'): Draw {
  const full = content !== 'empty';
  return (b) => {
    for (let y = 5; y <= 13; y++) {
      const inset = Math.floor((y - 5) / 4);
      b.hline(3 + inset, 12 - inset, y, C.iron3);
      b.set(3 + inset, y, C.chrome).set(12 - inset, y, C.iron2).set(11 - inset, y, C.iron2);
    }
    b.hline(3, 12, 9, C.iron2);
    b.hline(3, 12, 5, C.chrome).hline(4, 11, 6, full ? C.water2 : C.iron0);
    if (full) b.hline(5, 7, 6, C.waterHi).set(10, 4, C.water3).set(6, 3, C.water3);
    // The handle.
    b.set(3, 4, C.iron1).set(4, 3, C.iron1).hline(5, 10, 2, C.iron1).set(11, 3, C.iron1).set(12, 4, C.iron1);
    if (content === 'soapy') {
      // Foam over the brim and two bubbles flying off.
      b.ellipse(6, 5, 2, 1, C.white).ellipse(10, 5, 2, 1, C.white).rect(7, 3, 3, 2, C.white).set(6, 6, C.glassHi).set(10, 6, C.glassHi).set(8, 4, C.glassHi);
      b.set(12, 1, C.glassHi).set(4, 1, C.white);
    }
  };
}

// An old oil can with a long thin spout; a golden drop hangs from the spout once it is filled.
function oilCan(full: boolean): Draw {
  return (b) => {
    b.rect(3, 9, 8, 5, C.rust1).vline(3, 9, 13, C.rust2).vline(10, 9, 13, C.rust0).hline(3, 10, 13, C.rust0).hline(4, 9, 11, C.iron2);
    b.hline(4, 9, 8, C.iron2).hline(5, 8, 7, C.iron3).rect(6, 5, 2, 2, C.iron2).set(6, 5, C.chrome);
    b.line(8, 7, 13, 2, C.iron3).set(14, 2, C.iron2);
    // The handle.
    b.set(2, 9, C.iron1).vline(1, 10, 12, C.iron1).set(2, 13, C.iron1);
    if (full) b.set(14, 4, C.gold2).rect(13, 5, 2, 2, C.gold2).set(13, 5, C.gold3);
    else b.set(5, 12, C.rust0).set(8, 10, C.rust2);
  };
}

// Half of the torn music score: `left` keeps the left half (torn on its right edge).
function halfScore(left: boolean): Draw {
  return (b) => {
    const x0 = left ? 2 : 8;
    const x1 = left ? 7 : 13;
    b.rect(x0, 1, x1 - x0 + 1, 14, C.white);
    // The ragged tear.
    for (let y = 1; y <= 14; y++) {
      const jag = (y * 5 + (left ? 0 : 2)) % 3;
      if (jag === 0) continue;
      if (left) b.hline(8, 7 + jag, y, C.white);
      else b.hline(8 - jag, 7, y, C.white);
    }
    if (!left) b.vline(13, 2, 14, C.paperShade);
    for (let y = 4; y <= 12; y += 2) b.hline(left ? 3 : 8, left ? 7 : 12, y, C.stone2);
    if (left) b.rect(3, 5, 2, 2, C.ink).rect(6, 8, 2, 2, C.ink).vline(4, 2, 4, C.ink);
    else b.rect(8, 11, 2, 2, C.ink).rect(11, 4, 2, 2, C.ink).vline(12, 1, 3, C.ink);
  };
}

function key(metal: Color, hi: Color, big: boolean): Draw {
  return (b) => {
    if (big) {
      // Upright, heavy bow, long shaft, two teeth.
      b.ellipse(8, 4, 3, 3, metal).rect(7, 3, 2, 2, -1).set(7, 1, hi).set(6, 2, hi);
      b.rect(7, 7, 2, 8, metal).vline(7, 7, 14, hi).rect(9, 11, 3, 1, metal).rect(9, 13, 2, 1, metal).set(11, 12, metal);
    } else {
      // Small, lying on the diagonal.
      b.ellipse(4, 4, 2, 2, metal).set(4, 4, -1).set(3, 3, hi);
      b.line(6, 6, 12, 12, metal).set(11, 13, metal).set(9, 11, metal).set(12, 11, hi);
    }
  };
}

function parchment(b: PixelBuffer) {
  b.rect(1, 2, 14, 12, C.sepia3);
  b.hline(1, 14, 13, C.sepia2).vline(14, 2, 13, C.sepia2);
  // Roads and the river.
  b.line(2, 6, 13, 5, C.sepia1).line(6, 3, 7, 12, C.sepia1).line(2, 11, 9, 9, C.sepia1);
  b.line(10, 3, 12, 8, C.water2).line(12, 8, 11, 12, C.water2);
}

function pawn(main: Color, dim: Color): Draw {
  return (b) => {
    b.ellipse(8, 4, 2, 2, main).hline(6, 10, 7, main).rect(7, 8, 3, 3, main).hline(6, 10, 11, main).rect(4, 12, 9, 2, main);
    b.set(10, 4, dim).set(9, 6, dim).vline(9, 8, 10, dim).set(10, 11, dim).hline(5, 12, 13, dim).set(12, 12, dim);
  };
}

// A broken piece of the engraved plate. The three fragments share the metal and differ by their break (the same
// outline, mirrored) and by what `engrave` draws on them.
function fragment(turn: 'plain' | 'mirrored' | 'upside', engrave: Draw): Draw {
  return (b) => {
    const p = new PixelBuffer(ICON_SIZE, ICON_SIZE);
    for (let y = 2; y <= 14; y++) p.hline(3 + (y < 5 ? 5 - y : 0) + (y > 11 ? y - 11 : 0), 12 - (y > 9 ? y - 9 : 0) + (y < 4 ? -2 : 0), y, C.bronze1);
    p.line(3, 5, 4, 11, C.bronze2).hline(5, 9, 2, C.bronze2);
    for (let y = 0; y < ICON_SIZE; y++) {
      for (let x = 0; x < ICON_SIZE; x++) {
        const c = p.get(x, y);
        if (c !== CLEAR) b.set(turn === 'mirrored' ? 15 - x : x, turn === 'upside' ? 16 - y : y, c);
      }
    }
    engrave(b);
  };
}

// Small shapes written as text, one character per pixel.
const INK: Readonly<Record<string, Color>> = {
  w: C.white,
  s: C.paperShade,
  b: C.blue,
  B: C.blueDark,
  y: C.yellow,
  o: C.orange,
  g: C.gold2,
  h: C.gold3,
  d: C.gold1,
  c: C.chrome,
  I: C.iron2,
};

function ascii(rows: readonly string[]): Draw {
  return (b) => {
    b.blit(fromAscii(rows, INK), 0, 0);
  };
}

// Clears every pixel for which `keep` does not hold: how the old photo is torn.
function torn(draw: Draw, keep: (x: number, y: number) => boolean): Draw {
  return (b) => {
    draw(b);
    for (let y = 0; y < ICON_SIZE; y++) for (let x = 0; x < ICON_SIZE; x++) if (!keep(x, y)) b.set(x, y, CLEAR);
  };
}

// The ragged edge of a tear: 0, 2, 1, 0, 2, 1...
const jag = (n: number) => (n * 5) % 3;
// The old photo is torn in three: the left part, and the right part split in a top and a bottom corner.
const inLeft = (x: number, y: number) => x <= 5 + jag(y);
const inTop = (x: number, y: number) => !inLeft(x, y) && y <= 6 + jag(x);

// The old sepia photo: a tree and the stone chess table of the park.
function oldPhoto(b: PixelBuffer) {
  b.rect(1, 2, 14, 12, C.sepia3).rect(2, 3, 12, 9, C.sepia2).rect(2, 9, 12, 3, C.sepia1);
  b.ellipse(4, 5, 2, 2, C.sepia1).vline(4, 7, 9, C.sepia0);
  for (let x = 7; x <= 12; x++) b.set(x, 6, x % 2 === 0 ? C.sepia0 : C.sepia3).set(x, 7, x % 2 === 0 ? C.sepia3 : C.sepia0);
  b.hline(7, 12, 8, C.sepia0).rect(9, 9, 2, 2, C.sepia0).hline(8, 11, 11, C.sepia0);
}

// An instant photo: white frame, wider at the bottom; `picture` fills the 8x8 image at (4, 2).
function instant(picture: Draw): Draw {
  return (b) => {
    b.rect(3, 1, 10, 13, C.white).vline(12, 2, 13, C.paperShade).hline(3, 12, 13, C.paperShade);
    picture(b);
  };
}

// The red and white survey ribbon knotted around a diagonal handle at (x, y), its two ends flying. `m` is 1 for a
// handle that climbs to the right, -1 for one that climbs to the left.
function knot(b: PixelBuffer, x: number, y: number, m: 1 | -1) {
  b.rect(x - 1, y - 1, 3, 3, C.red).set(x - m, y + 1, C.white).set(x, y, C.white).set(x + m, y - 1, C.white);
  b.set(x + 2 * m, y + 1, C.white).set(x + 2 * m, y + 2, C.red).set(x + 3 * m, y + 3, C.white).set(x + m, y + 2, C.white).set(x + m, y + 3, C.red);
}

// The garden rake, on the diagonal: wooden handle, iron head and its teeth on the ground. `long` is the rake tied to
// the pole: the far half of the handle is the metal pole with its blue grip.
function rake(long: boolean): Draw {
  return (b) => {
    b.line(2, 2, 10, 10, C.wood5).line(2, 3, 9, 10, C.wood3);
    if (long) b.line(1, 1, 5, 5, C.chrome).line(1, 2, 4, 5, C.iron2).set(1, 1, C.blue).set(2, 2, C.blue).set(1, 2, C.blueDark).set(2, 3, C.blueDark);
    b.hline(6, 14, 11, C.iron2).hline(7, 13, 11, C.iron3);
    for (let x = 6; x <= 14; x += 2) b.vline(x, 12, 14, C.iron3);
  };
}

// The window cleaner's pole: a long metal tube, a blue grip and a small ring at the end.
function pole(b: PixelBuffer) {
  b.line(1, 14, 11, 4, C.chrome).line(2, 14, 11, 5, C.iron2);
  b.set(1, 14, C.blue).set(2, 13, C.blue).set(3, 12, C.blue).set(2, 14, C.blueDark).set(3, 13, C.blueDark).set(4, 12, C.blueDark);
  b.set(7, 8, C.iron1).set(7, 9, C.iron1);
  b.rect(12, 1, 3, 3, C.iron3).set(13, 2, CLEAR).set(12, 1, C.chrome);
}

// The steel flask; steam rises from it once it is filled with hot water, and the lime blossom makes it a tea.
function thermos(hot: boolean, blossom: boolean): Draw {
  return (b) => {
    b.rect(4, 8, 6, 7, C.iron3).vline(5, 8, 14, C.chrome).vline(9, 8, 14, C.iron2).hline(4, 9, 14, C.iron2).hline(4, 9, 8, C.iron1);
    b.rect(5, 6, 4, 2, C.red).hline(5, 7, 6, C.pink);
    if (hot) b.ellipse(7, 2, 2, 1, C.white).hline(6, 7, 4, C.white).set(6, 1, C.glassHi).set(8, 3, C.glassHi);
    if (blossom) {
      b.line(11, 9, 14, 6, C.green5).line(11, 10, 14, 7, C.green4).vline(12, 10, 12, C.green2);
      b.rect(11, 12, 2, 2, C.lamp).set(13, 11, C.lamp).set(14, 12, C.lamp).set(13, 12, C.yellow).set(12, 13, C.yellow);
    }
  };
}

// A hand torch standing on its end; lit, a yellow beam fans out of it.
function torch(lit: boolean): Draw {
  return (b) => {
    b.rect(6, 8, 4, 7, C.iron1).vline(6, 8, 14, C.iron2).vline(9, 8, 14, C.iron0).hline(7, 8, 11, C.iron0).hline(7, 8, 13, C.iron0).rect(7, 9, 2, 1, C.red);
    b.rect(5, 6, 6, 2, C.iron1).rect(4, 4, 8, 2, C.iron2).vline(4, 4, 5, C.iron3).hline(5, 10, 4, lit ? C.lamp : C.glassDark);
    if (lit) for (let j = 0; j < 3; j++) for (let x = 3 - j; x <= 12 + j; x++) b.set(x, 3 - j, (x + j) % 2 === 0 ? C.lamp : C.yellow);
  };
}

// A big round battery standing up: copper top, black body, a white plus sign.
function battery(b: PixelBuffer, x: number, y: number) {
  b.rect(x, y + 2, 5, 9, C.iron0).vline(x, y + 2, y + 10, C.iron2).rect(x + 1, y, 3, 2, C.brass).set(x + 1, y, C.brassHi);
  b.rect(x, y + 2, 5, 3, C.rust2).vline(x, y + 2, y + 4, C.dusk4).set(x + 2, y + 7, C.white).hline(x + 1, x + 3, y + 8, C.white).set(x + 2, y + 9, C.white);
}

const DRAW: Record<ItemId, Draw> = {
  envelope: (b) => {
    b.rect(1, 4, 14, 9, C.white).hline(1, 14, 12, C.paperShade);
    b.line(1, 4, 7, 9, C.paperShade).line(14, 4, 8, 9, C.paperShade).set(7, 9, C.red).set(8, 9, C.red).set(7, 10, C.redDark).set(8, 10, C.redDark);
  },
  photo: (b) => {
    b.rect(2, 2, 12, 12, C.white).rect(3, 3, 10, 8, C.sepia3);
    b.rect(3, 7, 10, 4, C.sepia2).hline(3, 12, 8, C.sepia3).hline(5, 9, 9, C.sepia3);
    // Two kids by the lake.
    b.rect(5, 5, 2, 4, C.sepia0).set(5, 4, C.sepia1).rect(8, 6, 2, 3, C.sepia0).set(8, 5, C.sepia1);
  },
  letter: (b) => {
    b.rect(3, 1, 10, 14, C.white).vline(12, 2, 14, C.paperShade);
    b.set(12, 1, -1).set(11, 1, C.paperShade).set(12, 2, C.paperShade);
    for (let y = 3; y <= 11; y += 2) b.hline(5, 10 - (y % 4 === 3 ? 2 : 0), y, C.ink);
    b.hline(8, 10, 13, C.purple1);
  },
  hanger: (b) => {
    b.vline(8, 3, 5, C.iron3).set(9, 2, C.iron3).set(10, 3, C.iron3).set(9, 1, C.iron3).set(8, 1, C.iron3);
    b.line(8, 5, 2, 11, C.iron3).line(8, 5, 14, 11, C.iron3).hline(2, 14, 12, C.iron3).set(8, 5, C.chrome);
  },
  magnet: (b) => {
    b.rect(3, 5, 4, 8, C.red).rect(9, 5, 4, 8, C.red).rect(4, 11, 8, 3, C.red).vline(3, 5, 11, C.pink);
    b.set(3, 13, -1).set(12, 13, -1);
    b.rect(3, 2, 4, 3, C.chrome).rect(9, 2, 4, 3, C.chrome).hline(3, 6, 4, C.iron2).hline(9, 12, 4, C.iron2);
  },
  hook: (b) => {
    // The hanger unfolded into a long wire, the magnet at its end.
    b.line(1, 14, 10, 5, C.iron3).set(1, 13, C.iron3).set(2, 14, C.chrome);
    b.rect(9, 1, 2, 5, C.red).rect(13, 1, 2, 5, C.red).rect(10, 4, 4, 2, C.red).rect(9, 1, 2, 1, C.chrome).rect(13, 1, 2, 1, C.chrome);
  },
  chestKey: key(C.brass, C.brassHi, false),
  loupe: (b) => {
    b.ellipse(6, 6, 5, 5, C.brass).ellipse(6, 6, 3, 3, C.glass).set(5, 4, C.glassHi).set(4, 5, C.glassHi).set(5, 5, C.glassHi);
    b.line(10, 10, 14, 14, C.wood3).line(11, 10, 14, 13, C.wood2);
  },
  compass: (b) => {
    b.ellipse(8, 9, 6, 6, C.brass).ellipse(8, 9, 4, 4, C.white).rect(7, 1, 2, 2, C.brass).set(4, 5, C.brassHi).set(5, 4, C.brassHi);
    b.line(8, 9, 10, 6, C.red).line(8, 9, 6, 12, C.blueDark).set(8, 9, C.ink);
  },
  stepladder: (b) => {
    b.line(6, 1, 2, 14, C.wood5).line(7, 1, 3, 14, C.wood4).line(9, 1, 13, 14, C.wood3).line(8, 1, 12, 14, C.wood4);
    b.hline(6, 9, 1, C.wood6).hline(5, 8, 5, C.wood5).hline(4, 9, 8, C.wood5).hline(4, 10, 11, C.wood5);
  },
  flowerpot: (b) => {
    b.rect(4, 9, 8, 2, C.roof2).hline(5, 10, 11, C.roof1).hline(5, 10, 12, C.roof1).hline(6, 9, 13, C.roof1).hline(6, 9, 14, C.roof0).vline(10, 11, 12, C.roof0);
    // The geranium.
    b.line(8, 8, 5, 4, C.green1).line(8, 8, 11, 4, C.green1).vline(8, 3, 8, C.green1);
    b.hline(3, 5, 7, C.green3).hline(10, 12, 7, C.green3).set(6, 6, C.green3).set(10, 6, C.green2);
    b.rect(3, 2, 3, 3, C.red).rect(10, 2, 3, 3, C.red).rect(7, 1, 3, 2, C.red).set(3, 2, C.pink).set(10, 2, C.pink).set(7, 1, C.pink);
  },
  flyer: (b) => {
    // Gold on purple, as loud as its author: a tower, a coin, a starburst. No words.
    b.rect(3, 1, 10, 14, C.purple1).frame(3, 1, 10, 14, C.gold2).rect(4, 2, 8, 3, C.purple2);
    b.rect(5, 7, 3, 7, C.gold2).vline(5, 7, 13, C.gold3).rect(6, 5, 1, 2, C.gold3).set(6, 9, C.purple0).set(6, 11, C.purple0);
    b.ellipse(10, 6, 1, 1, C.gold3).set(10, 6, C.gold0);
    b.hline(9, 11, 10, C.gold3).hline(9, 10, 12, C.gold1).set(5, 3, C.gold3).set(8, 3, C.white).set(10, 3, C.gold3);
  },
  coin: (b) => {
    b.ellipse(8, 8, 5, 5, C.gold1).ellipse(7, 7, 4, 4, C.gold2).ellipse(8, 8, 2, 2, C.gold1).set(8, 8, C.gold3);
    b.set(5, 5, C.gold3).set(6, 4, C.gold3).set(4, 6, C.white).set(5, 4, C.white).set(11, 12, C.gold0).set(12, 11, C.gold0).set(12, 10, C.gold0);
  },
  string: (b) => {
    // A ball of white kitchen string, one end hanging loose.
    b.ellipse(7, 8, 5, 5, C.white);
    b.line(3, 7, 9, 4, C.paperShade).line(3, 10, 11, 6, C.paperShade).line(5, 12, 12, 9, C.paperShade).line(6, 4, 11, 11, C.stone4);
    b.set(12, 12, C.white).set(13, 13, C.white).set(14, 13, C.white).set(14, 12, C.paperShade);
  },
  baguette: (b) => {
    b.line(2, 12, 12, 2, C.crust2).line(2, 13, 13, 2, C.crust1).line(3, 13, 13, 3, C.crust1).line(4, 13, 13, 4, C.crust0);
    // Three slashes, and it rings hollow.
    b.set(5, 10, C.crumb).set(4, 11, C.crumb).set(8, 7, C.crumb).set(7, 8, C.crumb).set(11, 4, C.crumb).set(10, 5, C.crumb);
  },
  inkpad: (b) => {
    // The lid stands open behind the tin; the purple pad has dried and cracked.
    b.rect(2, 3, 12, 5, C.iron3).hline(2, 13, 3, C.chrome).hline(3, 12, 6, C.iron2);
    b.rect(2, 9, 12, 5, C.iron2).hline(2, 13, 13, C.iron1).rect(3, 9, 10, 3, C.purple1).hline(3, 12, 9, C.purple0);
    b.set(5, 10, C.purple3).set(6, 11, C.purple3).set(9, 10, C.purple3).set(10, 11, C.purple0).set(11, 10, C.purple3);
  },
  magnetLine: (b) => {
    // The string, a bit of wire, and the magnet hanging poles down.
    b.set(2, 3, C.white).set(3, 2, C.white).hline(4, 6, 1, C.white).set(7, 2, C.white).vline(7, 3, 5, C.white).set(8, 4, C.paperShade);
    b.vline(7, 6, 7, C.iron3).set(8, 6, C.iron3);
    b.rect(4, 8, 8, 2, C.red).rect(4, 10, 3, 3, C.red).rect(9, 10, 3, 3, C.red).vline(4, 8, 12, C.pink);
    b.rect(4, 13, 3, 2, C.chrome).rect(9, 13, 3, 2, C.chrome).hline(4, 6, 14, C.iron2).hline(9, 11, 14, C.iron2);
  },
  chouquettes: (b) => {
    for (let y = 6; y <= 14; y++) b.hline(4 - (y > 10 ? 0 : 1), 11 + (y > 10 ? 0 : 1), y, C.paper);
    b.vline(11, 7, 14, C.paperShade).hline(6, 9, 11, C.pink);
    b.ellipse(5, 4, 2, 2, C.crust1).ellipse(10, 4, 2, 2, C.crust1).ellipse(8, 3, 2, 2, C.crust2);
    b.set(5, 3, C.white).set(8, 2, C.white).set(10, 3, C.white).set(7, 4, C.white).set(11, 5, C.white);
  },
  plan: (b) => {
    parchment(b);
    // The four torn corners.
    for (const [x, y, dx, dy] of [
      [1, 2, 1, 1],
      [14, 2, -1, 1],
      [1, 13, 1, -1],
      [14, 13, -1, -1],
    ] as const)
      b.set(x, y, -1).set(x + dx, y, -1).set(x, y + dy, -1).set(x + 2 * dx, y, -1).set(x, y + 2 * dy, -1);
  },
  brush: (b) => {
    b.rect(1, 4, 14, 4, C.wood4).hline(1, 14, 4, C.wood6).hline(1, 14, 7, C.wood2);
    b.rect(2, 8, 12, 5, C.cream);
    for (let x = 2; x <= 13; x += 2) b.vline(x, 8, 12, C.ochre0);
  },
  bucket: bucket('empty'),
  bucketFull: bucket('water'),
  bucketSoapy: bucket('soapy'),
  soap: (b) => {
    // A cube of Marseille soap with its stamped face.
    b.rect(2, 6, 10, 8, C.soap).hline(2, 11, 6, C.white).vline(2, 6, 13, C.white).hline(2, 11, 13, C.soapShade);
    b.hline(3, 12, 5, C.white).hline(4, 13, 4, C.white).vline(12, 5, 12, C.soapShade).vline(13, 4, 11, C.soapShade);
    b.frame(4, 8, 6, 4, C.soapShade);
  },
  oilCan: oilCan(false),
  oilCanFull: oilCan(true),
  valveOil: (b) => {
    b.rect(5, 6, 7, 9, C.gold1).rect(5, 6, 7, 2, C.glassHi).vline(5, 6, 14, C.gold3).rect(6, 10, 5, 3, C.white);
    b.rect(7, 3, 3, 3, C.iron2).rect(8, 1, 1, 2, C.iron3).set(9, 11, C.red).set(8, 11, C.red);
  },
  pawn: pawn(C.white, C.paperShade),
  fork: (b) => {
    // A tuning fork: two prongs, a stem and its little ball.
    b.rect(5, 1, 2, 8, C.chrome).rect(10, 1, 2, 8, C.chrome).rect(5, 8, 7, 2, C.iron3).rect(8, 10, 1, 4, C.iron3).rect(7, 13, 3, 2, C.iron3);
    b.vline(6, 1, 8, C.iron3).vline(11, 1, 8, C.iron2).hline(6, 10, 9, C.iron2).set(8, 13, C.chrome).set(5, 1, C.white);
  },
  scoreA: halfScore(true),
  scoreB: halfScore(false),
  readerCard: (b) => {
    b.rect(1, 3, 14, 10, C.white).rect(1, 3, 14, 3, C.teal).hline(1, 14, 12, C.paperShade);
    b.rect(3, 7, 4, 4, C.skin).hline(3, 6, 7, C.hairWhite).hline(8, 12, 8, C.ink).hline(8, 11, 10, C.stone2);
  },
  score: (b) => {
    b.rect(2, 1, 12, 14, C.white).vline(13, 2, 14, C.paperShade);
    for (let y = 4; y <= 12; y += 2) b.hline(3, 12, y, C.stone2);
    b.rect(4, 5, 2, 2, C.ink).rect(6, 8, 2, 2, C.ink).rect(8, 11, 2, 2, C.ink).rect(10, 4, 2, 2, C.ink);
  },
  oldKey: key(C.iron2, C.rust2, true),
  note1: note(false, false, (b) => {
    // A water drop: found in the lavoir.
    b.set(6, 10, C.water2).rect(5, 11, 3, 2, C.water2).set(5, 11, C.waterHi);
  }),
  note2: note(true, false, (b) => {
    // An oil stain.
    b.ellipse(9, 11, 2, 1, C.gold1).set(8, 10, C.gold0).set(11, 12, C.gold0);
  }),
  note3: note(false, true, (b) => {
    // A child's crayon star.
    b.hline(6, 10, 11, C.red).vline(8, 10, 12, C.red).set(7, 12, C.red).set(9, 12, C.red);
  }),
  note4: note(true, true, (b) => {
    // A pigeon feather.
    b.line(6, 13, 11, 9, C.stone1).line(7, 11, 10, 10, C.stone3).set(11, 8, C.stone3).set(10, 9, C.white);
  }),
  fragmentTower: fragment('plain', (b) => {
    // The engraved tower.
    b.rect(7, 6, 3, 6, C.bronze0).set(6, 5, C.bronze0).set(8, 5, C.bronze0).set(10, 5, C.bronze0).set(8, 9, C.bronze2);
  }),
  planFull: (b) => {
    parchment(b);
    b.ellipse(10, 9, 2, 1, C.water2);
    b.set(4, 4, C.red).set(12, 4, C.red).set(4, 11, C.red).set(12, 12, C.red);
    b.line(4, 4, 12, 12, C.redDark).line(12, 4, 4, 11, C.redDark).ellipse(8, 8, 1, 1, C.red);
  },
  // ---------- chapter 2: the lake ----------
  seeds: (b) => {
    // A paper bag with its top rolled down, a few seeds beside it.
    b.rect(4, 3, 8, 11, C.paper).vline(11, 4, 13, C.paperShade).hline(4, 11, 13, C.paperShade).rect(4, 1, 8, 2, C.paperShade).hline(4, 11, 1, C.paper);
    b.hline(4, 11, 11, C.green3).set(6, 6, C.wood3).set(8, 5, C.wood3).set(9, 7, C.wood3).set(7, 8, C.wood3).set(6, 9, C.crust1).set(9, 9, C.crust1);
    b.set(13, 13, C.crust1).set(2, 14, C.crust1);
  },
  queen: ascii([
    '................',
    '.......ww.......',
    '...w...ww...w...',
    '...w.w.ww.w.w...',
    '...wwwwwwwwws...',
    '....wwwwwwws....',
    '.....wwwwws.....',
    '....wwwwwwws....',
    '......wwws......',
    '......wwws......',
    '......wwws......',
    '.....wwwwws.....',
    '....wwwwwwws....',
    '...wwwwwwwwws...',
    '...wsssssssss...',
  ]),
  pebble: (b) => {
    b.ellipse(8, 9, 6, 3, C.stone3).hline(4, 12, 11, C.stone2).hline(5, 11, 12, C.stone2).hline(5, 9, 7, C.stone5).set(4, 8, C.stone5).set(10, 9, C.stone2).set(6, 10, C.stone4);
  },
  report: (b) => {
    // Sheets clipped in a card folder: a line of writing and a small graph.
    b.rect(2, 2, 12, 13, C.ochre1).vline(13, 3, 14, C.ochre0).hline(2, 13, 14, C.ochre0).rect(3, 3, 10, 10, C.white);
    b.rect(6, 1, 4, 3, C.iron3).hline(6, 9, 1, C.chrome).hline(7, 8, 2, C.iron1).hline(4, 9, 5, C.stone2);
    b.vline(4, 7, 11, C.ink).hline(4, 11, 11, C.ink).line(5, 10, 7, 8, C.red).line(7, 8, 9, 9, C.red).line(9, 9, 11, 6, C.red);
  },
  camera: (b) => {
    // An instant camera: flash, viewfinder, a big lens and the slot the photo comes out of.
    b.rect(1, 4, 14, 9, C.white).rect(1, 9, 14, 4, C.stone5).hline(1, 14, 12, C.stone4).rect(10, 3, 3, 1, C.red);
    b.rect(6, 5, 5, 7, C.iron1).rect(5, 6, 7, 5, C.iron1).rect(7, 6, 3, 5, C.glassDark).rect(6, 7, 5, 3, C.glassDark).set(7, 7, C.glassHi).rect(2, 5, 3, 2, C.lamp).rect(12, 5, 2, 2, C.iron0).hline(3, 12, 12, C.iron0);
  },
  snapshot: instant((b) => {
    // A tiny chessboard.
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) b.rect(4 + i * 2, 2 + j * 2, 2, 2, (i + j) % 2 === 0 ? C.stone4 : C.iron0);
  }),
  ribbon: (b) => {
    // A roll of survey ribbon, its end unrolled.
    b.ellipse(7, 7, 5, 5, C.white).rect(8, 12, 7, 2, C.white);
    for (let y = 0; y < ICON_SIZE; y++) for (let x = 0; x < ICON_SIZE; x++) if (b.get(x, y) !== CLEAR && (x + y) % 4 < 2) b.set(x, y, C.red);
    b.ellipse(7, 7, 1, 1, C.redDark);
  },
  rake: rake(false),
  pole,
  rakeRibbon: (b) => {
    rake(false)(b);
    knot(b, 5, 5, -1);
  },
  poleRibbon: (b) => {
    pole(b);
    knot(b, 9, 6, 1);
  },
  longRake: (b) => {
    rake(true)(b);
    knot(b, 6, 6, -1);
  },
  kioskKeys: (b) => {
    // Two keys on a ring, and a fob in the shape of a pedal boat.
    b.ellipse(6, 5, 3, 3, C.iron3).ellipse(6, 5, 2, 2, CLEAR);
    b.line(4, 8, 2, 13, C.brass).set(3, 12, C.brassHi).set(4, 13, C.brass).set(4, 11, C.brass);
    b.vline(6, 9, 14, C.iron3).set(7, 12, C.iron3).set(7, 14, C.iron3);
    b.set(9, 7, C.iron2).set(10, 8, C.iron2).rect(11, 9, 2, 2, C.red).set(13, 10, C.white).hline(9, 14, 11, C.yellow).hline(10, 13, 12, C.gold1);
  },
  piece1: torn(oldPhoto, inLeft),
  piece2: torn(oldPhoto, (x, y) => !inLeft(x, y) && !inTop(x, y)),
  piece3: torn(oldPhoto, inTop),
  photoPartial: torn(oldPhoto, (x, y) => !inTop(x, y)),
  oldPhoto,
  brassPawn: (b) => {
    pawn(C.brass, C.gold0)(b);
    b.set(7, 3, C.brassHi).vline(7, 8, 10, C.brassHi).hline(5, 7, 12, C.brassHi);
  },
  chessNote: (b) => {
    // A small yellowed note folded in two, one corner turned down.
    b.rect(3, 5, 10, 8, C.ochre3).rect(3, 9, 10, 4, C.ochre2).hline(3, 12, 9, C.ochre1).set(12, 5, CLEAR).set(11, 5, C.ochre1).set(12, 6, C.ochre1);
    b.hline(5, 9, 7, C.sepia1).hline(5, 8, 11, C.sepia1);
  },
  fragmentBoard: fragment('mirrored', (b) => {
    // The engraved chessboard.
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) b.rect(5 + i * 2, 5 + j * 2, 2, 2, (i + j) % 2 === 0 ? C.bronze0 : C.bronze2);
  }),
  iceStick: (b) => {
    b.rect(6, 1, 4, 14, C.wood6).vline(9, 2, 13, C.wood5).set(6, 1, CLEAR).set(9, 1, CLEAR).set(6, 14, CLEAR).set(9, 14, CLEAR);
    b.rect(6, 2, 3, 3, C.wallPeach).hline(7, 8, 1, C.wallPeach).set(7, 8, C.wood5).set(7, 11, C.wood5);
  },
  pinecone: (b) => {
    b.ellipse(8, 8, 4, 6, C.wood3);
    for (let y = 2; y <= 14; y++) {
      for (let x = 3; x <= 13; x++) {
        if (b.get(x, y) === CLEAR) continue;
        const scale = (x + (Math.floor(y / 2) % 2) * 2) % 4 < 2;
        b.set(x, y, y % 2 === 0 ? (scale ? C.wood5 : C.wood3) : scale ? C.wood3 : C.wood1);
      }
    }
    b.set(8, 1, C.wood1);
  },
  lifebuoy: (b) => {
    b.ellipse(8, 8, 6, 6, C.white).ellipse(8, 8, 3, 3, CLEAR);
    for (let y = 2; y <= 14; y++) for (let x = 2; x <= 14; x++) if (b.get(x, y) !== CLEAR && (Math.abs(x - 8) <= 1 || Math.abs(y - 8) <= 1)) b.set(x, y, C.red);
  },
  glove: ascii([
    '................',
    '....bb.bb.......',
    '.bb.bb.bb.bb....',
    '.bb.bb.bb.bb....',
    '.bb.bb.bb.bb....',
    '.bbbbbbbbbbb....',
    '.bbbbbbbbbbB.bb.',
    '.bbbbbbbbbbBbbB.',
    '.bbbbbbbbbbbbB..',
    '.bbbbbbbbbbBB...',
    '..bbbbbbbbbB....',
    '..yoyoyoyoy.....',
    '..yoyoyoyoy.....',
    '..yoyoyoyoy.....',
  ]),
  limeBlossom: (b) => {
    // A heart-shaped leaf, the long pale bract and the yellow flowers hanging from it.
    b.ellipse(5, 4, 3, 3, C.green3).line(3, 6, 7, 2, C.green2).set(5, 1, CLEAR);
    b.line(5, 7, 12, 9, C.green5).line(5, 8, 12, 10, C.green4).line(9, 10, 8, 11, C.green2).set(7, 12, C.green2).set(10, 11, C.green2);
    b.ellipse(6, 13, 1, 1, C.lamp).set(6, 13, C.yellow).ellipse(11, 13, 1, 1, C.lamp).set(11, 13, C.yellow).rect(8, 12, 2, 2, C.lamp).set(9, 13, C.yellow);
  },
  megaphone: (b) => {
    for (let x = 3; x <= 12; x++) {
      const half = 1 + Math.floor((x - 3) / 2);
      b.vline(x, 7 - half, 7 + half, C.gold2).set(x, 7 - half, C.gold3).set(x, 7 + half, C.gold1);
    }
    b.vline(13, 1, 13, C.gold3).vline(14, 2, 12, C.gold1).rect(1, 6, 2, 3, C.gold1).rect(5, 10, 2, 4, C.gold0);
  },
  // ---------- chapter 3: the stadium ----------
  thermos: thermos(false, false),
  thermosHot: thermos(true, false),
  tea: thermos(true, true),
  badge: (b) => {
    // A staff card on its clip: gold band, a face, two lines. No words.
    b.rect(6, 1, 4, 2, C.chrome).hline(6, 9, 2, C.iron2).rect(7, 3, 2, 2, C.iron2);
    b.rect(1, 5, 14, 9, C.purple1).rect(1, 5, 14, 2, C.gold2).hline(1, 14, 13, C.purple0);
    b.rect(3, 8, 4, 5, C.white).rect(4, 9, 2, 2, C.skin).hline(3, 6, 12, C.purple3).hline(9, 12, 9, C.gold2).hline(9, 11, 11, C.purple3);
  },
  colander: (b) => {
    // A metal colander seen from the side: a bowl full of holes, two handles, a ring foot.
    b.rect(2, 5, 12, 6, C.chrome).rect(3, 11, 10, 2, C.iron3).rect(5, 13, 6, 1, C.iron2).hline(2, 13, 5, C.white);
    b.hline(0, 1, 6, C.iron2).hline(14, 15, 6, C.iron2).vline(0, 6, 8, C.iron2).vline(15, 6, 8, C.iron2);
    for (const [x, y] of [[4, 7], [7, 7], [10, 7], [5, 9], [8, 9], [11, 9], [6, 11], [9, 11]] as const) b.set(x, y, C.iron0);
  },
  whistle: (b) => {
    b.rect(4, 7, 9, 3, C.chrome).ellipse(5, 10, 3, 3, C.chrome).hline(8, 12, 9, C.iron2).rect(8, 7, 2, 1, C.iron0);
    b.ellipse(5, 10, 1, 1, C.iron1).set(4, 13, C.iron2).set(5, 13, C.iron2).set(6, 13, C.iron2).set(7, 12, C.iron2);
    // The cord.
    b.vline(1, 4, 8, C.red).set(2, 3, C.red).set(3, 2, C.red).hline(4, 8, 1, C.red).set(9, 2, C.red).set(10, 3, C.red).vline(11, 4, 5, C.red);
  },
  elecKey: (b) => {
    // The square key of an electrical cabinet and its yellow tag.
    b.rect(2, 1, 5, 5, C.iron3).hline(2, 6, 1, C.chrome).set(4, 3, CLEAR).hline(7, 11, 3, C.iron3).rect(12, 2, 3, 3, C.iron2).set(13, 3, CLEAR);
    b.vline(4, 6, 7, C.stone4).rect(2, 8, 7, 6, C.yellow).set(2, 8, CLEAR).set(8, 8, CLEAR).hline(3, 8, 13, C.gold1);
    b.set(6, 9, C.ink).set(5, 10, C.ink).set(6, 10, C.ink).set(5, 11, C.ink).set(4, 12, C.ink);
  },
  fuse: (b) => {
    b.rect(1, 5, 3, 6, C.iron3).rect(12, 5, 3, 6, C.iron3).hline(1, 3, 5, C.chrome).hline(12, 14, 5, C.chrome).hline(1, 3, 10, C.iron2).hline(12, 14, 10, C.iron2);
    b.rect(4, 6, 8, 4, C.glass).hline(4, 11, 6, C.glassHi).hline(4, 11, 9, C.glassDark).hline(4, 11, 8, C.iron0).set(7, 7, C.iron0).set(8, 8, C.glass).set(8, 7, C.iron0);
  },
  // The hand of the old clock: a pierced spade point, a long blade, the hub and its counterweight.
  minuteHand: ascii([
    '................',
    '........I.......',
    '.......cII......',
    '......cIIII.....',
    '......cI.II.....',
    '.......cII......',
    '........I.......',
    '........I.......',
    '.......cI.......',
    '.......cI.......',
    '.......cII......',
    '......cI.II.....',
    '.......III......',
    '........I.......',
    '.......III......',
  ]),
  ball: (b) => {
    b.ellipse(8, 8, 6, 6, C.orange).set(5, 4, C.dusk4).set(4, 5, C.dusk4).set(5, 5, C.dusk4).set(6, 4, C.dusk4);
    b.vline(8, 2, 14, C.rust0).hline(2, 14, 8, C.rust0);
    for (let dy = -5; dy <= 5; dy++) {
      const x = 4 + Math.round(1.5 * (1 - (dy * dy) / 30));
      if (b.get(x, 8 + dy) !== CLEAR) b.set(x, 8 + dy, C.rust0).set(16 - x, 8 + dy, C.rust0);
    }
  },
  trophyKey: ascii([
    '................',
    '...hggggggggd...',
    '..g.hggggggd.g..',
    '..g.hggggggd.g..',
    '...gghggggdgg...',
    '.....hggggd.....',
    '......hggd......',
    '.......gd.......',
    '.......gd.......',
    '.......gd.......',
    '.......gd.......',
    '.......gdgg.....',
    '.......gd.......',
    '.......gdgg.....',
    '.......gd.......',
  ]),
  registerPhoto: instant((b) => {
    // An old book lying open.
    b.rect(4, 2, 8, 8, C.wood2).rect(5, 4, 6, 5, C.paper).vline(8, 4, 8, C.paperShade).hline(5, 10, 9, C.redDark);
    b.hline(5, 6, 5, C.sepia1).hline(5, 6, 7, C.sepia1).hline(9, 10, 5, C.sepia1).hline(9, 10, 7, C.sepia1);
  }),
  fragmentStar: fragment('upside', (b) => {
    // The engraved star.
    b.vline(8, 5, 6, C.bronze0).hline(5, 11, 7, C.bronze0).rect(6, 8, 5, 2, C.bronze0).rect(5, 10, 2, 1, C.bronze0).rect(10, 10, 2, 1, C.bronze0).set(8, 8, C.bronze2);
  }),
  dossier: (b) => {
    // Pognon's folder: purple card, a gold band, papers sticking out.
    b.rect(6, 1, 7, 3, C.white).hline(6, 12, 1, C.paper).set(12, 2, C.paperShade).rect(1, 3, 4, 1, C.purple2);
    b.rect(1, 4, 14, 10, C.purple1).hline(1, 14, 4, C.purple2).hline(1, 14, 13, C.purple0).vline(14, 5, 13, C.purple0);
    b.rect(10, 4, 2, 10, C.gold2).vline(11, 4, 13, C.gold1).rect(3, 7, 5, 3, C.white).hline(4, 6, 8, C.stone2);
  },
  torch: torch(false),
  cone: (b) => {
    for (let y = 1; y <= 11; y++) {
      const half = Math.floor((y + 1) / 3);
      b.hline(7 - half, 8 + half, y, y === 5 || y === 6 || y === 9 ? C.white : C.orange);
      if (y !== 5 && y !== 6 && y !== 9) b.set(7 - half, y, C.dusk4).set(8 + half, y, C.fire0);
    }
    b.rect(2, 12, 12, 2, C.orange).hline(2, 13, 13, C.fire0);
  },
  resin: (b) => {
    // A small white pot with a green lid and an amber drop on its label.
    b.rect(3, 4, 10, 3, C.teal).hline(3, 12, 4, C.water3).hline(3, 12, 6, C.tealDark);
    b.rect(4, 7, 8, 7, C.white).vline(11, 7, 13, C.paperShade).hline(4, 11, 13, C.paperShade).ellipse(7, 10, 2, 1, C.fire1).set(7, 9, C.fire1).set(6, 10, C.fire2);
  },
  judoFlyer: (b) => {
    // A white jacket and its black belt on a blue panel. No words.
    b.rect(3, 1, 10, 14, C.white).vline(12, 2, 14, C.paperShade).rect(4, 2, 8, 9, C.blue);
    b.rect(5, 4, 6, 2, C.white).rect(6, 4, 4, 6, C.white).hline(7, 8, 4, C.blue).set(7, 5, C.stone3).set(8, 6, C.stone3).hline(6, 9, 7, C.black).set(8, 8, C.black);
    b.hline(5, 10, 12, C.red).hline(5, 8, 13, C.stone2);
  },
  goldPen: (b) => {
    b.line(4, 12, 12, 4, C.gold2).line(4, 11, 11, 4, C.gold3).set(3, 13, C.iron3).set(2, 14, C.ink).line(11, 7, 13, 5, C.gold0).set(13, 3, C.gold0).set(8, 8, C.gold0).set(7, 8, C.gold0);
  },
  // ---------- chapter 4 and the epilogue ----------
  torchLit: torch(true),
  // The torch with one battery only: a dark lens and the empty slot shown by a small battery outline beside it.
  torchHalf: (b) => {
    torch(false)(b);
    b.frame(11, 9, 4, 6, C.iron3).set(12, 8, C.iron3).set(13, 8, C.iron3);
  },
  battery: (b) => battery(b, 5, 2),
  padlockKey: (b) => {
    key(C.gold2, C.gold3, false)(b);
    // The label tied to its bow: "Lavoir".
    b.rect(9, 1, 6, 4, C.cream).frame(9, 1, 6, 4, C.wood2).hline(10, 13, 3, C.ink).line(5, 3, 9, 2, C.wood2);
  },
  deed: (b) => {
    // An old deed: parchment, a red wax seal and its ribbon.
    b.rect(2, 2, 11, 12, C.sepia3).vline(12, 3, 13, C.sepia2).rect(1, 1, 13, 2, C.sepia3).hline(1, 13, 2, C.sepia2);
    b.hline(4, 10, 4, C.sepia0).hline(4, 10, 6, C.sepia1).hline(4, 9, 8, C.sepia1).hline(4, 7, 10, C.sepia1);
    b.ellipse(11, 11, 2, 2, C.red).set(10, 10, C.pink).set(11, 11, C.redDark).set(10, 14, C.blue).set(9, 14, C.blue).set(12, 14, C.blue).set(13, 14, C.blue);
  },
  petition: (b) => {
    // A sheet on a clipboard, three wavy signatures.
    b.rect(2, 2, 12, 13, C.wood4).vline(13, 3, 14, C.wood2).hline(2, 13, 14, C.wood2).rect(3, 3, 10, 11, C.white).rect(5, 1, 6, 2, C.chrome).hline(5, 10, 2, C.iron2);
    b.hline(4, 8, 5, C.ink);
    [C.blue, C.ink, C.blueDark].forEach((c, k) => {
      for (let x = 4; x <= 11 - k; x++) b.set(x, 7 + k * 2 + ((x + k) % 2), c);
    });
  },
};

export const ITEM_IDS = Object.keys(DRAW) as ItemId[];

const cache = new Map<ItemId, PixelBuffer>();

export function itemIcon(item: ItemId): PixelBuffer {
  let icon = cache.get(item);
  if (!icon) {
    icon = new PixelBuffer(ICON_SIZE, ICON_SIZE);
    DRAW[item](icon);
    icon.outline(C.outline);
    cache.set(item, icon);
  }
  return icon;
}

export function allItemIcons(): Record<ItemId, PixelBuffer> {
  return Object.fromEntries(ITEM_IDS.map((id) => [id, itemIcon(id)])) as Record<ItemId, PixelBuffer>;
}
