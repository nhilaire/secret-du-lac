import { apply, hasFlag, newGame, visibleHotspots } from '../game/core';
import { PLACES } from '../game/data/places';
import { DECOYS, MELODY, RULES } from '../game/data/story';
import { deserialize, playDelta, serialize } from '../game/save';
import { ENDING, LEADS, SOLUTION, TUTORIAL } from '../game/solution';
import { Exploration, explore, gather, reachablePlaces, stateKey } from '../game/solver';
import { Action, ClueId, EventId, GameState, Out, PlaceId } from '../game/types';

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

describe('no dead end (AC-45)', () => {
  let result: Exploration;
  beforeAll(() => {
    result = explore(newGame());
  }, 900000);

  it('explores the whole story graph, objects gathered after every move', () => {
    expect(result.states).toBeGreaterThan(5000);
    expect(result.goals).toBeGreaterThan(0);
  });
  it('from every reachable state the end of the act is reachable', () => {
    expect(result.deadEnds).toEqual([]);
  });
  it('the scripted solution stays inside the explored graph', () => {
    let s = newGame();
    for (const a of SOLUTION) {
      s = apply(s, a).state;
      expect(result.keys.has(stateKey(gather(s)))).toBe(true);
    }
  });
  // The search picks up every object as soon as it can. A player may not: random plays, where objects are taken
  // in any order or left behind, where decoys are taken and tried everywhere, must always land on a state the
  // search has proven: picking up what is left leads back into the explored graph, which has no dead end.
  it('random plays, objects taken in any order or not at all, never leave the proven states', () => {
    const rnd = (seed: number) => () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
    const moves = (s: GameState): Action[] => {
      if (s.scenes.length) return [done];
      const spots = visibleHotspots(s);
      const out: Action[] = PLACES.map((p): Action => ({ type: 'travel', place: p.id }));
      for (const h of spots) {
        if (h.kind === 'exit') out.push({ type: 'exit', hotspot: h.id }, { type: 'exit', hotspot: h.id });
        if (h.take) out.push({ type: 'verb', verb: 'take', hotspot: h.id });
        if (h.use) out.push({ type: 'verb', verb: 'use', hotspot: h.id });
        out.push({ type: 'verb', verb: 'look', hotspot: h.id });
        for (const item of s.inventory) out.push({ type: 'use', item, hotspot: h.id });
      }
      for (const a of s.inventory) {
        out.push({ type: 'inspect', item: a });
        for (const b of s.inventory) if (a !== b) out.push({ type: 'combine', a, b });
      }
      if (s.place === 'archives') for (let n = 1; n <= 24; n++) out.push({ type: 'drawer', n });
      if (s.place === 'music') out.push({ type: 'padlock', code: '5316' }, { type: 'padlock', code: '1234' }, ...MELODY.map((key): Action => ({ type: 'pianoKey', key })));
      if (s.place === 'belfry') out.push({ type: 'rope', rope: 'l' }, { type: 'rope', rope: 's' }, { type: 'rope', rope: 'm' });
      return out;
    };
    const seen = new Set<string>();
    let withDecoy = 0;
    let far = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const next = rnd(seed);
      let s = town();
      for (let step = 0; step < 600; step++) {
        let options = moves(s);
        // One move out of three is one that changes something (a flag or the inventory), when there is one:
        // blind tapping alone hardly ever gets far.
        if (next() < 0.33) {
          const from = s;
          const useful = options.filter((a) => {
            const st = apply(from, a).state;
            return st.flags.length !== from.flags.length || st.inventory.join() !== from.inventory.join();
          });
          if (useful.length) options = useful;
        }
        s = apply(s, options[Math.floor(next() * options.length)]).state;
        // The melody and the bell order are sequences: play them whole now and then.
        if (s.place === 'music' && next() < 0.05) s = play(s, MELODY.map((key): Action => ({ type: 'pianoKey', key })));
        if (s.place === 'belfry' && next() < 0.2) s = play(s, (['l', 's', 'm'] as const).map((rope): Action => ({ type: 'rope', rope })));
        if (step % 20 === 0) {
          const key = stateKey(gather(s));
          seen.add(key);
          if (!result.keys.has(key)) throw new Error(`seed ${seed}, step ${step}: ${key} was not explored`);
        }
      }
      if (s.inventory.some((i) => DECOYS.includes(i))) withDecoy++;
      if (['e09', 'e11', 'e14', 'e15', 'e16', 'e17'].filter((e) => hasFlag(s, e)).length >= 3) far++;
    }
    // The plays are varied enough to mean something.
    expect(seen.size).toBeGreaterThan(80);
    expect(withDecoy).toBeGreaterThan(30);
    expect(far).toBeGreaterThan(30);
  });
  it('no rule that changes the state looks at a decoy, so the search may ignore them', () => {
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
    expect(reachablePlaces(until('e07'))).toContain('archives');
    expect(reachablePlaces(after('key'))).toContain('belfry');
  });
});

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
    expect(next.out).toEqual([]);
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
