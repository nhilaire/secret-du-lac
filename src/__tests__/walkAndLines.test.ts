import { PLACES } from '../game/data/places';
import { findPath, nearestWalkable, pathLength, pointInPolygon, segmentInside } from '../game/geometry';
import { emptyQueue, lineDurationMs, pushLines, tapLine, tickLines } from '../game/lines';
import { poseAt, WALK_SPEED, walkDurationMs } from '../game/walker';
import { Point } from '../game/types';

// An L-shaped floor: going from one arm to the other must turn around the inner corner.
const L: Point[] = [
  { x: 0, y: 0 },
  { x: 100, y: 0 },
  { x: 100, y: 40 },
  { x: 40, y: 40 },
  { x: 40, y: 100 },
  { x: 0, y: 100 },
];

describe('walking (AC-17)', () => {
  it('walks straight when the way is free and around the corner otherwise, always inside the area', () => {
    expect(findPath({ x: 10, y: 10 }, { x: 90, y: 20 }, L)).toEqual([{ x: 90, y: 20 }]);
    const from = { x: 90, y: 20 };
    const path = findPath(from, { x: 20, y: 90 }, L);
    expect(path).toEqual([
      { x: 40, y: 40 },
      { x: 20, y: 90 },
    ]);
    let p = from;
    for (const q of path) {
      expect(segmentInside(p, q, L)).toBe(true);
      p = q;
    }
  });
  it('goes to the nearest walkable point when the tap is outside', () => {
    const target = nearestWalkable({ x: 80, y: 90 }, L);
    expect(pointInPolygon(target, L)).toBe(true);
    const path = findPath({ x: 10, y: 10 }, { x: 80, y: 90 }, L);
    expect(path[path.length - 1]).toEqual(target);
  });
  it('moves at 60 logical px per second', () => {
    expect(WALK_SPEED).toBe(60);
    const from = { x: 0, y: 0 };
    const path = [{ x: 120, y: 0 }];
    expect(walkDurationMs(from, path)).toBe(2000);
    expect(poseAt(from, path, 1000, 'down').pos).toEqual({ x: 60, y: 0 });
    expect(poseAt(from, path, 1000, 'down').facing).toBe('right');
    expect(poseAt(from, path, 2000, 'down')).toMatchObject({ pos: { x: 120, y: 0 }, done: true, frame: -1 });
    expect(pathLength(from, path)).toBe(120);
  });
  it('every place has a walkable area that contains its entries', () => {
    for (const place of PLACES) {
      expect(place.walk.length).toBeGreaterThanOrEqual(3);
      for (const entry of Object.values(place.entry)) expect(pointInPolygon(entry as Point, place.walk)).toBe(true);
    }
  });
});

describe('line timing (AC-19)', () => {
  const text = (s: string) => s;
  it('a line stays max(2.5 s, 60 ms per character)', () => {
    expect(lineDurationMs('Bonjour.')).toBe(2500);
    expect(lineDurationMs('x'.repeat(50))).toBe(3000);
    expect(lineDurationMs('é'.repeat(100))).toBe(6000);
  });
  it('ends on its own after its duration and shows the next line', () => {
    let q = pushLines(emptyQueue<string>(), ['short', 'x'.repeat(50)]);
    q = tickLines(q, 2499, text);
    expect(q.items[0]).toBe('short');
    q = tickLines(q, 1, text);
    expect(q).toEqual({ items: ['x'.repeat(50)], shownMs: 0 });
    q = tickLines(q, 2999, text);
    expect(q.items).toHaveLength(1);
    expect(tickLines(q, 1, text).items).toEqual([]);
  });
  it('ignores a tap during the first second, then goes to the next line', () => {
    let q = pushLines(emptyQueue<string>(), ['a', 'b']);
    q = tickLines(q, 999, text);
    expect(tapLine(q)).toBe(q);
    q = tapLine(tickLines(q, 1, text));
    expect(q).toEqual({ items: ['b'], shownMs: 0 });
    // The guard starts again for the next line.
    expect(tapLine(q)).toBe(q);
  });
  it('lines pushed meanwhile follow in order', () => {
    const q = pushLines(pushLines(emptyQueue<string>(), ['a']), ['b', 'c']);
    expect(q.items).toEqual(['a', 'b', 'c']);
    expect(tapLine(emptyQueue<string>()).items).toEqual([]);
  });
});
