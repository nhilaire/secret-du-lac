// Inventory icons, 16x16, drawn in code with a dark outline. No icon carries any text.
import { ItemId } from '../game/types';
import { C } from './palette';
import { Color, PixelBuffer } from './pixels';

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

function bucket(full: boolean): Draw {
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
  crate: (b) => {
    b.rect(1, 4, 14, 10, C.wood4).hline(1, 14, 7, C.wood2).hline(1, 14, 10, C.wood2).hline(1, 14, 4, C.wood6);
    b.vline(1, 4, 13, C.wood3).vline(14, 4, 13, C.wood2).vline(4, 4, 13, C.wood3).vline(11, 4, 13, C.wood3);
    // A dusty shoe print.
    b.rect(6, 5, 3, 2, C.stone4).rect(7, 8, 2, 1, C.stone4);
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
  bucket: bucket(false),
  bucketFull: bucket(true),
  readerCard: (b) => {
    b.rect(1, 3, 14, 10, C.white).rect(1, 3, 14, 3, C.teal).hline(1, 14, 12, C.paperShade);
    b.rect(3, 7, 4, 4, C.skin).hline(3, 6, 7, C.hairWhite).hline(8, 12, 8, C.ink).hline(8, 11, 10, C.stone2);
  },
  score: (b) => {
    b.rect(2, 1, 12, 14, C.white).vline(13, 2, 14, C.paperShade);
    for (let y = 4; y <= 12; y += 2) b.hline(3, 12, y, C.stone2);
    b.rect(4, 5, 2, 2, C.ink).rect(6, 8, 2, 2, C.ink).rect(8, 11, 2, 2, C.ink).rect(10, 4, 2, 2, C.ink);
  },
  oil: (b) => {
    b.rect(5, 6, 7, 9, C.gold1).rect(5, 6, 7, 2, C.glassHi).vline(5, 6, 14, C.gold3).rect(6, 10, 5, 3, C.white);
    b.rect(7, 3, 3, 3, C.iron2).rect(8, 1, 1, 2, C.iron3).set(9, 11, C.red).set(8, 11, C.red);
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
  fragmentTower: (b) => {
    for (let y = 2; y <= 14; y++) b.hline(3 + (y < 5 ? 5 - y : 0) + (y > 11 ? y - 11 : 0), 12 - (y > 9 ? y - 9 : 0) + (y < 4 ? -2 : 0), y, C.bronze1);
    b.line(3, 5, 4, 11, C.bronze2).hline(5, 9, 2, C.bronze2);
    // The engraved tower.
    b.rect(7, 6, 3, 6, C.bronze0).set(6, 5, C.bronze0).set(8, 5, C.bronze0).set(10, 5, C.bronze0).set(8, 9, C.bronze2);
  },
  planFull: (b) => {
    parchment(b);
    b.ellipse(10, 9, 2, 1, C.water2);
    b.set(4, 4, C.red).set(12, 4, C.red).set(4, 11, C.red).set(12, 12, C.red);
    b.line(4, 4, 12, 12, C.redDark).line(12, 4, 4, 11, C.redDark).ellipse(8, 8, 1, 1, C.red);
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
