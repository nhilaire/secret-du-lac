// Chapter 4 (E46 to E51) and the epilogue (E52 to E55) as data: the night in town (two batteries, the padlock of
// the wash-house), the gallery, the junction, the rockfall, the door of the three guardians, the chamber, the way out
// through the crypt under the church; then the petition and the village hall.
import { Auto, CharacterId, Fx, Goal, ItemId, Rule, SceneId, Speaker, Topic, ViewId } from '../types';
import { say, says, t } from './kit';

export const ITEM_VIEWS4: Partial<Record<ItemId, ViewId>> = { deed: 'deed' };
// The characters who can sign the petition (Madame Tampon has not come back from her break).
export const SIGNERS: readonly CharacterId[] = ['baker', 'bemol', 'balai', 'gerard', 'loulou', 'sifflet', 'tatami', 'gazon'];
export const SIGNATURES_NEEDED = 5;
export const signatureFlag = (who: CharacterId) => `sig.${who}`;

const SOCKETS = [
  { name: 'Tower', item: 'fragmentTower' },
  { name: 'Board', item: 'fragmentBoard' },
  { name: 'Star', item: 'fragmentStar' },
] as const;
const socketFlag = (name: string) => `socket.${name.toLowerCase()}`;

export const AUTOS4: readonly Auto[] = [
  // E48: the three fragments are in their sockets.
  { flag: 'auto.e48', if: { flags: SOCKETS.map((s) => socketFlag(s.name)) }, do: [{ event: 'e48' }, { sound: 'success' }, say('line.e48')] },
  // The junction: the plan of 1850 and the compass on the wind rose, in either order, give the right tunnel.
  { flag: 'auto.oriented', if: { flags: ['junction_plan', 'junction_compass'] }, do: [{ set: 'oriented' }, { sound: 'success' }, say('line.oriented')] },
  // E52: the fifth signature.
  { flag: 'auto.e52', if: { flags: ['e51'], count: { of: SIGNERS.map(signatureFlag), min: SIGNATURES_NEEDED } }, do: [{ event: 'e52' }, { sound: 'success' }, say('line.e52')] },
];

// The deed found under the pedestal: read aloud at once (CUT09), the way out still to find.
const deed: readonly Fx[] = [{ set: 'deedFound' }, { give: 'deed' }, { give: 'petition' }, { sound: 'success' }, ...says('hero', 'line.deed', 2), { scene: 'cut09' }];
// E50: Balai's bucket on the pedestal; Pognon takes the copper one and shuts the door of the guardians behind him.
const swap: readonly Fx[] = [{ drop: 'bucketSoapy' }, { event: 'e50' }, { set: 'shut' }, { sound: 'success' }, ...says('hero', 'line.e50', 3), { scene: 'cut08' }];
// The three bells of the church, seen from the crypt: each rope rings its bell.
const ROPES4 = [
  { name: 'Large', touch: 'large', sound: 'bellL' },
  { name: 'Medium', touch: 'medium', sound: 'bellM' },
  { name: 'Small', touch: 'small', sound: 'bellS' },
] as const;

export const RULES4: readonly Rule[] = [
  // ---- E46: light for the gallery, two big round batteries (the megaphone holds one, Nico's alarm clock the other) ----
  { on: { inspect: 'torch' }, do: [{ clue: 'torchBatteries' }, say('item.torch.look')] },
  { on: { inspect: 'megaphone' }, if: { flags: ['mega_empty'] }, do: [say('item.megaphone.empty')] },
  { on: { inspect: 'megaphone' }, do: [{ clue: 'megaBatteries' }, say('item.megaphone.look')] },
  { on: { combine: ['megaphone', 'torch'] }, if: { not: ['mega_empty'] }, do: [{ drop: 'torch' }, { give: 'torchHalf' }, { set: 'mega_empty' }, { sound: 'take' }, say('line.megaBattery'), say('line.torchHalf')] },
  { on: { combine: ['battery', 'torch'] }, do: [{ drop: 'battery' }, { drop: 'torch' }, { give: 'torchHalf' }, { sound: 'take' }, say('line.batteryIn'), say('line.torchHalf')] },
  { on: { combine: ['megaphone', 'torchHalf'] }, if: { not: ['mega_empty'] }, do: [{ drop: 'torchHalf' }, { give: 'torchLit' }, { set: 'mega_empty' }, { event: 'e46' }, { sound: 'success' }, ...says('hero', 'line.e46', 2)] },
  { on: { combine: ['battery', 'torchHalf'] }, do: [{ drop: 'battery' }, { drop: 'torchHalf' }, { give: 'torchLit' }, { event: 'e46' }, { sound: 'success' }, ...says('hero', 'line.e46', 2)] },
  { on: { combine: ['megaphone', 'torch'] }, do: [say('line.megaEmpty')] },
  { on: { combine: ['megaphone', 'torchHalf'] }, do: [say('line.megaEmpty')] },
  { on: { verb: 'use', on: 'home.alarm' }, if: { not: ['got_battery'] }, do: [{ give: 'battery' }, { set: 'got_battery' }, { sound: 'take' }, say('line.alarmBattery')] },
  { on: { verb: 'use', on: 'home.alarm' }, do: [say('line.alarmEmpty')] },
  { on: { use: 'torch', on: 'lavoir.passage' }, if: { flags: ['lavoir_open'] }, do: [say('line.torchDead')] },
  { on: { use: 'torchHalf', on: 'lavoir.passage' }, if: { flags: ['lavoir_open'] }, do: [say('line.torchHalfDead')] },
  { on: { use: 'megaphone', on: 'lavoir.passage' }, if: { flags: ['lavoir_open'] }, do: [say('line.megaEcho')] },

  // ---- The padlock of the wash-house: Pognon's crew closed the passage for the night, Bernard has the key ----
  { on: { special: 'locked:lavoir.passage' }, if: { not: ['lavoir_open'] }, do: [{ clue: 'padlock' }, say('line.padlockLavoir')] },
  { on: { use: 'padlockKey', on: 'lavoir.passage' }, do: [{ drop: 'padlockKey' }, { set: 'lavoir_open' }, { sound: 'padlock' }, say('line.padlockOpen')] },

  // ---- E47: the three valves ----
  { on: { verb: 'look', on: 'gallery.lintel' }, do: [{ clue: 'gallerySentenceA' }, say('look.gallery.lintel'), say('gallery.sentence.a', 'narrator')] },
  { on: { use: 'loupe', on: 'gallery.wall' }, do: [{ clue: 'gallerySentenceB' }, say('line.wallLoupe'), say('gallery.sentence.b', 'narrator')] },
  ...(['Tower', 'Board', 'Star'] as const).flatMap((name): Rule[] => [
    { on: { verb: 'use', on: `gallery.valve${name}` }, if: { flags: ['e47'] }, do: [say('line.valvesDone')] },
    { on: { verb: 'use', on: `gallery.valve${name}` }, do: [say('line.valveTurn'), { touch: name.toLowerCase() }] },
  ]),
  { on: { special: 'valves:order' }, if: { not: ['e47'] }, do: [{ event: 'e47' }, { sound: 'water' }, ...says('hero', 'line.e47', 2)] },
  { on: { special: 'valves:fail' }, do: [{ sound: 'water' }, { back: true }, say('line.valvesFail')] },

  // ---- The junction of the galleries ----
  { on: { use: 'planFull', on: 'junction.rose' }, do: [{ set: 'junction_plan' }, { clue: 'junctionPlan' }, say('line.junctionPlan')] },
  { on: { use: 'compass', on: 'junction.rose' }, do: [{ set: 'junction_compass' }, { clue: 'junctionCompass' }, say('line.junctionCompass')] },
  { on: { verb: 'use', on: 'junction.tunnelLeft' }, if: { flags: ['oriented'] }, do: [say('line.tunnelLeftWrong')] },
  { on: { verb: 'use', on: 'junction.tunnelLeft' }, do: [say('line.tunnelsLost')] },
  { on: { verb: 'use', on: 'junction.tunnelMid' }, if: { flags: ['oriented'] }, do: [say('line.tunnelMidWrong')] },
  { on: { verb: 'use', on: 'junction.tunnelMid' }, do: [say('line.tunnelsLost')] },

  // ---- The rockfall ----
  { on: { verb: 'look', on: 'rubble.stones' }, if: { flags: ['rubble_clear'] }, do: [say('look.rubble.stones.clear')] },
  { on: { verb: 'look', on: 'rubble.stones' }, do: [{ clue: 'rubbleHigh' }, say('look.rubble.stones')] },
  { on: { use: 'longRake', on: 'rubble.stones' }, if: { not: ['rubble_clear'] }, do: [{ set: 'rubble_clear' }, { sound: 'door' }, ...says('hero', 'line.rubbleClear', 2)] },

  // ---- E48 and E49: the sockets and the rings ----
  ...SOCKETS.flatMap((socket): Rule[] => [
    { on: { verb: 'look', on: `guardians.socket${socket.name}` }, if: { flags: [socketFlag(socket.name)] }, do: [say('look.guardians.socket.full')] },
    { on: { use: socket.item, on: `guardians.socket${socket.name}` }, do: [{ drop: socket.item }, { set: socketFlag(socket.name) }, { sound: 'padlock' }, say('line.socket')] },
    ...SOCKETS.filter((other) => other !== socket).map((other): Rule => ({ on: { use: other.item, on: `guardians.socket${socket.name}` }, do: [say('line.socketWrong')] })),
  ]),
  { on: { verb: 'use', on: 'guardians.rings' }, if: { flags: ['e49'] }, do: [say('line.ringsDone')] },
  { on: { verb: 'use', on: 'guardians.rings' }, do: [{ view: 'rings' }] },
  { on: { special: 'rings:locked' }, do: [say('line.ringsLocked')] },
  { on: { special: 'rings:open' }, if: { not: ['e49'] }, do: [{ event: 'e49' }, { sound: 'success' }, ...says('hero', 'line.e49', 2)] },

  // ---- E50 and E51: the pedestal ----
  { on: { verb: 'take', on: 'chamber.copper' }, do: [{ clue: 'pedestal' }, { sound: 'door' }, ...says('hero', 'line.copperBack', 2)] },
  { on: { use: 'bucketSoapy', on: 'chamber.pedestal' }, if: { not: ['e50'] }, do: swap },
  { on: { use: 'bucketSoapy', on: 'chamber.copper' }, if: { not: ['e50'] }, do: swap },
  // Anything else is too light.
  { on: { special: 'use:chamber.pedestal' }, if: { not: ['e50'] }, do: [say('line.tooLight')] },
  { on: { special: 'use:chamber.copper' }, do: [say('line.tooLight')] },
  { on: { use: 'loupe', on: 'chamber.base' }, if: { flags: ['e50'], not: ['deedFound'] }, do: deed },
  { on: { use: 'loupe', on: 'chamber.base' }, if: { not: ['e50'] }, do: [say('line.baseNotNow')] },
  { on: { verb: 'look', on: 'chamber.base' }, if: { flags: ['deedFound'] }, do: [say('look.chamber.base.open')] },

  // ---- E51: the way out, the crypt under the church: the beginning of the melody on the bells calls Monsieur Bémol ----
  { on: { verb: 'look', on: 'crypt.hole' }, do: [{ clue: 'bellNotes' }, say('look.crypt.hole')] },
  ...ROPES4.flatMap((rope): Rule[] => [
    { on: { verb: 'use', on: `crypt.rope${rope.name}` }, if: { flags: ['e51'] }, do: [say('line.ropesDone')] },
    { on: { verb: 'use', on: `crypt.rope${rope.name}` }, do: [{ sound: rope.sound }, say('line.ropePull'), { touch: rope.touch }] },
  ]),
  { on: { special: 'chime:order' }, if: { not: ['e51'] }, do: [{ event: 'e51' }, { unset: 'night' }, { unset: 'tampon_away' }, { sound: 'success' }, { scene: 'cut11' }, { scene: 'end4' }] },
  // The slab of the guardians, down for good since Pognon tore the star out of it.
  { on: { special: 'locked:guardians.door' }, if: { flags: ['shut'] }, do: [say('line.guardiansDown')] },

  // ---- The epilogue: the three claims of Pognon (E53 to E55) ----
  // Madame Tampon, back from her break at last, stamps the complete petition: the seal of the town hall.
  { on: { use: 'petition', on: 'mairie.tampon' }, if: { flags: ['e52'], not: ['stamped'] }, do: [{ set: 'stamped' }, { sound: 'padlock' }, say('line.stamp.a', 'tampon'), say('line.stamp.b', 'tampon'), say('line.stamp.c')] },
  { on: { use: 'petition', on: 'mairie.tampon' }, if: { flags: ['stamped'] }, do: [say('line.stampDone', 'tampon')] },
  { on: { use: 'petition', on: 'mairie.tampon' }, do: [say('line.stampShort', 'tampon')] },
  { on: { inspect: 'petition' }, if: { flags: ['stamped'] }, do: [say('item.petition.stamped.look')] },
  { on: { inspect: 'petition' }, if: { flags: ['e52'] }, do: [say('item.petition.full.look')] },
  { on: { use: 'dossier', on: 'hall.pognon' }, if: { not: ['e53'] }, do: [{ event: 'e53' }, { sound: 'hall' }, say('line.e53.a'), say('line.e53.b', 'pognon'), say('claim.2', 'pognon')] },
  {
    on: { use: 'deed', on: 'hall.pognon' },
    if: { flags: ['e53'], not: ['e54'] },
    do: [{ event: 'e54' }, { sound: 'hall' }, say('line.e54.a'), say('deed.text', 'narrator'), say('line.e54.b', 'pognon'), say('claim.3', 'pognon')],
  },
  { on: { use: 'petition', on: 'hall.pognon' }, if: { flags: ['e54', 'e52'], not: ['stamped'] }, do: [say('line.petitionUnstamped', 'pognon')] },
  { on: { use: 'petition', on: 'hall.pognon' }, if: { flags: ['e54', 'e52', 'stamped'], not: ['e55'] }, do: [{ event: 'e55' }, { sound: 'hall' }, ...says('hero', 'line.e55', 2), { scene: 'cut10' }, { scene: 'end5' }] },
  { on: { use: 'petition', on: 'hall.pognon' }, if: { flags: ['e54'], not: ['e52'] }, do: [say('line.petitionShort')] },
  { on: { special: 'use:hall.pognon' }, do: [say('line.claimWrong', 'pognon')] },
];

const sign = (who: CharacterId): Topic => ({
  id: 'sign',
  if: { flags: ['e51'], not: [signatureFlag(who)] },
  lines: [t(who, `dlg.${who}.sign.a1`)],
  do: [{ set: signatureFlag(who) }, { sound: 'take' }],
});

export const TOPICS4: Partial<Record<CharacterId, readonly Topic[]>> = {
  ...Object.fromEntries(SIGNERS.map((who) => [who, [sign(who)]])),
  archibald: [
    // Who the three guardians were: one time, three inhabitants, three hiding places.
    { id: 'keepers', if: { flags: ['e20'], not: ['e50'] }, lines: [t('archibald', 'dlg.archibald.keepers.a1'), t('archibald', 'dlg.archibald.keepers.a2')] },
    { id: 'gallery', if: { flags: ['e45'], not: ['e50'] }, lines: [t('archibald', 'dlg.archibald.gallery.a1'), t('archibald', 'dlg.archibald.gallery.a2')] },
    // In the chamber, once Pognon is gone: the hint said in CUT08, for whoever missed it.
    { id: 'search', if: { flags: ['e50'], not: ['deedFound'] }, lines: [t('archibald', 'cut08.archibald2')] },
    { id: 'way', if: { flags: ['deedFound'], not: ['e51'] }, lines: [t('archibald', 'dlg.archibald.way.a1')] },
  ],
  zoe: [
    { id: 'pognon', if: { flags: ['e50'], not: ['deedFound'] }, lines: [t('zoe', 'dlg.zoe.pognon.a1')] },
    { id: 'bemol', if: { flags: ['deedFound'], not: ['e51'] }, lines: [t('zoe', 'dlg.zoe.bemol.a1')], do: [{ clue: 'bemolMelody' }] },
  ],
  // The night of chapter 4: Bernard guards the limousine and has the key of the padlock of the wash-house.
  bernard: [{ id: 'padlock', if: { flags: ['e45'], not: ['got_padlockKey'] }, lines: [t('bernard', 'dlg.bernard.padlock.a1'), t('bernard', 'dlg.bernard.padlock.a2')], do: [{ give: 'padlockKey' }, { set: 'got_padlockKey' }, { sound: 'take' }] }],
  pognon: [
    { id: 'claim1', if: { flags: ['e51'], not: ['e53'] }, lines: [t('pognon', 'claim.1')] },
    { id: 'claim2', if: { flags: ['e53'], not: ['e54'] }, lines: [t('pognon', 'claim.2')] },
    { id: 'claim3', if: { flags: ['e54'], not: ['e55'] }, lines: [t('pognon', 'claim.3')] },
  ],
};

export const GOALS4: readonly Goal[] = [
  { id: 'light', from: 'e45', done: 'e46' },
  { id: 'enter', from: 'e45', done: 'lavoir_open' },
  { id: 'water', from: 'e46', done: 'e47' },
  { id: 'way', from: 'e47', done: 'rubble_clear' },
  { id: 'guardians', from: 'rubble_clear', done: 'e49' },
  { id: 'seal', from: 'e49', done: 'deedFound' },
  { id: 'out', from: 'deedFound', done: 'e51' },
  { id: 'petition', from: 'e51', done: 'e52' },
  { id: 'stamp', from: 'e52', done: 'stamped' },
  { id: 'stop', from: 'e51', done: 'e55' },
];

export const CUTSCENES4: Partial<Record<SceneId, readonly { who: Speaker; key: string }[]>> = {
  cut08: [t('narrator', 'cut08.1'), t('pognon', 'cut08.2'), t('narrator', 'cut08.3'), t('narrator', 'chamber.bucket'), t('pognon', 'cut08.pognon'), t('archibald', 'cut08.archibald'), t('pognon', 'cut08.6'), t('narrator', 'cut08.7'), t('archibald', 'cut08.archibald2')],
  cut09: [t('narrator', 'cut09.1'), t('archibald', 'deed.text'), t('archibald', 'cut09.6'), t('hero', 'cut09.7'), t('zoe', 'cut09.3'), t('zoe', 'cut09.5')],
  cut11: [t('narrator', 'cut11.1'), t('bemol', 'cut11.2'), t('narrator', 'cut11.3'), t('narrator', 'cut09.4')],
  cut10: [t('pognon', 'cut10.0'), t('narrator', 'cut10.1'), t('tampon', 'cut10.tampon'), t('pognon', 'cut10.2'), t('bernard', 'cut10.3'), t('zoe', 'cut10.zoe'), t('narrator', 'cut10.niveau'), t('narrator', 'cut10.4')],
};
