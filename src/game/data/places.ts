// The 13 scenes of version 0.1.0 (PRD "Places and exits", open town): walkable areas, entries, hotspots and exits.
// Coordinates are logical pixels of the 320x180 scene; the art is painted to match these rectangles.
import { CharacterId, Cond, Hotspot, ItemId, Place, PlaceId, Point } from '../types';

// The scene art uses the top of the screen; the inventory bar covers the strip below FLOOR_BOTTOM.
export const FLOOR_BOTTOM = 152;

const floor = (top: number): Point[] => [
  { x: 8, y: top },
  { x: 312, y: top },
  { x: 312, y: FLOOR_BOTTOM - 2 },
  { x: 8, y: FLOOR_BOTTOM - 2 },
];

export const PLACES: readonly Place[] = [
  { id: 'street', pin: { x: 44, y: 128 }, walk: floor(118), entry: { map: { x: 30, y: 136 }, home: { x: 158, y: 122 } } },
  { id: 'home', walk: floor(122), entry: { map: { x: 60, y: 134 }, street: { x: 40, y: 128 } } },
  { id: 'centre', pin: { x: 150, y: 96 }, walk: floor(122), entry: { map: { x: 150, y: 142 }, bakery: { x: 34, y: 128 }, mairie: { x: 296, y: 128 } } },
  { id: 'bakery', walk: floor(124), entry: { map: { x: 60, y: 136 }, centre: { x: 40, y: 130 } } },
  { id: 'mairie', walk: floor(124), entry: { map: { x: 60, y: 136 }, centre: { x: 40, y: 130 }, archives: { x: 290, y: 130 } } },
  { id: 'archives', walk: floor(124), entry: { map: { x: 60, y: 136 }, mairie: { x: 40, y: 130 } } },
  { id: 'lavoir', pin: { x: 40, y: 84 }, walk: floor(124), entry: { map: { x: 20, y: 140 } } },
  { id: 'mediaOut', pin: { x: 214, y: 132 }, walk: floor(122), entry: { map: { x: 30, y: 140 }, mediaIn: { x: 160, y: 126 } } },
  { id: 'mediaIn', walk: floor(124), entry: { map: { x: 60, y: 136 }, mediaOut: { x: 40, y: 130 } } },
  { id: 'music', pin: { x: 262, y: 84 }, walk: floor(124), entry: { map: { x: 20, y: 140 } } },
  { id: 'school', pin: { x: 276, y: 40 }, walk: floor(124), entry: { map: { x: 20, y: 140 } } },
  { id: 'church', pin: { x: 118, y: 104 }, walk: floor(122), entry: { map: { x: 20, y: 140 }, belfry: { x: 222, y: 128 } } },
  { id: 'belfry', walk: floor(124), entry: { map: { x: 60, y: 136 }, church: { x: 40, y: 132 } } },
];

type Extra = Partial<Pick<Hotspot, 'take' | 'keep' | 'use' | 'if' | 'openIf'>>;

function thing(place: PlaceId, name: string, x: number, y: number, w: number, h: number, ax: number, ay: number, extra: Extra = {}): Hotspot {
  return { id: `${place}.${name}`, place, rect: { x, y, w, h }, at: { x: ax, y: ay }, kind: 'thing', ...extra };
}

function person(place: PlaceId, who: CharacterId, x: number, y: number, ax: number, ay: number, cond?: Cond): Hotspot {
  return { id: `${place}.${who}`, place, rect: { x, y, w: 24, h: 48 }, at: { x: ax, y: ay }, kind: 'character', who, ...(cond ? { if: cond } : {}) };
}

function exit(place: PlaceId, name: string, to: PlaceId, x: number, y: number, w: number, h: number, ax: number, ay: number, openIf?: Cond): Hotspot {
  return { id: `${place}.${name}`, place, rect: { x, y, w, h }, at: { x: ax, y: ay }, kind: 'exit', to, ...(openIf ? { openIf } : {}) };
}

const take = (item: ItemId, extra: Extra = {}): Extra => ({ take: item, ...extra });
const USE: Extra = { use: true };

export const HOTSPOTS: readonly Hotspot[] = [
  // Devant la maison de Nico
  exit('street', 'door', 'home', 140, 52, 36, 60, 158, 122),
  thing('street', 'envelope', 144, 114, 28, 22, 158, 128, take('envelope')),
  thing('street', 'doormat', 144, 114, 28, 22, 158, 128, { if: { flags: ['taken.street.envelope'] } }),
  thing('street', 'mailbox', 196, 70, 24, 30, 208, 124, USE),
  thing('street', 'stepladder', 60, 56, 26, 60, 74, 124, take('stepladder')),
  thing('street', 'window', 226, 50, 40, 36, 246, 124),
  thing('street', 'flowerpot', 100, 92, 22, 24, 110, 124, take('flowerpot')),

  // Chez Nico
  exit('home', 'door', 'street', 8, 50, 30, 70, 30, 126),
  thing('home', 'coatRack', 46, 44, 24, 60, 58, 126, take('hanger', { keep: true })),
  thing('home', 'wardrobe', 84, 36, 44, 76, 106, 126),
  thing('home', 'chest', 140, 90, 40, 26, 160, 128),
  thing('home', 'sofa', 190, 84, 56, 30, 218, 128, USE),
  thing('home', 'tv', 254, 56, 32, 30, 270, 128, USE),
  thing('home', 'magnet', 292, 50, 22, 24, 300, 128, take('magnet')),
  thing('home', 'fridge', 290, 76, 26, 40, 300, 128, USE),

  // Centre-ville
  exit('centre', 'bakeryDoor', 'bakery', 8, 54, 36, 62, 28, 126),
  exit('centre', 'mairieDoor', 'mairie', 290, 54, 26, 62, 300, 126),
  thing('centre', 'bench', 50, 98, 36, 22, 68, 132, USE),
  thing('centre', 'fountain', 96, 84, 64, 36, 128, 134, USE),
  // On the rim of the fountain: listed after it, so that its touch area lies on top where they overlap.
  thing('centre', 'coin', 92, 100, 22, 22, 100, 134, take('coin')),
  person('centre', 'pognon', 172, 72, 162, 134),
  thing('centre', 'billboard', 208, 14, 74, 50, 222, 126),
  person('centre', 'bernard', 236, 70, 222, 128),

  // La boulangerie
  exit('bakery', 'door', 'centre', 8, 50, 30, 70, 30, 128),
  thing('bakery', 'shelf', 56, 40, 60, 44, 86, 128, USE),
  thing('bakery', 'baguette', 56, 92, 26, 26, 70, 130, take('baguette')),
  thing('bakery', 'string', 216, 72, 22, 22, 226, 132, take('string')),
  person('bakery', 'baker', 138, 62, 150, 132),
  thing('bakery', 'counter', 176, 94, 66, 24, 208, 132),
  thing('bakery', 'bell', 256, 58, 22, 22, 266, 130, USE),

  // Accueil de la mairie
  exit('mairie', 'door', 'centre', 8, 50, 30, 70, 30, 128),
  thing('mairie', 'files', 56, 68, 40, 46, 76, 130, USE),
  person('mairie', 'tampon', 126, 64, 128, 134, { not: ['e07'] }),
  thing('mairie', 'inkpad', 164, 77, 22, 22, 176, 132, take('inkpad')),
  thing('mairie', 'desk', 164, 94, 54, 26, 190, 132),
  thing('mairie', 'board', 228, 40, 40, 36, 248, 128),
  exit('mairie', 'archivesDoor', 'archives', 284, 50, 30, 70, 296, 128, { flags: ['e07'] }),

  // Archives ouvertes au public
  exit('archives', 'door', 'mairie', 8, 50, 30, 70, 30, 128),
  thing('archives', 'photos', 54, 38, 42, 32, 76, 128),
  thing('archives', 'cabinet', 110, 36, 90, 76, 155, 128, USE),
  thing('archives', 'table', 212, 92, 56, 24, 240, 132),
  thing('archives', 'lamp', 278, 48, 24, 42, 290, 130, USE),

  // Le lavoir
  thing('lavoir', 'brush', 24, 60, 22, 22, 36, 128, take('brush')),
  thing('lavoir', 'washStones', 30, 98, 44, 22, 52, 132),
  thing('lavoir', 'soap', 52, 74, 22, 22, 62, 128, take('soap')),
  thing('lavoir', 'oilCan', 84, 102, 22, 22, 96, 132, take('oilCan')),
  thing('lavoir', 'mossStone', 124, 66, 48, 32, 148, 128),
  thing('lavoir', 'tube', 126, 100, 24, 22, 138, 132, take('note1', { if: { flags: ['e15'] } })),
  thing('lavoir', 'basin', 180, 96, 70, 24, 214, 132),
  thing('lavoir', 'sluice', 262, 72, 30, 36, 276, 130, USE),

  // Devant la médiathèque
  thing('mediaOut', 'bikeRack', 12, 96, 36, 24, 30, 132),
  thing('mediaOut', 'elephant', 60, 70, 56, 46, 88, 132, USE),
  exit('mediaOut', 'entrance', 'mediaIn', 140, 44, 40, 72, 160, 126),
  thing('mediaOut', 'chessTable', 200, 92, 44, 26, 222, 134, USE),
  thing('mediaOut', 'pawn', 246, 100, 22, 22, 252, 136, take('pawn')),
  thing('mediaOut', 'board', 262, 60, 30, 36, 276, 128),

  // La médiathèque
  exit('mediaIn', 'door', 'mediaOut', 8, 50, 30, 70, 30, 128),
  thing('mediaIn', 'shelves', 52, 30, 84, 70, 94, 128, USE),
  person('mediaIn', 'archibald', 176, 66, 164, 134),
  thing('mediaIn', 'table', 210, 96, 52, 24, 236, 134, take('scoreB', { keep: true })),
  thing('mediaIn', 'computer', 280, 68, 28, 32, 292, 130, USE),

  // L'école de musique
  thing('music', 'fork', 56, 50, 22, 22, 68, 132, take('fork')),
  thing('music', 'piano', 36, 72, 62, 44, 68, 132, USE),
  thing('music', 'stand', 108, 62, 24, 48, 120, 132, take('scoreA', { keep: true })),
  thing('music', 'lockers', 146, 40, 52, 70, 172, 128, USE),
  thing('music', 'poster', 208, 34, 36, 36, 226, 128),
  person('music', 'bemol', 252, 66, 240, 134),
  thing('music', 'tuba', 286, 84, 26, 32, 296, 132, USE),
  thing('music', 'oil', 288, 118, 22, 22, 296, 134, take('valveOil')),

  // Devant l'école Les 4 Saisons
  thing('school', 'hopscotch', 26, 126, 44, 22, 48, 136, USE),
  thing('school', 'bucket', 56, 98, 22, 22, 66, 134, take('bucket')),
  person('school', 'balai', 84, 68, 72, 134),
  thing('school', 'sign', 128, 20, 54, 24, 155, 128),
  thing('school', 'gate', 120, 50, 70, 66, 155, 128, USE),
  thing('school', 'board', 212, 54, 48, 46, 236, 128),

  // Devant l'église
  thing('church', 'bench', 38, 100, 42, 22, 58, 132),
  thing('church', 'bellWall', 120, 4, 70, 44, 155, 128),
  thing('church', 'porch', 138, 58, 36, 58, 156, 128, USE),
  exit('church', 'belfryDoor', 'belfry', 208, 64, 28, 54, 222, 128, { flags: ['belfry_open'] }),
  thing('church', 'board', 262, 62, 30, 36, 276, 128),

  // Le clocher
  exit('belfry', 'door', 'church', 8, 58, 28, 64, 28, 130),
  thing('belfry', 'wall', 56, 54, 46, 46, 80, 130),
  thing('belfry', 'ropes', 128, 18, 64, 92, 160, 130, USE),
  thing('belfry', 'pigeon', 234, 50, 26, 24, 246, 130, { if: { not: ['pigeon_gone'] } }),
  thing('belfry', 'sill', 234, 50, 26, 24, 246, 130, take('note4', { if: { flags: ['pigeon_gone'] } })),
  thing('belfry', 'window', 272, 40, 34, 44, 286, 130),
];

export const placeOf = (id: PlaceId): Place => PLACES.find((p) => p.id === id) as Place;
export const hotspotOf = (id: string): Hotspot | undefined => HOTSPOTS.find((h) => h.id === id);
