// One complete solution of the act, as engine actions. Used by the tests and to generate the Maestro
// walkthrough, so that the scripted player and the engine can never drift apart.
import { apply, newGame } from './core';
import { Action, ItemId, PlaceId, RopeId } from './types';

const exit = (hotspot: string): Action => ({ type: 'exit', hotspot });
const take = (hotspot: string): Action => ({ type: 'verb', verb: 'take', hotspot });
const give = (item: ItemId, hotspot: string): Action => ({ type: 'use', item, hotspot });
const open = (hotspot: string): Action => ({ type: 'verb', verb: 'use', hotspot });
const combine = (a: ItemId, b: ItemId): Action => ({ type: 'combine', a, b });
const travel = (place: PlaceId): Action => ({ type: 'travel', place });
const key = (k: number): Action => ({ type: 'pianoKey', key: k });
const rope = (r: RopeId): Action => ({ type: 'rope', rope: r });
const done: Action = { type: 'sceneDone' };

// The tutorial at Nico's, up to the map (E01 to E05).
export const TUTORIAL: readonly Action[] = [
  exit('home.door'),
  take('street.envelope'),
  { type: 'inspect', item: 'envelope' },
  take('street.stepladder'),
  exit('street.door'),
  take('home.coatRack'),
  take('home.magnet'),
  combine('hanger', 'magnet'),
  give('hook', 'home.wardrobe'),
  give('chestKey', 'home.chest'),
  combine('loupe', 'photo'),
];

// The leads of the open town (PRD "Puzzle chain"). Each one is complete on its own; the order between them is free.
export const LEADS: Readonly<Record<'archives' | 'stone' | 'key' | 'locker' | 'sluice' | 'posters' | 'bells', readonly Action[]>> = {
  // E06 to E10: the coin, the chouquettes, the stepladder, drawer 21, the compass.
  archives: [
    travel('centre'),
    done, // CUT02 (first visit only; ignored otherwise)
    take('centre.coin'),
    exit('centre.bakeryDoor'),
    give('coin', 'bakery.baker'),
    exit('bakery.door'),
    exit('centre.mairieDoor'),
    give('chouquettes', 'mairie.tampon'),
    exit('mairie.archivesDoor'),
    give('stepladder', 'archives.cabinet'),
    open('archives.cabinet'),
    { type: 'drawer', n: 12 },
    { type: 'drawer', n: 21 },
    combine('compass', 'plan'),
    done, // CUT03
  ],
  // E11 and E12: the mossy stone, the reader card, Archibald.
  stone: [travel('lavoir'), take('lavoir.brush'), give('brush', 'lavoir.mossStone'), travel('mediaOut'), exit('mediaOut.entrance'), give('readerCard', 'mediaIn.archibald')],
  // E17: the string, the magnet line, the key of the fountain, the belfry door.
  key: [
    travel('centre'),
    done,
    exit('centre.bakeryDoor'),
    take('bakery.string'),
    exit('bakery.door'),
    combine('hook', 'string'),
    give('magnetLine', 'centre.fountain'),
    travel('church'),
    give('oldKey', 'church.belfryDoor'),
  ],
  // E13 and E14: the two halves of the score, the melody, the padlock.
  locker: [
    travel('mediaOut'),
    exit('mediaOut.entrance'),
    take('mediaIn.table'),
    travel('music'),
    take('music.stand'),
    combine('scoreA', 'scoreB'),
    open('music.piano'),
    key(4),
    key(2),
    key(0),
    key(5),
    open('music.lockers'),
    { type: 'padlock', code: '5316' },
  ],
  // E15: the oil can, the valve oil, the sluice, Note 1.
  sluice: [travel('music'), take('music.oil'), travel('lavoir'), take('lavoir.oilCan'), combine('oilCan', 'valveOil'), give('oilCanFull', 'lavoir.sluice'), take('lavoir.tube')],
  // E16: the bucket, the water, the soap, the brush, the posters.
  posters: [
    travel('school'),
    take('school.bucket'),
    travel('lavoir'),
    take('lavoir.brush'),
    take('lavoir.soap'),
    give('bucket', 'lavoir.basin'),
    combine('bucketFull', 'soap'),
    combine('bucketSoapy', 'brush'),
    travel('school'),
    give('brush', 'school.board'),
  ],
  // E18: the bells and Note 4 (after the key).
  bells: [travel('church'), exit('church.belfryDoor'), open('belfry.ropes'), rope('l'), rope('s'), rope('m'), take('belfry.sill')],
};

// E19 and E20: the notes on the plan, then Archibald.
export const ENDING: readonly Action[] = [
  combine('note1', 'plan'),
  travel('mediaOut'),
  exit('mediaOut.entrance'),
  give('planFull', 'mediaIn.archibald'),
  done, // CUT04
  done, // end screen
];

export const LEAD_ORDER = ['archives', 'stone', 'key', 'locker', 'sluice', 'posters', 'bells'] as const;
// Plays the actions from `start` and keeps only those that do something: a lead written to stand on its own may
// travel to the place the player is already in, or wait for a cutscene that was already seen.
export function compact(actions: readonly Action[], start = newGame()): Action[] {
  let state = start;
  return actions.filter((a) => {
    const useful = a.type === 'sceneDone' ? state.scenes.length > 0 : apply(state, a).state !== state || apply(state, a).out.length > 0;
    state = apply(state, a).state;
    return useful;
  });
}

export const SOLUTION: readonly Action[] = compact([...TUTORIAL, ...LEAD_ORDER.flatMap((lead) => LEADS[lead]), ...ENDING]);
