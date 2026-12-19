// One complete solution of chapters 1 and 2, as engine actions. Used by the tests and to generate the Maestro
// walkthrough, so that the scripted player and the engine can never drift apart.
import { Action, ItemId, PlaceId, RopeId } from './types';

const exit = (hotspot: string): Action => ({ type: 'exit', hotspot });
const take = (hotspot: string): Action => ({ type: 'verb', verb: 'take', hotspot });
const give = (item: ItemId, hotspot: string): Action => ({ type: 'use', item, hotspot });
const open = (hotspot: string): Action => ({ type: 'verb', verb: 'use', hotspot });
const combine = (a: ItemId, b: ItemId): Action => ({ type: 'combine', a, b });
const travel = (place: PlaceId): Action => ({ type: 'travel', place });
const key = (k: number): Action => ({ type: 'pianoKey', key: k });
const rope = (r: RopeId): Action => ({ type: 'rope', rope: r });
const done: Action = { type: 'sceneDone' };

export const CHAPTER1: readonly Action[] = [
  exit('home.door'),
  take('street.envelope'),
  { type: 'inspect', item: 'envelope' },
  take('street.stepladder'),
  exit('street.door'),
  take('home.coatRack'),
  take('home.magnet'),
  combine('hanger', 'magnet'),
  give('hook', 'home.wardrobe'),
  give('chestKey', 'home.chest'),
  combine('loupe', 'photo'),
  travel('centre'),
  done, // CUT02
  give('stepladder', 'centre.bernard'),
  exit('centre.bakeryDoor'),
  give('crate', 'bakery.baker'),
  exit('bakery.door'),
  exit('centre.mairieDoor'),
  give('chouquettes', 'mairie.tampon'),
  exit('mairie.archivesDoor'),
  open('archives.cabinet'),
  { type: 'drawer', n: 12 },
  { type: 'drawer', n: 21 },
  combine('compass', 'plan'),
  done, // CUT03
  done, // chapter 1 end screen
];

export const CHAPTER2: readonly Action[] = [
  travel('lavoir'),
  take('lavoir.brush'),
  take('lavoir.bucket'),
  give('brush', 'lavoir.mossStone'),
  give('bucket', 'lavoir.basin'),
  combine('bucketFull', 'brush'),
  travel('mediaOut'),
  exit('mediaOut.entrance'),
  give('readerCard', 'mediaIn.archibald'),
  travel('music'),
  take('music.stand'),
  open('music.piano'),
  key(4),
  key(2),
  key(0),
  key(5),
  open('music.lockers'),
  { type: 'padlock', code: '5316' },
  travel('lavoir'),
  give('oil', 'lavoir.sluice'),
  take('lavoir.tube'),
  travel('school'),
  give('brush', 'school.board'),
  travel('church'),
  give('oldKey', 'church.belfryDoor'),
  exit('church.belfryDoor'),
  open('belfry.ropes'),
  rope('l'),
  rope('s'),
  rope('m'),
  take('belfry.sill'),
  combine('note1', 'plan'),
  travel('mediaOut'),
  exit('mediaOut.entrance'),
  give('planFull', 'mediaIn.archibald'),
  done, // CUT04
  done, // chapter 2 end screen
];

export const SOLUTION: readonly Action[] = [...CHAPTER1, ...CHAPTER2];
