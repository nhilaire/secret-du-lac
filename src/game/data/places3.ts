// Chapter 3 (PRD "Chapter 3: Dans les coulisses du Pognon Palace"): the sports complex (stadium, gym, dojo), the
// school Les Bruyères, the Xéraco village hall and its dressing room.
import { Hotspot, Place } from '../types';
import { exit, floor, person, take, thing, USE } from './kit';

export const PLACES3: readonly Place[] = [
  { id: 'stadium', pin: { x: 130, y: 150 }, walk: floor(120), entry: { map: { x: 100, y: 142 }, gym: { x: 24, y: 128 }, dojo: { x: 56, y: 128 } } },
  { id: 'gym', walk: floor(124), entry: { map: { x: 60, y: 136 }, stadium: { x: 40, y: 130 } } },
  { id: 'dojo', walk: floor(124), entry: { map: { x: 60, y: 136 }, stadium: { x: 40, y: 130 } } },
  { id: 'bruyeres', pin: { x: 22, y: 40 }, walk: floor(122), entry: { map: { x: 30, y: 140 } } },
  { id: 'xeraco', pin: { x: 290, y: 140 }, walk: floor(122), entry: { map: { x: 30, y: 140 }, backroom: { x: 284, y: 130 }, hall: { x: 140, y: 128 } } },
  { id: 'backroom', walk: floor(124), entry: { map: { x: 60, y: 136 }, xeraco: { x: 40, y: 130 } } },
];

export const HOTSPOTS3: readonly Hotspot[] = [
  // Le complexe sportif : le stade
  exit('stadium', 'gymDoor', 'gym', 8, 58, 28, 58, 24, 126, { not: ['night'] }),
  exit('stadium', 'dojoDoor', 'dojo', 40, 58, 28, 58, 54, 126, { not: ['night'] }),
  thing('stadium', 'stand', 76, 50, 34, 34, 92, 126),
  thing('stadium', 'scoreboard', 116, 8, 60, 34, 146, 126),
  thing('stadium', 'box', 116, 70, 24, 30, 128, 126, USE),
  thing('stadium', 'mic', 146, 76, 22, 34, 156, 128, USE),
  person('stadium', 'gazon', 176, 68, 166, 132, { not: ['night'] }),
  thing('stadium', 'sandpit', 104, 126, 60, 22, 134, 124, USE),
  thing('stadium', 'caravan', 214, 44, 72, 60, 250, 126),
  // On the night of chapter 4 Bernard guards Pognon's limousine in front of the village hall.
  person('stadium', 'bernard', 222, 62, 234, 126, { not: ['e45'] }),
  thing('stadium', 'megaphone', 258, 106, 22, 22, 268, 134, take('megaphone')),
  thing('stadium', 'cone', 292, 112, 22, 24, 300, 140, take('cone')),

  // Le gymnase
  exit('gym', 'door', 'stadium', 8, 50, 30, 70, 30, 128),
  thing('gym', 'elecCabinet', 46, 54, 26, 40, 58, 128, USE),
  person('gym', 'sifflet', 80, 66, 72, 134, { not: ['night'] }),
  thing('gym', 'whiteboard', 112, 36, 40, 30, 132, 128),
  thing('gym', 'balls', 112, 92, 36, 26, 130, 132),
  thing('gym', 'hoop', 168, 14, 44, 40, 190, 128),
  thing('gym', 'markTriangle', 158, 126, 24, 22, 170, 138, USE),
  thing('gym', 'markSquare', 192, 126, 24, 22, 204, 138, USE),
  thing('gym', 'markCircle', 226, 126, 24, 22, 238, 138, USE),
  thing('gym', 'trophies', 226, 44, 44, 60, 248, 128, USE),
  thing('gym', 'resin', 280, 98, 22, 22, 290, 132, take('resin')),

  // Le dojo
  exit('dojo', 'door', 'stadium', 8, 50, 30, 70, 30, 128),
  thing('dojo', 'grades', 50, 34, 44, 36, 72, 128),
  thing('dojo', 'rack', 104, 56, 70, 40, 140, 128, USE),
  person('dojo', 'tatami', 186, 66, 176, 134, { not: ['night'] }),
  thing('dojo', 'diploma', 220, 30, 32, 30, 236, 128),
  thing('dojo', 'mat', 200, 126, 60, 22, 230, 136, USE),
  thing('dojo', 'flyer', 272, 84, 22, 22, 282, 130, take('judoFlyer')),

  // Devant l'école Les Bruyères
  thing('bruyeres', 'clock', 60, 20, 36, 90, 78, 128, USE),
  thing('bruyeres', 'gate', 110, 48, 80, 68, 150, 128, USE),
  thing('bruyeres', 'plaque', 198, 58, 28, 28, 212, 128),
  thing('bruyeres', 'heather', 236, 96, 44, 24, 258, 132, USE),
  thing('bruyeres', 'bookBox', 286, 70, 26, 44, 296, 130, USE),

  // Devant la salle des fêtes Xéraco
  thing('xeraco', 'limo', 8, 84, 56, 34, 40, 134, USE),
  thing('xeraco', 'poster', 72, 36, 30, 44, 86, 128),
  exit('xeraco', 'mainDoors', 'hall', 112, 46, 56, 70, 140, 126, { flags: ['e51'] }),
  thing('xeraco', 'window', 178, 54, 40, 40, 198, 128, USE),
  thing('xeraco', 'pen', 222, 112, 22, 22, 232, 138, take('goldPen')),
  exit('xeraco', 'stageDoor', 'backroom', 268, 56, 30, 62, 284, 128, { flags: ['stage_open'] }),
  person('xeraco', 'pognon', 244, 70, 234, 134, { flags: ['e34'], not: ['e43'] }),
  person('xeraco', 'bernard', 236, 70, 228, 134, { flags: ['e45'], not: ['e51'] }),

  // La loge
  exit('backroom', 'door', 'xeraco', 8, 50, 30, 70, 30, 128),
  thing('backroom', 'rail', 50, 40, 50, 70, 76, 128, USE),
  // Carried into the hall for the presentation (E51).
  thing('backroom', 'model', 112, 70, 70, 46, 146, 132, { use: true, if: { not: ['e51'] } }),
  thing('backroom', 'briefcase', 194, 92, 36, 24, 212, 134, USE),
  thing('backroom', 'mirror', 244, 34, 36, 60, 262, 128, USE),

  // What chapter 3 needs from the town of chapter 1: the colander of Nico's kitchen, there from the start.
  thing('home', 'colander', 258, 92, 22, 22, 266, 130, take('colander')),
];
