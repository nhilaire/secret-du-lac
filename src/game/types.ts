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
  | 'belfry'
  // Chapter 2
  | 'park'
  | 'chess'
  | 'lake'
  | 'island'
  | 'bellevue'
  // Chapter 3
  | 'stadium'
  | 'gym'
  | 'dojo'
  | 'bruyeres'
  | 'xeraco'
  | 'backroom'
  // Chapter 4 and the epilogue
  | 'gallery'
  | 'guardians'
  | 'chamber'
  | 'hall'
  // Chapter 4: the junction of the galleries, the rockfall, the crypt under the church
  | 'junction'
  | 'rubble'
  | 'crypt';

export type CharacterId = 'pognon' | 'bernard' | 'baker' | 'tampon' | 'archibald' | 'bemol' | 'balai' | 'zoe' | 'gerard' | 'loulou' | 'niveau' | 'sifflet' | 'tatami' | 'gazon';

export type Speaker = 'hero' | CharacterId | 'narrator';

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
  | 'planFull'
  // Chapter 2
  | 'seeds'
  | 'queen'
  | 'pebble'
  | 'report'
  | 'camera'
  | 'snapshot'
  | 'ribbon'
  | 'rake'
  | 'pole'
  | 'rakeRibbon'
  | 'poleRibbon'
  | 'longRake'
  | 'kioskKeys'
  | 'piece1'
  | 'piece2'
  | 'piece3'
  | 'photoPartial'
  | 'oldPhoto'
  | 'brassPawn'
  | 'chessNote'
  | 'fragmentBoard'
  | 'iceStick'
  | 'pinecone'
  | 'lifebuoy'
  | 'glove'
  | 'limeBlossom'
  | 'megaphone'
  // Chapter 3
  | 'thermos'
  | 'thermosHot'
  | 'tea'
  | 'badge'
  | 'colander'
  | 'whistle'
  | 'elecKey'
  | 'fuse'
  | 'minuteHand'
  | 'ball'
  | 'trophyKey'
  | 'registerPhoto'
  | 'fragmentStar'
  | 'dossier'
  | 'torch'
  | 'cone'
  | 'resin'
  | 'judoFlyer'
  | 'goldPen'
  // Chapter 4 and the epilogue
  | 'torchLit'
  | 'torchHalf'
  | 'battery'
  | 'padlockKey'
  | 'deed'
  | 'petition';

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
  | 'e20'
  | `e${2 | 3 | 4}${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}`
  | `e5${0 | 1 | 2 | 3 | 4 | 5}`;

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
  | 'drawing'
  // Chapter 2
  | 'queenGone'
  | 'nestWhite'
  | 'seedsBirds'
  | 'flatStone'
  | 'photoArchives'
  | 'ribbonMairie'
  | 'zoeProof'
  | 'caseReport'
  | 'cavity'
  | 'rookCheat'
  | 'photoProof'
  | 'magpie'
  | 'lampGlint'
  | 'poleBalai'
  | 'niveauLevel'
  | 'niveauCoffee'
  | 'grandSaying'
  | 'oldPhoto'
  | 'chessNote'
  | 'knightMove'
  | 'stoneSymbols'
  | 'islandSentence'
  // Chapter 3
  | 'hiccupTea'
  | 'limeTree'
  | 'kettle'
  | 'thermosEmpty'
  | 'codeOrder'
  | 'whistleLost'
  | 'fuses'
  | 'fusesBemol'
  | 'ballsLost'
  | 'score70'
  | 'tactics'
  | 'cup4'
  | 'gradesBoard'
  | 'gradesEnds'
  | 'diploma2'
  | 'plaque'
  | 'register'
  | 'limo'
  // Chapter 4
  | 'torchBatteries'
  | 'megaBatteries'
  | 'gallerySentenceA'
  | 'gallerySentenceB'
  | 'pedestal'
  | 'padlock'
  | 'junctionPlan'
  | 'junctionCompass'
  | 'rubbleHigh'
  | 'bellNotes'
  | 'bemolMelody';

export type Verb = 'look' | 'take' | 'use' | 'talk';

// The mechanisms whose view closes by itself when what they guard is solved (a new event eNN). The others (cabinet,
// piano, ropes) stay open until the player closes them.
export const CLOSE_ON_SOLVE: readonly ViewId[] = ['padlock', 'chess', 'stone', 'belts', 'clock', 'briefcase', 'rings'];

// Sub-views opened over the scene.
export type ViewId =
  | 'cabinet'
  | 'piano'
  | 'padlock'
  | 'ropes'
  | 'photo'
  | 'letter'
  | 'plan'
  | 'planFull'
  | 'inscription'
  | 'score'
  | 'poster'
  | 'drawing'
  // Interactive views of chapters 2 to 4
  | 'chess'
  | 'stone'
  | 'belts'
  | 'clock'
  | 'briefcase'
  | 'rings'
  // Documents of chapters 2 to 4
  | 'oldPhoto'
  | 'report'
  | 'chessNote'
  | 'tactics'
  | 'grades'
  | 'register'
  | 'diploma'
  | 'deed';

// Blocking scenes: cutscenes and chapter end screens. Queued in the state so that an unfinished one is replayed.
export type SceneId = 'cut02' | 'cut03' | 'cut04' | 'cut05' | 'cut06' | 'cut07' | 'cut08' | 'cut09' | 'cut10' | 'cut11' | 'end1' | 'end2' | 'end3' | 'end4' | 'end5';

export type Chapter = 1 | 2 | 3 | 4 | 5;

export type SoundId = 'step' | 'take' | 'door' | 'drawer' | 'padlock' | 'water' | 'success' | 'wrong' | 'bellL' | 'bellS' | 'bellM' | `piano${0 | 1 | 2 | 3 | 4 | 5 | 6}` | 'piece' | 'shutter' | 'whistle' | 'rim' | 'valve' | 'hall';

export type RopeId = 'l' | 's' | 'm';

// A condition on the state. Every listed part must hold.
export interface Cond {
  flags?: readonly string[];
  not?: readonly string[];
  has?: readonly ItemId[];
  lacks?: readonly ItemId[];
  // At least `min` of the flags `of` are set.
  count?: { of: readonly string[]; min: number };
}

// What a rule does. Applied in order.
export type Fx =
  | { say: string; who?: Speaker }
  | { give: ItemId }
  | { drop: ItemId }
  | { set: string }
  | { unset: string }
  // One more touch in the sequence puzzle of the current place (valves).
  | { touch: string }
  // Nico is put back at the entry of the current place.
  | { back: true }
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

// A consequence: applied once as soon as its condition holds, whatever the player did (`flag` marks it done).
export interface Auto {
  flag: string;
  if: Cond;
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
  // Offers the Take verb without an item: a rule answers it (the copper bucket).
  grab?: boolean;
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
  from?: string;
  done: string;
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
  // Play time at the last chapter end: the time of the current chapter is counted from there.
  chapterStartMs: number;
  // Play time of the last chapter finished, shown on its end screen.
  lastChapterMs: number;
  puz: Puzzles;
}

export type RingPiece = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
export type TrayPiece = 'R' | 'N' | 'B' | 'Q';

// The settings of the puzzles of chapters 2 to 4.
export interface Puzzles {
  // Problem 3: 0 while it waits for Nico's first move, 1 once the key and Black's reply are played.
  chess: number;
  // The pieces of the tray standing on the board (placing view).
  placed: Partial<Record<TrayPiece, string>>;
  // The squares pressed on the carved stone, in order (the tower square a1 is the start and is not listed).
  stone: string[];
  // Last touches of the sequence puzzle of the current place (belts, valves).
  seq: string[];
  // The clock of Les Bruyeres: hour and minute hands, twelve steps each.
  clock: [number, number];
  // The three rings of the door: last bells touched, index of the chess piece, small clock.
  ringBells: RopeId[];
  ringPiece: number;
  ringClock: [number, number];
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
  | { type: 'chessMove'; from: string; to: string }
  | { type: 'chessReset' }
  | { type: 'chessPlace'; piece: TrayPiece; square: string | null }
  | { type: 'stone'; square: string }
  | { type: 'seq'; id: string }
  | { type: 'clock'; hand: 'h' | 'm' }
  | { type: 'ring'; part: 'bell'; bell: RopeId }
  | { type: 'ring'; part: 'piece' | 'h' | 'm' }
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
  | { t: 'solved'; event: EventId; chapter: Chapter; playS: number; sincePrevS: number }
  | { t: 'tutorialDone'; playS: number }
  | { t: 'chapterDone'; chapter: Chapter; playS: number; chapterS: number };

export interface Result {
  state: GameState;
  out: Out[];
}
