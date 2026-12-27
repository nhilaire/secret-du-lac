// The adventure engine: a pure reducer over the story data. No React, no timers: time comes in with `tick`.
import { isMate, legalMoves, play, Position, positionAt, PROBLEMS, sameMove } from './chess';
import { HOTSPOTS, hotspotOf, placeOf } from './data/places';
import {
  AUTOS,
  BELL_ORDER,
  CHAPTER_END,
  chapterOf,
  CLOCK_TARGET,
  CODES,
  DIALOGUES,
  DRAWERS,
  DRAWERS_IN_REACH,
  FIRST_ENTRY,
  GOALS,
  ITEM_VIEWS,
  MELODY,
  RING_PIECE,
  RING_PIECES,
  RULES,
  SEQUENCES,
  STONE,
  TRAY_TARGET,
  TUTORIAL_END,
  WRONG_LINES,
} from './data/story';
import { Action, Chapter, CharacterId, Cond, Dialogue, EventId, Fx, GameState, Hotspot, ItemId, Out, PlaceId, Puzzles, Result, Rule, SceneId, Topic, TrayPiece, Trigger, Verb } from './types';

// 2: the open town (the events E06 to E08 and E17 changed meaning, the saves of version 1 cannot be resumed).
export const SAVE_VERSION = 2;

export const newPuzzles = (): Puzzles => ({ chess: 0, placed: {}, stone: [], seq: [], clock: [0, 0], ringBells: [], ringPiece: 0, ringClock: [0, 0] });

export function newGame(): GameState {
  return {
    v: SAVE_VERSION,
    place: 'home',
    pos: { x: 200, y: 136 },
    facing: 'left',
    flags: [],
    inventory: [],
    unlocked: ['street'],
    visited: ['home'],
    clues: [],
    heard: [],
    scenes: [],
    piano: [],
    ropes: [],
    pulls: 0,
    wrong: 0,
    playMs: 0,
    lastSolvedMs: 0,
    chapterStartMs: 0,
    lastChapterMs: 0,
    puz: newPuzzles(),
  };
}

export const hasFlag = (s: GameState, flag: string) => s.flags.includes(flag);
export const hasItem = (s: GameState, item: ItemId) => s.inventory.includes(item);

export function holds(s: GameState, cond?: Cond): boolean {
  if (!cond) return true;
  return (
    (cond.flags ?? []).every((f) => hasFlag(s, f)) &&
    (cond.not ?? []).every((f) => !hasFlag(s, f)) &&
    (cond.has ?? []).every((i) => hasItem(s, i)) &&
    (cond.lacks ?? []).every((i) => !hasItem(s, i)) &&
    (!cond.count || cond.count.of.filter((f) => hasFlag(s, f)).length >= cond.count.min)
  );
}

const takenFlag = (h: Hotspot) => `taken.${h.id}`;
export const isTaken = (s: GameState, h: Hotspot) => hasFlag(s, takenFlag(h));

export function isVisible(s: GameState, h: Hotspot): boolean {
  if (!holds(s, h.if)) return false;
  return !(h.take && !h.keep && isTaken(s, h));
}

export function visibleHotspots(s: GameState, place: PlaceId = s.place): Hotspot[] {
  return HOTSPOTS.filter((h) => h.place === place && isVisible(s, h));
}

// The verbs the action menu offers (PRD "Interaction"). Exits have no menu: a tap walks through them.
export function verbsOf(s: GameState, h: Hotspot): Verb[] {
  if (h.kind === 'exit') return [];
  const verbs: Verb[] = ['look'];
  if ((h.take && !isTaken(s, h)) || h.grab) verbs.push('take');
  if (h.use) verbs.push('use');
  if (h.kind === 'character') verbs.push('talk');
  return verbs;
}

// ---- Story progress ----

export const mapVisible = (s: GameState) => hasFlag(s, 'e05');
// The places Nico is shut in once Pognon has closed the door of the guardians behind him.
export const TRAPPED: readonly PlaceId[] = ['chamber', 'crypt'];
// From E50, when the slab of the guardians drops behind Pognon (it stays down for good), until the way out by the crypt (E51).
export const isTrapped = (s: GameState) => hasFlag(s, 'shut') && !hasFlag(s, 'e51') && TRAPPED.includes(s.place);
export const mapPins = (s: GameState): PlaceId[] => (mapVisible(s) ? s.unlocked.filter((p) => placeOf(p).pin) : []);
// The chapter being played: the one after the last chapter end reached (5 is the epilogue, also after the end).
export function currentChapter(s: GameState): Chapter {
  if (hasFlag(s, 'e51')) return 5;
  if (hasFlag(s, 'e45')) return 4;
  if (hasFlag(s, 'e34')) return 3;
  return hasFlag(s, 'e20') ? 2 : 1;
}
export const isFinished = (s: GameState) => hasFlag(s, 'e55');
// The story is over once its last screen is closed: nothing is left to play, the home screen offers no « Continuer ».
// An ending left half-way (app closed during it) is still to be seen.
export const isStoryOver = (s: GameState) => isFinished(s) && s.scenes.length === 0;

// ---- The chess table (chapter 2) ----

// The problem on the board: 0 before the queen is back (E21) and once the third one is solved (E28).
export function chessProblem(s: GameState): 0 | 1 | 2 | 3 {
  if (!hasFlag(s, 'e21') || hasFlag(s, 'e28')) return 0;
  if (!hasFlag(s, 'e22')) return 1;
  return hasFlag(s, 'e23') ? 3 : 2;
}
// Between E23 and E27 Gerard adds a rook to Black's reply.
export const chessCheat = (s: GameState) => hasFlag(s, 'e23') && !hasFlag(s, 'e27');
export function chessPosition(s: GameState): Position | null {
  const n = chessProblem(s);
  if (n === 0) return null;
  const problem = PROBLEMS[n - 1];
  return positionAt(problem, s.puz.chess, n === 3 && chessCheat(s));
}
// From E28 the board is free: the four pieces of the tray can be stood on it.
export const chessPlacing = (s: GameState) => hasFlag(s, 'e28');

const isSquare = (sq: string, size: number) => /^[a-h][1-8]$/.test(sq) && sq.charCodeAt(0) - 97 < size && Number(sq[1]) <= size;
const knightStep = (a: string, b: string) => {
  const df = Math.abs(a.charCodeAt(0) - b.charCodeAt(0));
  const dr = Math.abs(Number(a[1]) - Number(b[1]));
  return (df === 1 && dr === 2) || (df === 2 && dr === 1);
};
// The square the knight's path stands on.
export const stoneCurrent = (s: GameState) => s.puz.stone[s.puz.stone.length - 1] ?? STONE.start;

export type TutorialStep = 'walk' | 'look' | 'take' | 'open' | 'combine' | 'use' | null;
// The earliest gesture not shown yet. Later progress implies the earlier gestures.
export function tutorialStep(s: GameState): TutorialStep {
  if (hasFlag(s, 'e03')) return null;
  if (hasFlag(s, 'e02')) return 'use';
  if (hasFlag(s, 'e01')) return 'combine';
  if (hasItem(s, 'envelope')) return 'open';
  if (hasFlag(s, 'tut_looked') || s.flags.some((f) => f.startsWith('taken.'))) return 'take';
  return hasFlag(s, 'tut_walked') ? 'look' : 'walk';
}

export interface GoalView {
  id: string;
  done: boolean;
}
export function goalsOf(s: GameState): GoalView[] {
  return GOALS.filter((g) => !g.from || hasFlag(s, g.from)).map((g) => ({ id: g.id, done: hasFlag(s, g.done) }));
}

// ---- Dialogues ----

export const dialogueOf = (who: CharacterId): Dialogue => DIALOGUES.find((d) => d.who === who) as Dialogue;
export const topicsOf = (s: GameState, who: CharacterId): Topic[] => dialogueOf(who).topics.filter((t) => holds(s, t.if));
export const heardKey = (who: CharacterId, topic: string) => `${who}.${topic}`;
export const isHeard = (s: GameState, who: CharacterId, topic: string) => s.heard.includes(heardKey(who, topic));

// ---- Rules ----

function sameTrigger(a: Trigger, b: Trigger): boolean {
  if ('verb' in a) return 'verb' in b && a.verb === b.verb && a.on === b.on;
  if ('use' in a) return 'use' in b && a.use === b.use && a.on === b.on;
  if ('combine' in a) return 'combine' in b && ((a.combine[0] === b.combine[0] && a.combine[1] === b.combine[1]) || (a.combine[0] === b.combine[1] && a.combine[1] === b.combine[0]));
  if ('inspect' in a) return 'inspect' in b && a.inspect === b.inspect;
  return 'special' in b && a.special === b.special;
}

export function findRule(s: GameState, trigger: Trigger): Rule | undefined {
  return RULES.find((r) => sameTrigger(r.on, trigger) && holds(s, r.if));
}

const add = <T>(list: T[], value: T): T[] => (list.includes(value) ? list : [...list, value]);
const seconds = (ms: number) => Math.round(ms / 1000);

function run(s: GameState, fxs: readonly Fx[], out: Out[]): GameState {
  let st = s;
  for (const fx of fxs) {
    if ('say' in fx) out.push({ t: 'line', who: fx.who ?? 'hero', key: fx.say });
    else if ('give' in fx) st = { ...st, inventory: add(st.inventory, fx.give) };
    else if ('drop' in fx) st = { ...st, inventory: st.inventory.filter((i) => i !== fx.drop) };
    else if ('set' in fx) st = { ...st, flags: add(st.flags, fx.set) };
    else if ('unset' in fx) st = { ...st, flags: st.flags.filter((f) => f !== fx.unset) };
    else if ('touch' in fx) st = touch(st, fx.touch, out);
    else if ('back' in fx) {
      st = { ...st, pos: { ...(placeOf(st.place).entry.map ?? st.pos) } };
      out.push({ t: 'place', id: st.place });
    }
    else if ('event' in fx) st = solve(st, fx.event, out);
    else if ('unlock' in fx) st = { ...st, unlocked: add(st.unlocked, fx.unlock) };
    else if ('clue' in fx) st = { ...st, clues: add(st.clues, fx.clue) };
    else if ('scene' in fx) {
      st = { ...st, scenes: [...st.scenes, fx.scene] };
      out.push({ t: 'scene', id: fx.scene });
    } else if ('view' in fx) out.push({ t: 'view', id: fx.view });
    else out.push({ t: 'sound', id: fx.sound });
  }
  return st;
}

function solve(s: GameState, event: EventId, out: Out[]): GameState {
  if (hasFlag(s, event)) return s;
  const playS = seconds(s.playMs);
  out.push({ t: 'solved', event, chapter: chapterOf(event), playS, sincePrevS: seconds(s.playMs - s.lastSolvedMs) });
  if (event === TUTORIAL_END) out.push({ t: 'tutorialDone', playS });
  const chapter = CHAPTER_END[event];
  if (chapter) out.push({ t: 'chapterDone', chapter, playS, chapterS: seconds(s.playMs - s.chapterStartMs) });
  return { ...s, flags: [...s.flags, event], lastSolvedMs: s.playMs, chapterStartMs: chapter ? s.playMs : s.chapterStartMs, lastChapterMs: chapter ? s.playMs - s.chapterStartMs : s.lastChapterMs };
}

// A wrong use, gift or combination: one of the generic lines in rotation, nothing else changes.
function wrong(s: GameState, out: Out[]): GameState {
  out.push({ t: 'line', who: 'hero', key: `wrong.${s.wrong}` });
  return { ...s, wrong: (s.wrong + 1) % WRONG_LINES };
}

const withPuz = (s: GameState, change: Partial<Puzzles>): GameState => ({ ...s, puz: { ...s.puz, ...change } });

// One more touch in the sequence puzzle of the place. A plain sequence is judged on its last touches (belts); a
// strict one is cleared when a full sequence is wrong (valves).
function touch(s: GameState, id: string, out: Out[]): GameState {
  const q = SEQUENCES[s.place];
  if (!q || hasFlag(s, q.done)) return s;
  if (q.sound) out.push({ t: 'sound', id: q.sound });
  const seq = tail([...s.puz.seq, id], q.order.length);
  const st = withPuz(s, { seq });
  if (sameSeq(seq, q.order)) return fire(st, { special: `${q.special}:order` }, out) ?? st;
  if (!q.strict || seq.length < q.order.length) return st;
  const cleared = withPuz(st, { seq: [] });
  return fire(cleared, { special: `${q.special}:fail` }, out) ?? cleared;
}

// Consequences: applied as soon as their condition holds, once each.
function settle(s: GameState, out: Out[]): GameState {
  let st = s;
  for (let again = true; again; ) {
    again = false;
    for (const auto of AUTOS) {
      if (hasFlag(st, auto.flag) || !holds(st, auto.if)) continue;
      st = run({ ...st, flags: [...st.flags, auto.flag] }, auto.do, out);
      again = true;
    }
  }
  return st;
}

function fire(s: GameState, trigger: Trigger, out: Out[]): GameState | null {
  const rule = findRule(s, trigger);
  return rule ? run(s, rule.do, out) : null;
}

function here(s: GameState, id: string): Hotspot | null {
  const h = hotspotOf(id);
  return h && h.place === s.place && isVisible(s, h) ? h : null;
}

function enter(s: GameState, place: PlaceId, from: PlaceId | 'map', out: Out[]): GameState {
  const p = placeOf(place);
  const pos = p.entry[from] ?? p.entry.map ?? s.pos;
  const first = !s.visited.includes(place);
  let st: GameState = { ...s, place, pos: { ...pos }, visited: add(s.visited, place), piano: [], ropes: [], puz: { ...s.puz, chess: 0, stone: [], seq: [] } };
  out.push({ t: 'place', id: place });
  const scene = FIRST_ENTRY[place];
  if (first && scene) st = run(st, [{ scene }], out);
  return st;
}

function doVerb(s: GameState, verb: Verb, h: Hotspot, out: Out[]): GameState {
  if (!verbsOf(s, h).includes(verb)) return s;
  let st = verb === 'look' ? { ...s, flags: add(s.flags, 'tut_looked') } : s;
  if (verb === 'talk') {
    // A rule may answer in place of the dialogue (Bernard and his hiccups).
    const answered = fire(st, { verb, on: h.id }, out);
    if (answered) return answered;
    const d = dialogueOf(h.who as CharacterId);
    if (!holds(st, d.if)) {
      out.push({ t: 'line', who: d.who, key: d.idle ?? d.greet });
      return st;
    }
    out.push({ t: 'dialogue', who: d.who }, { t: 'line', who: d.who, key: d.greet });
    return st;
  }
  const ruled = fire(st, { verb, on: h.id }, out);
  if (ruled) return ruled;
  if (verb === 'take') {
    if (!h.take) return st;
    st = { ...st, inventory: add(st.inventory, h.take as ItemId), flags: add(st.flags, takenFlag(h)) };
    out.push({ t: 'sound', id: 'take' }, { t: 'line', who: 'hero', key: `take.${h.id}` });
    return st;
  }
  if (verb === 'look') {
    out.push({ t: 'line', who: 'hero', key: h.take && h.keep && isTaken(st, h) ? `look.${h.id}.empty` : `look.${h.id}` });
    return st;
  }
  out.push({ t: 'line', who: 'hero', key: `use.${h.id}` });
  return st;
}

function tail<T>(list: readonly T[], n: number): T[] {
  return list.slice(Math.max(0, list.length - n));
}
function sameSeq<T>(a: readonly T[], b: readonly T[]) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

export function apply(s: GameState, a: Action): Result {
  const r = step(s, a);
  return r.state === s || a.type === 'tick' || a.type === 'moved' ? r : { state: settle(r.state, r.out), out: r.out };
}

// The chapter screens after which Nico wakes up at home (the next morning).
const WAKES_AT_HOME: readonly SceneId[] = ['end1', 'end2'];

function step(s: GameState, a: Action): Result {
  const out: Out[] = [];
  if (a.type === 'tick') return { state: { ...s, playMs: s.playMs + Math.max(0, a.ms) }, out };
  if (a.type === 'sceneDone') {
    const rest = { ...s, scenes: s.scenes.slice(1) };
    // A night passes after chapters 1 and 2: the next day starts at home.
    return { state: s.scenes[0] && WAKES_AT_HOME.includes(s.scenes[0]) && s.place !== 'home' ? enter(rest, 'home', 'map', out) : rest, out };
  }
  // While a cutscene or a chapter screen is pending, nothing else is accepted.
  if (s.scenes.length > 0) return { state: s, out };

  switch (a.type) {
    case 'moved':
      return { state: { ...s, pos: { ...a.pos }, facing: a.facing, flags: add(s.flags, 'tut_walked') }, out };
    case 'verb': {
      const h = here(s, a.hotspot);
      return { state: h ? doVerb(s, a.verb, h, out) : s, out };
    }
    case 'use': {
      const h = here(s, a.hotspot);
      if (!h || !hasItem(s, a.item)) return { state: s, out };
      // `use:<hotspot>` answers any object that has no rule of its own on that hotspot.
      return { state: fire(s, { use: a.item, on: h.id }, out) ?? fire(s, { special: `use:${h.id}` }, out) ?? wrong(s, out), out };
    }
    case 'combine': {
      if (a.a === a.b || !hasItem(s, a.a) || !hasItem(s, a.b)) return { state: s, out };
      return { state: fire(s, { combine: [a.a, a.b] }, out) ?? wrong(s, out), out };
    }
    case 'inspect': {
      if (!hasItem(s, a.item)) return { state: s, out };
      const ruled = fire(s, { inspect: a.item }, out);
      if (ruled) return { state: ruled, out };
      const view = ITEM_VIEWS[a.item];
      if (view) out.push({ t: 'view', id: view });
      out.push({ t: 'line', who: 'hero', key: `item.${a.item}.look` });
      return { state: s, out };
    }
    case 'exit': {
      const h = here(s, a.hotspot);
      if (!h || h.kind !== 'exit' || !h.to) return { state: s, out };
      if (!holds(s, h.openIf)) {
        // `locked:<exit>` answers a closed exit with its own line when one is ruled (the padlock of the wash-house).
        const ruled = fire(s, { special: `locked:${h.id}` }, out);
        if (!ruled) out.push({ t: 'line', who: 'hero', key: `locked.${h.id}` });
        return { state: ruled ?? s, out };
      }
      out.push({ t: 'sound', id: 'door' });
      return { state: enter(s, h.to, s.place, out), out };
    }
    case 'travel': {
      if (!mapPins(s).includes(a.place) || a.place === s.place) return { state: s, out };
      // Shut in under the town by Pognon (E50 until E51): the map takes Nico nowhere.
      if (isTrapped(s)) {
        out.push({ t: 'line', who: 'hero', key: 'line.trapped' });
        return { state: s, out };
      }
      return { state: enter(s, a.place, 'map', out), out };
    }
    case 'topic': {
      const h = visibleHotspots(s).find((x) => x.who === a.who);
      const d = dialogueOf(a.who);
      const topic = topicsOf(s, a.who).find((t) => t.id === a.topic);
      if (!h || !holds(s, d.if) || !topic) return { state: s, out };
      for (const line of topic.lines) out.push({ t: 'line', who: line.who, key: line.key });
      const st = { ...s, heard: add(s.heard, heardKey(a.who, a.topic)) };
      return { state: run(st, topic.do ?? [], out), out };
    }
    case 'drawer': {
      if (s.place !== 'archives' || !Number.isInteger(a.n) || a.n < 1 || a.n > DRAWERS) return { state: s, out };
      // The upper rows are out of reach without the stepladder (E08).
      if (a.n > DRAWERS_IN_REACH && !hasFlag(s, 'e08')) {
        out.push({ t: 'line', who: 'hero', key: 'line.drawerTooHigh' });
        return { state: s, out };
      }
      const ruled = fire(s, { special: `drawer:${a.n}` }, out);
      if (ruled) return { state: ruled, out };
      out.push({ t: 'sound', id: 'drawer' }, { t: 'line', who: 'hero', key: `line.drawerEmpty.${a.n % 4}` });
      return { state: s, out };
    }
    case 'pianoKey': {
      if (s.place !== 'music' || !Number.isInteger(a.key) || a.key < 0 || a.key > 6) return { state: s, out };
      out.push({ t: 'sound', id: `piano${a.key as 0 | 1 | 2 | 3 | 4 | 5 | 6}` });
      const st = { ...s, piano: tail([...s.piano, a.key], MELODY.length) };
      return { state: sameSeq(st.piano, MELODY) ? (fire(st, { special: 'piano:melody' }, out) ?? st) : st, out };
    }
    case 'padlock': {
      const lock = CODES[s.place];
      if (!lock || hasFlag(s, lock.done)) return { state: s, out };
      const ruled = fire(s, { special: `${lock.special}:${a.code === lock.code ? 'ok' : 'wrong'}` }, out);
      return { state: ruled ?? fire(s, { special: `${lock.special}:wrong` }, out) ?? s, out };
    }
    case 'rope': {
      if (s.place !== 'belfry') return { state: s, out };
      out.push({ t: 'sound', id: a.rope === 'l' ? 'bellL' : a.rope === 's' ? 'bellS' : 'bellM' });
      let st: GameState = { ...s, ropes: tail([...s.ropes, a.rope], BELL_ORDER.length), pulls: s.pulls + 1 };
      if (!hasFlag(st, 'pigeon_gone')) st = fire(st, { special: 'rope:first' }, out) ?? st;
      if (sameSeq(st.ropes, BELL_ORDER)) {
        const ruled = fire(st, { special: 'rope:order' }, out);
        if (ruled) return { state: ruled, out };
      }
      if (st.pulls % 3 === 0) st = fire(st, { special: 'rope:third' }, out) ?? st;
      return { state: st, out };
    }
    case 'chessReset':
      return { state: s.puz.chess === 0 ? s : withPuz(s, { chess: 0 }), out };
    case 'chessMove': {
      const pos = chessPosition(s);
      const move = { from: a.from, to: a.to };
      if (s.place !== 'chess' || !pos || !legalMoves(pos, 'w').some((m) => sameMove(m, move))) return { state: s, out };
      out.push({ t: 'sound', id: 'piece' });
      const n = chessProblem(s);
      const mate = isMate(play(pos, move), 'b');
      const step = s.puz.chess;
      const back = withPuz(s, { chess: 0 });
      if (mate) return { state: fire(back, { special: `chess:mate${n}` }, out) ?? back, out };
      // While Gerard cheats, his extra rook spoils whatever follows the first move.
      if (n === 3 && step > 0 && chessCheat(s)) return { state: fire(back, { special: 'chess:rigged' }, out) ?? back, out };
      // A move of the forcing line, then the reply the game plays; anything else sets the position again.
      const line = PROBLEMS[n - 1].line ?? [];
      const expected = line[step * 2];
      if (!expected || !sameMove(move, expected) || step * 2 + 1 >= line.length) return { state: fire(back, { special: 'chess:miss' }, out) ?? back, out };
      const st = withPuz(s, { chess: step + 1 });
      return { state: fire(st, { special: n === 3 && step === 0 && chessCheat(s) ? 'chess:heron' : `chess:reply${n}.${step + 1}` }, out) ?? st, out };
    }
    case 'chessPlace': {
      if (s.place !== 'chess' || !chessPlacing(s) || hasFlag(s, 'e32') || !(a.piece in TRAY_TARGET)) return { state: s, out };
      if (a.square !== null && !isSquare(a.square, 8)) return { state: s, out };
      const placed: Partial<Record<TrayPiece, string>> = {};
      for (const p of Object.keys(s.puz.placed) as TrayPiece[]) if (p !== a.piece && s.puz.placed[p] !== a.square) placed[p] = s.puz.placed[p];
      if (a.square !== null) placed[a.piece] = a.square;
      out.push({ t: 'sound', id: 'piece' });
      const st = withPuz(s, { placed });
      const right = (Object.keys(TRAY_TARGET) as TrayPiece[]).every((p) => placed[p] === TRAY_TARGET[p]);
      return { state: right ? (fire(st, { special: 'chess:placed' }, out) ?? st) : st, out };
    }
    case 'stone': {
      if (s.place !== 'island' || hasFlag(s, 'e34') || !isSquare(a.square, STONE.size)) return { state: s, out };
      if (!hasFlag(s, 'e33')) return { state: fire(s, { special: 'stone:locked' }, out) ?? s, out };
      const pressed = [STONE.start, ...s.puz.stone];
      if (!knightStep(stoneCurrent(s), a.square) || pressed.includes(a.square)) {
        const st = withPuz(s, { stone: [] });
        return { state: fire(st, { special: 'stone:release' }, out) ?? st, out };
      }
      out.push({ t: 'sound', id: 'drawer' });
      const st = withPuz(s, { stone: [...s.puz.stone, a.square] });
      return { state: a.square === STONE.goal ? (fire(st, { special: 'stone:path' }, out) ?? st) : st, out };
    }
    case 'seq':
      return { state: touch(s, a.id, out), out };
    case 'clock': {
      if (s.place !== 'bruyeres' || hasFlag(s, 'e42')) return { state: s, out };
      if (a.hand === 'm' && !hasFlag(s, 'hand_on')) return { state: fire(s, { special: 'clock:noHand' }, out) ?? s, out };
      const [h, m] = s.puz.clock;
      const clock: [number, number] = a.hand === 'h' ? [(h + 1) % 12, m] : [h, (m + 1) % 12];
      out.push({ t: 'sound', id: 'padlock' });
      const st = withPuz(s, { clock });
      const right = hasFlag(s, 'hand_on') && clock[0] === CLOCK_TARGET[0] && clock[1] === CLOCK_TARGET[1];
      return { state: right ? (fire(st, { special: 'clock:time' }, out) ?? st) : st, out };
    }
    case 'ring': {
      if (s.place !== 'guardians' || hasFlag(s, 'e49')) return { state: s, out };
      if (!hasFlag(s, 'e48')) return { state: fire(s, { special: 'rings:locked' }, out) ?? s, out };
      let st: GameState;
      if (a.part === 'bell') {
        out.push({ t: 'sound', id: a.bell === 'l' ? 'bellL' : a.bell === 's' ? 'bellS' : 'bellM' });
        st = withPuz(s, { ringBells: tail([...s.puz.ringBells, a.bell], BELL_ORDER.length) });
      } else {
        out.push({ t: 'sound', id: 'padlock' });
        const [h, m] = s.puz.ringClock;
        st = withPuz(s, a.part === 'piece' ? { ringPiece: (s.puz.ringPiece + 1) % RING_PIECES.length } : { ringClock: a.part === 'h' ? [(h + 1) % 12, m] : [h, (m + 1) % 12] });
      }
      const p = st.puz;
      const right = sameSeq(p.ringBells, BELL_ORDER) && RING_PIECES[p.ringPiece] === RING_PIECE && p.ringClock[0] === CLOCK_TARGET[0] && p.ringClock[1] === CLOCK_TARGET[1];
      return { state: right ? (fire(st, { special: 'rings:open' }, out) ?? st) : st, out };
    }
  }
}
