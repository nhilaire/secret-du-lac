// The sprites of the ending animation, drawn as dusk silhouettes over the title picture (the lake at sunset): the
// pedalo of Loulou with two passengers, and a duck followed by her three ducklings.
import { C } from './palette';
import { PixelBuffer } from './pixels';

export function paintPedalo(): PixelBuffer {
  const b = new PixelBuffer(34, 16);
  // The wake, behind (the pedalo goes to the right).
  b.hline(0, 5, 14, C.dusk4).hline(2, 8, 15, C.dusk3).hline(26, 33, 15, C.dusk3);
  // Two floats and the deck.
  b.rect(4, 11, 26, 3, C.night).hline(5, 30, 14, C.night).set(30, 12, C.night).set(31, 11, C.night);
  b.hline(5, 29, 11, C.dusk1);
  // The paddle wheel at the back, the little flag.
  b.ellipse(7, 10, 3, 3, C.night).set(6, 8, C.dusk3).set(8, 12, C.dusk3);
  b.vline(4, 2, 10, C.night).rect(5, 2, 4, 2, C.dusk3).set(5, 3, C.dusk2);
  // Two passengers: Nico, and Zoé with her ponytail. The sun edges them from the front.
  for (const x of [15, 22]) {
    b.ellipse(x, 4, 2, 2, C.night).rect(x - 2, 7, 5, 4, C.night).set(x + 2, 4, C.dusk4).set(x + 2, 8, C.dusk3);
  }
  b.set(19, 4, C.night).set(19, 5, C.night).set(18, 6, C.night);
  return b;
}

export function paintDucks(): PixelBuffer {
  const b = new PixelBuffer(40, 8);
  // The mother, going to the left.
  b.rect(3, 3, 8, 3, C.night).rect(2, 1, 3, 3, C.night).set(1, 2, C.dusk4).set(11, 2, C.night).set(3, 1, C.dusk3);
  b.hline(0, 13, 6, C.dusk3).hline(4, 16, 7, C.dusk2);
  // Three ducklings in a row.
  for (const x of [17, 24, 31]) {
    b.rect(x + 1, 4, 3, 2, C.night).set(x, 3, C.night).set(x, 4, C.night).set(x - 1, 4, C.dusk4);
    b.hline(x - 1, x + 5, 6, C.dusk3);
  }
  return b;
}

// Where each sprite swims, in the 320 by 180 coordinates of the title picture: one crossing, repeated.
export const ENDING_SPRITES = {
  pedalo: { w: 34, h: 16, y: 118, from: -34, to: 320, ms: 22000, paint: paintPedalo },
  ducks: { w: 40, h: 8, y: 141, from: 320, to: -40, ms: 30000, paint: paintDucks },
} as const;
