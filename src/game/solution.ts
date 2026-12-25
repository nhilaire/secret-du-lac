// One complete solution of the game, chapter by chapter, as engine actions. Used by the tests and to generate the Maestro
// walkthrough, so that the scripted player and the engine can never drift apart.
import { apply, newGame } from './core';
import { BELTS, CHIME, VALVES } from './data/story';
import { Action, CharacterId, ItemId, PlaceId, RopeId, TrayPiece } from './types';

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

// Chapter 1 alone (version 0.1.0).
export const ACT1: readonly Action[] = compact([...TUTORIAL, ...LEAD_ORDER.flatMap((lead) => LEADS[lead]), ...ENDING]);

const ask = (who: CharacterId, topic: string): Action => ({ type: 'topic', who, topic });
const move = (from: string, to: string): Action => ({ type: 'chessMove', from, to });
const place = (piece: TrayPiece, square: string): Action => ({ type: 'chessPlace', piece, square });
const press = (square: string): Action => ({ type: 'stone', square });
const times = (n: number, a: Action): Action[] => Array.from({ length: n }, () => a);
const toChess: readonly Action[] = [travel('park'), done, exit('park.pathChess')];
const toLake: readonly Action[] = [travel('park'), done, exit('park.pathLake')];

// Chapter 2 (E21 to E34). Each lead is written to stand on its own; `needs` in LEADS2_NEEDS says what it waits for.
export const LEADS2: Readonly<Record<'queen' | 'niveau' | 'cheat' | 'keys' | 'pontoon' | 'photo' | 'table' | 'island', readonly Action[]>> = {
  // E21 to E23: the seeds, the duck, the queen, the two mates in one.
  queen: [
    ...toChess,
    ask('gerard', 'birds'),
    travel('centre'),
    done,
    exit('centre.bakeryDoor'),
    ask('baker', 'seeds'),
    ...toLake,
    give('seeds', 'lake.duck'),
    take('lake.nest'),
    ...toChess,
    give('queen', 'chess.gerard'),
    open('chess.table'),
    move('h5', 'f7'),
    move('h5', 'h7'), move('d3', 'h3'),
  ],
  // E24 and E25: the pebble, the report, the camera.
  niveau: [travel('lavoir'), take('lavoir.slate'), ...toLake, give('pebble', 'lake.tripod'), take('lake.case'), give('report', 'lake.zoe')],
  // E26 to E28: the photo of the honest position, then the mate in two.
  cheat: [...toChess, give('camera', 'chess.table'), give('snapshot', 'chess.gerard'), open('chess.table'), move('d3', 'd8'), move('d2', 'g5'), move('g5', 'd8')],
  // E29: the pole, the ribbon, the rake, the keys.
  keys: [
    travel('school'),
    ask('balai', 'pole'),
    travel('church'),
    take('church.rake'),
    travel('centre'),
    done,
    exit('centre.mairieDoor'),
    take('mairie.ribbon'),
    travel('bellevue'),
    combine('rake', 'ribbon'),
    combine('rakeRibbon', 'pole'),
    give('longRake', 'bellevue.lamp'),
    travel('park'),
    done, // CUT05 (first visit only; ignored otherwise)
    give('kioskKeys', 'park.loulou'),
  ],
  // E30: the coffee of Monsieur Niveau.
  pontoon: [...toLake, ask('niveau', 'coffee')],
  // E31: the three pieces of the old photo.
  photo: [travel('centre'), done, exit('centre.mairieDoor'), exit('mairie.archivesDoor'), take('archives.tornPhoto'), travel('bellevue'), give('longRake', 'bellevue.hut'), combine('piece1', 'piece2'), combine('photoPartial', 'piece3')],
  // E32: the four pieces on the board.
  table: [...toChess, open('chess.table'), place('R', 'h1'), place('N', 'f3'), place('B', 'c4'), place('Q', 'd8')],
  // E33 and E34: the brass pawn, the knight's path.
  island: [...toLake, exit('lake.boat'), give('brassPawn', 'island.stone'), press('b3'), press('d4'), press('b5'), press('c3'), done, done],
};
export const LEAD_ORDER2 = ['queen', 'niveau', 'cheat', 'keys', 'pontoon', 'photo', 'table', 'island'] as const;

// Chapter 3 (E35 to E45).
export const LEADS3: Readonly<Record<'tea' | 'power' | 'cup' | 'belts' | 'clock' | 'briefcase', readonly Action[]>> = {
  // E35: the thermos, the hot water, the lime blossom.
  tea: [
    ...toChess,
    ask('gerard', 'thermos'),
    exit('chess.path'),
    give('thermos', 'park.kiosk'),
    travel('bellevue'),
    take('bellevue.lime'),
    combine('thermosHot', 'limeBlossom'),
    travel('stadium'),
    give('tea', 'stadium.bernard'),
  ],
  // E36 and E37: the whistle, the fuse, the scoreboard.
  power: [
    travel('street'),
    exit('street.door'),
    take('home.colander'),
    travel('stadium'),
    give('colander', 'stadium.sandpit'),
    exit('stadium.gymDoor'),
    give('whistle', 'gym.sifflet'),
    give('elecKey', 'gym.elecCabinet'),
    travel('music'),
    ask('bemol', 'fuse'),
    travel('stadium'),
    give('fuse', 'stadium.box'),
  ],
  // E38 and E39: the hoop, the trophy cabinet, the cup.
  cup: [travel('school'), ask('balai', 'ball'), travel('stadium'), exit('stadium.gymDoor'), give('ball', 'gym.markSquare'), give('trophyKey', 'gym.trophies'), give('brush', 'gym.trophies')],
  // E40: the belts.
  belts: [travel('stadium'), exit('stadium.dojoDoor'), open('dojo.rack'), ...BELTS.map((id): Action => ({ type: 'seq', id }))],
  // E41 and E42: the register, the minute hand, twenty to four.
  clock: [
    travel('xeraco'),
    give('camera', 'xeraco.window'),
    travel('bruyeres'),
    give('minuteHand', 'bruyeres.clock'),
    ...times(3, { type: 'clock', hand: 'h' }),
    ...times(8, { type: 'clock', hand: 'm' }),
  ],
  // E43 and E44: the microphone, the badge, the briefcase.
  briefcase: [travel('stadium'), open('stadium.mic'), travel('xeraco'), give('badge', 'xeraco.stageDoor'), exit('xeraco.stageDoor'), open('backroom.briefcase'), { type: 'padlock', code: '742' }],
};
export const LEAD_ORDER3 = ['tea', 'power', 'cup', 'belts', 'clock', 'briefcase'] as const;
// E45: the dossier for Archibald.
export const ENDING3: readonly Action[] = [travel('mediaOut'), exit('mediaOut.entrance'), give('dossier', 'mediaIn.archibald'), done, done];

// Chapter 4 (E46 to E51): the night in town (two batteries, the key of the padlock), then the way down, the
// chamber and the way out through the crypt under the church.
export const CHAPTER4_NIGHT: readonly Action[] = [
  travel('street'),
  exit('street.door'),
  open('home.alarm'),
  travel('stadium'),
  take('stadium.megaphone'),
  combine('megaphone', 'torch'),
  combine('battery', 'torchHalf'),
  travel('xeraco'),
  ask('bernard', 'padlock'),
];
export const CHAPTER4: readonly Action[] = [
  ...CHAPTER4_NIGHT,
  travel('lavoir'),
  give('padlockKey', 'lavoir.passage'),
  exit('lavoir.passage'),
  ...VALVES.map((v): Action => open(`gallery.valve${v[0].toUpperCase()}${v.slice(1)}`)),
  exit('gallery.passage'),
  give('planFull', 'junction.rose'),
  give('compass', 'junction.rose'),
  exit('junction.tunnelRight'),
  give('longRake', 'rubble.stones'),
  exit('rubble.passage'),
  give('fragmentTower', 'guardians.socketTower'),
  give('fragmentBoard', 'guardians.socketBoard'),
  give('fragmentStar', 'guardians.socketStar'),
  open('guardians.rings'),
  { type: 'ring', part: 'bell', bell: 'l' },
  { type: 'ring', part: 'bell', bell: 's' },
  { type: 'ring', part: 'bell', bell: 'm' },
  ...times(2, { type: 'ring', part: 'piece' }),
  ...times(3, { type: 'ring', part: 'h' }),
  ...times(8, { type: 'ring', part: 'm' }),
  exit('guardians.door'),
  give('bucketSoapy', 'chamber.pedestal'),
  done, // CUT08
  give('loupe', 'chamber.base'),
  done, // CUT09
  exit('chamber.gate'),
  ...CHIME.map((bell): Action => open(`crypt.rope${bell[0].toUpperCase()}${bell.slice(1)}`)),
  done, // CUT11
  done, // end screen
  exit('crypt.trapdoor'),
];

// The epilogue (E52 to E55): five signatures, then the three claims.
export const EPILOGUE: readonly Action[] = [
  travel('school'),
  ask('balai', 'sign'),
  travel('music'),
  ask('bemol', 'sign'),
  travel('park'),
  ask('loulou', 'sign'),
  exit('park.pathChess'),
  ask('gerard', 'sign'),
  travel('centre'),
  exit('centre.bakeryDoor'),
  ask('baker', 'sign'),
  // Madame Tampon is back: the complete petition gets the stamp of the town hall.
  travel('centre'),
  exit('centre.mairieDoor'),
  give('petition', 'mairie.tampon'),
  travel('xeraco'),
  exit('xeraco.mainDoors'),
  give('dossier', 'hall.pognon'),
  give('deed', 'hall.pognon'),
  give('petition', 'hall.pognon'),
  done, // CUT10
  done, // end of the game
];

export const SOLUTION: readonly Action[] = compact([
  ...ACT1,
  ...LEAD_ORDER2.flatMap((lead) => LEADS2[lead]),
  ...LEAD_ORDER3.flatMap((lead) => LEADS3[lead]),
  ...ENDING3,
  ...CHAPTER4,
  ...EPILOGUE,
]);
