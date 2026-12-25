import { apply, currentChapter, findRule, goalsOf, hasFlag, hasItem, isHeard, mapPins, mapVisible, newGame, topicsOf, tutorialStep, verbsOf, visibleHotspots } from '../game/core';
import { HOTSPOTS, hotspotOf, PLACES } from '../game/data/places';
import { DECOYS, DECOYS1, DIALOGUES, EVENTS, PINS_AT_E05, PINS_AT_E20, PINS_AT_E34, RULES } from '../game/data/story';
import { ITEMS } from '../content/keys';
import { LEADS, SOLUTION, TUTORIAL } from '../game/solution';
import { Action, EventId, GameState, Hotspot, ItemId, Out } from '../game/types';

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
// The tutorial just finished (E05), then the given leads of the open town, each played whole.
type Lead = keyof typeof LEADS;
const town = () => play(newGame(), TUTORIAL).state;
const after = (...leads: Lead[]) => play(town(), leads.flatMap((l) => LEADS[l])).state;
const travel = (place: GameState['place']): Action => ({ type: 'travel', place });
const exit = (hotspot: string): Action => ({ type: 'exit', hotspot });
const take = (hotspot: string): Action => ({ type: 'verb', verb: 'take', hotspot });
const use = (item: ItemId, hotspot: string): Action => ({ type: 'use', item, hotspot });
const combine = (a: ItemId, b: ItemId): Action => ({ type: 'combine', a, b });
const done: Action = { type: 'sceneDone' };
// A say-only answer: the given line, and neither flags nor inventory change.
function refusedWith(s: GameState, a: Action, line: string) {
  const r = apply(s, a);
  expect(lines(r.out)).toEqual([line]);
  expect([r.state.flags, r.state.inventory]).toEqual([s.flags, s.inventory]);
}
const inCentre = () => play(until('e05'), [{ type: 'travel', place: 'centre' }, { type: 'sceneDone' }]).state;

describe('data', () => {
  it('has 31 places and unique hotspot ids', () => {
    expect(PLACES).toHaveLength(31);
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
  const all = ['street', ...PINS_AT_E05];
  it('hides the map before E05, unlocks six pins at E05, two more at E20 and three more at E34, for good', () => {
    expect(newGame().unlocked).toEqual(['street']);
    expect(until('e04').unlocked).toEqual(['street']);
    expect(mapVisible(until('e04'))).toBe(false);
    expect(mapPins(until('e04'))).toEqual([]);
    expect(mapVisible(until('e05'))).toBe(true);
    const number = (e: EventId) => Number(e.slice(1));
    for (const e of EVENTS.slice(4)) {
      const pins = [...all, ...(number(e) >= 20 ? PINS_AT_E20 : []), ...(number(e) >= 34 ? PINS_AT_E34 : [])];
      expect([e, mapPins(until(e))]).toEqual([e, pins]);
    }
    expect([...PINS_AT_E20, ...PINS_AT_E34]).toEqual(['park', 'bellevue', 'stadium', 'bruyeres', 'xeraco']);
  });
  it('refuses a locked place and travels to every unlocked one', () => {
    const before = until('e04');
    expect(apply(before, travel('lavoir')).state).toBe(before);
    for (const place of PINS_AT_E05) expect(apply(town(), travel(place)).state.place).toBe(place);
    expect(apply(apply(town(), travel('lavoir')).state, travel('street')).state.place).toBe('street');
  });
  it('plays CUT02 at the first entry in the centre only', () => {
    let s = apply(until('e05'), { type: 'travel', place: 'centre' }).state;
    expect(s.scenes).toEqual(['cut02']);
    s = apply(s, { type: 'sceneDone' }).state;
    s = apply(apply(s, { type: 'travel', place: 'street' }).state, { type: 'travel', place: 'centre' }).state;
    expect(s.scenes).toEqual([]);
  });
});

describe('tutorial', () => {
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
    // The hook stays in the inventory: it serves again in the town.
    expect(hasItem(s, 'hook')).toBe(true);
    s = apply(s, { type: 'use', item: 'chestKey', hotspot: 'home.chest' }).state;
    expect(s.inventory).toEqual(expect.arrayContaining(['loupe', 'compass']));
    expect(['e02', 'e03', 'e04'].every((e) => hasFlag(s, e))).toBe(true);
  });
  it('E05: the magnifying glass reveals the stamp, shows the map and unlocks the six other pins (AC-31)', () => {
    const r = apply(until('e04'), { type: 'combine', a: 'photo', b: 'loupe' });
    expect(solved(r.out)).toEqual(['e05']);
    expect(r.out).toContainEqual(expect.objectContaining({ t: 'tutorialDone' }));
    expect(r.state.clues).toContain('stamp');
    expect(r.state.unlocked).toEqual(['street', ...PINS_AT_E05]);
    expect(mapVisible(r.state)).toBe(true);
  });
  it('the scripted tutorial ends with E01 to E05 and nothing else', () => {
    expect(EVENTS.filter((e) => hasFlag(town(), e))).toEqual(['e01', 'e02', 'e03', 'e04', 'e05']);
  });
});

describe('the open town', () => {
  const at = (s: GameState, place: GameState['place']) => apply(s, travel(place)).state;
  const inMedia: Action[] = [travel('mediaOut'), exit('mediaOut.entrance')];
  // In the archives room, the stepladder still in hand.
  const toArchives = LEADS.archives.slice(0, 9);
  const everyNote = (...before: Lead[]) => after(...before, 'key', 'locker', 'sluice', 'posters', 'bells');

  it('E06 and E07: the coin, the chouquettes, the archives door; Bernard refuses the stepladder (AC-32)', () => {
    let s = inCentre();
    const locked = play(s, [exit('centre.mairieDoor'), exit('mairie.archivesDoor')]);
    expect(locked.state.place).toBe('mairie');
    expect(lines(locked.out)).toContain('locked.mairie.archivesDoor');
    refusedWith(s, use('stepladder', 'centre.bernard'), 'line.bernardNoLadder');
    s = apply(s, take('centre.coin')).state;
    expect(hasItem(s, 'coin')).toBe(true);
    const sold = apply(apply(s, exit('centre.bakeryDoor')).state, use('coin', 'bakery.baker'));
    expect(solved(sold.out)).toEqual(['e06']);
    expect(sold.state.inventory).toContain('chouquettes');
    expect(sold.state.inventory).not.toContain('coin');
    const given = play(sold.state, [exit('bakery.door'), exit('centre.mairieDoor'), use('chouquettes', 'mairie.tampon')]);
    expect(solved(given.out)).toEqual(['e07']);
    expect(given.state.inventory).not.toContain('chouquettes');
    expect(visibleHotspots(given.state).map((h) => h.id)).not.toContain('mairie.tampon');
    expect(apply(given.state, exit('mairie.archivesDoor')).state.place).toBe('archives');
  });
  it('E08 and E09: the upper drawers need the stepladder; drawer 21 gives the plan once, drawer 12 the card (AC-33)', () => {
    let s = play(town(), toArchives).state;
    expect(s.place).toBe('archives');
    for (let n = 1; n <= 24; n++) {
      if (n === 12) continue;
      const r = apply(s, { type: 'drawer', n });
      expect(r.state).toBe(s);
      expect([n, lines(r.out)]).toEqual([n, [n > 12 ? 'line.drawerTooHigh' : `line.drawerEmpty.${n % 4}`]]);
    }
    // Drawer 12 is within reach without the stepladder.
    const card = apply(s, { type: 'drawer', n: 12 }).state;
    expect(card.clues).toContain('archCard');
    expect(hasItem(card, 'plan')).toBe(false);
    const ladder = apply(s, use('stepladder', 'archives.cabinet'));
    expect(solved(ladder.out)).toEqual(['e08']);
    s = ladder.state;
    expect(hasItem(s, 'stepladder')).toBe(false);
    for (let n = 1; n <= 24; n++) {
      if (n === 12 || n === 21) continue;
      const r = apply(s, { type: 'drawer', n });
      expect(r.state).toBe(s);
      expect(lines(r.out)).toEqual([`line.drawerEmpty.${n % 4}`]);
    }
    expect(apply(s, { type: 'drawer', n: 12 }).state.clues).toContain('archCard');
    const plan = apply(s, { type: 'drawer', n: 21 });
    expect(solved(plan.out)).toEqual(['e09']);
    s = plan.state;
    expect(hasItem(s, 'plan')).toBe(true);
    const again = apply(s, { type: 'drawer', n: 21 });
    expect(again.state.inventory).toEqual(s.inventory);
    expect(solved(again.out)).toEqual([]);
    expect(apply(s, { type: 'drawer', n: 25 }).state).toBe(s);
  });
  it('E10: the compass on the plan orients it and plays CUT03, without any chapter end (AC-34)', () => {
    const s = play(town(), LEADS.archives.slice(0, 13)).state;
    expect(hasItem(s, 'plan') && !hasFlag(s, 'e10')).toBe(true);
    // Without the plan (compass in hand) or without the compass (plan in hand): nothing happens.
    const noPlan = until('e04');
    expect(hasItem(noPlan, 'compass') && !hasItem(noPlan, 'plan')).toBe(true);
    for (const st of [noPlan, { ...s, inventory: s.inventory.filter((i) => i !== 'compass') }]) {
      for (const [a, b] of [
        ['compass', 'plan'],
        ['plan', 'compass'],
      ] as const) {
        const tried = apply(st, { type: 'combine', a, b });
        expect(tried.state).toEqual(st);
        expect(tried.out).toEqual([]);
      }
    }
    const r = apply(s, combine('compass', 'plan'));
    expect(solved(r.out)).toEqual(['e10']);
    expect(r.state.clues).toContain('planOriented');
    expect(r.state.scenes).toEqual(['cut03']);
    expect(r.out.some((o) => o.t === 'chapterDone')).toBe(false);
    expect(currentChapter(r.state)).toBe(1);
    expect(r.state.unlocked).toEqual(s.unlocked);
    expect(r.state.inventory).toEqual(s.inventory);
    // While the scene is pending nothing else is accepted.
    expect(apply(r.state, travel('lavoir')).state).toBe(r.state);
    const seen = apply(r.state, done).state;
    refusedWith(seen, combine('compass', 'plan'), 'line.planKnown');
  });
  it('E11: the brush, dry, wet or soapy, reveals the upper line and the reader card (AC-36)', () => {
    const dry = play(town(), [travel('lavoir'), take('lavoir.brush')]).state;
    const wet = play(town(), [travel('school'), take('school.bucket'), travel('lavoir'), take('lavoir.brush'), use('bucket', 'lavoir.basin'), combine('brush', 'bucketFull')]).state;
    const soapy = at(play(town(), LEADS.posters.slice(0, 8)).state, 'lavoir');
    expect([hasFlag(dry, 'brush_wet'), hasFlag(wet, 'brush_wet'), hasFlag(soapy, 'brush_soapy')]).toEqual([false, true, true]);
    for (const s of [dry, wet, soapy]) {
      const r = apply(s, use('brush', 'lavoir.mossStone'));
      expect(solved(r.out)).toEqual(['e11']);
      expect(r.state.clues).toContain('inscTop');
      expect(r.state.inventory).toContain('readerCard');
      expect(hasItem(r.state, 'brush')).toBe(true);
    }
  });
  it('E12: Archibald snores until the reader card wakes him; the four sheets do not wait for him (AC-37)', () => {
    let s = play(town(), LEADS.stone.slice(0, 5)).state;
    expect([s.place, hasItem(s, 'readerCard')]).toEqual(['mediaIn', true]);
    const asleep = apply(s, { type: 'verb', verb: 'talk', hotspot: 'mediaIn.archibald' });
    expect(lines(asleep.out)).toEqual(['line.archSnore']);
    expect(asleep.out.some((o) => o.t === 'dialogue')).toBe(false);
    refusedWith(play(everyNote('archives'), inMedia).state, use('plan', 'mediaIn.archibald'), 'line.archSnore');
    const r = apply(s, use('readerCard', 'mediaIn.archibald'));
    expect(solved(r.out)).toEqual(['e12']);
    s = r.state;
    expect(s.clues).toContain('fourPlaces');
    expect(hasItem(s, 'readerCard')).toBe(false);
    expect(apply(s, { type: 'verb', verb: 'talk', hotspot: 'mediaIn.archibald' }).out).toContainEqual({ t: 'dialogue', who: 'archibald' });
    // Before E12 (and before E11): every note and the fragment.
    const early = everyNote();
    expect([hasFlag(early, 'e11'), hasFlag(early, 'e12')]).toEqual([false, false]);
    expect(early.inventory).toEqual(expect.arrayContaining(['note1', 'note2', 'note3', 'note4', 'fragmentTower']));
  });
  it('E13: the two halves make the score; the melody counts with the whole score only (AC-38)', () => {
    const keys = (s: GameState, ks: number[]) => play(s, ks.map((key): Action => ({ type: 'pianoKey', key })));
    const none = at(town(), 'music');
    const half = apply(none, take('music.stand')).state;
    expect(half.inventory).toContain('scoreA');
    for (const s of [none, half]) {
      const r = keys(s, [4, 2, 0, 5]);
      expect(solved(r.out)).toEqual([]);
      expect([r.state.flags, r.state.inventory, r.state.clues]).toEqual([s.flags, s.inventory, s.clues]);
    }
    const withScore = play(town(), LEADS.locker.slice(0, 6)).state;
    expect(withScore.inventory).toContain('score');
    expect(withScore.inventory.some((i) => i === 'scoreA' || i === 'scoreB')).toBe(false);
    expect(hasFlag(keys(withScore, [4, 2, 5, 0]).state, 'e13')).toBe(false);
    expect(hasFlag(keys(withScore, [0, 4, 2, 0]).state, 'e13')).toBe(false);
    expect(hasFlag(keys(withScore, [5, 0, 2, 4]).state, 'e13')).toBe(false);
    const ok = keys(withScore, [1, 6, 4, 2, 0, 5]);
    expect(solved(ok.out)).toEqual(['e13']);
    expect(ok.state.clues).toContain('noteNames');
    expect(solved(keys(ok.state, [4, 2, 0, 5]).out)).toEqual([]);
  });
  it('E14: the padlock opens with 5316 only, as soon as the music school is open, and gives Note 2 (AC-39)', () => {
    const s = at(town(), 'music');
    const bad = apply(s, { type: 'padlock', code: '6135' });
    expect(bad.state).toBe(s);
    expect(lines(bad.out)).toEqual(['line.padlockWrong']);
    const ok = apply(s, { type: 'padlock', code: '5316' });
    expect(solved(ok.out)).toEqual(['e14']);
    expect(hasFlag(ok.state, 'e13')).toBe(false);
    expect(ok.state.inventory).toEqual([...s.inventory, 'note2']);
    expect(apply(ok.state, { type: 'padlock', code: '5316' }).state).toBe(ok.state);
  });
  it('E15: the filled oil can frees the sluice, shows the lower line and Note 1 (AC-40)', () => {
    let s = play(town(), [travel('music'), take('music.oil'), travel('lavoir'), take('lavoir.oilCan')]).state;
    expect(s.inventory).toEqual(expect.arrayContaining(['valveOil', 'oilCan']));
    refusedWith(s, { type: 'verb', verb: 'use', hotspot: 'lavoir.sluice' }, 'line.sluiceStuck');
    refusedWith(s, use('valveOil', 'lavoir.sluice'), 'line.oilBottleAlone');
    refusedWith(s, use('oilCan', 'lavoir.sluice'), 'line.oilCanEmpty');
    expect(visibleHotspots(s).map((h) => h.id)).not.toContain('lavoir.tube');
    s = apply(s, combine('valveOil', 'oilCan')).state;
    expect(s.inventory).toContain('oilCanFull');
    expect(s.inventory.some((i) => i === 'valveOil' || i === 'oilCan')).toBe(false);
    const r = apply(s, use('oilCanFull', 'lavoir.sluice'));
    expect(solved(r.out)).toEqual(['e15']);
    s = r.state;
    expect(s.clues).toContain('inscBottom');
    expect(hasItem(s, 'oilCanFull')).toBe(false);
    s = apply(s, take('lavoir.tube')).state;
    expect(hasItem(s, 'note1')).toBe(true);
  });
  it('E16: water from the basin or the fountain, soap, soapy brush on the posters (AC-41)', () => {
    const bucket = play(town(), [travel('school'), take('school.bucket')]).state;
    expect(play(bucket, [travel('centre'), done, use('bucket', 'centre.fountain')]).state.inventory).toContain('bucketFull');
    let s = play(bucket, [travel('lavoir'), take('lavoir.brush'), take('lavoir.soap')]).state;
    refusedWith(s, combine('bucket', 'soap'), 'line.bucketEmpty');
    refusedWith(s, combine('soap', 'brush'), 'line.soapDry');
    s = apply(s, use('bucket', 'lavoir.basin')).state;
    expect(s.inventory).toContain('bucketFull');
    expect(s.inventory).not.toContain('bucket');
    refusedWith(at(s, 'school'), use('brush', 'school.board'), 'line.brushDry');
    const wet = apply(s, combine('bucketFull', 'brush')).state;
    expect(hasFlag(wet, 'brush_wet')).toBe(true);
    refusedWith(at(wet, 'school'), use('brush', 'school.board'), 'line.brushWetOnly');
    for (const from of [s, wet]) {
      let st = apply(from, combine('soap', 'bucketFull')).state;
      expect(st.inventory).toContain('bucketSoapy');
      expect(st.inventory.some((i) => i === 'soap' || i === 'bucketFull')).toBe(false);
      st = apply(st, combine('brush', 'bucketSoapy')).state;
      expect(hasFlag(st, 'brush_soapy')).toBe(true);
      // Same brush, and the bucket of soapy water is kept.
      expect(st.inventory).toEqual(expect.arrayContaining(['brush', 'bucketSoapy']));
      const r = apply(at(st, 'school'), use('brush', 'school.board'));
      expect(solved(r.out)).toEqual(['e16']);
      expect(r.state.clues).toContain('drawing');
      expect(hasItem(r.state, 'note3')).toBe(true);
    }
  });
  it('E17 and E18: magnet line, old key, pigeon, sliding window of three pulls (AC-42)', () => {
    let s = play(town(), [travel('centre'), done, exit('centre.bakeryDoor'), take('bakery.string'), exit('bakery.door')]).state;
    refusedWith(s, use('hook', 'centre.fountain'), 'line.hookTooShort');
    refusedWith(s, use('string', 'centre.fountain'), 'line.stringAlone');
    s = apply(s, combine('string', 'hook')).state;
    expect(s.inventory).toContain('magnetLine');
    expect(s.inventory.some((i) => i === 'hook' || i === 'string')).toBe(false);
    const fished = apply(s, use('magnetLine', 'centre.fountain'));
    expect(solved(fished.out)).toEqual(['e17']);
    s = fished.state;
    expect(hasItem(s, 'oldKey')).toBe(true);
    expect(hasItem(s, 'magnetLine')).toBe(false);
    s = at(s, 'church');
    expect(apply(s, exit('church.belfryDoor')).state.place).toBe('church');
    s = apply(s, use('oldKey', 'church.belfryDoor')).state;
    expect(hasItem(s, 'oldKey')).toBe(false);
    s = apply(s, exit('church.belfryDoor')).state;
    expect(s.place).toBe('belfry');
    const pull = (st: GameState, seq: string) => play(st, [...seq].map((rope): Action => ({ type: 'rope', rope: rope as 'l' | 's' | 'm' })));
    expect(visibleHotspots(s).map((h) => h.id)).toContain('belfry.pigeon');
    const one = pull(s, 's').state;
    expect(hasFlag(one, 'pigeon_gone')).toBe(true);
    expect(hasItem(apply(one, take('belfry.sill')).state, 'note4')).toBe(true);
    expect(hasFlag(pull(s, 'slm').state, 'e18')).toBe(false);
    expect(lines(pull(s, 'slm').out)).toContain('line.ropesWrong');
    const ok = pull(s, 'llsm');
    expect(solved(ok.out)).toEqual(['e18']);
    expect(hasItem(ok.state, 'fragmentTower')).toBe(true);
    expect(solved(pull(ok.state, 'lsm').out)).toEqual([]);
    expect(pull(ok.state, 'lsm').state.inventory.filter((i) => i === 'fragmentTower')).toHaveLength(1);
  });
  it('E19: fewer than four notes, or a plan not oriented, consume nothing (AC-43)', () => {
    const few = after('archives', 'sluice');
    expect(few.inventory).toEqual(expect.arrayContaining(['note1', 'plan']));
    refusedWith(few, combine('note1', 'plan'), 'line.notesMissing');
    // The four notes and the plan, the compass not used yet.
    const blind = play(play(town(), LEADS.archives.slice(0, 13)).state, (['key', 'locker', 'sluice', 'posters', 'bells'] as const).flatMap((l) => LEADS[l])).state;
    expect(hasFlag(blind, 'e10')).toBe(false);
    for (const n of ['note1', 'note2', 'note3', 'note4'] as const) refusedWith(blind, combine(n, 'plan'), 'line.planNotOriented');
    const r = play(blind, [combine('compass', 'plan'), done, combine('plan', 'note2')]);
    expect(solved(r.out)).toEqual(['e10', 'e19']);
    expect(r.state.inventory).toContain('planFull');
  });
  it('E19 and E20: notes, plan and fragment (AC-43)', () => {
    let s = everyNote('archives', 'stone');
    // The fragment without the complete plan.
    const noPlan = apply(play(s, inMedia).state, use('fragmentTower', 'mediaIn.archibald'));
    expect(lines(noPlan.out)).toEqual(['line.archNeedNotes']);
    expect(noPlan.state.inventory).toEqual(s.inventory);
    s = apply(s, combine('plan', 'note3')).state;
    expect(s.inventory).toContain('planFull');
    expect(s.inventory.some((i) => i.startsWith('note') || i === 'plan')).toBe(false);
    const r = apply(play(s, inMedia).state, use('planFull', 'mediaIn.archibald'));
    expect(solved(r.out)).toEqual(['e20']);
    expect(r.state.scenes).toEqual(['cut04', 'end1']);
    expect(r.out.filter((o) => o.t === 'chapterDone')).toEqual([expect.objectContaining({ chapter: 1 })]);
  });
  it('the complete plan without the fragment is refused and kept (AC-43)', () => {
    // E19 before E18: every note but no fragment. Note 4 needs one rope pull only.
    let s = at(after('archives', 'stone', 'key', 'locker', 'sluice', 'posters'), 'church');
    s = play(s, [exit('church.belfryDoor'), { type: 'rope', rope: 'm' }, take('belfry.sill'), combine('note4', 'plan')]).state;
    expect(hasItem(s, 'planFull')).toBe(true);
    const r = apply(play(s, inMedia).state, use('planFull', 'mediaIn.archibald'));
    expect(lines(r.out)).toEqual(['line.archNeedTower']);
    expect(r.state.inventory).toContain('planFull');
    expect(hasFlag(r.state, 'e20')).toBe(false);
  });
  it('the scripted solution ends with every event E01 to E55, and every action of it does something', () => {
    let s = newGame();
    for (const a of SOLUTION) {
      const r = apply(s, a);
      expect([a, r.state !== s || r.out.length > 0]).toEqual([a, true]);
      s = r.state;
    }
    expect(EVENTS.every((e) => hasFlag(s, e))).toBe(true);
    expect(s.scenes).toEqual([]);
  });
});

describe('decoys and abundance (AC-56, AC-57)', () => {
  const decoySpots = HOTSPOTS.filter((h) => h.take && DECOYS1.includes(h.take));
  const uses = (item: ItemId) =>
    RULES.filter(
      (r) =>
        ('use' in r.on && r.on.use === item) ||
        ('combine' in r.on && r.on.combine.includes(item)) ||
        ('inspect' in r.on && r.on.inspect === item) ||
        (r.if?.has ?? []).includes(item),
    );
  // Holding every decoy.
  function withDecoys(): GameState {
    let s = town();
    for (const h of decoySpots) s = apply({ ...s, place: h.place }, take(h.id)).state;
    return apply({ ...s, place: 'street' }, { type: 'verb', verb: 'use', hotspot: 'street.mailbox' }).state;
  }
  it('there are six decoys in chapter 1, each one can be picked up', () => {
    expect([...DECOYS1].sort()).toEqual(['baguette', 'flowerpot', 'flyer', 'fork', 'inkpad', 'pawn']);
    expect(decoySpots.map((h) => h.take).sort()).toEqual(['baguette', 'flowerpot', 'fork', 'inkpad', 'pawn']);
    expect(withDecoys().inventory).toEqual(expect.arrayContaining([...DECOYS1]));
    // The flyer comes once.
    const again = apply({ ...withDecoys(), place: 'street' }, { type: 'verb', verb: 'use', hotspot: 'street.mailbox' });
    expect(again.state.inventory.filter((i) => i === 'flyer')).toHaveLength(1);
  });
  it.each([...DECOYS1])('%s has a look line and one dedicated gag, and no rule changes the state with it', (item) => {
    const s = withDecoys();
    const look = apply(s, { type: 'inspect', item });
    expect(lines(look.out)).toEqual([`item.${item}.look`]);
    const rules = uses(item);
    expect(rules).toHaveLength(1);
    const rule = rules[0];
    expect(rule.do.every((fx) => 'say' in fx)).toBe(true);
    if (!('use' in rule.on)) throw new Error('a gag is a use on a hotspot');
    const there = { ...s, place: H(rule.on.on).place };
    expect(findRule(there, rule.on)).toBe(rule);
    refusedWith(there, use(item, rule.on.on), `line.gag.${item}`);
  });
  it('the scripted solution never holds a decoy', () => {
    let s = newGame();
    for (const a of SOLUTION) {
      s = apply(s, a).state;
      expect(s.inventory.filter((i) => DECOYS.includes(i))).toEqual([]);
    }
  });
  it('at least 30 items, at least 20 hotspots that give one, at least 5 open goals right after E05', () => {
    expect(new Set(ITEMS).size).toBeGreaterThanOrEqual(30);
    expect(HOTSPOTS.filter((h) => h.take).length).toBeGreaterThanOrEqual(20);
    const open = goalsOf(town()).filter((g) => !g.done);
    expect(open.length).toBeGreaterThanOrEqual(5);
    expect(open.map((g) => g.id)).toEqual(['archives', 'plan', 'stones', 'posters', 'belfry']);
  });
});

describe('dialogues (AC-22, AC-23)', () => {
  it('offers 2 to 4 choices, the closing one included', () => {
    const states = EVENTS.slice(4).map(until);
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
    s = apply(s, exit('centre.bakeryDoor')).state;
    const r = apply(s, { type: 'topic', who: 'baker', topic: 'chouquettes' });
    s = r.state;
    expect(isHeard(s, 'baker', 'chouquettes')).toBe(true);
    expect(s.clues).toContain('bakerCoin');
    const again = apply(s, { type: 'topic', who: 'baker', topic: 'chouquettes' });
    expect(lines(again.out)).toEqual(lines(r.out));
    expect(again.state.flags).toEqual(s.flags);
  });
  it('topics follow the flags and a character of another place does not answer', () => {
    const s = inCentre();
    expect(topicsOf(s, 'bernard').map((t) => t.id)).toEqual(['posters', 'crate', 'boss']);
    expect(topicsOf(s, 'baker').map((t) => t.id)).toEqual(['chouquettes', 'string', 'pognon']);
    expect(topicsOf(until('e06'), 'baker').map((t) => t.id)).toEqual(['thanks', 'string', 'pognon']);
    expect(topicsOf(until('e12'), 'archibald').map((t) => t.id)).toEqual(['notes', 'lake', 'music']);
    expect(topicsOf(until('e19'), 'archibald').map((t) => t.id)).toEqual(['lake']);
    expect(topicsOf(until('e20'), 'archibald').map((t) => t.id)).toEqual(['lake', 'second', 'keepers']);
    expect(topicsOf(until('e34'), 'archibald').map((t) => t.id)).toEqual(['lake', 'third', 'keepers']);
    expect(topicsOf(until('e45'), 'archibald').map((t) => t.id)).toEqual(['lake', 'keepers', 'gallery']);
    expect(topicsOf(until('e51'), 'archibald').map((t) => t.id)).toEqual(['lake']);
    expect(apply(s, { type: 'topic', who: 'baker', topic: 'pognon' }).state).toBe(s);
    expect(apply(s, { type: 'topic', who: 'bernard', topic: 'ladder' }).state).toBe(s);
  });
  it('with every character, in every state of the solution: no choice loses a flag, an item or a clue, and every clue topic stays available (AC-23)', () => {
    // A topic that hands an object over or signs the petition is an action: it is offered until it is done.
    // The coffee topic sends Monsieur Niveau away for good (AC-64).
    const ONE_SHOT = ['pole', 'thermos', 'sign', 'coffee', 'seeds', 'ball', 'fuse', 'padlock'];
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
          if (!visibleHotspots(s).some((x) => x.who === d.who)) break;
          if (ONE_SHOT.includes(id) && !topicsOf(s, d.who).some((t) => t.id === id)) continue;
          const r = apply(s, { type: 'topic', who: d.who, topic: id });
          expect([d.who, id, lines(r.out).length > 0]).toEqual([d.who, id, true]);
          expect(r.state.flags).toEqual(expect.arrayContaining(s.flags));
          expect(r.state.inventory).toEqual(expect.arrayContaining(s.inventory));
          if (!ONE_SHOT.includes(id)) expect(r.state.inventory).toEqual(s.inventory);
          expect(r.state.clues).toEqual(expect.arrayContaining(s.clues));
          expect(r.state.unlocked).toEqual(expect.arrayContaining(s.unlocked));
          s = r.state;
          expect(topicsOf(s, d.who).map((t) => t.id)).toEqual(expect.arrayContaining(offered.filter((t) => !ONE_SHOT.includes(t))));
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
  it('lists the goals reached, several open at once, and strikes the done ones (AC-26)', () => {
    const open = (s: GameState) =>
      goalsOf(s)
        .filter((g) => !g.done)
        .map((g) => g.id);
    expect(goalsOf(newGame())).toEqual([{ id: 'door', done: false }]);
    expect(goalsOf(town())).toEqual([
      { id: 'door', done: true },
      { id: 'mark', done: true },
      { id: 'archives', done: false },
      { id: 'plan', done: false },
      { id: 'stones', done: false },
      { id: 'posters', done: false },
      { id: 'belfry', done: false },
    ]);
    expect(open(after('archives'))).toEqual(['stones', 'posters', 'belfry']);
    expect(open(after('stone'))).toEqual(['archives', 'plan', 'posters', 'belfry', 'inscription', 'notes', 'locker']);
    expect(open(after('archives', 'stone', 'key', 'locker', 'sluice', 'posters', 'bells'))).toEqual(['notes']);
    expect(open(until('e19'))).toEqual(['report']);
    // The end of a chapter opens the objectives of the next one.
    expect(open(until('e20'))).toEqual(['gerard', 'zoe', 'kiosk', 'island']);
    expect(open(until('e34'))).toEqual(['sender', 'power', 'third']);
    expect(open(until('e45'))).toEqual(['light', 'enter']);
    expect(open(until('e51'))).toEqual(['petition', 'stop']);
    expect(goalsOf(until('e55')).every((g) => g.done)).toBe(true);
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
