// Save format (PRD "Persistence"): the whole state as JSON with a version number. A save that is missing,
// corrupted or of an unknown version gives `null`, and the game starts anew. Pure: storage is elsewhere.
import { SAVE_VERSION } from './core';
import { PLACES } from './data/places';
import { GameState } from './types';

export const serialize = (s: GameState): string => JSON.stringify(s);

const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function deserialize(raw: string | null | undefined): GameState | null {
  if (!raw) return null;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!v || typeof v !== 'object') return null;
  const s = v as Record<string, unknown>;
  if (s.v !== SAVE_VERSION) return null;
  if (!PLACES.some((p) => p.id === s.place)) return null;
  const pos = s.pos as Record<string, unknown> | null;
  if (!pos || !isNumber(pos.x) || !isNumber(pos.y)) return null;
  if (!['left', 'right', 'up', 'down'].includes(s.facing as string)) return null;
  for (const k of ['flags', 'inventory', 'unlocked', 'visited', 'clues', 'heard', 'scenes', 'ropes']) if (!isStrings(s[k])) return null;
  if (!Array.isArray(s.piano) || !s.piano.every(isNumber)) return null;
  for (const k of ['pulls', 'wrong', 'playMs', 'lastSolvedMs']) if (!isNumber(s[k])) return null;
  return v as GameState;
}

// Play time only runs while the game is on screen (PRD: leaving the app pauses the play time). A long gap between
// two frames means the app was suspended: it is not counted.
export const MAX_FRAME_MS = 1000;
export function playDelta(previousMs: number, nowMs: number, active: boolean): number {
  if (!active) return 0;
  const delta = nowMs - previousMs;
  return delta > 0 && delta <= MAX_FRAME_MS ? delta : 0;
}
