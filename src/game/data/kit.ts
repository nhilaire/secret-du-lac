// Helpers to write the places and their hotspots (coordinates in logical pixels of the 320x180 scene).
import { CharacterId, Cond, Fx, Hotspot, ItemId, PlaceId, Point, Speaker } from '../types';

// The scene art uses the top of the screen; the inventory bar covers the strip below FLOOR_BOTTOM.
export const FLOOR_BOTTOM = 152;

export const floor = (top: number): Point[] => [
  { x: 8, y: top },
  { x: 312, y: top },
  { x: 312, y: FLOOR_BOTTOM - 2 },
  { x: 8, y: FLOOR_BOTTOM - 2 },
];

export type Extra = Partial<Pick<Hotspot, 'take' | 'keep' | 'use' | 'grab' | 'if' | 'openIf'>>;

export function thing(place: PlaceId, name: string, x: number, y: number, w: number, h: number, ax: number, ay: number, extra: Extra = {}): Hotspot {
  return { id: `${place}.${name}`, place, rect: { x, y, w, h }, at: { x: ax, y: ay }, kind: 'thing', ...extra };
}

export function person(place: PlaceId, who: CharacterId, x: number, y: number, ax: number, ay: number, cond?: Cond): Hotspot {
  return { id: `${place}.${who}`, place, rect: { x, y, w: 24, h: 48 }, at: { x: ax, y: ay }, kind: 'character', who, ...(cond ? { if: cond } : {}) };
}

export function exit(place: PlaceId, name: string, to: PlaceId, x: number, y: number, w: number, h: number, ax: number, ay: number, openIf?: Cond, cond?: Cond): Hotspot {
  return { id: `${place}.${name}`, place, rect: { x, y, w, h }, at: { x: ax, y: ay }, kind: 'exit', to, ...(openIf ? { openIf } : {}), ...(cond ? { if: cond } : {}) };
}

export const take = (item: ItemId, extra: Extra = {}): Extra => ({ take: item, ...extra });
export const USE: Extra = { use: true };

// ---- Story helpers ----

export const say = (key: string, who: Speaker = 'hero'): Fx => ({ say: key, who });
export const t = (who: Speaker, key: string) => ({ who, key });
// Lines `<key>.a`, `<key>.b`… said by one speaker.
export const says = (who: Speaker, key: string, n: number): Fx[] => Array.from({ length: n }, (_, i) => say(`${key}.${'abcdefgh'[i]}`, who));
// The answer of a dialogue topic: `dlg.<who>.<topic>.a1`, `.a2`…
export const answer = (who: CharacterId, topic: string, n = 2) => Array.from({ length: n }, (_, i) => t(who, `dlg.${who}.${topic}.a${i + 1}`));
