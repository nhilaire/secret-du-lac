import { apply, hasFlag, newGame } from '../game/core';
import { deserialize, playDelta, serialize } from '../game/save';
import { CHAPTER1, SOLUTION } from '../game/solution';
import { explore, reachablePlaces } from '../game/solver';
import { Action, ClueId, EventId, GameState, Out, PlaceId } from '../game/types';

const play = (s: GameState, actions: readonly Action[]) => actions.reduce((st, a) => apply(st, a).state, s);
function until(event: EventId): GameState {
  let s = newGame();
  for (const a of SOLUTION) {
    s = apply(s, a).state;
    if (hasFlag(s, event)) return s;
  }
  throw new Error(`event ${event} never happens`);
}
// Goes to a place by the map, then through the given exits.
const go = (place: PlaceId, ...exits: string[]): Action[] => [{ type: 'travel', place }, ...exits.map((hotspot): Action => ({ type: 'exit', hotspot }))];

describe('no dead end (AC-45)', () => {
  const result = explore(newGame());
  it('explores the whole story graph', () => {
    expect(result.states).toBeGreaterThan(200);
    expect(result.goals).toBeGreaterThan(0);
  });
  it('from every reachable state the end of chapter 2 is reachable', () => {
    expect(result.deadEnds).toEqual([]);
  });
  it('the end of chapter 1 is reachable from every state of chapter 1', () => {
    expect(explore(newGame(), (s) => hasFlag(s, 'e10')).deadEnds).toEqual([]);
  });
  it('knows which places can be reached', () => {
    expect(reachablePlaces(newGame()).sort()).toEqual(['home', 'street']);
    expect(reachablePlaces(until('e05')).sort()).toEqual(['bakery', 'centre', 'home', 'mairie', 'street']);
    expect(reachablePlaces(until('e08'))).toContain('archives');
    expect(reachablePlaces(until('e12'))).not.toContain('belfry');
    expect(reachablePlaces(until('e17'))).toContain('belfry');
  });
});

describe('free order of E13 to E18 (AC-44)', () => {
  // How to make each event happen from anywhere, once its needs are met.
  const steps: Record<string, Action[]> = {
    e13: [...go('music'), { type: 'verb', verb: 'take', hotspot: 'music.stand' }, ...[4, 2, 0, 5].map((key): Action => ({ type: 'pianoKey', key }))],
    e14: [...go('music'), { type: 'padlock', code: '5316' }],
    e15: [...go('lavoir'), { type: 'use', item: 'oil', hotspot: 'lavoir.sluice' }, { type: 'verb', verb: 'take', hotspot: 'lavoir.tube' }],
    e16: [
      ...go('lavoir'),
      { type: 'verb', verb: 'take', hotspot: 'lavoir.bucket' },
      { type: 'use', item: 'bucket', hotspot: 'lavoir.basin' },
      { type: 'combine', a: 'bucketFull', b: 'brush' },
      ...go('school'),
      { type: 'use', item: 'brush', hotspot: 'school.board' },
    ],
    e17: [...go('church'), { type: 'use', item: 'oldKey', hotspot: 'church.belfryDoor' }],
    e18: [...go('church', 'church.belfryDoor'), ...(['l', 's', 'm'] as const).map((rope): Action => ({ type: 'rope', rope })), { type: 'verb', verb: 'take', hotspot: 'belfry.sill' }],
  };
  const needs: Record<string, string[]> = { e13: [], e14: [], e15: ['e14'], e16: [], e17: ['e14'], e18: ['e17'] };
  const orders: string[][] = [];
  const build = (done: string[]) => {
    if (done.length === 6) return void orders.push(done);
    for (const e of Object.keys(steps)) if (!done.includes(e) && needs[e].every((n) => done.includes(n))) build([...done, e]);
  };
  build([]);
  const ending: Action[] = [{ type: 'combine', a: 'note1', b: 'plan' }, ...go('mediaOut', 'mediaOut.entrance'), { type: 'use', item: 'planFull', hotspot: 'mediaIn.archibald' }];

  it('there are many allowed orders', () => {
    expect(orders.length).toBeGreaterThan(30);
  });
  it('each allowed order reaches E20', () => {
    const base = until('e12');
    for (const order of orders) {
      let s = base;
      for (const e of order) {
        s = play(s, steps[e]);
        expect([order.join('>'), e, hasFlag(s, e)]).toEqual([order.join('>'), e, true]);
      }
      s = play(s, ending);
      expect([order.join('>'), hasFlag(s, 'e19'), hasFlag(s, 'e20')]).toEqual([order.join('>'), true, true]);
    }
  });
});

describe('clues come before the puzzle they serve (AC-28)', () => {
  // For each event: the clues it relies on, and how to see them from the state where the previous event of the
  // solution has just happened, without making the event itself happen.
  const topic = (who: 'bernard' | 'baker' | 'tampon' | 'bemol' | 'balai' | 'archibald', id: string): Action => ({ type: 'topic', who, topic: id });
  const cases: [EventId, EventId, ClueId[], Action[]][] = [
    ['e05', 'e04', ['photoBack'], []],
    ['e06', 'e05', ['bernardLadder'], [...go('centre'), { type: 'sceneDone' }, topic('bernard', 'crate')]],
    ['e07', 'e05', ['bakerCrate'], [...go('centre'), { type: 'sceneDone' }, { type: 'exit', hotspot: 'centre.bakeryDoor' }, topic('baker', 'chouquettes')]],
    ['e08', 'e05', ['tamponBreak'], [...go('centre'), { type: 'sceneDone' }, { type: 'exit', hotspot: 'centre.mairieDoor' }, topic('tampon', 'break')]],
    ['e09', 'e08', ['stamp', 'archCard'], [{ type: 'exit', hotspot: 'mairie.archivesDoor' }, { type: 'drawer', n: 12 }]],
    ['e10', 'e09', ['planNoNames'], [{ type: 'inspect', item: 'plan' }]],
    ['e14', 'e12', ['bemolCode', 'poster'], [...go('music'), topic('bemol', 'professor'), { type: 'verb', verb: 'look', hotspot: 'music.poster' }]],
    ['e16', 'e12', ['balaiWater'], [...go('school'), topic('balai', 'posters')]],
    ['e18', 'e17', ['drawing', 'inscBottom'], []],
    ['e19', 'e12', ['fourPlaces'], []],
  ];
  it.each(cases)('%s: its clues can be seen after %s and before it', (event, after, clues, actions) => {
    const s = play(until(after), actions);
    expect(hasFlag(s, event)).toBe(false);
    expect(s.clues).toEqual(expect.arrayContaining(clues));
  });
  it('the items of the exchange chain are named by dialogue topics available from E05', () => {
    const s = play(until('e05'), [...go('centre'), { type: 'sceneDone' }]);
    const said = (r: { out: Out[] }) => r.out.filter((o) => o.t === 'line').map((o) => (o as { key: string }).key);
    expect(said(apply(s, topic('bernard', 'crate')))).toContain('dlg.bernard.crate.a2');
    const bakery = apply(s, { type: 'exit', hotspot: 'centre.bakeryDoor' }).state;
    expect(said(apply(bakery, topic('baker', 'chouquettes')))).toContain('dlg.baker.chouquettes.a2');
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
    s = apply(play(until('e05'), [...go('centre'), { type: 'sceneDone' }]), { type: 'topic', who: 'pognon', topic: 'palace' }).state;
    const loaded = deserialize(serialize(s)) as GameState;
    expect(loaded.heard).toEqual(['pognon.palace']);
    expect(loaded.place).toBe('centre');
  });
  it('refuses a missing, corrupted or unknown save', () => {
    const good = serialize(until('e03'));
    expect(deserialize(null)).toBeNull();
    expect(deserialize('')).toBeNull();
    expect(deserialize('{"v":1')).toBeNull();
    expect(deserialize('null')).toBeNull();
    expect(deserialize('42')).toBeNull();
    expect(deserialize(good.replace('"v":1', '"v":99'))).toBeNull();
    expect(deserialize(good.replace('"v":1,', ''))).toBeNull();
    expect(deserialize(good.replace('"place":"home"', '"place":"moon"'))).toBeNull();
    expect(deserialize(JSON.stringify({ ...until('e03'), inventory: 'hook' }))).toBeNull();
    expect(deserialize(JSON.stringify({ ...until('e03'), playMs: 'long' }))).toBeNull();
    expect(deserialize(good)).not.toBeNull();
  });
  it('an unfinished cutscene or chapter screen is played again, and nothing is sent twice', () => {
    const before = play(newGame(), CHAPTER1.slice(0, -3));
    const r = apply(before, CHAPTER1[CHAPTER1.length - 3]);
    expect(r.out.filter((o) => o.t === 'chapterDone')).toHaveLength(1);
    // The app is left during CUT03.
    let loaded = deserialize(serialize(r.state)) as GameState;
    expect(loaded.scenes).toEqual(['cut03', 'end1']);
    let done = apply(loaded, { type: 'sceneDone' });
    expect(done.out).toEqual([]);
    // The app is left on the chapter end screen.
    loaded = deserialize(serialize(done.state)) as GameState;
    expect(loaded.scenes).toEqual(['end1']);
    done = apply(loaded, { type: 'sceneDone' });
    expect(done.out).toEqual([]);
    expect(done.state.scenes).toEqual([]);
    expect(apply(done.state, { type: 'combine', a: 'compass', b: 'plan' }).out.some((o) => o.t === 'solved' || o.t === 'chapterDone')).toBe(false);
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
