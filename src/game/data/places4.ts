// Chapter 4 (PRD "Chapter 4: La chambre des trois gardiens"): the gallery under the lavoir, the junction of the
// galleries, the rockfall, the door, the chamber and the crypt under the church, the way out; and the epilogue:
// inside the Xéraco village hall.
import { Hotspot, Place } from '../types';
import { exit, floor, person, thing, USE } from './kit';

export const PLACES4: readonly Place[] = [
  // `map` is the entrance of the gallery: Nico is put back there when the water rises.
  { id: 'gallery', walk: floor(124), entry: { map: { x: 40, y: 134 }, lavoir: { x: 40, y: 134 }, junction: { x: 284, y: 132 } } },
  { id: 'junction', walk: floor(124), entry: { map: { x: 40, y: 134 }, gallery: { x: 40, y: 134 }, rubble: { x: 240, y: 130 } } },
  { id: 'rubble', walk: floor(124), entry: { map: { x: 40, y: 134 }, junction: { x: 40, y: 134 }, guardians: { x: 284, y: 130 } } },
  { id: 'guardians', walk: floor(124), entry: { map: { x: 60, y: 136 }, rubble: { x: 40, y: 132 }, chamber: { x: 160, y: 128 } } },
  { id: 'chamber', walk: floor(124), entry: { map: { x: 60, y: 136 }, guardians: { x: 40, y: 132 }, crypt: { x: 76, y: 130 } } },
  // `map` is the foot of the stairs: the crypt has no pin, Nico is only ever put back there.
  { id: 'crypt', walk: floor(124), entry: { map: { x: 40, y: 134 }, chamber: { x: 40, y: 134 } } },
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
  exit('gallery', 'passage', 'junction', 274, 60, 38, 60, 290, 130, { flags: ['e47'] }),

  // Le carrefour des galeries: three tunnels; the plan of 1850 and the compass on the wind rose tell the right one.
  exit('junction', 'back', 'gallery', 8, 50, 30, 70, 30, 128),
  thing('junction', 'tunnelLeft', 62, 40, 40, 66, 82, 126, USE),
  thing('junction', 'tunnelMid', 132, 36, 40, 70, 152, 126, USE),
  exit('junction', 'tunnelRight', 'rubble', 202, 40, 40, 66, 222, 126, { flags: ['oriented'] }),
  thing('junction', 'rose', 108, 116, 84, 24, 150, 138, USE),
  thing('junction', 'sign', 262, 54, 34, 44, 276, 128),

  // L'éboulement: the long rake brings down the stones the hand cannot reach.
  exit('rubble', 'back', 'junction', 8, 50, 30, 70, 30, 128),
  thing('rubble', 'beam', 60, 24, 40, 76, 80, 128),
  thing('rubble', 'stones', 140, 30, 96, 80, 188, 130, USE),
  exit('rubble', 'passage', 'guardians', 268, 50, 40, 62, 284, 128, { flags: ['rubble_clear'] }),

  // La porte des trois gardiens
  exit('guardians', 'back', 'rubble', 8, 56, 28, 64, 28, 130),
  thing('guardians', 'socketTower', 52, 70, 24, 24, 64, 130),
  thing('guardians', 'socketBoard', 84, 70, 24, 24, 96, 130),
  exit('guardians', 'door', 'chamber', 136, 34, 48, 82, 160, 126, { flags: ['e49'], not: ['shut'] }),
  thing('guardians', 'socketStar', 196, 70, 24, 24, 208, 130),
  thing('guardians', 'rings', 232, 50, 60, 60, 262, 130, USE),

  // La chambre des trois gardiens
  // Once Pognon is gone (E50) the door of the guardians is shut on this side until Nico is out (E51).
  exit('chamber', 'door', 'guardians', 8, 56, 28, 64, 28, 130, { not: ['shut'] }),
  // Behind the gate of the spring, stairs going up: found once the deed is out.
  exit('chamber', 'gate', 'crypt', 56, 30, 40, 80, 76, 128, { flags: ['deedFound'] }),
  thing('chamber', 'spring', 108, 90, 60, 28, 138, 134, USE),
  thing('chamber', 'pedestal', 190, 86, 36, 32, 232, 136, USE),
  thing('chamber', 'copper', 196, 62, 24, 24, 232, 136, { grab: true, if: { not: ['e50'] } }),
  thing('chamber', 'bucket', 196, 62, 24, 24, 232, 136, { if: { flags: ['e50'] } }),
  thing('chamber', 'base', 188, 118, 40, 22, 232, 140),
  // Archibald and Zoé came in behind Pognon; they stay with Nico until he is out.
  person('chamber', 'archibald', 100, 62, 112, 128, { flags: ['e50'], not: ['e51'] }),
  person('chamber', 'zoe', 160, 62, 150, 132, { flags: ['e50'], not: ['e51'] }),

  // La crypte sous l'église: the ropes of the three bells hang through the vault; the trapdoor up is blocked.
  exit('crypt', 'back', 'chamber', 8, 50, 30, 70, 30, 128),
  thing('crypt', 'hole', 144, 6, 80, 22, 184, 128),
  thing('crypt', 'ropeLarge', 150, 32, 22, 70, 160, 130, USE),
  thing('crypt', 'ropeMedium', 176, 32, 22, 70, 186, 130, USE),
  thing('crypt', 'ropeSmall', 202, 32, 22, 70, 212, 130, USE),
  exit('crypt', 'trapdoor', 'church', 250, 18, 52, 60, 270, 126, { flags: ['e51'] }),
  person('crypt', 'archibald', 64, 62, 76, 130, { flags: ['e50'], not: ['e51'] }),
  person('crypt', 'zoe', 94, 62, 104, 132, { flags: ['e50'], not: ['e51'] }),

  // Dans la salle des fêtes Xéraco
  exit('hall', 'doors', 'xeraco', 8, 56, 28, 64, 28, 132),
  thing('hall', 'audience', 50, 98, 90, 26, 96, 136),
  thing('hall', 'banner', 160, 16, 120, 30, 220, 130),
  thing('hall', 'lectern', 176, 76, 26, 40, 188, 134, USE),
  person('hall', 'pognon', 208, 64, 198, 136, { flags: ['e51'], not: ['e55'] }),
  thing('hall', 'model', 246, 78, 44, 36, 266, 134, USE),
];
