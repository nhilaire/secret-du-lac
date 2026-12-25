import { legalMoves } from '../game/chess';
import { apply, chessPosition, dialogueOf, hasFlag, holds, newGame, topicsOf, visibleHotspots } from '../game/core';
import { PLACES } from '../game/data/places';
import { AUTOS, BELTS, CLOCK_TARGET, DECOYS, DECOYS1, DIALOGUES, MELODY, RULES, TRAY_TARGET } from '../game/data/story';
import { deserialize, playDelta, serialize } from '../game/save';
import { ACT1, CHAPTER4, ENDING, ENDING3, EPILOGUE, LEADS, LEADS2, LEADS3, SOLUTION, TUTORIAL } from '../game/solution';
import { Exploration, explore, gather, isForGood, reachablePlaces, stateKey, STONE_PATH } from '../game/solver';
import { Action, CharacterId, ClueId, EventId, GameState, Out, PlaceId, TrayPiece } from '../game/types';

type Lead = keyof typeof LEADS;
const play = (s: GameState, actions: readonly Action[]) => actions.reduce((st, a) => apply(st, a).state, s);
function until(event: EventId): GameState {
  let s = newGame();
  for (const a of SOLUTION) {
    s = apply(s, a).state;
    if (hasFlag(s, event)) return s;
  }
  throw new Error(`event ${event} never happens`);
}
// The tutorial just finished (E05), then the given leads of the open town.
const town = () => play(newGame(), TUTORIAL);
const after = (...leads: Lead[]) => play(town(), leads.flatMap((l) => LEADS[l]));
// Goes to a place by the map, then through the given exits.
const go = (place: PlaceId, ...exits: string[]): Action[] => [{ type: 'travel', place }, ...exits.map((hotspot): Action => ({ type: 'exit', hotspot }))];
const done: Action = { type: 'sceneDone' };
const watched = (s: GameState) => {
  let st = s;
  while (st.scenes.length) st = apply(st, done).state;
  return st;
};
// The start of each later chapter, its end screen watched.
const chapter2 = () => watched(play(newGame(), ACT1));
const chapter3 = () => watched(play(chapter2(), Object.values(LEADS2).flat()));
const chapter4 = () => watched(play(chapter3(), [...Object.values(LEADS3).flat(), ...ENDING3]));
const epilogue = () => watched(play(chapter4(), CHAPTER4));
const isEvent = (flag: string) => /^e\d\d$/.test(flag);

const CHAPTER_ENDS: readonly EventId[] = ['e20', 'e34', 'e45', 'e51', 'e55'];

describe('no dead end, chapter by chapter (AC-45)', () => {
  // Each chapter is searched from every state the chapter before can end in.
  const results: Exploration[] = [];
  const keys = new Set<string>();
  beforeAll(() => {
    let starts: GameState[] = [newGame()];
    for (const goal of CHAPTER_ENDS) {
      const r = explore(starts, goal);
      results.push(r);
      for (const k of r.keys) keys.add(k);
      starts = r.goalStates;
    }
  }, 3000000);

  it('explores the whole story graph, objects gathered after every move', () => {
    expect(results).toHaveLength(5);
    expect(results[0].states).toBeGreaterThan(5000);
    for (const r of results) expect(r.goals).toBeGreaterThan(0);
    expect(results.reduce((n, r) => n + r.states, 0)).toBeGreaterThan(20000);
  });
  it.each([0, 1, 2, 3, 4])('from every reachable state of chapter %i + 1 its end is reachable, up to E55', (i) => {
    expect(results[i].deadEnds).toEqual([]);
  });
  it('the scripted solution stays inside the explored graph and ends the game', () => {
    let s = newGame();
    for (const a of SOLUTION) {
      s = apply(s, a).state;
      expect(keys.has(stateKey(gather(s)))).toBe(true);
    }
    expect(hasFlag(s, 'e55')).toBe(true);
    expect(s.scenes).toEqual([]);
  });
  it('what is done for good is never undone: no effect unsets an event or a consequence', () => {
    const effects = [...RULES.flatMap((r) => r.do), ...AUTOS.flatMap((a) => a.do), ...DIALOGUES.flatMap((d) => d.topics.flatMap((t) => t.do ?? []))];
    const unset = effects.flatMap((fx) => ('unset' in fx ? [fx.unset] : []));
    expect(unset.length).toBeGreaterThan(0);
    expect(unset.filter(isForGood)).toEqual([]);
  });
  // The search picks up every object as soon as it can. A player may not: random plays, where objects are taken
  // in any order or left behind, where decoys are taken and tried everywhere, where every mechanism is fiddled
  // with, must always land on a state the search has proven: picking up what is left leads back into the explored
  // graph, which has no dead end.
  it('random plays, objects taken in any order or not at all, never leave the proven states', () => {
    const rnd = (seed: number) => () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
    const squares = (size: number) => Array.from({ length: size * size }, (_, i) => `${'abcdefgh'[i % size]}${Math.floor(i / size) + 1}`);
    const moves = (s: GameState): Action[] => {
      if (s.scenes.length) return [done];
      const spots = visibleHotspots(s);
      const out: Action[] = PLACES.map((p): Action => ({ type: 'travel', place: p.id }));
      for (const h of spots) {
        if (h.kind === 'exit') out.push({ type: 'exit', hotspot: h.id }, { type: 'exit', hotspot: h.id });
        if (h.take) out.push({ type: 'verb', verb: 'take', hotspot: h.id });
        if (h.use) out.push({ type: 'verb', verb: 'use', hotspot: h.id });
        out.push({ type: 'verb', verb: 'look', hotspot: h.id });
        if (h.who) {
          out.push({ type: 'verb', verb: 'talk', hotspot: h.id });
          if (holds(s, dialogueOf(h.who).if)) for (const t of topicsOf(s, h.who)) out.push({ type: 'topic', who: h.who, topic: t.id });
        }
        for (const item of s.inventory) out.push({ type: 'use', item, hotspot: h.id });
      }
      for (const a of s.inventory) {
        out.push({ type: 'inspect', item: a });
        for (const b of s.inventory) if (a !== b) out.push({ type: 'combine', a, b });
      }
      if (s.place === 'archives') for (let n = 1; n <= 24; n++) out.push({ type: 'drawer', n });
      if (s.place === 'music') out.push({ type: 'padlock', code: '5316' }, { type: 'padlock', code: '1234' }, ...MELODY.map((key): Action => ({ type: 'pianoKey', key })));
      if (s.place === 'belfry') out.push({ type: 'rope', rope: 'l' }, { type: 'rope', rope: 's' }, { type: 'rope', rope: 'm' });
      if (s.place === 'chess') {
        const pos = chessPosition(s);
        if (pos) for (const m of legalMoves(pos, 'w')) out.push({ type: 'chessMove', from: m.from, to: m.to });
        out.push({ type: 'chessReset' }, { type: 'chessPlace', piece: 'Q', square: 'a1' }, { type: 'chessPlace', piece: 'N', square: 'f3' }, { type: 'chessPlace', piece: 'R', square: null });
      }
      if (s.place === 'island') for (const square of squares(5)) out.push({ type: 'stone', square });
      if (s.place === 'dojo') for (const id of BELTS) out.push({ type: 'seq', id });
      if (s.place === 'bruyeres') out.push({ type: 'clock', hand: 'h' }, { type: 'clock', hand: 'm' });
      if (s.place === 'backroom') out.push({ type: 'padlock', code: '742' }, { type: 'padlock', code: '247' });
      if (s.place === 'guardians') out.push({ type: 'ring', part: 'bell', bell: 'l' }, { type: 'ring', part: 'bell', bell: 's' }, { type: 'ring', part: 'bell', bell: 'm' }, { type: 'ring', part: 'piece' }, { type: 'ring', part: 'h' }, { type: 'ring', part: 'm' });
      return out;
    };
    // A mechanism done whole, as a player who knows the answer does it.
    const whole = (s: GameState): Action[] => {
      switch (s.place) {
        case 'music':
          return MELODY.map((key): Action => ({ type: 'pianoKey', key }));
        case 'belfry':
          return (['l', 's', 'm'] as const).map((rope): Action => ({ type: 'rope', rope }));
        case 'chess':
          return [
            { type: 'chessReset' },
            ...['h5f7', 'h5h7', 'd3h3', 'd3d8', 'd2g5', 'g5d8'].map((m): Action => ({ type: 'chessMove', from: m.slice(0, 2), to: m.slice(2) })),
            ...(Object.keys(TRAY_TARGET) as TrayPiece[]).map((piece): Action => ({ type: 'chessPlace', piece, square: TRAY_TARGET[piece] })),
          ];
        case 'island':
          return [{ type: 'stone', square: 'a1' }, ...STONE_PATH.map((square): Action => ({ type: 'stone', square }))];
        case 'dojo':
          return BELTS.map((id): Action => ({ type: 'seq', id }));
        case 'bruyeres':
          return [
            ...Array.from({ length: (CLOCK_TARGET[0] - s.puz.clock[0] + 12) % 12 }, (): Action => ({ type: 'clock', hand: 'h' })),
            ...Array.from({ length: (CLOCK_TARGET[1] - s.puz.clock[1] + 12) % 12 }, (): Action => ({ type: 'clock', hand: 'm' })),
          ];
        case 'guardians':
          return [
            ...(['l', 's', 'm'] as const).map((bell): Action => ({ type: 'ring', part: 'bell', bell })),
            ...Array.from({ length: (2 - s.puz.ringPiece + 6) % 6 }, (): Action => ({ type: 'ring', part: 'piece' })),
            ...Array.from({ length: (CLOCK_TARGET[0] - s.puz.ringClock[0] + 12) % 12 }, (): Action => ({ type: 'ring', part: 'h' })),
            ...Array.from({ length: (CLOCK_TARGET[1] - s.puz.ringClock[1] + 12) % 12 }, (): Action => ({ type: 'ring', part: 'm' })),
          ];
        default:
          return [];
      }
    };
    const seen = new Set<string>();
    const starts: [string, GameState, number][] = [
      ['chapter 1', town(), 60],
      ['chapter 2', chapter2(), 40],
      ['chapter 3', chapter3(), 40],
      ['chapter 4', chapter4(), 20],
      ['epilogue', epilogue(), 20],
    ];
    const progress: Record<string, number> = {};
    let withDecoy = 0;
    let far = 0;
    for (const [name, start, seeds] of starts) {
      const from = start.flags.filter(isEvent).length;
      let gained = 0;
      for (let seed = 1; seed <= seeds; seed++) {
        const next = rnd(seed);
        let s = start;
        for (let step = 0; step < 600; step++) {
          let options = moves(s);
          // One move out of three is one that changes something (a flag or the inventory), when there is one:
          // blind tapping alone hardly ever gets far.
          if (next() < 0.33) {
            const before = s;
            const useful = options.filter((a) => {
              const st = apply(before, a).state;
              return st.flags.length !== before.flags.length || st.inventory.join() !== before.inventory.join();
            });
            if (useful.length) options = useful;
          }
          s = apply(s, options[Math.floor(next() * options.length)]).state;
          if (next() < 0.1) s = play(s, whole(s));
          if (step % 20 === 0) {
            const key = stateKey(gather(s));
            seen.add(key);
            if (!keys.has(key)) throw new Error(`${name}, seed ${seed}, step ${step}: ${key} was not explored`);
          }
        }
        gained += s.flags.filter(isEvent).length - from;
        if (name === 'chapter 1') {
          if (s.inventory.some((i) => DECOYS1.includes(i))) withDecoy++;
          if (['e09', 'e11', 'e14', 'e15', 'e16', 'e17'].filter((e) => hasFlag(s, e)).length >= 3) far++;
        }
      }
      progress[name] = gained / seeds;
    }
    // The plays are varied enough to mean something: decoys in hand, and on average several events per play.
    expect(seen.size).toBeGreaterThan(150);
    expect(withDecoy).toBeGreaterThan(30);
    expect(far).toBeGreaterThan(30);
    // Blind plays move on in every chapter (most in the open town of chapter 1, least in the long chains of chapter 2).
    expect(progress['chapter 1']).toBeGreaterThan(2);
    for (const [name] of starts) expect([name, progress[name] > 0]).toEqual([name, true]);
  });
  it('no rule that changes the state looks at a decoy, so the search may ignore them', () => {
    expect(DECOYS).toHaveLength(14);
    for (const r of RULES) {
      const items = [...('use' in r.on ? [r.on.use] : []), ...('combine' in r.on ? r.on.combine : []), ...('inspect' in r.on ? [r.on.inspect] : []), ...(r.if?.has ?? [])];
      if (items.some((i) => DECOYS.includes(i))) expect(r.do.every((fx) => 'say' in fx)).toBe(true);
    }
  });
  it('knows which places can be reached', () => {
    expect(reachablePlaces(newGame()).sort()).toEqual(['home', 'street']);
    const open = reachablePlaces(town());
    expect(open).toEqual(expect.arrayContaining(['home', 'street', 'centre', 'bakery', 'mairie', 'lavoir', 'mediaOut', 'mediaIn', 'music', 'school', 'church']));
    expect(open).not.toContain('archives');
    expect(open).not.toContain('belfry');
    expect(open).not.toContain('park');
    expect(reachablePlaces(until('e07'))).toContain('archives');
    expect(reachablePlaces(after('key'))).toContain('belfry');
    // Chapter 2: the island waits for the pontoon; chapter 4: the gallery waits for the light.
    const two = reachablePlaces(chapter2());
    expect(two).toEqual(expect.arrayContaining(['park', 'chess', 'lake', 'bellevue']));
    expect(two).not.toContain('island');
    expect(two).not.toContain('stadium');
    expect(reachablePlaces(until('e30'))).toContain('island');
    const three = reachablePlaces(chapter3());
    expect(three).toEqual(expect.arrayContaining(['stadium', 'gym', 'dojo', 'bruyeres', 'xeraco']));
    expect(three).not.toContain('backroom');
    expect(reachablePlaces(chapter4())).not.toContain('gallery');
    expect(reachablePlaces(until('e46'))).not.toContain('gallery');
    expect(reachablePlaces(until('e47'))).toEqual(expect.arrayContaining(['gallery', 'junction']));
    // Shut in the chamber by Pognon: no map, and the gate opens only with the deed.
    expect(reachablePlaces(watched(until('e50')))).toEqual(['chamber']);
    expect(reachablePlaces(epilogue())).toContain('hall');
  });
});

// Number of orders allowed by the needs (linear extensions), counted by the walk itself.
const ORDERS2 = 94;
const ORDERS3 = 150;

describe('free order of the leads (AC-44)', () => {
  const events: Record<Lead, EventId[]> = {
    archives: ['e06', 'e07', 'e08', 'e09', 'e10'],
    stone: ['e11', 'e12'],
    key: ['e17'],
    locker: ['e13', 'e14'],
    sluice: ['e15'],
    posters: ['e16'],
    bells: ['e18'],
  };
  const needs: Partial<Record<Lead, Lead[]>> = { bells: ['key'] };
  const names = Object.keys(LEADS) as Lead[];
  const orders: Lead[][] = [];
  const build = (order: Lead[]) => {
    if (order.length === names.length) return void orders.push(order);
    for (const l of names) if (!order.includes(l) && (needs[l] ?? []).every((n) => order.includes(n))) build([...order, l]);
  };
  build([]);

  it('the leads cover E06 to E18 and only the bells wait for another lead', () => {
    expect(Object.values(events).flat().sort()).toEqual(['e06', 'e07', 'e08', 'e09', 'e10', 'e11', 'e12', 'e13', 'e14', 'e15', 'e16', 'e17', 'e18']);
    expect(orders).toHaveLength(2520);
    // Each lead stands on its own right after E05 (the bells: right after the key).
    for (const l of names) {
      const s = after(...(needs[l] ?? []), l);
      expect([l, events[l].every((e) => hasFlag(s, e))]).toEqual([l, true]);
    }
  });
  it('each allowed order reaches E20', () => {
    const base = town();
    for (const order of orders) {
      let s = base;
      for (const l of order) {
        s = play(s, LEADS[l]);
        if (!events[l].every((e) => hasFlag(s, e))) throw new Error(`${order.join('>')}: ${l} did not complete`);
      }
      s = play(s, ENDING);
      if (!hasFlag(s, 'e19') || !hasFlag(s, 'e20') || s.scenes.length) throw new Error(`${order.join('>')}: the end is not reached`);
    }
  });
  it('the melody (E13) and the padlock (E14) do not wait for each other', () => {
    const music = play(town(), go('music'));
    const padlockFirst = apply(music, { type: 'padlock', code: '5316' }).state;
    expect([hasFlag(padlockFirst, 'e14'), hasFlag(padlockFirst, 'e13')]).toEqual([true, false]);
    const melodyFirst = play(town(), LEADS.locker.slice(0, 11));
    expect([hasFlag(melodyFirst, 'e13'), hasFlag(melodyFirst, 'e14')]).toEqual([true, false]);
    expect(hasFlag(play(padlockFirst, LEADS.locker), 'e13')).toBe(true);
  });
});

describe('clues come before the puzzle they serve (AC-28)', () => {
  const topic = (who: 'bernard' | 'baker' | 'tampon' | 'bemol' | 'balai' | 'archibald', id: string): Action => ({ type: 'topic', who, topic: id });
  const look = (hotspot: string): Action => ({ type: 'verb', verb: 'look', hotspot });
  // For each event: the clues it relies on, and how to see them right after the tutorial (or after the leads
  // named), without making the event itself happen.
  const cases: [EventId, () => GameState, ClueId[], Action[]][] = [
    ['e05', () => until('e04'), ['photoBack'], []],
    ['e06', town, ['bakerCoin'], [...go('centre'), done, { type: 'exit', hotspot: 'centre.bakeryDoor' }, topic('baker', 'chouquettes')]],
    ['e07', town, ['tamponBreak'], [...go('centre'), done, { type: 'exit', hotspot: 'centre.mairieDoor' }, topic('tampon', 'break')]],
    ['e09', () => play(town(), LEADS.archives.slice(0, 9)), ['stamp', 'archCard'], [{ type: 'drawer', n: 12 }]],
    ['e10', () => play(town(), LEADS.archives.slice(0, 13)), ['planNoNames'], [{ type: 'inspect', item: 'plan' }]],
    ['e14', town, ['bemolCode', 'poster'], [...go('music'), topic('bemol', 'professor'), look('music.poster')]],
    ['e16', town, ['balaiWater'], [...go('school'), topic('balai', 'posters')]],
    ['e17', town, ['keyLost', 'fountainKey'], [...go('church'), look('church.board'), ...go('centre'), done, look('centre.fountain')]],
    ['e18', () => after('sluice', 'posters', 'key'), ['drawing', 'inscBottom'], []],
    ['e19', () => after('archives', 'stone'), ['fourPlaces', 'planOriented'], []],
  ];
  it.each(cases)('%s: its clues can be seen before it', (event, from, clues, actions) => {
    const s = play(from(), actions);
    expect(hasFlag(s, event)).toBe(false);
    expect(s.clues).toEqual(expect.arrayContaining(clues));
  });
  it('the coin and the chouquettes are named by dialogue topics available from E05', () => {
    const s = play(town(), [...go('centre'), done]);
    const said = (r: { out: Out[] }) => r.out.filter((o) => o.t === 'line').map((o) => (o as { key: string }).key);
    const bakery = apply(s, { type: 'exit', hotspot: 'centre.bakeryDoor' }).state;
    expect(said(apply(bakery, topic('baker', 'chouquettes')))).toContain('dlg.baker.chouquettes.a2');
    expect(said(apply(bakery, topic('baker', 'string')))).toContain('dlg.baker.string.a1');
    const mairie = apply(s, { type: 'exit', hotspot: 'centre.mairieDoor' }).state;
    expect(said(apply(mairie, topic('tampon', 'break')))).toContain('dlg.tampon.break.a1');
  });
});

describe('save (AC-11, AC-12, AC-54) and play time (AC-13)', () => {
  it('restores the exact state after every step of the solution', () => {
    let s = apply(newGame(), { type: 'tick', ms: 1234 }).state;
    for (const a of SOLUTION) {
      s = apply(s, a).state;
      expect(deserialize(serialize(s))).toEqual(s);
    }
    s = apply(play(until('e05'), [...go('centre'), done]), { type: 'topic', who: 'pognon', topic: 'palace' }).state;
    const loaded = deserialize(serialize(s)) as GameState;
    expect(loaded.heard).toEqual(['pognon.palace']);
    expect(loaded.place).toBe('centre');
  });
  it('refuses a missing, corrupted or unknown save, and a save of the previous story', () => {
    const good = serialize(until('e03'));
    expect(good).toContain('"v":2');
    expect(deserialize(null)).toBeNull();
    expect(deserialize('')).toBeNull();
    expect(deserialize('{"v":2')).toBeNull();
    expect(deserialize('null')).toBeNull();
    expect(deserialize('42')).toBeNull();
    expect(deserialize(good.replace('"v":2', '"v":99'))).toBeNull();
    expect(deserialize(good.replace('"v":2', '"v":1'))).toBeNull();
    expect(deserialize(good.replace('"v":2,', ''))).toBeNull();
    expect(deserialize(good.replace('"place":"home"', '"place":"moon"'))).toBeNull();
    expect(deserialize(JSON.stringify({ ...until('e03'), inventory: 'hook' }))).toBeNull();
    expect(deserialize(JSON.stringify({ ...until('e03'), playMs: 'long' }))).toBeNull();
    expect(deserialize(good)).not.toBeNull();
  });
  it('an unfinished cutscene or end screen is played again, and nothing is sent twice', () => {
    // The app is left during CUT03.
    const oriented = apply(play(town(), LEADS.archives.slice(0, 13)), { type: 'combine', a: 'compass', b: 'plan' });
    expect(oriented.out.filter((o) => o.t === 'solved')).toHaveLength(1);
    let loaded = deserialize(serialize(oriented.state)) as GameState;
    expect(loaded.scenes).toEqual(['cut03']);
    let next = apply(loaded, done);
    expect(next.out).toEqual([]);
    expect(next.state.scenes).toEqual([]);
    expect(apply(next.state, { type: 'combine', a: 'compass', b: 'plan' }).out.some((o) => o.t === 'solved')).toBe(false);

    const last = SOLUTION.findIndex((_, i) => hasFlag(play(newGame(), SOLUTION.slice(0, i + 1)), 'e20'));
    const r = apply(play(newGame(), SOLUTION.slice(0, last)), SOLUTION[last]);
    expect(r.out.filter((o) => o.t === 'chapterDone')).toHaveLength(1);
    // The app is left during CUT04.
    loaded = deserialize(serialize(r.state)) as GameState;
    expect(loaded.scenes).toEqual(['cut04', 'end1']);
    next = apply(loaded, done);
    expect(next.out).toEqual([]);
    // The app is left on the end screen.
    loaded = deserialize(serialize(next.state)) as GameState;
    expect(loaded.scenes).toEqual(['end1']);
    next = apply(loaded, done);
    // Closing it sends no event again; Nico wakes up at home (AC-94).
    expect(next.out).toEqual([{ t: 'place', id: 'home' }]);
    expect(next.state.scenes).toEqual([]);
    expect(apply(next.state, { type: 'use', item: 'planFull', hotspot: 'mediaIn.archibald' }).out.some((o) => o.t === 'solved' || o.t === 'chapterDone')).toBe(false);
  });
  it('play time does not run in the background', () => {
    expect(playDelta(1000, 1016, true)).toBe(16);
    expect(playDelta(1000, 1016, false)).toBe(0);
    // Coming back after a long suspension does not count the gap.
    expect(playDelta(1000, 61000, true)).toBe(0);
    expect(playDelta(1000, 900, true)).toBe(0);
    const s = apply(newGame(), { type: 'tick', ms: playDelta(0, 500, false) }).state;
    expect(s.playMs).toBe(0);
  });
});

describe('free order of the leads in chapters 2 and 3 and in the epilogue (AC-78)', () => {
  // Every order of the leads allowed by their needs; each lead must complete its events when its turn comes.
  function orders<L extends string>(base: GameState, leads: Readonly<Record<L, readonly Action[]>>, events: Record<L, EventId[]>, needs: Partial<Record<L, L[]>>, end: (s: GameState, order: L[]) => void): number {
    const names = Object.keys(leads) as L[];
    let count = 0;
    const walk = (s: GameState, order: L[]) => {
      if (order.length === names.length) {
        count++;
        return end(s, order);
      }
      for (const l of names) {
        if (order.includes(l) || !(needs[l] ?? []).every((n) => order.includes(n))) continue;
        const next = play(s, leads[l]);
        if (!events[l].every((e) => hasFlag(next, e))) throw new Error(`${[...order, l].join('>')}: ${l} did not complete`);
        walk(next, [...order, l]);
      }
    };
    walk(base, []);
    return count;
  }
  // What a lead waits for is also what stops it: without one of its needs it does not complete.
  function waits<L extends string>(base: GameState, leads: Readonly<Record<L, readonly Action[]>>, events: Record<L, EventId[]>, needs: Partial<Record<L, L[]>>) {
    const names = Object.keys(leads) as L[];
    const closure = (l: L): L[] => [...new Set((needs[l] ?? []).flatMap((n) => [...closure(n), n]))];
    for (const l of names) {
      const before = names.filter((n) => closure(l).includes(n));
      const alone = play(play(base, before.flatMap((n) => leads[n])), leads[l]);
      expect([l, events[l].every((e) => hasFlag(alone, e))]).toEqual([l, true]);
      for (const missing of needs[l] ?? []) {
        const rest = before.filter((n) => n !== missing && !closure(n).includes(missing));
        const s = play(play(base, rest.flatMap((n) => leads[n])), leads[l]);
        expect([l, missing, events[l].every((e) => hasFlag(s, e))]).toEqual([l, missing, false]);
      }
    }
  }

  type Lead2 = keyof typeof LEADS2;
  const events2: Record<Lead2, EventId[]> = { queen: ['e21', 'e22', 'e23'], niveau: ['e24', 'e25'], cheat: ['e26', 'e27', 'e28'], keys: ['e29'], pontoon: ['e30'], photo: ['e31'], table: ['e32'], island: ['e33', 'e34'] };
  // The camera (niveau) and the third problem (queen) for the cheat; the kiosk for the coffee, once the measures
  // are disturbed; the long rake and Gérard's piece for the photo; the free board for the pieces; the pontoon and
  // the brass pawn for the island.
  const needs2: Partial<Record<Lead2, Lead2[]>> = { cheat: ['queen', 'niveau'], pontoon: ['niveau', 'keys'], photo: ['cheat', 'keys'], table: ['cheat'], island: ['pontoon', 'table'] };
  type Lead3 = keyof typeof LEADS3;
  const events3: Record<Lead3, EventId[]> = { tea: ['e35'], power: ['e36', 'e37'], cup: ['e38', 'e39'], belts: ['e40'], clock: ['e41', 'e42'], briefcase: ['e43', 'e44'] };
  // The minute hand falls from the scoreboard; the badge comes from Bernard and the microphone needs the power.
  const needs3: Partial<Record<Lead3, Lead3[]>> = { clock: ['power'], briefcase: ['tea', 'power'] };

  it('chapter 2: the leads cover E21 to E34 and wait only for what they need', () => {
    expect(Object.values(events2).flat().sort()).toEqual(Array.from({ length: 14 }, (_, i) => `e${21 + i}`));
    waits(chapter2(), LEADS2, events2, needs2);
  });
  it('chapter 2: each allowed order reaches E34', () => {
    const count = orders(chapter2(), LEADS2, events2, needs2, (s, order) => {
      if (!hasFlag(s, 'e34') || s.scenes.length) throw new Error(`${order.join('>')}: the end of chapter 2 is not reached`);
    });
    expect(count).toBe(ORDERS2);
  });
  it('chapter 3: the leads cover E35 to E44 and wait only for what they need', () => {
    expect(Object.values(events3).flat().sort()).toEqual(Array.from({ length: 10 }, (_, i) => `e${35 + i}`));
    waits(chapter3(), LEADS3, events3, needs3);
  });
  it('chapter 3: each allowed order, then the dossier for Archibald, reaches E45', () => {
    const count = orders(chapter3(), LEADS3, events3, needs3, (s, order) => {
      const end = play(s, ENDING3);
      if (!hasFlag(end, 'e45') || end.scenes.length) throw new Error(`${order.join('>')}: the end of chapter 3 is not reached`);
    });
    expect(count).toBe(ORDERS3);
  });
  it('chapter 4 is one way down, and the dossier cannot be given before its three parts', () => {
    const s = play(chapter4(), CHAPTER4);
    expect(['e46', 'e47', 'e48', 'e49', 'e50', 'e51'].every((e) => hasFlag(s, e))).toBe(true);
    expect(s.scenes).toEqual([]);
    const early = play(chapter3(), [...LEADS3.tea, ...LEADS3.power, ...ENDING3]);
    expect(hasFlag(early, 'e45')).toBe(false);
  });
  it('epilogue: the five signatures in every order, then the three claims, reach E55', () => {
    const ask = (who: CharacterId): Action => ({ type: 'topic', who, topic: 'sign' });
    const signers = {
      balai: [...go('school'), ask('balai')],
      bemol: [...go('music'), ask('bemol')],
      loulou: [...go('park'), ask('loulou')],
      gerard: [...go('park', 'park.pathChess'), ask('gerard')],
      baker: [...go('centre', 'centre.bakeryDoor'), ask('baker')],
    };
    const none = { balai: [], bemol: [], loulou: [], gerard: [], baker: [] };
    // The stamp of Madame Tampon, then the three claims.
    const claims = EPILOGUE.slice(EPILOGUE.findIndex((a) => a.type === 'exit' && a.hotspot === 'centre.mairieDoor') - 1);
    const count = orders(epilogue(), signers, none, {}, (s, order) => {
      const end = play(s, claims);
      if (!['e52', 'e53', 'e54', 'e55'].every((e) => hasFlag(end, e)) || end.scenes.length) throw new Error(`${order.join('>')}: the end of the game is not reached`);
    });
    expect(count).toBe(120);
    // Four signatures are not enough.
    const four = play(play(epilogue(), [...signers.balai, ...signers.bemol, ...signers.loulou, ...signers.gerard]), claims);
    expect(hasFlag(four, 'e52')).toBe(false);
    expect(hasFlag(four, 'e55')).toBe(false);
  });
});

describe('clues of chapters 2 to 4 come before the puzzle they serve (AC-79)', () => {
  // Everything a player can learn without solving anything more: looking at every hotspot of every place within
  // reach, talking and asking every topic, inspecting every item. A move that makes an event happen is left out.
  function learn(start: GameState, extra: readonly Action[] = []): GameState {
    let s = play(watched(start), extra);
    const tryOn = (st: GameState, a: Action) => {
      const next = apply(st, a).state;
      return next.flags.filter(isEvent).length === st.flags.filter(isEvent).length ? watched(next) : st;
    };
    for (let round = 0; round < 2; round++) {
      for (const place of reachablePlaces(s)) {
        s = { ...s, place };
        const spots = visibleHotspots(s);
        for (const h of spots) s = { ...tryOn(s, { type: 'verb', verb: 'look', hotspot: h.id }), place };
        for (const h of spots) {
          if (!h.who) continue;
          s = { ...tryOn(s, { type: 'verb', verb: 'talk', hotspot: h.id }), place };
          if (holds(s, dialogueOf(h.who).if)) for (const t of topicsOf(s, h.who)) s = { ...tryOn(s, { type: 'topic', who: h.who, topic: t.id }), place };
        }
      }
      for (const item of s.inventory) s = tryOn(s, { type: 'inspect', item });
    }
    return s;
  }
  const two = (...leads: (keyof typeof LEADS2)[]) => play(chapter2(), leads.flatMap((l) => LEADS2[l]));
  const three = (...leads: (keyof typeof LEADS3)[]) => play(chapter3(), leads.flatMap((l) => LEADS3[l]));
  const give = (item: string, hotspot: string): Action => ({ type: 'use', item, hotspot } as Action);
  // For each event: where the game stands before it, the clues it relies on, and the few gestures (none of them
  // the event itself) that show the clues which are not a plain look or a topic.
  const cases: [EventId, () => GameState, ClueId[], Action[]][] = [
    ['e21', chapter2, ['queenGone', 'nestWhite', 'seedsBirds'], []],
    ['e22', () => until('e21'), ['knightMove'], []],
    ['e24', chapter2, ['zoeProof', 'caseReport', 'niveauLevel', 'flatStone'], [...go('park'), done, { type: 'exit', hotspot: 'park.pathLake' }, { type: 'verb', verb: 'take', hotspot: 'lake.pebbles' }]],
    ['e26', () => two('queen', 'niveau'), ['rookCheat', 'photoProof'], [...go('park', 'park.pathChess'), { type: 'chessMove', from: 'd3', to: 'd8' }]],
    ['e29', chapter2, ['magpie', 'lampGlint', 'poleBalai', 'ribbonMairie'], [...go('church'), { type: 'verb', verb: 'take', hotspot: 'church.rake' }, ...go('bellevue'), give('rake', 'bellevue.lamp')]],
    ['e30', () => two('niveau', 'keys'), ['niveauCoffee', 'kettle'], []],
    ['e31', chapter2, ['photoArchives'], []],
    ['e32', () => two('queen', 'niveau', 'cheat', 'keys', 'photo'), ['grandSaying', 'oldPhoto'], []],
    ['e34', () => two('queen', 'niveau', 'cheat', 'keys', 'pontoon', 'photo', 'table'), ['chessNote', 'knightMove', 'stoneSymbols'], []],
    ['e35', chapter3, ['hiccupTea', 'limeTree', 'kettle', 'thermosEmpty'], []],
    ['e36', chapter3, ['whistleLost'], []],
    // The empty cabinet of the gym sends to Monsieur Bémol.
    ['e37', () => play(chapter3(), LEADS3.power.slice(0, LEADS3.power.findIndex((a) => a.type === 'use' && a.item === 'elecKey') + 1)), ['fuses', 'fusesBemol'], []],
    ['e38', chapter3, ['tactics', 'ballsLost'], []],
    ['e40', chapter3, ['gradesBoard', 'gradesEnds'], []],
    ['e42', () => play(three('power'), LEADS3.clock.slice(0, 2)), ['plaque', 'register'], []],
    ['e43', chapter3, ['limo'], []],
    ['e44', () => three('tea', 'power', 'cup', 'belts'), ['codeOrder', 'score70', 'cup4', 'diploma2'], []],
    ['e46', chapter4, ['torchBatteries', 'megaBatteries'], [...go('stadium'), { type: 'verb', verb: 'take', hotspot: 'stadium.megaphone' }]],
    ['e47', () => until('e46'), ['gallerySentenceA', 'gallerySentenceB', 'padlock'], [...go('lavoir', 'lavoir.passage'), ...go('xeraco'), { type: 'topic', who: 'bernard', topic: 'padlock' }, ...go('lavoir'), give('padlockKey', 'lavoir.passage'), { type: 'exit', hotspot: 'lavoir.passage' }, give('loupe', 'gallery.wall')]],
    ['e49', () => until('e48'), ['drawing', 'inscBottom', 'chessNote', 'register'], []],
    ['e50', () => until('e49'), ['pedestal'], [...go('lavoir', 'lavoir.passage', 'gallery.passage', 'junction.tunnelRight', 'rubble.passage', 'guardians.door'), { type: 'verb', verb: 'take', hotspot: 'chamber.copper' }]],
    ['e51', () => watched(play(watched(until('e50')), [give('loupe', 'chamber.base')])), ['bellNotes', 'bemolMelody'], []],
  ];
  it.each(cases)('%s: its clues can be seen before it', (event, from, clues, actions) => {
    const s = learn(from(), actions);
    expect(hasFlag(s, event)).toBe(false);
    expect(clues.filter((c) => !s.clues.includes(c))).toEqual([]);
  });
});
