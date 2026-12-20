// The story of version 0.1.0 (one act: the tutorial, then the open town) as data: rules (PRD "Puzzle chain"), dialogues, notebook and cutscenes.
// Rules are tried in order: the first one whose trigger and condition match is applied.
import { Dialogue, EventId, Fx, Goal, ItemId, PlaceId, Rule, SceneId, Speaker, ViewId } from '../types';

export const MELODY = [4, 2, 0, 5] as const; // sol, mi, do, la (0 = do)
export const PADLOCK_CODE = '5316';
export const BELL_ORDER = ['l', 's', 'm'] as const; // large, small, medium
export const DRAWERS = 24;
export const DRAWER_CARD = 12;
export const DRAWER_PLAN = 21;
export const WRONG_LINES = 6;

export const EVENTS: readonly EventId[] = ['e01', 'e02', 'e03', 'e04', 'e05', 'e06', 'e07', 'e08', 'e09', 'e10', 'e11', 'e12', 'e13', 'e14', 'e15', 'e16', 'e17', 'e18', 'e19', 'e20'];
export const chapterOf = (_e: EventId): 1 => 1;
export const TUTORIAL_END: EventId = 'e05';
export const CHAPTER_END: Partial<Record<EventId, 1>> = { e20: 1 };
// The cabinet is numbered from the bottom: without the stepladder only the two lower rows are within reach.
export const DRAWERS_IN_REACH = 12;
// Objects that serve no puzzle (PRD "Decoys").
export const DECOYS: readonly ItemId[] = ['flowerpot', 'flyer', 'baguette', 'inkpad', 'pawn', 'fork'];
export const PINS_AT_E05: readonly PlaceId[] = ['centre', 'lavoir', 'mediaOut', 'music', 'school', 'church'];

// Items whose long press opens a document view instead of a plain line.
export const ITEM_VIEWS: Partial<Record<ItemId, ViewId>> = { photo: 'photo', letter: 'letter', plan: 'plan', planFull: 'planFull', score: 'score' };

const say = (key: string, who: Speaker = 'hero'): Fx => ({ say: key, who });
const NOTES: readonly ItemId[] = ['note1', 'note2', 'note3', 'note4'];

const completePlan: readonly Fx[] = [
  { drop: 'note1' },
  { drop: 'note2' },
  { drop: 'note3' },
  { drop: 'note4' },
  { drop: 'plan' },
  { give: 'planFull' },
  { event: 'e19' },
  say('line.e19.a'),
  say('line.e19.b'),
];

const finale: readonly Fx[] = [
  { event: 'e20' },
  say('line.e20.a', 'archibald'),
  say('line.e20.b', 'archibald'),
  say('line.e20.c', 'archibald'),
  say('line.e20.d', 'archibald'),
  { scene: 'cut04' },
  { scene: 'end1' },
];

// Archibald only snores at whatever he is shown before he has been woken up (E12).
const asleep = (item: ItemId): Rule => ({ on: { use: item, on: 'mediaIn.archibald' }, if: { not: ['e12'] }, do: [say('line.archSnore', 'archibald')] });
const WATER: readonly string[] = ['lavoir.basin', 'centre.fountain'];

export const RULES: readonly Rule[] = [
  // ---- Tutorial ----
  // E01: the envelope
  {
    on: { inspect: 'envelope' },
    do: [{ drop: 'envelope' }, { give: 'photo' }, { give: 'letter' }, { event: 'e01' }, { clue: 'photoBack' }, { sound: 'success' }, say('line.e01.a'), say('line.e01.b')],
  },
  // E02: coat hanger + fridge magnet
  { on: { combine: ['hanger', 'magnet'] }, do: [{ drop: 'hanger' }, { drop: 'magnet' }, { give: 'hook' }, { event: 'e02' }, say('line.e02')] },
  // E03: the key under the wardrobe (the hook is kept: it serves again at the fountain)
  { on: { verb: 'look', on: 'home.wardrobe' }, if: { not: ['e03'] }, do: [say('look.home.wardrobe.key')] },
  { on: { use: 'hook', on: 'home.wardrobe' }, if: { not: ['e03'] }, do: [{ give: 'chestKey' }, { event: 'e03' }, { sound: 'take' }, say('line.e03')] },
  { on: { use: 'hanger', on: 'home.wardrobe' }, if: { not: ['e03'] }, do: [say('line.hangerAlone')] },
  { on: { use: 'magnet', on: 'home.wardrobe' }, if: { not: ['e03'] }, do: [say('line.magnetAlone')] },
  // E04: grandfather's chest
  { on: { verb: 'look', on: 'home.chest' }, if: { flags: ['e04'] }, do: [say('look.home.chest.open')] },
  { on: { use: 'chestKey', on: 'home.chest' }, do: [{ drop: 'chestKey' }, { give: 'loupe' }, { give: 'compass' }, { event: 'e04' }, { sound: 'padlock' }, say('line.e04.a'), say('line.e04.b')] },
  // E05: the magnifying glass on the photo opens the whole town
  {
    on: { combine: ['loupe', 'photo'] },
    if: { not: ['e05'] },
    do: [{ event: 'e05' }, { clue: 'stamp' }, ...PINS_AT_E05.map((place): Fx => ({ unlock: place })), { sound: 'success' }, say('line.e05.a'), say('line.e05.b')],
  },
  { on: { combine: ['loupe', 'photo'] }, do: [say('line.stampAgain')] },

  // ---- The open town ----
  // E06: a coin for the baker
  {
    on: { use: 'coin', on: 'bakery.baker' },
    do: [{ drop: 'coin' }, { give: 'chouquettes' }, { event: 'e06' }, say('line.e06.a', 'baker'), say('line.e06.b', 'baker')],
  },
  { on: { use: 'chouquettes', on: 'bakery.baker' }, do: [say('line.chouquettesBack', 'baker')] },
  // E07: the chouquettes for Madame Tampon
  {
    on: { use: 'chouquettes', on: 'mairie.tampon' },
    do: [{ drop: 'chouquettes' }, { event: 'e07' }, { sound: 'door' }, say('line.e07.a', 'tampon'), say('line.e07.b', 'tampon'), say('line.e07.c')],
  },
  { on: { verb: 'look', on: 'mairie.desk' }, if: { flags: ['e07'] }, do: [say('look.mairie.desk.break')] },
  // Bernard keeps his crate
  { on: { use: 'stepladder', on: 'centre.bernard' }, do: [say('line.bernardNoLadder', 'bernard')] },
  // E08: the stepladder against the cabinet
  { on: { use: 'stepladder', on: 'archives.cabinet' }, do: [{ drop: 'stepladder' }, { event: 'e08' }, { sound: 'take' }, say('line.e08')] },
  // E09: the archive cabinet
  { on: { verb: 'use', on: 'archives.cabinet' }, do: [{ view: 'cabinet' }] },
  { on: { special: `drawer:${DRAWER_CARD}` }, do: [{ clue: 'archCard' }, { sound: 'drawer' }, say('line.drawer12.a'), say('archives.card', 'narrator')] },
  { on: { special: `drawer:${DRAWER_PLAN}` }, if: { not: ['e09'] }, do: [{ give: 'plan' }, { event: 'e09' }, { sound: 'success' }, say('line.e09.a'), say('line.e09.b')] },
  { on: { special: `drawer:${DRAWER_PLAN}` }, do: [{ sound: 'drawer' }, say('line.drawerTaken')] },
  // E10: the compass on the old plan
  { on: { inspect: 'plan' }, if: { flags: ['e10'] }, do: [{ view: 'plan' }, say('line.planKnown')] },
  { on: { inspect: 'plan' }, do: [{ clue: 'planNoNames' }, { view: 'plan' }, say('line.planNoNames')] },
  {
    on: { combine: ['compass', 'plan'] },
    if: { not: ['e10'] },
    do: [{ event: 'e10' }, { clue: 'planOriented' }, { sound: 'success' }, say('line.e10.a'), say('line.e10.b'), { scene: 'cut03' }],
  },
  { on: { combine: ['compass', 'plan'] }, do: [say('line.planKnown')] },

  // E11: the mossy stone
  { on: { verb: 'look', on: 'lavoir.mossStone' }, if: { not: ['e11'] }, do: [say('look.lavoir.mossStone.moss')] },
  { on: { verb: 'look', on: 'lavoir.mossStone' }, do: [{ view: 'inscription' }] },
  {
    on: { use: 'brush', on: 'lavoir.mossStone' },
    if: { not: ['e11'] },
    do: [{ event: 'e11' }, { clue: 'inscTop' }, { give: 'readerCard' }, { sound: 'success' }, { view: 'inscription' }, say('line.e11.a'), say('line.e11.b'), say('line.e11.c')],
  },
  // E12: Archibald
  { on: { verb: 'look', on: 'mediaIn.archibald' }, if: { not: ['e12'] }, do: [say('look.mediaIn.archibald.asleep')] },
  {
    on: { use: 'readerCard', on: 'mediaIn.archibald' },
    do: [{ drop: 'readerCard' }, { event: 'e12' }, { clue: 'fourPlaces' }, say('line.e12.a', 'archibald'), say('line.e12.b', 'archibald'), say('line.e12.c', 'archibald'), say('line.e12.d', 'archibald')],
  },

  // The score in two halves, and E13: the melody
  { on: { combine: ['scoreA', 'scoreB'] }, do: [{ drop: 'scoreA' }, { drop: 'scoreB' }, { give: 'score' }, { sound: 'take' }, say('line.scoreJoined')] },
  { on: { verb: 'use', on: 'music.piano' }, do: [{ view: 'piano' }] },
  { on: { inspect: 'score' }, do: [{ view: 'score' }, say('line.scoreLook')] },
  { on: { special: 'piano:melody' }, if: { has: ['score'], not: ['e13'] }, do: [{ event: 'e13' }, { clue: 'noteNames' }, { sound: 'success' }, say('line.e13.a'), say('line.e13.b')] },
  // E14: the locker
  { on: { verb: 'look', on: 'music.poster' }, do: [{ clue: 'poster' }, { view: 'poster' }] },
  { on: { verb: 'use', on: 'music.lockers' }, if: { not: ['e14'] }, do: [{ view: 'padlock' }] },
  { on: { verb: 'use', on: 'music.lockers' }, do: [say('look.music.lockers.open')] },
  { on: { verb: 'look', on: 'music.lockers' }, if: { flags: ['e14'] }, do: [say('look.music.lockers.open')] },
  { on: { special: 'padlock:ok' }, if: { not: ['e14'] }, do: [{ event: 'e14' }, { give: 'note2' }, { sound: 'padlock' }, say('line.e14.a'), say('line.e14.b')] },
  { on: { special: 'padlock:wrong' }, do: [{ sound: 'wrong' }, say('line.padlockWrong')] },

  // The oil can, and E15: the sluice
  { on: { combine: ['oilCan', 'valveOil'] }, do: [{ drop: 'oilCan' }, { drop: 'valveOil' }, { give: 'oilCanFull' }, { sound: 'take' }, say('line.oilCanFilled')] },
  { on: { verb: 'use', on: 'lavoir.sluice' }, if: { not: ['e15'] }, do: [say('line.sluiceStuck')] },
  { on: { verb: 'use', on: 'lavoir.sluice' }, do: [say('line.sluiceDone')] },
  {
    on: { use: 'oilCanFull', on: 'lavoir.sluice' },
    if: { not: ['e15'] },
    do: [{ drop: 'oilCanFull' }, { event: 'e15' }, { clue: 'inscBottom' }, { sound: 'water' }, { view: 'inscription' }, say('line.e15.a'), say('line.e15.b'), say('line.e15.c')],
  },
  { on: { use: 'valveOil', on: 'lavoir.sluice' }, if: { not: ['e15'] }, do: [say('line.oilBottleAlone')] },
  { on: { use: 'oilCan', on: 'lavoir.sluice' }, if: { not: ['e15'] }, do: [say('line.oilCanEmpty')] },

  // The bucket, the soap and the brush, and E16: the posters on the school board
  ...WATER.map((on): Rule => ({ on: { use: 'bucket', on }, do: [{ drop: 'bucket' }, { give: 'bucketFull' }, { sound: 'water' }, say('line.bucketFilled')] })),
  ...WATER.map((on): Rule => ({ on: { use: 'bucketFull', on }, do: [say('line.bucketAlreadyFull')] })),
  ...WATER.map((on): Rule => ({ on: { use: 'bucketSoapy', on }, do: [say('line.bucketKeepSoap')] })),
  { on: { combine: ['bucketFull', 'soap'] }, do: [{ drop: 'bucketFull' }, { drop: 'soap' }, { give: 'bucketSoapy' }, { sound: 'water' }, say('line.soapIn')] },
  { on: { combine: ['bucket', 'soap'] }, do: [say('line.bucketEmpty')] },
  { on: { combine: ['soap', 'brush'] }, do: [say('line.soapDry')] },
  { on: { combine: ['bucketSoapy', 'brush'] }, if: { not: ['brush_soapy'] }, do: [{ set: 'brush_soapy' }, { sound: 'water' }, say('line.brushSoapy')] },
  { on: { combine: ['bucketSoapy', 'brush'] }, do: [say('line.brushAlreadySoapy')] },
  { on: { combine: ['bucketFull', 'brush'] }, if: { flags: ['brush_soapy'] }, do: [say('line.brushAlreadySoapy')] },
  { on: { combine: ['bucketFull', 'brush'] }, if: { not: ['brush_wet'] }, do: [{ set: 'brush_wet' }, { sound: 'water' }, say('line.brushWet')] },
  { on: { combine: ['bucketFull', 'brush'] }, do: [say('line.brushAlreadyWet')] },
  { on: { combine: ['bucket', 'brush'] }, do: [say('line.bucketEmpty')] },
  { on: { inspect: 'bucket' }, do: [say('line.bucket')] },
  { on: { inspect: 'bucketFull' }, do: [say('line.bucket')] },
  { on: { inspect: 'bucketSoapy' }, do: [say('line.bucket')] },
  { on: { inspect: 'brush' }, if: { flags: ['brush_soapy'] }, do: [say('item.brush.soapy.look')] },
  { on: { inspect: 'brush' }, if: { flags: ['brush_wet'] }, do: [say('item.brush.wet.look')] },
  { on: { verb: 'look', on: 'school.board' }, if: { flags: ['e16'] }, do: [{ view: 'drawing' }] },
  {
    on: { use: 'brush', on: 'school.board' },
    if: { flags: ['brush_soapy'], not: ['e16'] },
    do: [{ event: 'e16' }, { clue: 'drawing' }, { give: 'note3' }, { sound: 'success' }, { view: 'drawing' }, say('line.e16.a'), say('line.e16.b', 'balai'), say('line.e16.c', 'balai')],
  },
  { on: { use: 'brush', on: 'school.board' }, if: { flags: ['brush_wet'], not: ['e16'] }, do: [say('line.brushWetOnly')] },
  { on: { use: 'brush', on: 'school.board' }, if: { not: ['e16'] }, do: [say('line.brushDry')] },
  { on: { use: 'bucketFull', on: 'school.board' }, if: { not: ['e16'] }, do: [say('line.bucketOnBoard')] },
  { on: { use: 'bucketSoapy', on: 'school.board' }, if: { not: ['e16'] }, do: [say('line.bucketOnBoard')] },

  // The magnet line, and E17: the key at the bottom of the fountain
  { on: { verb: 'look', on: 'church.board' }, do: [{ clue: 'keyLost' }, say('look.church.board')] },
  { on: { verb: 'look', on: 'centre.fountain' }, if: { not: ['e17'] }, do: [{ clue: 'fountainKey' }, say('look.centre.fountain.key')] },
  { on: { combine: ['hook', 'string'] }, do: [{ drop: 'hook' }, { drop: 'string' }, { give: 'magnetLine' }, { sound: 'take' }, say('line.magnetLine')] },
  {
    on: { use: 'magnetLine', on: 'centre.fountain' },
    if: { not: ['e17'] },
    do: [{ drop: 'magnetLine' }, { give: 'oldKey' }, { event: 'e17' }, { sound: 'success' }, say('line.e17.a'), say('line.e17.b')],
  },
  { on: { use: 'hook', on: 'centre.fountain' }, if: { not: ['e17'] }, do: [say('line.hookTooShort')] },
  { on: { use: 'string', on: 'centre.fountain' }, if: { not: ['e17'] }, do: [say('line.stringAlone')] },
  // The belfry door
  { on: { use: 'oldKey', on: 'church.belfryDoor' }, do: [{ drop: 'oldKey' }, { set: 'belfry_open' }, { sound: 'door' }, say('line.belfryOpen')] },
  // E18: the bells
  { on: { verb: 'use', on: 'belfry.ropes' }, do: [{ view: 'ropes' }] },
  { on: { special: 'rope:first' }, do: [{ set: 'pigeon_gone' }, say('line.pigeonGone')] },
  { on: { special: 'rope:order' }, if: { not: ['e18'] }, do: [{ event: 'e18' }, { give: 'fragmentTower' }, { sound: 'success' }, say('line.e18.a'), say('line.e18.b')] },
  { on: { special: 'rope:third' }, if: { not: ['e18'] }, do: [say('line.ropesWrong')] },
  { on: { verb: 'look', on: 'belfry.wall' }, if: { flags: ['e18'] }, do: [say('look.belfry.wall.open')] },

  // E19: the notes on the oriented plan
  ...NOTES.map((n): Rule => ({ on: { combine: [n, 'plan'] }, if: { has: NOTES, flags: ['e10'], not: ['e19'] }, do: completePlan })),
  ...NOTES.map((n): Rule => ({ on: { combine: [n, 'plan'] }, if: { has: NOTES }, do: [say('line.planNotOriented')] })),
  ...NOTES.map((n): Rule => ({ on: { combine: [n, 'plan'] }, do: [say('line.notesMissing')] })),
  // E20: the complete plan and the fragment for Archibald
  asleep('planFull'),
  asleep('fragmentTower'),
  asleep('plan'),
  { on: { use: 'planFull', on: 'mediaIn.archibald' }, if: { has: ['fragmentTower'], not: ['e20'] }, do: finale },
  { on: { use: 'fragmentTower', on: 'mediaIn.archibald' }, if: { has: ['planFull'], not: ['e20'] }, do: finale },
  { on: { use: 'planFull', on: 'mediaIn.archibald' }, if: { not: ['e20'] }, do: [say('line.archNeedTower', 'archibald')] },
  { on: { use: 'fragmentTower', on: 'mediaIn.archibald' }, if: { not: ['e20'] }, do: [say('line.archNeedNotes', 'archibald')] },
  { on: { use: 'plan', on: 'mediaIn.archibald' }, do: [say('line.archNeedNotes', 'archibald')] },

  // ---- Decoys: one dedicated gag each, nothing changes ----
  { on: { verb: 'use', on: 'street.mailbox' }, if: { not: ['got_flyer'] }, do: [{ give: 'flyer' }, { set: 'got_flyer' }, { sound: 'take' }, say('line.flyer')] },
  { on: { use: 'flyer', on: 'centre.pognon' }, do: [say('line.gag.flyer', 'pognon')] },
  { on: { use: 'flowerpot', on: 'centre.fountain' }, do: [say('line.gag.flowerpot')] },
  { on: { use: 'baguette', on: 'belfry.pigeon' }, do: [say('line.gag.baguette')] },
  { on: { use: 'inkpad', on: 'mairie.desk' }, do: [say('line.gag.inkpad')] },
  { on: { use: 'pawn', on: 'mediaOut.chessTable' }, do: [say('line.gag.pawn')] },
  { on: { use: 'fork', on: 'music.bemol' }, do: [say('line.gag.fork', 'bemol')] },
];

const t = (who: Speaker, key: string) => ({ who, key });

// Question text: `dlg.<who>.<topic>.q`. Every dialogue also offers the closing choice `dialogue.bye`.
export const DIALOGUES: readonly Dialogue[] = [
  {
    who: 'pognon',
    greet: 'dlg.pognon.greet',
    topics: [
      { id: 'palace', lines: [t('pognon', 'dlg.pognon.palace.a1'), t('pognon', 'dlg.pognon.palace.a2')] },
      { id: 'lake', if: { flags: ['e01'] }, lines: [t('pognon', 'dlg.pognon.lake.a1'), t('pognon', 'dlg.pognon.lake.a2')] },
      { id: 'price', lines: [t('pognon', 'pognon.motto'), t('hero', 'dlg.pognon.price.a2')] },
    ],
  },
  {
    who: 'bernard',
    greet: 'dlg.bernard.greet',
    topics: [
      { id: 'posters', lines: [t('bernard', 'dlg.bernard.posters.a1'), t('bernard', 'dlg.bernard.posters.a2')] },
      { id: 'crate', lines: [t('bernard', 'dlg.bernard.crate.a1'), t('bernard', 'dlg.bernard.crate.a2')] },
      { id: 'boss', lines: [t('bernard', 'dlg.bernard.boss.a1'), t('bernard', 'dlg.bernard.boss.a2')] },
    ],
  },
  {
    who: 'baker',
    greet: 'dlg.baker.greet',
    topics: [
      { id: 'chouquettes', if: { not: ['e06'] }, lines: [t('baker', 'dlg.baker.chouquettes.a1'), t('baker', 'dlg.baker.chouquettes.a2')], do: [{ clue: 'bakerCoin' }] },
      { id: 'thanks', if: { flags: ['e06'] }, lines: [t('baker', 'dlg.baker.thanks.a1')] },
      { id: 'string', lines: [t('baker', 'dlg.baker.string.a1'), t('baker', 'dlg.baker.string.a2')] },
      { id: 'pognon', lines: [t('baker', 'dlg.baker.pognon.a1'), t('baker', 'dlg.baker.pognon.a2')] },
    ],
  },
  {
    who: 'tampon',
    greet: 'dlg.tampon.greet',
    topics: [
      { id: 'archives', lines: [t('tampon', 'dlg.tampon.archives.a1'), t('tampon', 'dlg.tampon.archives.a2')] },
      { id: 'break', lines: [t('tampon', 'dlg.tampon.break.a1'), t('tampon', 'dlg.tampon.break.a2')], do: [{ clue: 'tamponBreak' }] },
      { id: 'files', lines: [t('tampon', 'dlg.tampon.files.a1'), t('tampon', 'dlg.tampon.files.a2')] },
    ],
  },
  {
    who: 'archibald',
    if: { flags: ['e12'] },
    idle: 'line.archSnore',
    greet: 'dlg.archibald.greet',
    topics: [
      { id: 'notes', if: { not: ['e19'] }, lines: [t('archibald', 'dlg.archibald.notes.a1'), t('archibald', 'dlg.archibald.notes.a2')], do: [{ clue: 'fourPlaces' }] },
      { id: 'lake', lines: [t('archibald', 'dlg.archibald.lake.a1'), t('archibald', 'dlg.archibald.lake.a2')] },
      { id: 'music', if: { not: ['e14'] }, lines: [t('archibald', 'dlg.archibald.music.a1'), t('archibald', 'dlg.archibald.music.a2')] },
    ],
  },
  {
    who: 'bemol',
    greet: 'dlg.bemol.greet',
    topics: [
      { id: 'professor', lines: [t('bemol', 'dlg.bemol.professor.a1'), t('bemol', 'dlg.bemol.professor.a2')], do: [{ clue: 'bemolCode' }] },
      { id: 'piano', lines: [t('bemol', 'dlg.bemol.piano.a1'), t('bemol', 'dlg.bemol.piano.a2')] },
      { id: 'tuba', lines: [t('bemol', 'dlg.bemol.tuba.a1'), t('bemol', 'dlg.bemol.tuba.a2')] },
    ],
  },
  {
    who: 'balai',
    greet: 'dlg.balai.greet',
    topics: [
      { id: 'posters', if: { not: ['e16'] }, lines: [t('balai', 'dlg.balai.posters.a1'), t('balai', 'dlg.balai.posters.a2')], do: [{ clue: 'balaiWater' }] },
      { id: 'professor', if: { not: ['e16'] }, lines: [t('balai', 'dlg.balai.professor.a1'), t('balai', 'dlg.balai.professor.a2')] },
      { id: 'clean', if: { flags: ['e16'] }, lines: [t('balai', 'dlg.balai.clean.a1')] },
      { id: 'school', lines: [t('balai', 'dlg.balai.school.a1'), t('balai', 'dlg.balai.school.a2')] },
    ],
  },
];

// Notebook objectives (text: `goal.<id>`). They say what to reach, never how. From E05 several are open at once.
export const GOALS: readonly Goal[] = [
  { id: 'door', done: 'e01' },
  { id: 'mark', from: 'e01', done: 'e05' },
  { id: 'archives', from: 'e05', done: 'e07' },
  { id: 'plan', from: 'e05', done: 'e09' },
  { id: 'stones', from: 'e05', done: 'e11' },
  { id: 'posters', from: 'e05', done: 'e16' },
  { id: 'belfry', from: 'e05', done: 'e18' },
  { id: 'orient', from: 'e09', done: 'e10' },
  { id: 'owner', from: 'e11', done: 'e12' },
  { id: 'inscription', from: 'e11', done: 'e15' },
  { id: 'notes', from: 'e12', done: 'e19' },
  { id: 'locker', from: 'e12', done: 'e14' },
  { id: 'report', from: 'e19', done: 'e20' },
];

// Blocking scenes: the lines of the cutscenes (CUT01 is the intro cards, shown by the intro screen).
export const CUTSCENES: Partial<Record<SceneId, readonly { who: Speaker; key: string }[]>> = {
  cut02: [t('pognon', 'cut02.1'), t('pognon', 'cut02.2'), t('pognon', 'cut02.3'), t('bernard', 'cut02.4'), t('pognon', 'pognon.motto')],
  cut03: [t('narrator', 'cut03.1'), t('pognon', 'cut03.2'), t('bernard', 'cut03.3'), t('pognon', 'cut03.4')],
  cut04: [t('narrator', 'cut04.1'), t('pognon', 'cut04.pognon'), t('narrator', 'cut04.3')],
};
export const INTRO_CARDS = ['cut01.1', 'cut01.2', 'cut01.3', 'cut01.4'] as const;
