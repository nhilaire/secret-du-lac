// Types of the adventure engine. Pure data: no React, no timers. The story lives in `data/`, the rules in `core.ts`.

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Facing = 'left' | 'right' | 'up' | 'down';

export type PlaceId =
  | 'street'
  | 'home'
  | 'centre'
  | 'bakery'
  | 'mairie'
  | 'archives'
  | 'lavoir'
  | 'mediaOut'
  | 'mediaIn'
  | 'music'
  | 'school'
  | 'church'
  | 'belfry';

export type CharacterId = 'pognon' | 'bernard' | 'baker' | 'tampon' | 'archibald' | 'bemol' | 'balai';

export type Speaker = 'hero' | CharacterId | 'zoe' | 'narrator';

export type ItemId =
  | 'envelope'
  | 'photo'
  | 'letter'
  | 'hanger'
  | 'magnet'
  | 'hook'
  | 'chestKey'
  | 'loupe'
  | 'compass'
  | 'stepladder'
  | 'flowerpot'
  | 'flyer'
  | 'coin'
  | 'string'
  | 'baguette'
  | 'inkpad'
  | 'magnetLine'
  | 'chouquettes'
  | 'plan'
  | 'brush'
  | 'bucket'
  | 'bucketFull'
  | 'bucketSoapy'
  | 'soap'
  | 'oilCan'
  | 'oilCanFull'
  | 'valveOil'
  | 'pawn'
  | 'fork'
  | 'scoreA'
  | 'scoreB'
  | 'readerCard'
  | 'score'
  | 'oldKey'
  | 'note1'
  | 'note2'
  | 'note3'
  | 'note4'
  | 'fragmentTower'
  | 'planFull';

export type EventId =
  | 'e01'
  | 'e02'
  | 'e03'
  | 'e04'
  | 'e05'
  | 'e06'
  | 'e07'
  | 'e08'
  | 'e09'
  | 'e10'
  | 'e11'
  | 'e12'
  | 'e13'
  | 'e14'
  | 'e15'
  | 'e16'
  | 'e17'
  | 'e18'
  | 'e19'
  | 'e20';

export type ClueId =
  | 'photoBack'
  | 'stamp'
  | 'tamponBreak'
  | 'bakerCoin'
  | 'planOriented'
  | 'keyLost'
  | 'fountainKey'
  | 'archCard'
  | 'planNoNames'
  | 'inscTop'
  | 'inscBottom'
  | 'fourPlaces'
  | 'bemolCode'
  | 'poster'
  | 'noteNames'
  | 'balaiWater'
  | 'drawing';

export type Verb = 'look' | 'take' | 'use' | 'talk';

// Sub-views opened over the scene.
export type ViewId = 'cabinet' | 'piano' | 'padlock' | 'ropes' | 'photo' | 'letter' | 'plan' | 'planFull' | 'inscription' | 'score' | 'poster' | 'drawing';

// Blocking scenes: cutscenes and chapter end screens. Queued in the state so that an unfinished one is replayed.
export type SceneId = 'cut02' | 'cut03' | 'cut04' | 'end1';

export type SoundId = 'step' | 'take' | 'door' | 'drawer' | 'padlock' | 'water' | 'success' | 'wrong' | 'bellL' | 'bellS' | 'bellM' | `piano${0 | 1 | 2 | 3 | 4 | 5 | 6}`;

export type RopeId = 'l' | 's' | 'm';

// A condition on the state. Every listed part must hold.
export interface Cond {
  flags?: readonly string[];
  not?: readonly string[];
  has?: readonly ItemId[];
  lacks?: readonly ItemId[];
}

// What a rule does. Applied in order.
export type Fx =
  | { say: string; who?: Speaker }
  | { give: ItemId }
  | { drop: ItemId }
  | { set: string }
  | { event: EventId }
  | { unlock: PlaceId }
  | { clue: ClueId }
  | { scene: SceneId }
  | { view: ViewId }
  | { sound: SoundId };

// What the player did.
export type Trigger =
  | { verb: Verb; on: string }
  | { use: ItemId; on: string }
  | { combine: readonly [ItemId, ItemId] }
  | { inspect: ItemId }
  | { special: string };

export interface Rule {
  on: Trigger;
  if?: Cond;
  do: readonly Fx[];
}

export interface Hotspot {
  id: string;
  place: PlaceId;
  rect: Rect;
  // Where the hero stands to interact.
  at: Point;
  kind: 'thing' | 'character' | 'exit';
  who?: CharacterId;
  // Takeable item. Once taken the hotspot disappears, unless `keep` is set.
  take?: ItemId;
  keep?: boolean;
  // Offers the Use verb.
  use?: boolean;
  // Visible only when the condition holds.
  if?: Cond;
  // Exit: destination, and the condition that opens it (always open when absent).
  to?: PlaceId;
  openIf?: Cond;
}

export interface Place {
  id: PlaceId;
  // On the town map.
  pin?: Point;
  walk: readonly Point[];
  // Where the hero appears: by place of origin, or `map` when arriving from the town map (or a loaded game).
  entry: Partial<Record<PlaceId | 'map', Point>>;
}

export interface Topic {
  id: string;
  if?: Cond;
  // The answer: lines said in order. The question text is `dlg.<who>.<id>.q`.
  lines: readonly { who: Speaker; key: string }[];
  do?: readonly Fx[];
}

export interface Dialogue {
  who: CharacterId;
  // The character talks only when this holds; otherwise `idle` is said.
  if?: Cond;
  idle?: string;
  greet: string;
  topics: readonly Topic[];
}

export interface Goal {
  id: string;
  // Shown from this event on (from the start when absent) and struck through at `done`.
  from?: EventId;
  done: EventId;
}

export interface GameState {
  v: number;
  place: PlaceId;
  pos: Point;
  facing: Facing;
  flags: string[];
  inventory: ItemId[];
  unlocked: PlaceId[];
  visited: PlaceId[];
  clues: ClueId[];
  heard: string[];
  // Blocking scenes still to play, first one first.
  scenes: SceneId[];
  // Last piano keys (0 = do … 6 = si) and last rope pulls, newest last.
  piano: number[];
  ropes: RopeId[];
  pulls: number;
  wrong: number;
  playMs: number;
  lastSolvedMs: number;
}

export type Action =
  | { type: 'verb'; verb: Verb; hotspot: string }
  | { type: 'use'; item: ItemId; hotspot: string }
  | { type: 'combine'; a: ItemId; b: ItemId }
  | { type: 'inspect'; item: ItemId }
  | { type: 'exit'; hotspot: string }
  | { type: 'travel'; place: PlaceId }
  | { type: 'topic'; who: CharacterId; topic: string }
  | { type: 'drawer'; n: number }
  | { type: 'pianoKey'; key: number }
  | { type: 'padlock'; code: string }
  | { type: 'rope'; rope: RopeId }
  | { type: 'moved'; pos: Point; facing: Facing }
  | { type: 'sceneDone' }
  | { type: 'tick'; ms: number };

// What the UI must show or play after an action.
export type Out =
  | { t: 'line'; who: Speaker; key: string }
  | { t: 'sound'; id: SoundId }
  | { t: 'view'; id: ViewId }
  | { t: 'dialogue'; who: CharacterId }
  | { t: 'scene'; id: SceneId }
  | { t: 'place'; id: PlaceId }
  | { t: 'solved'; event: EventId; chapter: 1; playS: number; sincePrevS: number }
  | { t: 'tutorialDone'; playS: number }
  | { t: 'chapterDone'; chapter: 1; playS: number };

export interface Result {
  state: GameState;
  out: Out[];
}
