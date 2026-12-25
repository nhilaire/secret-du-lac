// Chapter 3 (E35 to E45) as data: Bernard's tea, the power of the stadium, the three digits of the briefcase, the
// clock of Les Bruyères, the dressing room.
import { Auto, CharacterId, Dialogue, Fx, Goal, ItemId, Rule, SceneId, Speaker, Topic, ViewId } from '../types';
import { answer, say, says, t } from './kit';

export const DECOYS3: readonly ItemId[] = ['cone', 'resin', 'judoFlyer', 'goldPen'];
export const ITEM_VIEWS3: Partial<Record<ItemId, ViewId>> = { registerPhoto: 'register' };
export const AUTOS3: readonly Auto[] = [];
export const FRAGMENTS: readonly ItemId[] = ['fragmentTower', 'fragmentBoard', 'fragmentStar'];

// E45 ends the day: the night of chapter 4 falls on the town (until E51).
const thirdAct: readonly Fx[] = [{ event: 'e45' }, { set: 'night' }, { give: 'torch' }, ...says('archibald', 'line.e45', 3), { scene: 'cut07' }, { scene: 'end3' }];

export const RULES3: readonly Rule[] = [
  // ---- E35: a hot lime-blossom tea for Bernard ----
  { on: { verb: 'talk', on: 'stadium.bernard' }, if: { flags: ['hiccup'] }, do: [{ clue: 'hiccupTea' }, ...says('bernard', 'line.hiccup', 2)] },
  { on: { verb: 'look', on: 'stadium.bernard' }, if: { flags: ['hiccup'] }, do: [say('look.stadium.bernard.hiccup')] },
  { on: { use: 'thermos', on: 'park.kiosk' }, if: { flags: ['e29'] }, do: [{ drop: 'thermos' }, { give: 'thermosHot' }, { sound: 'water' }, say('line.thermosFilled')] },
  { on: { use: 'thermos', on: 'park.kiosk' }, do: [say('line.kioskClosed')] },
  // Giving the flask to Loulou himself does the same as putting it on his counter.
  { on: { use: 'thermos', on: 'park.loulou' }, if: { flags: ['e29'] }, do: [{ drop: 'thermos' }, { give: 'thermosHot' }, { sound: 'water' }, say('line.thermosFilled')] },
  { on: { use: 'thermos', on: 'park.loulou' }, do: [say('line.kioskClosed')] },
  { on: { verb: 'look', on: 'bellevue.lime' }, if: { not: ['taken.bellevue.lime'] }, do: [{ clue: 'limeTree' }, say('look.bellevue.lime')] },
  { on: { combine: ['thermosHot', 'limeBlossom'] }, do: [{ drop: 'thermosHot' }, { drop: 'limeBlossom' }, { give: 'tea' }, { sound: 'water' }, say('line.teaMade')] },
  { on: { combine: ['thermos', 'limeBlossom'] }, do: [say('line.teaNoWater')] },
  { on: { use: 'thermos', on: 'stadium.bernard' }, if: { flags: ['hiccup'] }, do: [say('line.teaEmpty', 'bernard')] },
  { on: { use: 'thermosHot', on: 'stadium.bernard' }, if: { flags: ['hiccup'] }, do: [say('line.teaPlain', 'bernard')] },
  { on: { use: 'limeBlossom', on: 'stadium.bernard' }, if: { flags: ['hiccup'] }, do: [say('line.teaDry', 'bernard')] },
  {
    on: { use: 'tea', on: 'stadium.bernard' },
    do: [{ drop: 'tea' }, { unset: 'hiccup' }, { give: 'badge' }, { event: 'e35' }, { clue: 'codeOrder' }, { sound: 'success' }, ...says('bernard', 'line.e35', 3), say('bernard.code', 'bernard')],
  },

  // ---- E36 and E37: the whistle, the fuse, the power of the stadium ----
  {
    on: { use: 'colander', on: 'stadium.sandpit' },
    if: { not: ['got_whistle'] },
    do: [{ drop: 'colander' }, { give: 'whistle' }, { set: 'got_whistle' }, { sound: 'take' }, ...says('hero', 'line.whistleFound', 2)],
  },
  { on: { use: 'whistle', on: 'gym.sifflet' }, do: [{ drop: 'whistle' }, { give: 'elecKey' }, { event: 'e36' }, { clue: 'fuses' }, { sound: 'whistle' }, ...says('sifflet', 'line.e36', 2)] },
  // The cabinet is empty: the spare fuses were lent to M. Bémol (music school), who gives one.
  { on: { use: 'elecKey', on: 'gym.elecCabinet' }, do: [{ drop: 'elecKey' }, { set: 'elec_open' }, { clue: 'fusesBemol' }, { sound: 'door' }, ...says('hero', 'line.fuseNote', 2)] },
  { on: { verb: 'use', on: 'gym.elecCabinet' }, if: { not: ['elec_open'] }, do: [say('line.elecLocked')] },
  {
    on: { use: 'fuse', on: 'stadium.box' },
    do: [{ drop: 'fuse' }, { event: 'e37' }, { give: 'minuteHand' }, { clue: 'score70' }, { sound: 'success' }, say('line.e37.a'), say('stadium.score', 'narrator'), say('line.e37.b', 'gazon'), say('line.e37.c', 'gazon')],
  },
  { on: { verb: 'use', on: 'stadium.box' }, if: { flags: ['e37'] }, do: [say('line.boxDone')] },
  { on: { verb: 'look', on: 'stadium.scoreboard' }, if: { flags: ['e37'] }, do: [{ clue: 'score70' }, say('look.stadium.scoreboard.on'), say('stadium.score', 'narrator')] },
  // E43: the microphone of the stadium
  { on: { verb: 'use', on: 'stadium.mic' }, if: { not: ['e37'] }, do: [say('line.noPower')] },
  { on: { verb: 'use', on: 'stadium.mic' }, if: { not: ['e43'] }, do: [{ event: 'e43' }, { sound: 'hall' }, ...says('hero', 'line.e43', 2), say('line.e43.c', 'narrator')] },
  { on: { verb: 'use', on: 'stadium.mic' }, do: [say('line.micDone')] },

  // ---- E38 and E39: the hoop, the trophy cabinet, the cup ----
  { on: { verb: 'look', on: 'gym.balls' }, do: [{ clue: 'ballsLost' }, say('look.gym.balls')] },
  { on: { verb: 'look', on: 'stadium.stand' }, do: [{ clue: 'tactics' }, { view: 'tactics' }, say('look.stadium.stand')] },
  { on: { use: 'ball', on: 'gym.markSquare' }, if: { not: ['e38'] }, do: [{ drop: 'ball' }, { give: 'trophyKey' }, { event: 'e38' }, { sound: 'rim' }, ...says('hero', 'line.e38', 2)] },
  ...(['gym.markTriangle', 'gym.markCircle'] as const).map((on): Rule => ({ on: { use: 'ball', on }, if: { not: ['e38'] }, do: [{ sound: 'rim' }, say('line.ballRim')] })),
  { on: { verb: 'look', on: 'gym.hoop' }, if: { flags: ['e38'] }, do: [say('look.gym.hoop.empty')] },
  { on: { use: 'trophyKey', on: 'gym.trophies' }, do: [{ drop: 'trophyKey' }, { set: 'trophies_open' }, { sound: 'door' }, say('line.trophiesOpen')] },
  { on: { verb: 'use', on: 'gym.trophies' }, if: { not: ['trophies_open'] }, do: [say('line.trophiesLocked')] },
  { on: { verb: 'look', on: 'gym.trophies' }, if: { flags: ['e39'] }, do: [{ clue: 'cup4' }, say('look.gym.trophies.clean'), say('gym.cup', 'narrator')] },
  { on: { verb: 'look', on: 'gym.trophies' }, if: { flags: ['trophies_open'] }, do: [say('look.gym.trophies.open')] },
  {
    on: { use: 'brush', on: 'gym.trophies' },
    if: { flags: ['trophies_open', 'brush_soapy'], not: ['e39'] },
    do: [{ event: 'e39' }, { clue: 'cup4' }, { sound: 'success' }, say('line.e39'), say('gym.cup', 'narrator')],
  },
  { on: { use: 'brush', on: 'gym.trophies' }, if: { flags: ['trophies_open'], not: ['e39'] }, do: [say('line.brushDryCup')] },

  // ---- E40: the belts ----
  { on: { verb: 'use', on: 'dojo.rack' }, do: [{ view: 'belts' }] },
  { on: { verb: 'look', on: 'dojo.grades' }, do: [{ clue: 'gradesBoard' }, { view: 'grades' }, say('look.dojo.grades')] },
  {
    on: { special: 'belts:order' },
    if: { not: ['e40'] },
    do: [{ event: 'e40' }, { clue: 'diploma2' }, { sound: 'success' }, ...says('tatami', 'line.e40', 2), { view: 'diploma' }, say('dojo.diploma', 'narrator')],
  },
  { on: { verb: 'look', on: 'dojo.diploma' }, if: { flags: ['e40'] }, do: [{ clue: 'diploma2' }, { view: 'diploma' }, say('dojo.diploma', 'narrator')] },

  // ---- E41 and E42: the register and the clock ----
  {
    on: { use: 'camera', on: 'xeraco.window' },
    if: { not: ['e41'] },
    do: [{ give: 'registerPhoto' }, { event: 'e41' }, { clue: 'register' }, { sound: 'shutter' }, { view: 'register' }, say('line.e41'), say('register.line', 'narrator')],
  },
  { on: { use: 'camera', on: 'xeraco.window' }, do: [say('line.cameraAgain')] },
  { on: { verb: 'look', on: 'bruyeres.plaque' }, do: [{ clue: 'plaque' }, say('look.bruyeres.plaque'), say('bruyeres.plaque', 'narrator')] },
  { on: { verb: 'use', on: 'bruyeres.clock' }, if: { flags: ['e42'] }, do: [say('line.clockDone')] },
  { on: { verb: 'use', on: 'bruyeres.clock' }, do: [{ view: 'clock' }] },
  { on: { use: 'minuteHand', on: 'bruyeres.clock' }, do: [{ drop: 'minuteHand' }, { set: 'hand_on' }, { sound: 'padlock' }, { view: 'clock' }, say('line.handOn')] },
  { on: { special: 'clock:noHand' }, do: [say('line.clockNoHand')] },
  { on: { special: 'clock:time' }, if: { not: ['e42'] }, do: [{ event: 'e42' }, { give: 'fragmentStar' }, { sound: 'success' }, ...says('hero', 'line.e42', 2)] },

  // ---- E44: the dressing room and the briefcase ----
  { on: { use: 'badge', on: 'xeraco.stageDoor' }, if: { flags: ['e43'] }, do: [{ drop: 'badge' }, { set: 'stage_open' }, { sound: 'door' }, say('line.stageOpen')] },
  { on: { use: 'badge', on: 'xeraco.stageDoor' }, do: [say('line.stageNo', 'pognon')] },
  { on: { use: 'badge', on: 'xeraco.pognon' }, do: [say('line.stageNo', 'pognon')] },
  { on: { verb: 'use', on: 'backroom.briefcase' }, if: { flags: ['e44'] }, do: [say('line.briefcaseDone')] },
  { on: { verb: 'use', on: 'backroom.briefcase' }, do: [{ view: 'briefcase' }] },
  { on: { special: 'briefcase:ok' }, if: { not: ['e44'] }, do: [{ event: 'e44' }, { give: 'dossier' }, { sound: 'padlock' }, ...says('hero', 'line.e44', 2)] },
  { on: { special: 'briefcase:wrong' }, do: [{ sound: 'wrong' }, say('line.briefcaseWrong')] },
  // E45: the dossier for Archibald, with the three fragments (he hands it back)
  { on: { use: 'dossier', on: 'mediaIn.archibald' }, if: { has: FRAGMENTS, not: ['e45'] }, do: thirdAct },
  { on: { use: 'dossier', on: 'mediaIn.archibald' }, if: { not: ['e45'] }, do: [say('line.archNeedStar', 'archibald')] },

  // ---- Decoys ----
  { on: { use: 'cone', on: 'stadium.gazon' }, do: [say('line.gag.cone', 'gazon')] },
  { on: { use: 'resin', on: 'gym.sifflet' }, do: [say('line.gag.resin', 'sifflet')] },
  { on: { use: 'judoFlyer', on: 'dojo.tatami' }, do: [say('line.gag.judoFlyer', 'tatami')] },
  { on: { use: 'goldPen', on: 'xeraco.poster' }, do: [say('line.gag.goldPen')] },
];

export const TOPICS3: Partial<Record<CharacterId, readonly Topic[]>> = {
  bernard: [
    { id: 'envelope', if: { flags: ['e35'], not: ['e45'] }, lines: answer('bernard', 'envelope') },
    { id: 'code', if: { flags: ['e35'] }, lines: [t('bernard', 'dlg.bernard.code.a1'), t('bernard', 'bernard.code')], do: [{ clue: 'codeOrder' }] },
  ],
  // The empty thermos, lent once.
  gerard: [{ id: 'thermos', if: { flags: ['e34'], not: ['got_thermos'] }, lines: answer('gerard', 'thermos'), do: [{ give: 'thermos' }, { set: 'got_thermos' }, { sound: 'take' }] }],
  pognon: [{ id: 'limo', if: { flags: ['e34'], not: ['e43'] }, lines: answer('pognon', 'limo'), do: [{ clue: 'limo' }] }],
  archibald: [{ id: 'third', if: { flags: ['e34'], not: ['e45'] }, lines: answer('archibald', 'third') }],
  // A ball from the box of lost things of the school, and a spare fuse lent to the music school.
  balai: [{ id: 'ball', if: { flags: ['e34'], not: ['got_ball'] }, lines: answer('balai', 'ball'), do: [{ give: 'ball' }, { set: 'got_ball' }, { sound: 'take' }] }],
  bemol: [{ id: 'fuse', if: { flags: ['elec_open'], not: ['got_fuse'] }, lines: answer('bemol', 'fuse'), do: [{ give: 'fuse' }, { set: 'got_fuse' }, { sound: 'take' }] }],
};

export const DIALOGUES3: readonly Dialogue[] = [
  {
    who: 'sifflet',
    greet: 'dlg.sifflet.greet',
    topics: [
      { id: 'whistle', if: { not: ['e36'] }, lines: answer('sifflet', 'whistle'), do: [{ clue: 'whistleLost' }] },
      { id: 'judo', lines: answer('sifflet', 'judo'), do: [{ clue: 'gradesEnds' }] },
      { id: 'fuses', if: { flags: ['e36'], not: ['e37'] }, lines: answer('sifflet', 'fuses'), do: [{ clue: 'fuses' }] },
    ],
  },
  {
    who: 'tatami',
    greet: 'dlg.tatami.greet',
    topics: [
      { id: 'belts', lines: answer('tatami', 'belts') },
      { id: 'calm', if: { not: ['e51'] }, lines: answer('tatami', 'calm') },
      { id: 'diploma', if: { flags: ['e40'] }, lines: answer('tatami', 'diploma') },
    ],
  },
  {
    who: 'gazon',
    greet: 'dlg.gazon.greet',
    topics: [
      { id: 'lawn', lines: answer('gazon', 'lawn') },
      { id: 'power', if: { not: ['e37'] }, lines: answer('gazon', 'power'), do: [{ clue: 'fuses' }] },
      { id: 'hand', if: { flags: ['e37'], not: ['e51'] }, lines: answer('gazon', 'hand') },
    ],
  },
];

export const GOALS3: readonly Goal[] = [
  { id: 'sender', from: 'e34', done: 'e35' },
  { id: 'power', from: 'e34', done: 'e37' },
  { id: 'third', from: 'e34', done: 'e42' },
  { id: 'briefcase', from: 'e35', done: 'e44' },
  { id: 'dossier', from: 'e44', done: 'e45' },
];

export const CUTSCENES3: Partial<Record<SceneId, readonly { who: Speaker; key: string }[]>> = {
  cut07: [t('narrator', 'cut07.1'), t('archibald', 'cut07.2'), t('bernard', 'cut07.3'), t('zoe', 'cut07.4'), t('zoe', 'cut07.5')],
};
