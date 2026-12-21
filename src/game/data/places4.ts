// Chapter 4 (PRD "Chapter 4: La chambre des trois gardiens"): the gallery under the lavoir, the door and the
// chamber; and the epilogue: inside the Xéraco village hall.
import { Hotspot, Place } from '../types';
import { exit, floor, person, thing, USE } from './kit';

export const PLACES4: readonly Place[] = [
  // `map` is the entrance of the gallery: Nico is put back there when the water rises.
  { id: 'gallery', walk: floor(124), entry: { map: { x: 40, y: 134 }, lavoir: { x: 40, y: 134 }, guardians: { x: 284, y: 132 } } },
  { id: 'guardians', walk: floor(124), entry: { map: { x: 60, y: 136 }, gallery: { x: 40, y: 132 }, chamber: { x: 160, y: 128 } } },
  { id: 'chamber', walk: floor(124), entry: { map: { x: 60, y: 136 }, guardians: { x: 40, y: 132 } } },
  { id: 'hall', walk: floor(126), entry: { map: { x: 60, y: 138 }, xeraco: { x: 40, y: 134 } } },
];

export const HOTSPOTS4: readonly Hotspot[] = [
  // La galerie sous le lavoir
  exit('gallery', 'out', 'lavoir', 8, 50, 30, 70, 30, 128),
  thing('gallery', 'lintel', 44, 26, 50, 26, 68, 128),
  thing('gallery', 'valveTower', 104, 70, 28, 34, 118, 130, USE),
  thing('gallery', 'valveBoard', 144, 70, 28, 34, 158, 130, USE),
  thing('gallery', 'valveStar', 184, 70, 28, 34, 198, 130, USE),
  thing('gallery', 'wall', 222, 36, 40, 30, 242, 128),
  exit('gallery', 'passage', 'guardians', 274, 60, 38, 60, 290, 130, { flags: ['e47'] }),

  // La porte des trois gardiens
  exit('guardians', 'back', 'gallery', 8, 56, 28, 64, 28, 130),
  thing('guardians', 'socketTower', 52, 70, 24, 24, 64, 130),
  thing('guardians', 'socketBoard', 84, 70, 24, 24, 96, 130),
  exit('guardians', 'door', 'chamber', 136, 34, 48, 82, 160, 126, { flags: ['e49'] }),
  thing('guardians', 'socketStar', 196, 70, 24, 24, 208, 130),
  thing('guardians', 'rings', 232, 50, 60, 60, 262, 130, USE),

  // La chambre des trois gardiens
  exit('chamber', 'door', 'guardians', 8, 56, 28, 64, 28, 130),
  thing('chamber', 'gate', 56, 30, 40, 80, 76, 128),
  thing('chamber', 'spring', 108, 90, 60, 28, 138, 134, USE),
  thing('chamber', 'pedestal', 190, 86, 36, 32, 232, 136, USE),
  thing('chamber', 'copper', 196, 62, 24, 24, 232, 136, { grab: true, if: { not: ['e50'] } }),
  thing('chamber', 'bucket', 196, 62, 24, 24, 232, 136, { if: { flags: ['e50'] } }),
  thing('chamber', 'base', 188, 118, 40, 22, 232, 140),

  // Dans la salle des fêtes Xéraco
  exit('hall', 'doors', 'xeraco', 8, 56, 28, 64, 28, 132),
  thing('hall', 'audience', 50, 98, 90, 26, 96, 136),
  thing('hall', 'banner', 160, 16, 120, 30, 220, 130),
  thing('hall', 'lectern', 176, 76, 26, 40, 188, 134, USE),
  person('hall', 'pognon', 208, 64, 198, 136, { flags: ['e51'], not: ['e55'] }),
  thing('hall', 'model', 246, 78, 44, 36, 266, 134, USE),
];
