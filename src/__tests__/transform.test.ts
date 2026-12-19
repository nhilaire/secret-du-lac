// T-01: scene transform, 320x180 logical px scaled to the screen and letterboxed (AC-15 support).
import { SCENE_H, SCENE_W, sceneRect, sceneTransform, toLogical, toScreen, toScreenRect } from '../render/transform';

describe('scene transform', () => {
  it('is a 320x180 logical scene', () => {
    expect([SCENE_W, SCENE_H]).toEqual([320, 180]);
  });

  it('scales to the height of a 800x360 dp landscape screen: 1 logical px is at least 2 dp', () => {
    const t = sceneTransform(800, 360);
    expect(t.scale).toBe(2);
    expect(t.scale).toBeGreaterThanOrEqual(2);
  });

  it('centres the scene between two equal bands', () => {
    const t = sceneTransform(800, 360);
    expect([t.offsetX, t.offsetY]).toEqual([80, 0]);
    const scene = sceneRect(t);
    expect(scene).toEqual({ x: 80, y: 0, w: 640, h: 360 });
    expect(800 - (scene.x + scene.w)).toBe(scene.x);
  });

  it('fits the width on a screen narrower than 16:9 and centres vertically', () => {
    const t = sceneTransform(640, 480);
    expect(t.scale).toBe(2);
    expect([t.offsetX, t.offsetY]).toEqual([0, 60]);
  });

  it('never overflows the screen, whatever its size', () => {
    for (const [w, h] of [[800, 360], [915, 412], [640, 480], [1280, 800], [732, 412.5]]) {
      const scene = sceneRect(sceneTransform(w, h));
      expect(scene.x).toBeGreaterThanOrEqual(0);
      expect(scene.y).toBeGreaterThanOrEqual(0);
      expect(scene.x + scene.w).toBeLessThanOrEqual(w + 1e-9);
      expect(scene.y + scene.h).toBeLessThanOrEqual(h + 1e-9);
    }
  });

  it('round-trips logical -> screen -> logical', () => {
    for (const [w, h] of [[800, 360], [915, 412], [640, 480]]) {
      const t = sceneTransform(w, h);
      for (const [x, y] of [[0, 0], [160, 90], [319, 179], [12.5, 101.25]]) {
        const s = toScreen(t, x, y);
        const back = toLogical(t, s.x, s.y);
        expect(back.x).toBeCloseTo(x, 9);
        expect(back.y).toBeCloseTo(y, 9);
      }
    }
  });

  it('maps the scene corners to the corners of the letterboxed area', () => {
    const t = sceneTransform(800, 360);
    expect(toScreen(t, 0, 0)).toEqual({ x: 80, y: 0 });
    expect(toScreen(t, SCENE_W, SCENE_H)).toEqual({ x: 720, y: 360 });
    expect(toLogical(t, 80, 0)).toEqual({ x: 0, y: 0 });
    // A touch in the left band is left of the scene.
    expect(toLogical(t, 40, 180).x).toBeLessThan(0);
  });

  it('makes a 22x22 logical px rectangle at least 44x44 dp on a 360 dp-high screen', () => {
    const t = sceneTransform(800, 360);
    const r = toScreenRect(t, { x: 100, y: 50, w: 22, h: 22 });
    expect(r).toEqual({ x: 280, y: 100, w: 44, h: 44 });
    expect(r.w).toBeGreaterThanOrEqual(44);
    expect(r.h).toBeGreaterThanOrEqual(44);
  });
});
