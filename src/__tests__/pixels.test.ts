// T-01: pixel buffer (art drawn in code), PNG preview encoder and the image caches (AC-15 support).
import { CLEAR, fromAscii, PixelBuffer } from '../art/pixels';
import { encodePng } from '../art/png';
import { cachedImage, flippedOf, imageOf } from '../render/images';

describe('pixel buffer', () => {
  it('stores RGBA bytes and reads colours back', () => {
    const b = new PixelBuffer(4, 2).set(1, 0, 0x112233).set(9, 9, 0xffffff);
    expect([...b.data.subarray(4, 8)]).toEqual([0x11, 0x22, 0x33, 0xff]);
    expect(b.get(1, 0)).toBe(0x112233);
    expect(b.get(0, 0)).toBe(CLEAR);
    expect(b.get(-1, 0)).toBe(CLEAR);
    b.set(1, 0, CLEAR);
    expect(b.get(1, 0)).toBe(CLEAR);
  });

  it('draws rects, lines and mirrors sprites', () => {
    const b = new PixelBuffer(5, 5).rect(1, 1, 2, 2, 0xff0000).line(0, 4, 4, 4, 0x00ff00);
    expect(b.get(2, 2)).toBe(0xff0000);
    expect(b.get(3, 3)).toBe(CLEAR);
    expect([0, 1, 2, 3, 4].every((x) => b.get(x, 4) === 0x00ff00)).toBe(true);
    const s = fromAscii(['ab.'], { a: 1, b: 2 });
    const f = s.flipped();
    expect([f.get(0, 0), f.get(1, 0), f.get(2, 0)]).toEqual([CLEAR, 2, 1]);
    expect(() => fromAscii(['z'], {})).toThrow();
  });

  it('outlines only transparent neighbours', () => {
    const b = new PixelBuffer(3, 3).set(1, 1, 5).outline(9);
    expect([b.get(1, 0), b.get(0, 1), b.get(2, 1), b.get(1, 2), b.get(1, 1), b.get(0, 0)]).toEqual([9, 9, 9, 9, 5, CLEAR]);
  });

  it('encodes a valid PNG header at the requested scale', () => {
    const png = encodePng(new PixelBuffer(2, 1).set(0, 0, 1), 3, (d) => d);
    expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    const view = new DataView(png.buffer);
    expect([view.getUint32(16), view.getUint32(20)]).toEqual([6, 3]);
  });
});

describe('image caches', () => {
  it('paints a keyed image once', () => {
    const make = jest.fn(() => new PixelBuffer(2, 2));
    const first = cachedImage('test:once', make);
    expect(cachedImage('test:once', make)).toBe(first);
    expect(make).toHaveBeenCalledTimes(1);
    cachedImage('test:other', make);
    expect(make).toHaveBeenCalledTimes(2);
  });

  it('converts a buffer once and mirrors it once', () => {
    const b = fromAscii(['ab'], { a: 1, b: 2 });
    expect(imageOf(b)).toBe(imageOf(b));
    const f = flippedOf(b);
    expect(flippedOf(b)).toBe(f);
    expect([f.get(0, 0), f.get(1, 0)]).toEqual([2, 1]);
  });
});
