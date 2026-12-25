// Search of the story graph, for the tests: the states a player can reach, and whether the end of a chapter
// stays reachable from each of them (no dead end, PRD "Non-functional requirements").
// Positions, play time, clues and heard topics do not gate anything and are left out of a state's identity. So are
// the decoys (no rule that changes the state uses them: checked by a test) and the settings of the puzzles: a dial,
// a board or a sequence can be brought from any setting to any other, so only what they open counts.
//
// The town is open: a dozen objects can be picked up in any order, which would multiply the states by thousands
// without changing anything. Picking up is always possible, costs nothing and never closes a path (no rule looks
// at an object the player lacks), so the search picks up everything within reach after every move and explores
// the other moves exhaustively. Random plays, with objects taken in any order or not at all, complete the proof in
// the tests.
//
// Some things do not count for the rest of the story: the old photo can be put together or not, a pebble kept
// once the surveyor is gone for good. The search finds them by itself (see `relevant` below: what no move that
// matters and can still happen ever reads) and leaves them out of a state's identity too.
//
// The game is searched chapter by chapter: a search stops at the states that end its chapter, and the next search
// starts from every one of them, whatever the player carried over.
import { matesInOne, PROBLEMS } from './chess';
import { apply, dialogueOf, hasFlag, holds, mapPins, newPuzzles, topicsOf, isTrapped, visibleHotspots } from './core';
import { HOTSPOTS } from './data/places';
import { AUTOS, BELL_ORDER, BELTS, CHAPTER_END, CHIME, CLOCK_TARGET, CODES, DECOYS, DIALOGUES, DRAWERS, FIRST_ENTRY, MELODY, RING_PIECE, RING_PIECES, RULES, SEQUENCES, TRAY_TARGET, VALVES } from './data/story';
import { Action, Cond, EventId, Fx, GameState, Hotspot, ItemId, PlaceId, Rule, TrayPiece } from './types';

const isDecoy = (item: ItemId) => DECOYS.includes(item);
const decoySpot = (h: Hotspot) => h.take !== undefined && isDecoy(h.take);
const DECOY_FLAGS = new Set(['got_flyer', ...HOTSPOTS.filter(decoySpot).map((h) => `taken.${h.id}`)]);
// The places whose first visit plays a scene.
const SCENE_PLACES = Object.keys(FIRST_ENTRY) as PlaceId[];

// ---- What counts ----
// A move reads flags and objects (its conditions, the object used, the hotspot it needs to see) and writes others
// (what it gives, takes away, sets). A flag or an object counts when the engine itself looks at it, when it opens
// a way, or when a move that writes something that counts reads it. The rest changes nothing to what can happen.
const flagVar = (f: string) => `f:${f}`;
const itemVar = (i: ItemId) => `i:${i}`;
const condVars = (c?: Cond): string[] => (c ? [...[...(c.flags ?? []), ...(c.not ?? []), ...(c.count?.of ?? [])].map(flagVar), ...[...(c.has ?? []), ...(c.lacks ?? [])].map(itemVar)] : []);
const fxVars = (fx: readonly Fx[]): string[] =>
  fx.flatMap((f) => ('give' in f ? [itemVar(f.give)] : 'drop' in f ? [itemVar(f.drop)] : 'set' in f ? [flagVar(f.set)] : 'unset' in f ? [flagVar(f.unset)] : 'event' in f ? [flagVar(f.event)] : []));
const opensWay = (fx: readonly Fx[]) => fx.some((f) => 'unlock' in f || 'touch' in f);
const spotVars = (id: string): string[] => condVars(HOTSPOTS.find((h) => h.id === id)?.if);
interface Move {
  reads: string[];
  writes: string[];
  // The flags that rule it out. Once such a flag is set for good, the move never happens again.
  not: string[];
  // Counts whatever it writes: it opens a way, or the engine decides when it happens (the puzzles).
  root?: boolean;
}
// The rules are tried in order: a rule also depends on the conditions of the rules that answer the same thing.
const triggerKey = (r: Rule) => JSON.stringify('combine' in r.on ? [...r.on.combine].sort() : r.on);
const sameTrigger = (r: Rule) => RULES.filter((other) => triggerKey(other) === triggerKey(r)).flatMap((other) => condVars(other.if));
const verbRules = (verb: string, spot: string) => RULES.filter((r) => 'verb' in r.on && r.on.verb === verb && r.on.on === spot).flatMap((r) => condVars(r.if));
const MOVES: Move[] = [
  ...RULES.map((r): Move => {
    const on = r.on;
    const trigger = 'use' in on ? [itemVar(on.use), ...spotVars(on.on)] : 'combine' in on ? on.combine.map(itemVar) : 'inspect' in on ? [itemVar(on.inspect)] : 'verb' in on ? spotVars(on.on) : [];
    const spot = 'on' in on ? (HOTSPOTS.find((h) => h.id === on.on)?.if?.not ?? []) : [];
    return { reads: [...sameTrigger(r), ...trigger], writes: fxVars(r.do), not: [...(r.if?.not ?? []), ...spot], root: 'special' in on || opensWay(r.do) };
  }),
  ...AUTOS.map((a): Move => ({ reads: [...condVars(a.if), flagVar(a.flag)], writes: [...fxVars(a.do), flagVar(a.flag)], not: [...(a.if.not ?? []), a.flag], root: opensWay(a.do) })),
  ...DIALOGUES.flatMap((d) => {
    // A rule may answer in place of the dialogue.
    const who = HOTSPOTS.filter((h) => h.who === d.who).flatMap((h) => [...condVars(h.if), ...verbRules('talk', h.id)]);
    return d.topics.map((t): Move => ({ reads: [...condVars(d.if), ...condVars(t.if), ...who], writes: fxVars(t.do ?? []), not: [...(t.if?.not ?? [])], root: opensWay(t.do ?? []) }));
  }),
  ...HOTSPOTS.flatMap((h): Move[] => {
    if (h.kind === 'exit') return [{ reads: [...condVars(h.if), ...condVars(h.openIf)], writes: [], not: [...(h.if?.not ?? [])], root: true }];
    if (h.take) return [{ reads: [...condVars(h.if), ...verbRules('take', h.id), flagVar(`taken.${h.id}`)], writes: [itemVar(h.take), flagVar(`taken.${h.id}`)], not: [...(h.if?.not ?? [])] }];
    return [];
  }),
];
// What the engine reads by itself: the ends of the chapters, the map, the states of the puzzles.
const ENGINE_FLAGS = ['e01', 'e02', 'e03', 'e05', 'e08', 'e21', 'e22', 'e23', 'e27', 'e28', 'e32', 'e33', 'e42', 'e48', 'e49', 'hand_on', ...Object.keys(CHAPTER_END), ...Object.values(CODES).map((c) => c.done), ...Object.values(SEQUENCES).map((q) => q.done)];
// Set for good: the events and the consequences already drawn are never taken back (checked by a test).
export const isForGood = (flag: string) => /^e\d\d$/.test(flag) || flag.startsWith('auto.');
const RELEVANCE = new Map<string, ReadonlySet<string>>();
// What still counts once the given flags are set for good.
export function relevant(flags: readonly string[]): ReadonlySet<string> {
  const done = flags.filter(isForGood).sort();
  const cached = RELEVANCE.get(done.join(','));
  if (cached) return cached;
  const live = MOVES.filter((m) => !m.not.some((f) => done.includes(f)));
  const counts = new Set(ENGINE_FLAGS.map(flagVar));
  for (let grown = true; grown; ) {
    grown = false;
    for (const m of live) {
      if (!m.root && !m.writes.some((v) => counts.has(v))) continue;
      for (const v of m.reads) {
        if (!counts.has(v)) {
          counts.add(v);
          grown = true;
        }
      }
    }
  }
  RELEVANCE.set(done.join(','), counts);
  return counts;
}
export const RELEVANT = relevant([]);

export function stateKey(s: GameState): string {
  const counts = relevant(s.flags);
  return [
    s.flags
      // An event done for good keeps counting where it counted at the start: the moves it rules out are gone, and
      // without it the state would look like one where they can still happen. An event nothing ever reads (the old
      // photo put together) does not count.
      .filter((f) => (counts.has(flagVar(f)) || (isForGood(f) && RELEVANT.has(flagVar(f)))) && !DECOY_FLAGS.has(f))
      .sort()
      .join(','),
    s.inventory
      .filter((i) => counts.has(itemVar(i)) && !isDecoy(i))
      .sort()
      .join(','),
    [...s.unlocked].sort().join(','),
    SCENE_PLACES.filter((p) => s.visited.includes(p)).join(','),
  ].join('|');
}

// What the rules can react to: anything else answers a plain line and changes nothing that matters.
const USES = RULES.flatMap((r) => ('use' in r.on ? [{ item: r.on.use, on: r.on.on }] : []));
const COMBOS = RULES.flatMap((r) => ('combine' in r.on ? [r.on.combine] : []));
const INSPECTS = [...new Set(RULES.flatMap((r) => ('inspect' in r.on ? [r.on.inspect] : [])))];
const VERBS = RULES.flatMap((r) => ('verb' in r.on ? [{ verb: r.on.verb, on: r.on.on }] : []));

// Places the player can walk or travel to from where they are (shut under the town, the map leads nowhere).
export function reachablePlaces(s: GameState): PlaceId[] {
  const trapped = isTrapped(s);
  const seen = new Set<PlaceId>([s.place, ...(trapped ? [] : mapPins(s))]);
  const queue = [...seen];
  while (queue.length) {
    const place = queue.pop() as PlaceId;
    for (const h of HOTSPOTS) {
      if (h.place !== place || h.kind !== 'exit' || !h.to || seen.has(h.to) || !holds(s, h.if) || !holds(s, h.openIf)) continue;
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
const times = (n: number, a: Action): Action[] => Array.from({ length: n }, () => a);

// The same state, standing in another reachable place (arriving may itself change it: a first visit with a scene).
// The puzzles are put back to their first setting: the moves below then solve each of them in one go.
function standing(s: GameState, place: PlaceId): GameState {
  if (place === s.place) return { ...s, piano: [], ropes: [], puz: newPuzzles() };
  const first = !s.visited.includes(place);
  const scene = FIRST_ENTRY[place];
  return drain({ ...s, place, visited: first ? [...s.visited, place] : s.visited, scenes: first && scene ? [scene] : [], piano: [], ropes: [], puz: newPuzzles() });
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

const chess = (from: string, to: string): Action => ({ type: 'chessMove', from, to });
// A knight's path on the stone of the island, from the tower to the star.
export const STONE_PATH = ['b3', 'd4', 'b5', 'c3'] as const;
// The puzzles of each place, each solved in one go from its first setting, and a wrong try where a wrong try has
// an effect of its own. Out of place or out of time they change nothing.
const PUZZLES: Partial<Record<PlaceId, readonly (readonly Action[])[]>> = {
  music: [MELODY.map((key): Action => ({ type: 'pianoKey', key })), [{ type: 'padlock', code: (CODES.music as { code: string }).code }], [{ type: 'padlock', code: '0000' }]],
  belfry: [...BELL_ORDER.map((rope): Action[] => [{ type: 'rope', rope }]), BELL_ORDER.map((rope): Action => ({ type: 'rope', rope }))],
  // The three problems (the third one alone to its key, then whole, honest or rigged), then the four pieces of the old photo.
  chess: [
    ...PROBLEMS.map((p) => (p.line ?? matesInOne(p.position)).filter((_, i) => i % 2 === 0).map((m) => chess(m.from, m.to))),
    (PROBLEMS[2].line ?? []).slice(0, 1).map((m) => chess(m.from, m.to)),
    (Object.keys(TRAY_TARGET) as TrayPiece[]).map((piece): Action => ({ type: 'chessPlace', piece, square: TRAY_TARGET[piece] })),
  ],
  island: [STONE_PATH.map((square): Action => ({ type: 'stone', square })), [{ type: 'stone', square: 'e5' }]],
  dojo: [BELTS.map((id): Action => ({ type: 'seq', id }))],
  // The right order, and a wrong third turn, which sends Nico back to the entrance.
  gallery: [VALVES.map((id): Action => ({ type: 'seq', id })), [VALVES[1], VALVES[0], VALVES[1]].map((id): Action => ({ type: 'seq', id }))],
  bruyeres: [[{ type: 'clock', hand: 'm' }], [...times(CLOCK_TARGET[0], { type: 'clock', hand: 'h' }), ...times(CLOCK_TARGET[1], { type: 'clock', hand: 'm' })]],
  backroom: [[{ type: 'padlock', code: (CODES.backroom as { code: string }).code }], [{ type: 'padlock', code: '000' }]],
  // The bells of the church pulled from the crypt.
  crypt: [CHIME.map((id): Action => ({ type: 'seq', id }))],
  guardians: [
    [{ type: 'ring', part: 'piece' }],
    [
      ...BELL_ORDER.map((bell): Action => ({ type: 'ring', part: 'bell', bell })),
      ...times(RING_PIECES.indexOf(RING_PIECE), { type: 'ring', part: 'piece' }),
      ...times(CLOCK_TARGET[0], { type: 'ring', part: 'h' }),
      ...times(CLOCK_TARGET[1], { type: 'ring', part: 'm' }),
    ],
  ],
};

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
    for (const moves of PUZZLES[place] ?? []) push(run(there, moves));
  }
  return [...out.values()];
}

export interface Exploration {
  states: number;
  // States from which the goal cannot be reached any more.
  deadEnds: string[];
  goals: number;
  // The states that reach the goal: the search does not go past them.
  goalStates: GameState[];
  // The identity of every state met.
  keys: Set<string>;
}

// Searches from the given states until the goal event; the goal states themselves are not searched further.
export function explore(start: GameState | readonly GameState[], goal: EventId = 'e20'): Exploration {
  const isGoal = (s: GameState) => hasFlag(s, goal);
  const states = new Map<string, GameState>();
  const queue: GameState[] = [];
  for (const s of 'place' in start ? [start] : start) {
    const first = gather(s);
    if (!states.has(stateKey(first))) {
      states.set(stateKey(first), first);
      queue.push(first);
    }
  }
  const parents = new Map<string, string[]>();
  while (queue.length) {
    const s = queue.pop() as GameState;
    if (isGoal(s)) continue;
    const key = stateKey(s);
    for (const next of successors(s)) {
      const nk = stateKey(next);
      const known = parents.get(nk);
      if (known) known.push(key);
      else parents.set(nk, [key]);
      if (!states.has(nk)) {
        states.set(nk, next);
        queue.push(next);
      }
    }
  }
  // Backwards from the goals: everything that can still reach one.
  const goalStates = [...states.values()].filter(isGoal);
  const goals = goalStates.map(stateKey);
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
  return { states: states.size, deadEnds: [...states.keys()].filter((k) => !alive.has(k)), goals: goals.length, goalStates, keys: new Set(states.keys()) };
}
