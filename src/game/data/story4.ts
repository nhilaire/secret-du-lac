// Chapter 4 (E46 to E51) and the epilogue (E52 to E55) as data: the gallery, the door of the three guardians,
// the chamber, then the petition and the village hall.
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
  // E52: the fifth signature.
  { flag: 'auto.e52', if: { flags: ['e51'], count: { of: SIGNERS.map(signatureFlag), min: SIGNATURES_NEEDED } }, do: [{ event: 'e52' }, { sound: 'success' }, say('line.e52')] },
];

const deed: readonly Fx[] = [{ event: 'e51' }, { give: 'deed' }, { give: 'petition' }, { sound: 'success' }, ...says('hero', 'line.e51', 2), { scene: 'cut09' }, { scene: 'end4' }];

export const RULES4: readonly Rule[] = [
  // ---- E46: light for the gallery ----
  { on: { inspect: 'torch' }, do: [{ clue: 'torchBatteries' }, say('item.torch.look')] },
  { on: { combine: ['megaphone', 'torch'] }, do: [{ drop: 'torch' }, { give: 'torchLit' }, { event: 'e46' }, { sound: 'success' }, ...says('hero', 'line.e46', 2)] },
  { on: { use: 'torch', on: 'lavoir.passage' }, do: [say('line.torchDead')] },
  { on: { use: 'megaphone', on: 'lavoir.passage' }, do: [say('line.megaEcho')] },

  // ---- E47: the three valves ----
  { on: { verb: 'look', on: 'gallery.lintel' }, do: [{ clue: 'gallerySentenceA' }, say('look.gallery.lintel'), say('gallery.sentence.a', 'narrator')] },
  { on: { use: 'loupe', on: 'gallery.wall' }, do: [{ clue: 'gallerySentenceB' }, say('line.wallLoupe'), say('gallery.sentence.b', 'narrator')] },
  ...(['Tower', 'Board', 'Star'] as const).flatMap((name): Rule[] => [
    { on: { verb: 'use', on: `gallery.valve${name}` }, if: { flags: ['e47'] }, do: [say('line.valvesDone')] },
    { on: { verb: 'use', on: `gallery.valve${name}` }, do: [say('line.valveTurn'), { touch: name.toLowerCase() }] },
  ]),
  { on: { special: 'valves:order' }, if: { not: ['e47'] }, do: [{ event: 'e47' }, { sound: 'water' }, ...says('hero', 'line.e47', 2)] },
  { on: { special: 'valves:fail' }, do: [{ sound: 'water' }, { back: true }, say('line.valvesFail')] },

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
  { on: { use: 'bucketSoapy', on: 'chamber.pedestal' }, if: { not: ['e50'] }, do: [{ drop: 'bucketSoapy' }, { event: 'e50' }, { sound: 'success' }, ...says('hero', 'line.e50', 3), { scene: 'cut08' }] },
  { on: { use: 'bucketSoapy', on: 'chamber.copper' }, if: { not: ['e50'] }, do: [{ drop: 'bucketSoapy' }, { event: 'e50' }, { sound: 'success' }, ...says('hero', 'line.e50', 3), { scene: 'cut08' }] },
  // Anything else is too light.
  { on: { special: 'use:chamber.pedestal' }, if: { not: ['e50'] }, do: [say('line.tooLight')] },
  { on: { special: 'use:chamber.copper' }, do: [say('line.tooLight')] },
  { on: { use: 'loupe', on: 'chamber.base' }, if: { flags: ['e50'], not: ['e51'] }, do: deed },
  { on: { use: 'loupe', on: 'chamber.base' }, if: { not: ['e50'] }, do: [say('line.baseNotNow')] },
  { on: { verb: 'look', on: 'chamber.base' }, if: { flags: ['e51'] }, do: [say('look.chamber.base.open')] },

  // ---- The epilogue: the three claims of Pognon (E53 to E55) ----
  { on: { inspect: 'petition' }, if: { flags: ['e52'] }, do: [say('item.petition.full.look')] },
  { on: { use: 'dossier', on: 'hall.pognon' }, if: { not: ['e53'] }, do: [{ event: 'e53' }, { sound: 'hall' }, say('line.e53.a'), say('line.e53.b', 'pognon'), say('claim.2', 'pognon')] },
  {
    on: { use: 'deed', on: 'hall.pognon' },
    if: { flags: ['e53'], not: ['e54'] },
    do: [{ event: 'e54' }, { sound: 'hall' }, say('line.e54.a'), say('deed.text', 'narrator'), say('line.e54.b', 'pognon'), say('claim.3', 'pognon')],
  },
  { on: { use: 'petition', on: 'hall.pognon' }, if: { flags: ['e54', 'e52'], not: ['e55'] }, do: [{ event: 'e55' }, { sound: 'hall' }, ...says('hero', 'line.e55', 2), { scene: 'cut10' }, { scene: 'end5' }] },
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
  archibald: [{ id: 'gallery', if: { flags: ['e45'], not: ['e51'] }, lines: [t('archibald', 'dlg.archibald.gallery.a1'), t('archibald', 'dlg.archibald.gallery.a2')] }],
  pognon: [
    { id: 'claim1', if: { flags: ['e51'], not: ['e53'] }, lines: [t('pognon', 'claim.1')] },
    { id: 'claim2', if: { flags: ['e53'], not: ['e54'] }, lines: [t('pognon', 'claim.2')] },
    { id: 'claim3', if: { flags: ['e54'], not: ['e55'] }, lines: [t('pognon', 'claim.3')] },
  ],
};

export const GOALS4: readonly Goal[] = [
  { id: 'light', from: 'e45', done: 'e46' },
  { id: 'water', from: 'e46', done: 'e47' },
  { id: 'guardians', from: 'e47', done: 'e49' },
  { id: 'seal', from: 'e49', done: 'e51' },
  { id: 'petition', from: 'e51', done: 'e52' },
  { id: 'stop', from: 'e51', done: 'e55' },
];

export const CUTSCENES4: Partial<Record<SceneId, readonly { who: Speaker; key: string }[]>> = {
  cut08: [t('narrator', 'cut08.1'), t('pognon', 'cut08.2'), t('narrator', 'cut08.3'), t('narrator', 'chamber.bucket'), t('pognon', 'cut08.pognon'), t('archibald', 'cut08.archibald'), t('pognon', 'cut08.6')],
  cut09: [t('narrator', 'cut09.1'), t('archibald', 'deed.text'), t('zoe', 'cut09.3'), t('narrator', 'cut09.4')],
  cut10: [t('narrator', 'cut10.1'), t('pognon', 'cut10.2'), t('bernard', 'cut10.3'), t('narrator', 'cut10.4')],
};
