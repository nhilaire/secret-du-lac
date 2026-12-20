// Search of the story graph, for the tests: the states a player can reach, and whether the end of the version
// stays reachable from each of them (no dead end, PRD "Non-functional requirements").
// Positions, play time, clues and heard topics do not gate anything and are left out of a state's identity. So are
// the decoys (no rule that changes the state uses them: checked by a test).
//
// The town is open: a dozen objects can be picked up in any order, which would multiply the states by thousands
// without changing anything. Picking up is always possible, costs nothing and never closes a path (no rule looks
// at an object the player lacks), so the search picks up everything within reach after every move and explores
// the other moves exhaustively. Random plays, with objects taken in any order or not at all, complete the proof in
// the tests.
import { apply, dialogueOf, hasFlag, holds, mapPins, topicsOf, visibleHotspots } from './core';
import { HOTSPOTS } from './data/places';
import { BELL_ORDER, DECOYS, DRAWERS, MELODY, PADLOCK_CODE, RULES } from './data/story';
import { Action, GameState, Hotspot, ItemId, PlaceId } from './types';

const isDecoy = (item: ItemId) => DECOYS.includes(item);
const decoySpot = (h: Hotspot) => h.take !== undefined && isDecoy(h.take);
const DECOY_FLAGS = new Set(['got_flyer', ...HOTSPOTS.filter(decoySpot).map((h) => `taken.${h.id}`)]);

export const stateKey = (s: GameState): string =>
  [
    s.flags
      .filter((f) => !f.startsWith('tut_') && !DECOY_FLAGS.has(f))
      .sort()
      .join(','),
    s.inventory
      .filter((i) => !isDecoy(i))
      .sort()
      .join(','),
    [...s.unlocked].sort().join(','),
    [...s.visited].includes('centre') ? 'c' : '',
  ].join('|');

// What the rules can react to: anything else answers a plain line and changes nothing that matters.
const USES = RULES.flatMap((r) => ('use' in r.on ? [{ item: r.on.use, on: r.on.on }] : []));
const COMBOS = RULES.flatMap((r) => ('combine' in r.on ? [r.on.combine] : []));
const INSPECTS = [...new Set(RULES.flatMap((r) => ('inspect' in r.on ? [r.on.inspect] : [])))];
const VERBS = RULES.flatMap((r) => ('verb' in r.on ? [{ verb: r.on.verb, on: r.on.on }] : []));

// Places the player can walk or travel to from where they are.
export function reachablePlaces(s: GameState): PlaceId[] {
  const seen = new Set<PlaceId>([s.place, ...mapPins(s)]);
  const queue = [...seen];
  while (queue.length) {
    const place = queue.pop() as PlaceId;
    for (const h of HOTSPOTS) {
      if (h.place !== place || h.kind !== 'exit' || !h.to || seen.has(h.to) || !holds(s, h.openIf)) continue;
      seen.add(h.to);
      queue.push(h.to);
    }
  }
  return [...seen];
}

function drain(s: GameState): GameState {
  let st = s;
  while (st.scenes.length) st = apply(st, { type: 'sceneDone' }).state;
  return st;
}

const run = (s: GameState, actions: readonly Action[]): GameState => actions.reduce((st, a) => apply(st, a).state, s);

// The same state, standing in another reachable place (arriving may itself change it: first visit of the centre).
function standing(s: GameState, place: PlaceId): GameState {
  if (place === s.place) return s;
  const first = !s.visited.includes(place);
  return drain({ ...s, place, visited: first ? [...s.visited, place] : s.visited, scenes: place === 'centre' && first ? ['cut02'] : [] });
}

// Picks up every object within reach (decoys left where they are), until nothing more can be taken.
export function gather(start: GameState): GameState {
  let s = drain(start);
  for (let again = true; again; ) {
    again = false;
    for (const place of reachablePlaces(s)) {
      const there = standing(s, place);
      for (const h of visibleHotspots(there)) {
        if (!h.take || decoySpot(h)) continue;
        const next = drain(apply(there, { type: 'verb', verb: 'take', hotspot: h.id }).state);
        if (stateKey(next) !== stateKey(there)) {
          s = next;
          again = true;
          break;
        }
      }
      if (again) break;
    }
  }
  return s;
}

// Every state one player move away, objects gathered (moves that change nothing are dropped).
export function successors(s: GameState): GameState[] {
  const out = new Map<string, GameState>();
  const from = stateKey(s);
  const push = (next: GameState) => {
    const st = drain(next);
    if (stateKey(st) === from) return;
    const full = gather(st);
    const key = stateKey(full);
    if (key !== from && !out.has(key)) out.set(key, full);
  };
  for (const [x, y] of COMBOS) if (s.inventory.includes(x) && s.inventory.includes(y)) push(apply(s, { type: 'combine', a: x, b: y }).state);
  for (const item of INSPECTS) if (s.inventory.includes(item)) push(apply(s, { type: 'inspect', item }).state);
  for (const place of reachablePlaces(s)) {
    const there = standing(s, place);
    push(there);
    const spots = new Set(visibleHotspots(there).map((h) => h.id));
    // A locked door is a hotspot too: items can be used on it.
    for (const u of USES) if (spots.has(u.on) && there.inventory.includes(u.item)) push(apply(there, { type: 'use', item: u.item, hotspot: u.on }).state);
    for (const v of VERBS) if (spots.has(v.on)) push(apply(there, { type: 'verb', verb: v.verb, hotspot: v.on }).state);
    for (const h of visibleHotspots(there)) {
      if (h.who && holds(there, dialogueOf(h.who).if)) for (const t of topicsOf(there, h.who)) push(apply(there, { type: 'topic', who: h.who, topic: t.id }).state);
    }
    if (place === 'archives') for (let n = 1; n <= DRAWERS; n++) push(apply(there, { type: 'drawer', n }).state);
    if (place === 'music') {
      push(run(there, MELODY.map((key): Action => ({ type: 'pianoKey', key }))));
      push(apply(there, { type: 'padlock', code: PADLOCK_CODE }).state);
      push(apply(there, { type: 'padlock', code: '0000' }).state);
    }
    if (place === 'belfry') {
      for (const rope of BELL_ORDER) push(apply(there, { type: 'rope', rope }).state);
      push(run(there, BELL_ORDER.map((rope): Action => ({ type: 'rope', rope }))));
    }
  }
  return [...out.values()];
}

export interface Exploration {
  states: number;
  // States from which the goal cannot be reached any more.
  deadEnds: string[];
  goals: number;
  // The identity of every state met.
  keys: Set<string>;
}

export function explore(start: GameState, isGoal: (s: GameState) => boolean = (s) => hasFlag(s, 'e20')): Exploration {
  const first = gather(start);
  const states = new Map<string, GameState>([[stateKey(first), first]]);
  const parents = new Map<string, string[]>();
  const queue = [first];
  while (queue.length) {
    const s = queue.pop() as GameState;
    const key = stateKey(s);
    for (const next of successors(s)) {
      const nk = stateKey(next);
      parents.set(nk, [...(parents.get(nk) ?? []), key]);
      if (!states.has(nk)) {
        states.set(nk, next);
        queue.push(next);
      }
    }
  }
  // Backwards from the goals: everything that can still reach one.
  const goals = [...states].filter(([, s]) => isGoal(s)).map(([k]) => k);
  const alive = new Set(goals);
  const back = [...goals];
  while (back.length) {
    for (const p of parents.get(back.pop() as string) ?? []) {
      if (!alive.has(p)) {
        alive.add(p);
        back.push(p);
      }
    }
  }
  return { states: states.size, deadEnds: [...states.keys()].filter((k) => !alive.has(k)), goals: goals.length, keys: new Set(states.keys()) };
}
