// The adventure engine: a pure reducer over the story data. No React, no timers: time comes in with `tick`.
import { HOTSPOTS, hotspotOf, placeOf } from './data/places';
import { BELL_ORDER, CHAPTER_END, chapterOf, DIALOGUES, DRAWERS, DRAWERS_IN_REACH, GOALS, ITEM_VIEWS, MELODY, PADLOCK_CODE, RULES, TUTORIAL_END, WRONG_LINES } from './data/story';
import { Action, CharacterId, Cond, Dialogue, EventId, Fx, GameState, Hotspot, ItemId, Out, PlaceId, Result, Rule, Topic, Trigger, Verb } from './types';

// 2: the open town (the events E06 to E08 and E17 changed meaning, the saves of version 1 cannot be resumed).
export const SAVE_VERSION = 2;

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
    (cond.lacks ?? []).every((i) => !hasItem(s, i))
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
  if (h.take && !isTaken(s, h)) verbs.push('take');
  if (h.use) verbs.push('use');
  if (h.kind === 'character') verbs.push('talk');
  return verbs;
}

// ---- Story progress ----

export const mapVisible = (s: GameState) => hasFlag(s, 'e05');
export const mapPins = (s: GameState): PlaceId[] => (mapVisible(s) ? s.unlocked.filter((p) => placeOf(p).pin) : []);
// Version 0.1.0 is a single act.
export const currentChapter = (_s: GameState): 1 => 1;
export const isFinished = (s: GameState) => hasFlag(s, 'e20');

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
  if (chapter) out.push({ t: 'chapterDone', chapter, playS });
  return { ...s, flags: [...s.flags, event], lastSolvedMs: s.playMs };
}

// A wrong use, gift or combination: one of the generic lines in rotation, nothing else changes.
function wrong(s: GameState, out: Out[]): GameState {
  out.push({ t: 'line', who: 'hero', key: `wrong.${s.wrong}` });
  return { ...s, wrong: (s.wrong + 1) % WRONG_LINES };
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
  let st: GameState = { ...s, place, pos: { ...pos }, visited: add(s.visited, place), piano: [], ropes: [] };
  out.push({ t: 'place', id: place });
  if (first && place === 'centre') st = run(st, [{ scene: 'cut02' }], out);
  return st;
}

function doVerb(s: GameState, verb: Verb, h: Hotspot, out: Out[]): GameState {
  if (!verbsOf(s, h).includes(verb)) return s;
  let st = verb === 'look' ? { ...s, flags: add(s.flags, 'tut_looked') } : s;
  if (verb === 'talk') {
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

const tail = <T>(list: readonly T[], n: number): T[] => list.slice(Math.max(0, list.length - n));
const sameSeq = <T>(a: readonly T[], b: readonly T[]) => a.length === b.length && a.every((v, i) => v === b[i]);

export function apply(s: GameState, a: Action): Result {
  const out: Out[] = [];
  if (a.type === 'tick') return { state: { ...s, playMs: s.playMs + Math.max(0, a.ms) }, out };
  if (a.type === 'sceneDone') return { state: { ...s, scenes: s.scenes.slice(1) }, out };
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
      return { state: fire(s, { use: a.item, on: h.id }, out) ?? wrong(s, out), out };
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
        out.push({ t: 'line', who: 'hero', key: `locked.${h.id}` });
        return { state: s, out };
      }
      out.push({ t: 'sound', id: 'door' });
      return { state: enter(s, h.to, s.place, out), out };
    }
    case 'travel': {
      if (!mapPins(s).includes(a.place) || a.place === s.place) return { state: s, out };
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
      if (s.place !== 'music' || hasFlag(s, 'e14')) return { state: s, out };
      const ruled = fire(s, { special: a.code === PADLOCK_CODE ? 'padlock:ok' : 'padlock:wrong' }, out);
      return { state: ruled ?? fire(s, { special: 'padlock:wrong' }, out) ?? s, out };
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
  }
}
