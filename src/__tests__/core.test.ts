import { apply, currentChapter, goalsOf, hasFlag, hasItem, isHeard, mapPins, mapVisible, newGame, topicsOf, tutorialStep, verbsOf, visibleHotspots } from '../game/core';
import { HOTSPOTS, hotspotOf, PLACES } from '../game/data/places';
import { DIALOGUES, EVENTS, RULES } from '../game/data/story';
import { CHAPTER1, CHAPTER2, SOLUTION } from '../game/solution';
import { Action, EventId, GameState, Hotspot, Out } from '../game/types';

function play(s: GameState, actions: readonly Action[]): { state: GameState; out: Out[] } {
  const out: Out[] = [];
  let state = s;
  for (const a of actions) {
    const r = apply(state, a);
    state = r.state;
    out.push(...r.out);
  }
  return { state, out };
}
// Plays the solution until the given event has just happened.
function until(event: EventId): GameState {
  let s = newGame();
  for (const a of SOLUTION) {
    s = apply(s, a).state;
    if (hasFlag(s, event)) return s;
  }
  throw new Error(`event ${event} never happens`);
}
const lines = (out: Out[]) => out.filter((o) => o.t === 'line').map((o) => (o as { key: string }).key);
const solved = (out: Out[]) => out.filter((o) => o.t === 'solved').map((o) => (o as { event: EventId }).event);
const H = (id: string) => hotspotOf(id) as Hotspot;
const inCentre = () => play(until('e05'), [{ type: 'travel', place: 'centre' }, { type: 'sceneDone' }]).state;

describe('data', () => {
  it('has 13 places and unique hotspot ids', () => {
    expect(PLACES).toHaveLength(13);
    expect(new Set(HOTSPOTS.map((h) => h.id)).size).toBe(HOTSPOTS.length);
  });
  it('every rule names an existing hotspot', () => {
    for (const r of RULES) if ('on' in r.on) expect(hotspotOf(r.on.on)).toBeDefined();
  });
});

describe('verbs (AC-16)', () => {
  it('offers Look always, Take for takeable items, Use for operable objects, Talk for characters', () => {
    const s = until('e05');
    expect(verbsOf(s, H('street.window'))).toEqual(['look']);
    expect(verbsOf(newGame(), H('street.envelope'))).toEqual(['look', 'take']);
    expect(verbsOf(s, H('street.mailbox'))).toEqual(['look', 'use']);
    expect(verbsOf(s, H('centre.pognon'))).toEqual(['look', 'talk']);
    expect(verbsOf(s, H('home.door'))).toEqual([]);
  });
  it('a kept hotspot loses Take once taken, a plain one disappears', () => {
    const s = until('e02');
    expect(verbsOf(s, H('home.coatRack'))).toEqual(['look']);
    expect(visibleHotspots(s, 'home').map((h) => h.id)).not.toContain('home.magnet');
    expect(visibleHotspots(s, 'street').map((h) => h.id)).toContain('street.doormat');
  });
  it('ignores a verb the hotspot does not offer and hotspots of another place', () => {
    const s = newGame();
    expect(apply(s, { type: 'verb', verb: 'take', hotspot: 'home.sofa' }).state).toBe(s);
    expect(apply(s, { type: 'verb', verb: 'look', hotspot: 'street.window' }).state).toBe(s);
  });
});

describe('wrong uses (AC-18)', () => {
  it('answers the 6 generic lines in rotation and changes neither flags nor inventory', () => {
    let s = until('e04');
    const before = { flags: s.flags, inventory: s.inventory };
    const keys: string[] = [];
    for (let i = 0; i < 7; i++) {
      const r = apply(s, i % 2 ? { type: 'combine', a: 'loupe', b: 'compass' } : { type: 'use', item: 'compass', hotspot: 'home.sofa' });
      keys.push(...lines(r.out));
      s = r.state;
    }
    expect(keys).toEqual(['wrong.0', 'wrong.1', 'wrong.2', 'wrong.3', 'wrong.4', 'wrong.5', 'wrong.0']);
    expect({ flags: s.flags, inventory: s.inventory }).toEqual(before);
  });
  it('ignores items the player does not hold', () => {
    const s = newGame();
    expect(apply(s, { type: 'use', item: 'hook', hotspot: 'home.wardrobe' }).state).toBe(s);
    expect(apply(s, { type: 'combine', a: 'hanger', b: 'magnet' }).state).toBe(s);
  });
});

describe('town map (AC-24)', () => {
  it('hides the map before E05 and unlocks the pins in order', () => {
    expect(mapVisible(until('e04'))).toBe(false);
    expect(mapPins(until('e04'))).toEqual([]);
    expect(mapPins(until('e05'))).toEqual(['street', 'centre']);
    expect(mapPins(until('e09'))).toEqual(['street', 'centre']);
    expect(mapPins(until('e10'))).toEqual(['street', 'centre', 'lavoir']);
    expect(mapPins(until('e11'))).toEqual(['street', 'centre', 'lavoir', 'mediaOut']);
    expect(mapPins(until('e12'))).toEqual(['street', 'centre', 'lavoir', 'mediaOut', 'music', 'school', 'church']);
    expect(mapPins(until('e20'))).toHaveLength(7);
  });
  it('refuses a locked place and travels to an unlocked one', () => {
    const s = apply(until('e05'), { type: 'travel', place: 'lavoir' }).state;
    expect(s.place).toBe('home');
    expect(apply(s, { type: 'travel', place: 'street' }).state.place).toBe('street');
  });
  it('plays CUT02 at the first entry in the centre only', () => {
    let s = apply(until('e05'), { type: 'travel', place: 'centre' }).state;
    expect(s.scenes).toEqual(['cut02']);
    s = apply(s, { type: 'sceneDone' }).state;
    s = apply(apply(s, { type: 'travel', place: 'street' }).state, { type: 'travel', place: 'centre' }).state;
    expect(s.scenes).toEqual([]);
  });
});

describe('chapter 1', () => {
  it('E01: taking then opening the envelope gives the photo and the letter (AC-29)', () => {
    let s = play(newGame(), [{ type: 'exit', hotspot: 'home.door' }, { type: 'verb', verb: 'take', hotspot: 'street.envelope' }]).state;
    expect(s.inventory).toEqual(['envelope']);
    const r = apply(s, { type: 'inspect', item: 'envelope' });
    s = r.state;
    expect(s.inventory).toEqual(['photo', 'letter']);
    expect(solved(r.out)).toEqual(['e01']);
    expect(s.clues).toContain('photoBack');
  });
  it('E02 to E04: hook, chest key, chest (AC-30)', () => {
    let s = until('e01');
    s = play(s, [{ type: 'exit', hotspot: 'street.door' }, { type: 'verb', verb: 'take', hotspot: 'home.coatRack' }]).state;
    // The hanger alone does not reach the key.
    const hangerAlone = apply(s, { type: 'use', item: 'hanger', hotspot: 'home.wardrobe' });
    expect(lines(hangerAlone.out)).toEqual(['line.hangerAlone']);
    expect(hangerAlone.state).toEqual(s);
    s = apply(s, { type: 'verb', verb: 'take', hotspot: 'home.magnet' }).state;
    // Each step without its needs: a generic line, nothing changes (the wrong counter aside).
    const refused = (a: Action) => {
      const r = apply(s, a);
      expect(lines(r.out)).toEqual([`wrong.${s.wrong}`]);
      expect({ ...r.state, wrong: 0 }).toEqual({ ...s, wrong: 0 });
      s = r.state;
    };
    refused({ type: 'combine', a: 'magnet', b: 'photo' });
    refused({ type: 'combine', a: 'hanger', b: 'letter' });
    // The magnet alone under the wardrobe has its own refusal, like the hanger: nothing changes either.
    const alone = apply(s, { type: 'use', item: 'magnet', hotspot: 'home.wardrobe' });
    expect(lines(alone.out)).toEqual(['line.magnetAlone']);
    expect(alone.state).toEqual(s);
    refused({ type: 'use', item: 'hanger', hotspot: 'home.chest' });
    refused({ type: 'use', item: 'photo', hotspot: 'home.wardrobe' });
    s = apply(s, { type: 'combine', a: 'magnet', b: 'hanger' }).state;
    refused({ type: 'use', item: 'hook', hotspot: 'home.chest' });
    expect(s.inventory).toContain('hook');
    expect(hasItem(s, 'hanger') || hasItem(s, 'magnet')).toBe(false);
    s = apply(s, { type: 'use', item: 'hook', hotspot: 'home.wardrobe' }).state;
    expect(hasItem(s, 'chestKey')).toBe(true);
    s = apply(s, { type: 'use', item: 'chestKey', hotspot: 'home.chest' }).state;
    expect(s.inventory).toEqual(expect.arrayContaining(['loupe', 'compass']));
    expect(['e02', 'e03', 'e04'].every((e) => hasFlag(s, e))).toBe(true);
  });
  it('E05: the magnifying glass reveals the stamp, shows the map and unlocks the centre (AC-31)', () => {
    const r = apply(until('e04'), { type: 'combine', a: 'photo', b: 'loupe' });
    expect(solved(r.out)).toEqual(['e05']);
    expect(r.out).toContainEqual(expect.objectContaining({ t: 'tutorialDone' }));
    expect(r.state.clues).toContain('stamp');
    expect(r.state.unlocked).toContain('centre');
  });
  it('E06 to E08: the exchange chain opens the archives (AC-32)', () => {
    let s = inCentre();
    const locked = play(s, [{ type: 'exit', hotspot: 'centre.mairieDoor' }, { type: 'exit', hotspot: 'mairie.archivesDoor' }]);
    expect(locked.state.place).toBe('mairie');
    expect(lines(locked.out)).toContain('locked.mairie.archivesDoor');
    s = apply(s, { type: 'use', item: 'stepladder', hotspot: 'centre.bernard' }).state;
    expect(s.inventory).toContain('crate');
    expect(s.inventory).not.toContain('stepladder');
    s = play(s, [{ type: 'exit', hotspot: 'centre.bakeryDoor' }, { type: 'use', item: 'crate', hotspot: 'bakery.baker' }]).state;
    expect(s.inventory).toContain('chouquettes');
    s = play(s, [{ type: 'exit', hotspot: 'bakery.door' }, { type: 'exit', hotspot: 'centre.mairieDoor' }, { type: 'use', item: 'chouquettes', hotspot: 'mairie.tampon' }]).state;
    expect(hasFlag(s, 'e08')).toBe(true);
    expect(visibleHotspots(s).map((h) => h.id)).not.toContain('mairie.tampon');
    expect(apply(s, { type: 'exit', hotspot: 'mairie.archivesDoor' }).state.place).toBe('archives');
  });
  it('E09: drawer 21 gives the plan once, drawer 12 the card, the others nothing (AC-33)', () => {
    let s = apply(until('e08'), { type: 'exit', hotspot: 'mairie.archivesDoor' }).state;
    for (let n = 1; n <= 24; n++) {
      if (n === 12 || n === 21) continue;
      const r = apply(s, { type: 'drawer', n });
      expect(r.state).toBe(s);
      expect(lines(r.out)).toEqual([`line.drawerEmpty.${n % 4}`]);
    }
    s = apply(s, { type: 'drawer', n: 12 }).state;
    expect(s.clues).toContain('archCard');
    expect(hasItem(s, 'plan')).toBe(false);
    s = apply(s, { type: 'drawer', n: 21 }).state;
    expect(hasItem(s, 'plan')).toBe(true);
    const again = apply(s, { type: 'drawer', n: 21 });
    expect(again.state.inventory).toEqual(s.inventory);
    expect(solved(again.out)).toEqual([]);
    expect(apply(s, { type: 'drawer', n: 25 }).state).toBe(s);
  });
  it('E10: the compass on the plan unlocks the lavoir, plays CUT03 and ends chapter 1 (AC-34)', () => {
    const s = until('e09');
    // Without the plan (compass in hand) or without the compass (plan in hand): nothing happens.
    const noPlan = until('e04');
    expect(hasItem(noPlan, 'compass') && !hasItem(noPlan, 'plan')).toBe(true);
    for (const st of [noPlan, { ...s, inventory: s.inventory.filter((i) => i !== 'compass') }]) {
      for (const [a, b] of [['compass', 'plan'], ['plan', 'compass']] as const) {
        const tried = apply(st, { type: 'combine', a, b });
        expect(tried.state).toEqual(st);
        expect(tried.out).toEqual([]);
      }
    }
    const r = apply(s, { type: 'combine', a: 'compass', b: 'plan' });
    expect(r.state.unlocked).toContain('lavoir');
    expect(r.state.scenes).toEqual(['cut03', 'end1']);
    expect(r.out).toContainEqual(expect.objectContaining({ t: 'chapterDone', chapter: 1 }));
    expect(currentChapter(r.state)).toBe(2);
    // While the scenes are pending nothing else is accepted.
    expect(apply(r.state, { type: 'travel', place: 'lavoir' }).state).toBe(r.state);
  });
  it('the scripted chapter 1 ends with every event E01 to E10', () => {
    const { state } = play(newGame(), CHAPTER1);
    expect(EVENTS.slice(0, 10).every((e) => hasFlag(state, e))).toBe(true);
    expect(state.scenes).toEqual([]);
  });
});

describe('chapter 2', () => {
  const ch2 = () => play(newGame(), CHAPTER1).state;
  const at = (s: GameState, place: GameState['place']) => apply(s, { type: 'travel', place }).state;
  const inMedia: Action[] = [{ type: 'travel', place: 'mediaOut' }, { type: 'exit', hotspot: 'mediaOut.entrance' }];

  it('E11: the brush, dry or wet, reveals the upper line and the reader card (AC-36)', () => {
    let dry = play(ch2(), [{ type: 'travel', place: 'lavoir' }, { type: 'verb', verb: 'take', hotspot: 'lavoir.brush' }]).state;
    const wet = play(dry, [{ type: 'verb', verb: 'take', hotspot: 'lavoir.bucket' }, { type: 'use', item: 'bucket', hotspot: 'lavoir.basin' }, { type: 'combine', a: 'brush', b: 'bucketFull' }]).state;
    expect(hasFlag(wet, 'brush_wet')).toBe(true);
    for (const s of [dry, wet]) {
      const r = apply(s, { type: 'use', item: 'brush', hotspot: 'lavoir.mossStone' });
      expect(solved(r.out)).toEqual(['e11']);
      expect(r.state.clues).toContain('inscTop');
      expect(r.state.inventory).toContain('readerCard');
      expect(r.state.unlocked).toContain('mediaOut');
    }
    dry = apply(dry, { type: 'use', item: 'brush', hotspot: 'lavoir.mossStone' }).state;
    expect(hasItem(dry, 'brush')).toBe(true);
  });
  it('E12: the reader card wakes Archibald and unlocks three places (AC-37)', () => {
    let s = play(until('e11'), inMedia).state;
    const asleep = apply(s, { type: 'verb', verb: 'talk', hotspot: 'mediaIn.archibald' });
    expect(lines(asleep.out)).toEqual(['line.archSnore']);
    expect(asleep.out.some((o) => o.t === 'dialogue')).toBe(false);
    s = apply(s, { type: 'use', item: 'readerCard', hotspot: 'mediaIn.archibald' }).state;
    expect(s.unlocked).toEqual(expect.arrayContaining(['music', 'school', 'church']));
    expect(apply(s, { type: 'verb', verb: 'talk', hotspot: 'mediaIn.archibald' }).out).toContainEqual({ t: 'dialogue', who: 'archibald' });
  });
  it('E13: fires only when the last four keys are sol, mi, do, la, with the score in hand (AC-38)', () => {
    const base = at(until('e12'), 'music');
    const keys = (s: GameState, ks: number[]) => play(s, ks.map((key): Action => ({ type: 'pianoKey', key })));
    expect(hasFlag(keys(base, [4, 2, 0, 5]).state, 'e13')).toBe(false);
    const withScore = apply(base, { type: 'verb', verb: 'take', hotspot: 'music.stand' }).state;
    expect(hasFlag(keys(withScore, [4, 2, 5, 0]).state, 'e13')).toBe(false);
    expect(hasFlag(keys(withScore, [0, 4, 2, 0]).state, 'e13')).toBe(false);
    const ok = keys(withScore, [1, 6, 4, 2, 0, 5]);
    expect(solved(ok.out)).toEqual(['e13']);
    expect(ok.state.clues).toContain('noteNames');
    expect(solved(keys(ok.state, [4, 2, 0, 5]).out)).toEqual([]);
  });
  it('E14: the padlock opens with 5316 only, even without the melody (AC-39)', () => {
    const s = at(until('e12'), 'music');
    const bad = apply(s, { type: 'padlock', code: '6135' });
    expect(bad.state).toBe(s);
    expect(lines(bad.out)).toEqual(['line.padlockWrong']);
    const ok = apply(s, { type: 'padlock', code: '5316' });
    expect(hasFlag(ok.state, 'e13')).toBe(false);
    expect(ok.state.inventory).toEqual(expect.arrayContaining(['note2', 'oil', 'oldKey']));
    expect(apply(ok.state, { type: 'padlock', code: '5316' }).state).toBe(ok.state);
  });
  it('E15: the oil frees the sluice, shows the lower line and Note 1 (AC-40)', () => {
    let s = at(until('e14'), 'lavoir');
    expect(lines(apply(s, { type: 'verb', verb: 'use', hotspot: 'lavoir.sluice' }).out)).toEqual(['line.sluiceStuck']);
    expect(visibleHotspots(s).map((h) => h.id)).not.toContain('lavoir.tube');
    s = apply(s, { type: 'use', item: 'oil', hotspot: 'lavoir.sluice' }).state;
    expect(s.clues).toContain('inscBottom');
    expect(hasItem(s, 'oil')).toBe(false);
    s = apply(s, { type: 'verb', verb: 'take', hotspot: 'lavoir.tube' }).state;
    expect(hasItem(s, 'note1')).toBe(true);
  });
  it('E16: the bucket fills before and after E15; only the wet brush cleans the posters (AC-41)', () => {
    const fill: Action[] = [{ type: 'verb', verb: 'take', hotspot: 'lavoir.bucket' }, { type: 'use', item: 'bucket', hotspot: 'lavoir.basin' }];
    const base = play(ch2(), [{ type: 'travel', place: 'lavoir' }, { type: 'verb', verb: 'take', hotspot: 'lavoir.brush' }, { type: 'use', item: 'brush', hotspot: 'lavoir.mossStone' }]).state;
    expect(hasItem(play(base, fill).state, 'bucketFull')).toBe(true);
    // Same after E15, with the bucket left at the lavoir until then.
    const e15: Action[] = [
      ...inMedia,
      { type: 'use', item: 'readerCard', hotspot: 'mediaIn.archibald' },
      { type: 'travel', place: 'music' },
      { type: 'padlock', code: '5316' },
      { type: 'travel', place: 'lavoir' },
      { type: 'use', item: 'oil', hotspot: 'lavoir.sluice' },
    ];
    let s = play(play(base, e15).state, fill).state;
    expect(hasFlag(s, 'e15')).toBe(true);
    expect(hasItem(s, 'bucketFull')).toBe(true);
    const dry = apply(at(s, 'school'), { type: 'use', item: 'brush', hotspot: 'school.board' });
    expect(lines(dry.out)).toEqual(['line.brushDry']);
    expect(hasFlag(dry.state, 'e16')).toBe(false);
    s = apply(at(s, 'lavoir'), { type: 'combine', a: 'bucketFull', b: 'brush' }).state;
    expect(hasFlag(s, 'brush_wet')).toBe(true);
    expect(s.inventory).toEqual(expect.arrayContaining(['brush', 'bucketFull']));
    const r = apply(at(s, 'school'), { type: 'use', item: 'brush', hotspot: 'school.board' });
    expect(solved(r.out)).toEqual(['e16']);
    expect(r.state.clues).toContain('drawing');
    expect(hasItem(r.state, 'note3')).toBe(true);
  });
  it('E17 and E18: key, pigeon, sliding window of three pulls (AC-42)', () => {
    let s = at(until('e14'), 'church');
    expect(apply(s, { type: 'exit', hotspot: 'church.belfryDoor' }).state.place).toBe('church');
    s = play(s, [{ type: 'use', item: 'oldKey', hotspot: 'church.belfryDoor' }, { type: 'exit', hotspot: 'church.belfryDoor' }]).state;
    expect(s.place).toBe('belfry');
    const pull = (st: GameState, seq: string) => play(st, [...seq].map((rope): Action => ({ type: 'rope', rope: rope as 'l' | 's' | 'm' })));
    expect(visibleHotspots(s).map((h) => h.id)).toContain('belfry.pigeon');
    const one = pull(s, 's').state;
    expect(hasFlag(one, 'pigeon_gone')).toBe(true);
    expect(hasItem(apply(one, { type: 'verb', verb: 'take', hotspot: 'belfry.sill' }).state, 'note4')).toBe(true);
    expect(hasFlag(pull(s, 'slm').state, 'e18')).toBe(false);
    expect(lines(pull(s, 'slm').out)).toContain('line.ropesWrong');
    const ok = pull(s, 'llsm');
    expect(solved(ok.out)).toEqual(['e18']);
    expect(hasItem(ok.state, 'fragmentTower')).toBe(true);
    expect(solved(pull(ok.state, 'lsm').out)).toEqual([]);
  });
  it('E19 and E20: notes, plan and fragment (AC-43)', () => {
    // With fewer than four notes nothing is consumed.
    let s = at(until('e15'), 'lavoir');
    s = apply(s, { type: 'verb', verb: 'take', hotspot: 'lavoir.tube' }).state;
    const few = apply(s, { type: 'combine', a: 'note1', b: 'plan' });
    expect(lines(few.out)).toEqual(['line.notesMissing']);
    expect(few.state.inventory).toEqual(s.inventory);

    s = until('e18');
    s = apply(s, { type: 'verb', verb: 'take', hotspot: 'belfry.sill' }).state;
    // The fragment without the complete plan.
    const noPlan = apply(play(s, inMedia).state, { type: 'use', item: 'fragmentTower', hotspot: 'mediaIn.archibald' });
    expect(lines(noPlan.out)).toEqual(['line.archNeedNotes']);
    expect(noPlan.state.inventory).toContain('fragmentTower');
    s = apply(s, { type: 'combine', a: 'plan', b: 'note3' }).state;
    expect(s.inventory).toContain('planFull');
    expect(s.inventory.some((i) => i.startsWith('note') || i === 'plan')).toBe(false);
    const r = apply(play(s, inMedia).state, { type: 'use', item: 'planFull', hotspot: 'mediaIn.archibald' });
    expect(solved(r.out)).toEqual(['e20']);
    expect(r.state.scenes).toEqual(['cut04', 'end2']);
    expect(r.out).toContainEqual(expect.objectContaining({ t: 'chapterDone', chapter: 2 }));
  });
  it('the complete plan without the fragment is refused and kept (AC-43)', () => {
    // E19 before E18: every note but no fragment. Note 4 needs one rope pull only.
    let s = at(until('e17'), 'church');
    s = play(s, [{ type: 'exit', hotspot: 'church.belfryDoor' }, { type: 'rope', rope: 'm' }, { type: 'verb', verb: 'take', hotspot: 'belfry.sill' }, { type: 'combine', a: 'note4', b: 'plan' }]).state;
    expect(hasItem(s, 'planFull')).toBe(true);
    const r = apply(play(s, inMedia).state, { type: 'use', item: 'planFull', hotspot: 'mediaIn.archibald' });
    expect(lines(r.out)).toEqual(['line.archNeedTower']);
    expect(r.state.inventory).toContain('planFull');
    expect(hasFlag(r.state, 'e20')).toBe(false);
  });
  it('the scripted chapter 2 ends with every event E01 to E20', () => {
    const { state } = play(ch2(), CHAPTER2);
    expect(EVENTS.every((e) => hasFlag(state, e))).toBe(true);
    expect(state.scenes).toEqual([]);
  });
});

describe('dialogues (AC-22, AC-23)', () => {
  it('offers 2 to 4 choices, the closing one included', () => {
    const states = [until('e05'), until('e06'), until('e07'), until('e12'), until('e14'), until('e16'), until('e19'), until('e20')];
    for (const s of states) {
      for (const d of DIALOGUES) {
        const n = topicsOf(s, d.who).length + 1;
        expect(n).toBeGreaterThanOrEqual(2);
        expect(n).toBeLessThanOrEqual(4);
      }
    }
  });
  it('marks a topic as heard, lets it be asked again and adds its clue', () => {
    let s = inCentre();
    const talk = apply(s, { type: 'verb', verb: 'talk', hotspot: 'centre.bernard' });
    expect(talk.out).toContainEqual({ t: 'dialogue', who: 'bernard' });
    const r = apply(s, { type: 'topic', who: 'bernard', topic: 'crate' });
    s = r.state;
    expect(isHeard(s, 'bernard', 'crate')).toBe(true);
    expect(s.clues).toContain('bernardLadder');
    const again = apply(s, { type: 'topic', who: 'bernard', topic: 'crate' });
    expect(lines(again.out)).toEqual(lines(r.out));
    expect(again.state.flags).toEqual(s.flags);
  });
  it('topics follow the flags and a character of another place does not answer', () => {
    const s = inCentre();
    expect(topicsOf(s, 'bernard').map((t) => t.id)).toEqual(['posters', 'crate', 'boss']);
    expect(topicsOf(until('e06'), 'bernard').map((t) => t.id)).toEqual(['ladder', 'boss']);
    expect(apply(s, { type: 'topic', who: 'baker', topic: 'pognon' }).state).toBe(s);
    expect(apply(s, { type: 'topic', who: 'bernard', topic: 'ladder' }).state).toBe(s);
  });
  it('with every character, in every state of the solution: no choice loses a flag, an item or a clue, and every topic stays available (AC-23)', () => {
    const met = new Set<string>();
    let walk = newGame();
    for (const a of SOLUTION) {
      walk = apply(walk, a).state;
      for (const d of DIALOGUES) {
        const h = visibleHotspots(walk).find((x) => x.who === d.who);
        // Only a character who accepts to talk here and now.
        if (!h || !apply(walk, { type: 'verb', verb: 'talk', hotspot: h.id }).out.some((o) => o.t === 'dialogue')) continue;
        const offered = topicsOf(walk, d.who).map((t) => t.id);
        if (offered.length === 0) continue;
        met.add(d.who);
        let s = walk;
        // Every topic, then every topic again in the other order.
        for (const id of [...offered, ...[...offered].reverse()]) {
          const r = apply(s, { type: 'topic', who: d.who, topic: id });
          expect(lines(r.out).length).toBeGreaterThan(0);
          expect(r.state.flags).toEqual(expect.arrayContaining(s.flags));
          expect(r.state.inventory).toEqual(s.inventory);
          expect(r.state.clues).toEqual(expect.arrayContaining(s.clues));
          expect(r.state.unlocked).toEqual(expect.arrayContaining(s.unlocked));
          s = r.state;
          expect(topicsOf(s, d.who).map((t) => t.id)).toEqual(offered);
        }
      }
    }
    expect([...met].sort()).toEqual(DIALOGUES.map((d) => d.who).sort());
  });
  it('no dialogue choice ever removes a flag, an item or a clue', () => {
    let s = inCentre();
    for (const d of DIALOGUES) {
      for (const t of d.topics) {
        const r = apply(s, { type: 'topic', who: d.who, topic: t.id }).state;
        expect(r.flags).toEqual(expect.arrayContaining(s.flags));
        expect(r.inventory).toEqual(s.inventory);
        expect(r.clues).toEqual(expect.arrayContaining(s.clues));
        s = r;
      }
    }
  });
});

describe('notebook goals and tutorial', () => {
  it('lists the open goals of the current chapter and strikes the done ones (AC-26)', () => {
    expect(goalsOf(newGame())).toEqual([{ id: 'door', done: false }]);
    expect(goalsOf(until('e05'))).toEqual([
      { id: 'door', done: true },
      { id: 'mark', done: true },
      { id: 'archives', done: false },
    ]);
    expect(goalsOf(until('e10')).map((g) => g.id)).toEqual(['lavoir']);
    expect(
      goalsOf(until('e12'))
        .filter((g) => !g.done)
        .map((g) => g.id),
    ).toEqual(['inscription', 'notes', 'locker']);
  });
  it('walks the tutorial steps and ends at E05 (AC-21)', () => {
    let s = newGame();
    expect(tutorialStep(s)).toBe('walk');
    s = apply(s, { type: 'moved', pos: { x: 100, y: 130 }, facing: 'left' }).state;
    expect(tutorialStep(s)).toBe('look');
    s = apply(s, { type: 'verb', verb: 'look', hotspot: 'home.sofa' }).state;
    expect(tutorialStep(s)).toBe('take');
    s = play(s, [{ type: 'exit', hotspot: 'home.door' }, { type: 'verb', verb: 'take', hotspot: 'street.envelope' }]).state;
    expect(tutorialStep(s)).toBe('open');
    s = apply(s, { type: 'inspect', item: 'envelope' }).state;
    expect(tutorialStep(s)).toBe('combine');
    expect(tutorialStep(until('e02'))).toBe('use');
    expect(tutorialStep(until('e03'))).toBeNull();
    expect(tutorialStep(until('e05'))).toBeNull();
  });
});

describe('time', () => {
  it('reports play time and time since the previous solved event', () => {
    let s = apply(newGame(), { type: 'tick', ms: 30000 }).state;
    s = play(s, [{ type: 'exit', hotspot: 'home.door' }, { type: 'verb', verb: 'take', hotspot: 'street.envelope' }]).state;
    const first = apply(s, { type: 'inspect', item: 'envelope' });
    expect(first.out).toContainEqual({ t: 'solved', event: 'e01', chapter: 1, playS: 30, sincePrevS: 30 });
    s = apply(first.state, { type: 'tick', ms: 12400 }).state;
    s = play(s, [{ type: 'exit', hotspot: 'street.door' }, { type: 'verb', verb: 'take', hotspot: 'home.coatRack' }, { type: 'verb', verb: 'take', hotspot: 'home.magnet' }]).state;
    expect(apply(s, { type: 'combine', a: 'hanger', b: 'magnet' }).out).toContainEqual({ t: 'solved', event: 'e02', chapter: 1, playS: 42, sincePrevS: 12 });
  });
});
