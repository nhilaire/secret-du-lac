// Chapter 2 (PRD "Chapter 2: Le secret du lac"): the leisure park, the chess table, the lake, its island and
// Square Bellevue.
import { Hotspot, Place } from '../types';
import { exit, floor, person, take, thing, USE } from './kit';

export const PLACES2: readonly Place[] = [
  { id: 'park', pin: { x: 196, y: 44 }, walk: floor(122), entry: { map: { x: 30, y: 140 }, chess: { x: 290, y: 132 }, lake: { x: 160, y: 126 } } },
  { id: 'chess', walk: floor(122), entry: { map: { x: 60, y: 136 }, park: { x: 30, y: 130 } } },
  { id: 'lake', walk: floor(124), entry: { map: { x: 40, y: 138 }, park: { x: 30, y: 132 }, island: { x: 262, y: 136 } } },
  { id: 'island', walk: floor(124), entry: { map: { x: 60, y: 136 }, lake: { x: 44, y: 136 } } },
  { id: 'bellevue', pin: { x: 96, y: 52 }, walk: floor(122), entry: { map: { x: 30, y: 140 } } },
];

export const HOTSPOTS2: readonly Hotspot[] = [
  // Entrée du parc de loisirs
  thing('park', 'gate', 8, 40, 34, 76, 30, 128, USE),
  thing('park', 'mapBoard', 52, 52, 40, 40, 72, 128),
  thing('park', 'kiosk', 96, 28, 44, 38, 120, 126, USE),
  person('park', 'loulou', 104, 68, 94, 134, { not: ['night'] }),
  exit('park', 'pathLake', 'lake', 146, 56, 36, 60, 164, 124),
  thing('park', 'stakes', 190, 92, 26, 26, 202, 132),
  thing('park', 'van', 224, 58, 54, 46, 250, 128, USE),
  thing('park', 'table', 224, 112, 36, 22, 242, 140),
  thing('park', 'stick', 262, 110, 22, 22, 272, 140, take('iceStick')),
  exit('park', 'pathChess', 'chess', 288, 60, 26, 48, 300, 128),

  // La table d'échecs
  exit('chess', 'path', 'park', 8, 56, 28, 62, 26, 128),
  thing('chess', 'bush', 44, 78, 40, 40, 64, 130, USE),
  thing('chess', 'bench', 92, 96, 40, 24, 112, 134),
  thing('chess', 'table', 146, 84, 56, 36, 174, 134, USE),
  person('chess', 'gerard', 210, 68, 200, 134, { not: ['night'] }),
  thing('chess', 'thermos', 240, 98, 22, 22, 250, 134, { if: { not: ['got_thermos'] } }),
  thing('chess', 'pine', 268, 24, 40, 60, 288, 128, USE),
  thing('chess', 'pinecone', 272, 118, 22, 22, 282, 136, take('pinecone')),

  // Le lac
  exit('lake', 'path', 'park', 8, 60, 28, 60, 26, 130),
  person('lake', 'zoe', 44, 70, 72, 136, { not: ['night'] }),
  thing('lake', 'duck', 84, 96, 26, 24, 96, 136, { if: { not: ['duck_gone'] } }),
  thing('lake', 'nest', 84, 96, 26, 24, 96, 136, take('queen', { keep: true, if: { flags: ['duck_gone'] } })),
  // The pebbles never run out: the rule that answers Take leaves them there.
  thing('lake', 'pebbles', 118, 120, 30, 22, 132, 138, { grab: true }),
  person('lake', 'niveau', 160, 66, 150, 134, { not: ['niveau_away', 'night'] }),
  thing('lake', 'tripod', 188, 74, 24, 44, 198, 134, { if: { not: ['e30'] } }),
  thing('lake', 'case', 216, 98, 24, 22, 226, 134, take('report', { keep: true, if: { not: ['e30'] } })),
  exit('lake', 'boat', 'island', 248, 92, 44, 28, 268, 134, { flags: ['e30'] }),
  thing('lake', 'buoy', 294, 60, 22, 26, 300, 132, take('lifebuoy')),

  // L'île du lac
  exit('island', 'boat', 'lake', 8, 96, 40, 28, 40, 134),
  thing('island', 'perch', 70, 40, 40, 70, 90, 130, USE),
  thing('island', 'stone', 130, 84, 56, 36, 158, 134, USE),
  thing('island', 'heron', 210, 58, 26, 56, 222, 132, USE),
  thing('island', 'willow', 256, 20, 50, 90, 280, 130),

  // Square Bellevue
  thing('bellevue', 'bench', 20, 98, 40, 22, 40, 134, USE),
  thing('bellevue', 'lamp', 74, 10, 26, 104, 88, 130, USE),
  thing('bellevue', 'lime', 112, 14, 60, 80, 140, 128, take('limeBlossom', { keep: true })),
  thing('bellevue', 'hut', 190, 44, 36, 36, 208, 128, USE),
  thing('bellevue', 'view', 268, 30, 44, 40, 290, 128),
  thing('bellevue', 'glove', 270, 116, 22, 22, 280, 138, take('glove')),

  // What chapter 2 needs from the town of chapter 1 (PRD: the objects of chapter 2 come from places already visited).
  thing('church', 'rake', 96, 66, 22, 50, 106, 130, take('rake', { if: { flags: ['e20'] } })),
  thing('mairie', 'ribbon', 234, 80, 22, 22, 244, 132, take('ribbon')),
  thing('archives', 'tornPhoto', 58, 72, 22, 22, 68, 130, take('piece1', { if: { flags: ['e20'] } })),
  thing('lavoir', 'slate', 154, 122, 22, 22, 164, 136, take('pebble', { if: { flags: ['e20'] } })),
];
