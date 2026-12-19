// Screen mapping of the scene, pure (no React, no Skia): the 320x180 logical scene is scaled by one factor to fit the
// screen (the height on a landscape phone) and centred, with black bands on the sides (letterbox). The scale is not
// rounded: images are drawn with nearest-neighbour sampling, so pixels stay sharp at any factor.
export const SCENE_W = 320;
export const SCENE_H = 180;

export interface Pt {
  x: number;
  y: number;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SceneTransform {
  // Screen dp per logical pixel.
  scale: number;
  // Top-left corner of the scene on the screen, in dp.
  offsetX: number;
  offsetY: number;
}

export function sceneTransform(screenW: number, screenH: number): SceneTransform {
  const scale = Math.min(screenW / SCENE_W, screenH / SCENE_H);
  return { scale, offsetX: (screenW - SCENE_W * scale) / 2, offsetY: (screenH - SCENE_H * scale) / 2 };
}

// Logical pixel -> screen dp.
export function toScreen(t: SceneTransform, x: number, y: number): Pt {
  return { x: t.offsetX + x * t.scale, y: t.offsetY + y * t.scale };
}

// Screen dp -> logical pixel (not rounded, may fall outside the scene when the touch is in a band).
export function toLogical(t: SceneTransform, x: number, y: number): Pt {
  return { x: (x - t.offsetX) / t.scale, y: (y - t.offsetY) / t.scale };
}

// Logical rectangle -> screen rectangle in dp.
export function toScreenRect(t: SceneTransform, rect: Box): Box {
  return { x: t.offsetX + rect.x * t.scale, y: t.offsetY + rect.y * t.scale, w: rect.w * t.scale, h: rect.h * t.scale };
}

// The whole scene on the screen (where the canvas draws; everything outside is the letterbox).
export function sceneRect(t: SceneTransform): Box {
  return toScreenRect(t, { x: 0, y: 0, w: SCENE_W, h: SCENE_H });
}
