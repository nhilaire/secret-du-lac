// Exhaustive search of the story graph, for the tests: every state a player can reach, and whether the end of the
// version stays reachable from each of them (no dead end, PRD "Non-functional requirements").
// Positions, play time, clues and heard topics do not gate anything and are left out of a state's identity.
import { apply, dialogueOf, hasFlag, holds, mapPins, topicsOf, visibleHotspots } from './core';
import { HOTSPOTS } from './data/places';
import { BELL_ORDER, DRAWERS, MELODY, PADLOCK_CODE } from './data/story';
import { Action, GameState, PlaceId } from './types';

export const stateKey = (s: GameState): string =>
  [
    s.flags
      .filter((f) => !f.startsWith('tut_'))
      .sort()
      .join(','),
    [...s.inventory].sort().join(','),
    [...s.unlocked].sort().join(','),
    [...s.visited].includes('centre') ? 'c' : '',
  ].join('|');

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

// Every state one player move away (moves that change nothing are dropped).
export function successors(s: GameState): GameState[] {
  const out = new Map<string, GameState>();
  const from = stateKey(s);
  const push = (next: GameState) => {
    const st = drain(next);
    const key = stateKey(st);
    if (key !== from && !out.has(key)) out.set(key, st);
  };
  for (const place of reachablePlaces(s)) {
    // Being in a place: arriving may itself change the state (first visit of the centre).
    const there = drain(place === s.place ? s : { ...s, place, visited: s.visited.includes(place) ? s.visited : [...s.visited, place], scenes: place === 'centre' && !s.visited.includes('centre') ? ['cut02'] : [] });
    push(there);
    const spots = visibleHotspots(there);
    for (const h of spots) {
      // A locked door is an exit too: items can be used on it.
      for (const item of there.inventory) push(apply(there, { type: 'use', item, hotspot: h.id }).state);
      if (h.kind === 'exit') continue;
      for (const verb of ['look', 'take', 'use'] as const) push(apply(there, { type: 'verb', verb, hotspot: h.id }).state);
      if (h.who && holds(there, dialogueOf(h.who).if)) for (const t of topicsOf(there, h.who)) push(apply(there, { type: 'topic', who: h.who, topic: t.id }).state);
    }
    for (const a of there.inventory) {
      push(apply(there, { type: 'inspect', item: a }).state);
      for (const b of there.inventory) if (a < b) push(apply(there, { type: 'combine', a, b }).state);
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
}

export function explore(start: GameState, isGoal: (s: GameState) => boolean = (s) => hasFlag(s, 'e20')): Exploration {
  const first = drain(start);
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
  return { states: states.size, deadEnds: [...states.keys()].filter((k) => !alive.has(k)), goals: goals.length };
}
