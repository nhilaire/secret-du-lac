// Chapter 2 (E21 to E34) as data: the chess problems, the surveyor, the keys of the kiosk, the old photo, the island.
import { Auto, CharacterId, Dialogue, Fx, Goal, ItemId, PlaceId, Rule, SceneId, Speaker, Topic, ViewId } from '../types';
import { answer, say, says, t } from './kit';

export const PINS_AT_E34: readonly PlaceId[] = ['stadium', 'bruyeres', 'xeraco'];
export const DECOYS2: readonly ItemId[] = ['iceStick', 'pinecone', 'lifebuoy', 'glove'];
export const ITEM_VIEWS2: Partial<Record<ItemId, ViewId>> = { report: 'report', oldPhoto: 'oldPhoto', chessNote: 'chessNote' };
export const AUTOS2: readonly Auto[] = [];

const PIECES: readonly ItemId[] = ['piece1', 'piece2', 'piece3'];
const pairs = <T>(list: readonly T[]): [T, T][] => list.flatMap((a, i) => list.slice(i + 1).map((b): [T, T] => [a, b]));
// What reaches the tin box through the window of the hut, and what only slips on it.
const REACH: readonly ItemId[] = ['rake', 'rakeRibbon', 'longRake'];
const SLIP: readonly ItemId[] = ['pole', 'poleRibbon'];

const secondFragment: readonly Fx[] = [
  { event: 'e34' },
  { give: 'fragmentBoard' },
  { clue: 'islandSentence' },
  ...PINS_AT_E34.map((place): Fx => ({ unlock: place })),
  // Bernard, in his caravan, hiccups too much to speak (until E35).
  { set: 'hiccup' },
  { sound: 'success' },
  ...says('hero', 'line.e34', 2),
  say('island.sentence', 'narrator'),
  { scene: 'cut06' },
  { scene: 'end2' },
];

export const RULES2: readonly Rule[] = [
  // ---- One day per chapter: the band on the billboard counts the days to Pognon's presentation ----
  { on: { verb: 'look', on: 'centre.billboard' }, if: { flags: ['e34'] }, do: [say('look.centre.billboard.e34')] },
  { on: { verb: 'look', on: 'centre.billboard' }, if: { flags: ['e20'] }, do: [say('look.centre.billboard.e20')] },

  // ---- The white queen (E21) ----
  { on: { verb: 'look', on: 'lake.duck' }, do: [{ clue: 'nestWhite' }, say('look.lake.duck')] },
  { on: { use: 'seeds', on: 'lake.duck' }, do: [{ drop: 'seeds' }, { set: 'duck_gone' }, { sound: 'water' }, ...says('hero', 'line.duckGone', 2)] },
  { on: { inspect: 'seeds' }, do: [{ clue: 'seedsBirds' }, say('item.seeds.look')] },
  // The queen goes back to Gérard, in his hand or on his table.
  ...(['chess.gerard', 'chess.table'] as const).map((on): Rule => ({ on: { use: 'queen', on }, do: [{ drop: 'queen' }, { event: 'e21' }, { sound: 'piece' }, ...says('gerard', 'line.e21', 2)] })),

  // ---- The chess table: the three problems (E22, E23, E28), then the four pieces (E32) ----
  { on: { verb: 'use', on: 'chess.table' }, if: { not: ['e21'] }, do: [say('line.chessNoQueen', 'gerard')] },
  { on: { verb: 'use', on: 'chess.table' }, do: [{ view: 'chess' }] },
  { on: { verb: 'look', on: 'chess.table' }, if: { flags: ['rook_seen'], not: ['e27'] }, do: [{ clue: 'rookCheat' }, say('look.chess.table.rook')] },
  { on: { special: 'chess:mate1' }, do: [{ event: 'e22' }, { sound: 'success' }, ...says('gerard', 'line.e22', 2)] },
  { on: { special: 'chess:mate2' }, do: [{ event: 'e23' }, { sound: 'success' }, ...says('gerard', 'line.e23', 2)] },
  { on: { special: 'chess:miss' }, do: [{ sound: 'wrong' }, say('line.chessMiss', 'gerard')] },
  { on: { special: 'chess:reply2.1' }, do: [say('line.chessReply2', 'gerard')] },
  { on: { special: 'chess:reply3.1' }, do: [say('line.chessReply3.a', 'gerard')] },
  { on: { special: 'chess:reply3.2' }, do: [say('line.chessReply3.b', 'gerard')] },
  { on: { special: 'chess:heron' }, do: [{ set: 'rook_seen' }, say('line.heron', 'gerard')] },
  { on: { special: 'chess:rigged' }, do: [{ sound: 'wrong' }, say('line.chessRigged.a', 'gerard'), say('line.chessRigged.b')] },
  { on: { special: 'chess:mate3' }, do: [{ event: 'e28' }, { give: 'piece3' }, { clue: 'grandSaying' }, { sound: 'success' }, ...says('gerard', 'line.e28', 4)] },
  { on: { special: 'chess:placed' }, do: [{ event: 'e32' }, { give: 'brassPawn' }, { give: 'chessNote' }, { clue: 'chessNote' }, { sound: 'success' }, ...says('hero', 'line.e32', 2), say('chess.note', 'narrator')] },
  // E26 and E27: the photo of the honest position
  { on: { use: 'camera', on: 'chess.table' }, if: { flags: ['e23'], not: ['e26'] }, do: [{ give: 'snapshot' }, { event: 'e26' }, { sound: 'shutter' }, ...says('hero', 'line.e26', 2)] },
  { on: { use: 'camera', on: 'chess.table' }, if: { flags: ['e26'] }, do: [say('line.cameraAgain')] },
  { on: { use: 'camera', on: 'chess.table' }, do: [say('line.cameraNothing')] },
  { on: { use: 'camera', on: 'chess.gerard' }, do: [say('line.cameraGerard', 'gerard')] },
  { on: { use: 'snapshot', on: 'chess.gerard' }, do: [{ drop: 'snapshot' }, { event: 'e27' }, ...says('gerard', 'line.e27', 3)] },
  // Bernard follows Nico « discrètement » (until the end of the chapter)
  { on: { verb: 'look', on: 'chess.bush' }, if: { not: ['e34'] }, do: [say('look.chess.bush.bernard')] },
  { on: { verb: 'use', on: 'chess.bush' }, if: { not: ['e34'] }, do: [say('line.bush.a', 'bernard'), say('line.bush.b')] },
  { on: { verb: 'look', on: 'chess.thermos' }, do: [{ clue: 'thermosEmpty' }, say('look.chess.thermos')] },

  // ---- Monsieur Niveau and Zoé (E24, E25) ----
  // The pebbles of the shore are round: under a leg of the tripod they would roll. The flat stone is at the lavoir.
  { on: { verb: 'take', on: 'lake.pebbles' }, do: [{ clue: 'flatStone' }, say('line.pebbleRound')] },
  { on: { use: 'pebble', on: 'lake.tripod' }, if: { not: ['e24'] }, do: [{ drop: 'pebble' }, { event: 'e24' }, { set: 'niveau_away' }, ...says('niveau', 'line.e24', 2), say('line.e24.c')] },
  { on: { use: 'pebble', on: 'lake.tripod' }, if: { flags: ['niveau_away'] }, do: [say('line.pebbleUseless')] },
  { on: { use: 'pebble', on: 'lake.tripod' }, do: [say('line.pebbleAgain', 'niveau')] },
  { on: { verb: 'look', on: 'lake.case' }, if: { not: ['taken.lake.case'] }, do: [{ clue: 'caseReport' }, say('look.lake.case')] },
  { on: { verb: 'take', on: 'lake.case' }, if: { not: ['niveau_away'] }, do: [say('line.caseNo', 'niveau')] },
  // He is back as soon as the report is taken.
  { on: { verb: 'take', on: 'lake.case' }, do: [{ give: 'report' }, { set: 'taken.lake.case' }, { unset: 'niveau_away' }, { sound: 'take' }, say('take.lake.case'), say('line.niveauBack', 'niveau')] },
  { on: { use: 'report', on: 'lake.zoe' }, do: [{ drop: 'report' }, { give: 'camera' }, { event: 'e25' }, { clue: 'cavity' }, { clue: 'photoProof' }, ...says('zoe', 'line.e25', 3), say('zoe.photo', 'zoe')] },
  { on: { use: 'report', on: 'lake.niveau' }, do: [say('line.reportNiveau')] },

  // ---- The keys of Loulou (E29) and the pontoon (E30) ----
  { on: { verb: 'look', on: 'bellevue.lamp' }, if: { not: ['got_keys'] }, do: [{ clue: 'lampGlint' }, say('look.bellevue.lamp.glint')] },
  ...(['rake', 'rakeRibbon'] as const).map((item): Rule => ({ on: { use: item, on: 'bellevue.lamp' }, if: { not: ['got_keys'] }, do: [{ clue: 'poleBalai' }, say('line.rakeShort')] })),
  ...SLIP.map((item): Rule => ({ on: { use: item, on: 'bellevue.lamp' }, if: { not: ['got_keys'] }, do: [say('line.poleNoHook')] })),
  { on: { use: 'longRake', on: 'bellevue.lamp' }, if: { not: ['got_keys'] }, do: [{ give: 'kioskKeys' }, { set: 'got_keys' }, { sound: 'take' }, ...says('hero', 'line.keysDown', 2)] },
  { on: { combine: ['rake', 'ribbon'] }, do: [{ drop: 'rake' }, { drop: 'ribbon' }, { give: 'rakeRibbon' }, { sound: 'take' }, say('line.rakeRibbon')] },
  { on: { combine: ['pole', 'ribbon'] }, do: [{ drop: 'pole' }, { drop: 'ribbon' }, { give: 'poleRibbon' }, { sound: 'take' }, say('line.poleRibbon')] },
  { on: { combine: ['rakeRibbon', 'pole'] }, do: [{ drop: 'rakeRibbon' }, { drop: 'pole' }, { give: 'longRake' }, { sound: 'take' }, say('line.longRake')] },
  { on: { combine: ['poleRibbon', 'rake'] }, do: [{ drop: 'poleRibbon' }, { drop: 'rake' }, { give: 'longRake' }, { sound: 'take' }, say('line.longRake')] },
  { on: { combine: ['rake', 'pole'] }, do: [say('line.needTie')] },
  { on: { use: 'kioskKeys', on: 'park.loulou' }, do: [{ drop: 'kioskKeys' }, { event: 'e29' }, { sound: 'door' }, ...says('loulou', 'line.e29', 2)] },
  { on: { verb: 'use', on: 'park.kiosk' }, if: { not: ['e29'] }, do: [say('line.kioskClosed')] },
  { on: { verb: 'use', on: 'park.kiosk' }, do: [{ clue: 'kettle' }, say('line.kettle')] },

  // ---- The old photo in three pieces (E31) ----
  ...REACH.map((item): Rule => ({ on: { use: item, on: 'bellevue.hut' }, if: { not: ['got_piece2'] }, do: [{ give: 'piece2' }, { set: 'got_piece2' }, { sound: 'take' }, ...says('hero', 'line.hutPiece', 2)] })),
  ...SLIP.map((item): Rule => ({ on: { use: item, on: 'bellevue.hut' }, if: { not: ['got_piece2'] }, do: [say('line.poleSlips')] })),
  { on: { verb: 'look', on: 'bellevue.hut' }, if: { flags: ['got_piece2'] }, do: [say('look.bellevue.hut.done')] },
  { on: { verb: 'look', on: 'park.mapBoard' }, do: [{ clue: 'photoArchives' }, say('look.park.mapBoard')] },
  { on: { verb: 'look', on: 'park.stakes' }, do: [{ clue: 'ribbonMairie' }, say('look.park.stakes')] },
  { on: { verb: 'use', on: 'bellevue.hut' }, if: { flags: ['got_piece2'] }, do: [say('look.bellevue.hut.done')] },
  ...pairs(PIECES).map(([a, b]): Rule => ({ on: { combine: [a, b] }, do: [{ drop: a }, { drop: b }, { give: 'photoPartial' }, { sound: 'take' }, say('line.photoPartial')] })),
  ...PIECES.map(
    (piece): Rule => ({
      on: { combine: ['photoPartial', piece] },
      do: [{ drop: 'photoPartial' }, { drop: piece }, { give: 'oldPhoto' }, { event: 'e31' }, { clue: 'oldPhoto' }, { sound: 'success' }, { view: 'oldPhoto' }, ...says('hero', 'line.e31', 2)],
    }),
  ),

  // ---- The island (E33, E34) ----
  { on: { verb: 'look', on: 'island.stone' }, do: [{ clue: 'stoneSymbols' }, say('look.island.stone')] },
  { on: { verb: 'use', on: 'island.stone' }, if: { flags: ['e34'] }, do: [say('line.stoneDone')] },
  { on: { verb: 'use', on: 'island.stone' }, if: { flags: ['e33'] }, do: [{ view: 'stone' }] },
  { on: { verb: 'use', on: 'island.stone' }, do: [say('line.stoneLocked')] },
  { on: { use: 'brassPawn', on: 'island.stone' }, do: [{ drop: 'brassPawn' }, { event: 'e33' }, { sound: 'padlock' }, { view: 'stone' }, ...says('hero', 'line.e33', 2)] },
  { on: { special: 'stone:locked' }, do: [say('line.stoneLocked')] },
  { on: { special: 'stone:release' }, do: [{ sound: 'wrong' }, say('line.stoneRelease')] },
  { on: { special: 'stone:path' }, if: { not: ['e34'] }, do: secondFragment },

  // ---- Decoys: one dedicated gag each, nothing changes ----
  { on: { use: 'iceStick', on: 'park.loulou' }, do: [say('line.gag.iceStick', 'loulou')] },
  { on: { use: 'pinecone', on: 'chess.gerard' }, do: [say('line.gag.pinecone', 'gerard')] },
  { on: { use: 'lifebuoy', on: 'lake.zoe' }, do: [say('line.gag.lifebuoy', 'zoe')] },
  { on: { use: 'glove', on: 'bellevue.bench' }, do: [say('line.gag.glove')] },
];

// Topics added to the characters of chapter 1.
export const TOPICS2: Partial<Record<CharacterId, readonly Topic[]>> = {
  // The window pole, lent once (PRD: a new topic from E20).
  balai: [{ id: 'pole', if: { flags: ['e20'], not: ['got_pole'] }, lines: answer('balai', 'pole'), do: [{ give: 'pole' }, { set: 'got_pole' }, { sound: 'take' }] }],
  // The seeds for the birds of the park, given once by the baker, once Gérard has said who keeps them for him.
  baker: [{ id: 'seeds', if: { flags: ['e20', 'heard_birds'], not: ['got_seeds'] }, lines: answer('baker', 'seeds'), do: [{ give: 'seeds' }, { set: 'got_seeds' }, { sound: 'take' }] }],
  archibald: [{ id: 'second', if: { flags: ['e20'], not: ['e34'] }, lines: answer('archibald', 'second') }],
};

export const DIALOGUES2: readonly Dialogue[] = [
  {
    who: 'gerard',
    greet: 'dlg.gerard.greet',
    topics: [
      { id: 'queen', if: { not: ['e21'] }, lines: answer('gerard', 'queen'), do: [{ clue: 'queenGone' }] },
      { id: 'best', if: { not: ['e28'] }, lines: answer('gerard', 'best') },
      { id: 'birds', if: { not: ['duck_gone'] }, lines: answer('gerard', 'birds'), do: [{ clue: 'seedsBirds' }, { set: 'heard_birds' }] },
      { id: 'mate', if: { flags: ['e21'] }, lines: answer('gerard', 'mate', 3), do: [{ clue: 'knightMove' }] },
      { id: 'saying', if: { flags: ['e28'] }, lines: answer('gerard', 'saying'), do: [{ clue: 'grandSaying' }] },
    ],
  },
  {
    who: 'loulou',
    greet: 'dlg.loulou.greet',
    topics: [
      { id: 'keys', if: { not: ['e29'] }, lines: answer('loulou', 'keys'), do: [{ clue: 'magpie' }] },
      { id: 'boats', lines: answer('loulou', 'boats') },
      { id: 'kettle', if: { flags: ['e29'] }, lines: answer('loulou', 'kettle'), do: [{ clue: 'kettle' }] },
    ],
  },
  {
    who: 'niveau',
    greet: 'dlg.niveau.greet',
    topics: [
      // His two reasons to leave his post, both told from the start (second-exit rule).
      { id: 'level', lines: answer('niveau', 'level'), do: [{ clue: 'niveauLevel' }] },
      { id: 'break', lines: answer('niveau', 'break'), do: [{ clue: 'niveauCoffee' }] },
      { id: 'coffeeEarly', if: { flags: ['e29'], not: ['taken.lake.case'] }, lines: answer('niveau', 'coffeeEarly', 1) },
      { id: 'coffee', if: { flags: ['e29', 'taken.lake.case'] }, lines: answer('niveau', 'coffee'), do: [{ event: 'e30' }, { set: 'niveau_away' }, say('line.e30')] },
    ],
  },
  {
    who: 'zoe',
    greet: 'dlg.zoe.greet',
    topics: [
      { id: 'who', lines: answer('zoe', 'who') },
      { id: 'proof', if: { not: ['e25'] }, lines: answer('zoe', 'proof'), do: [{ clue: 'zoeProof' }] },
      { id: 'cavity', if: { flags: ['e25'] }, lines: answer('zoe', 'cavity'), do: [{ clue: 'cavity' }] },
      { id: 'camera', if: { flags: ['e25'], not: ['e50'] }, lines: [t('zoe', 'dlg.zoe.camera.a1'), t('zoe', 'zoe.photo')], do: [{ clue: 'photoProof' }] },
    ],
  },
];

export const GOALS2: readonly Goal[] = [
  { id: 'gerard', from: 'e20', done: 'e28' },
  { id: 'zoe', from: 'e20', done: 'e25' },
  { id: 'kiosk', from: 'e20', done: 'e29' },
  { id: 'island', from: 'e20', done: 'e30' },
  { id: 'table', from: 'e28', done: 'e32' },
  { id: 'second', from: 'e32', done: 'e34' },
];

const line = (who: Speaker, key: string) => t(who, key);
export const CUTSCENES2: Partial<Record<SceneId, readonly { who: Speaker; key: string }[]>> = {
  cut05: [line('narrator', 'cut05.1'), line('gerard', 'cut05.2'), line('narrator', 'cut05.3'), line('narrator', 'cut05.4')],
  cut06: [line('narrator', 'cut06.1'), line('zoe', 'cut06.2'), line('pognon', 'cut06.3'), line('pognon', 'pognon.motto'), line('narrator', 'cut06.4'), line('narrator', 'cut06.plane')],
};
