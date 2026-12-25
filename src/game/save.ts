// Save format (PRD "Persistence"): the whole state as JSON with a version number. A save that is missing,
// corrupted or of an unknown version gives `null`, and the game starts anew. Pure: storage is elsewhere.
import { newPuzzles, SAVE_VERSION } from './core';
import { PLACES } from './data/places';
import { PINS_AT_E20 } from './data/story';
import { GameState, Puzzles } from './types';

export const serialize = (s: GameState): string => JSON.stringify(s);

const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const isHands = (v: unknown): v is [number, number] => Array.isArray(v) && v.length === 2 && v.every((x) => Number.isInteger(x) && x >= 0 && x < 12);

// The settings of the puzzles of chapters 2 to 4. A save of 0.1.0 has none: they start as in a new game.
function readPuzzles(v: unknown): Puzzles | null {
  if (v === undefined) return newPuzzles();
  if (!v || typeof v !== 'object') return null;
  const p = v as Record<string, unknown>;
  if (p.chess !== 0 && p.chess !== 1 && p.chess !== 2) return null;
  if (!p.placed || typeof p.placed !== 'object' || !isStrings(Object.values(p.placed))) return null;
  for (const k of ['stone', 'seq', 'ringBells']) if (!isStrings(p[k])) return null;
  if (!isHands(p.clock) || !isHands(p.ringClock) || !Number.isInteger(p.ringPiece)) return null;
  return v as Puzzles;
}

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
  const puz = readPuzzles(s.puz);
  if (!puz) return null;
  const state = v as GameState;
  // A save of 0.1.0 (PRD "Persistence"): after E20 it continues in chapter 2, whose time starts at E20 (the last
  // event solved) and whose two pins are open; before E20 it continues as it was.
  const after20 = state.flags.includes('e20');
  const chapterStartMs = isNumber(s.chapterStartMs) ? s.chapterStartMs : after20 ? state.lastSolvedMs : 0;
  const unlocked = after20 ? [...state.unlocked, ...PINS_AT_E20.filter((p) => !state.unlocked.includes(p))] : state.unlocked;
  const lastChapterMs = isNumber(s.lastChapterMs) ? s.lastChapterMs : after20 ? state.lastSolvedMs : 0;
  return { ...state, unlocked, chapterStartMs, lastChapterMs, puz };
}

// Play time only runs while the game is on screen (PRD: leaving the app pauses the play time). A long gap between
// two frames means the app was suspended: it is not counted.
export const MAX_FRAME_MS = 1000;
export function playDelta(previousMs: number, nowMs: number, active: boolean): number {
  if (!active) return 0;
  const delta = nowMs - previousMs;
  return delta > 0 && delta <= MAX_FRAME_MS ? delta : 0;
}
