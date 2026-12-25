// The 28 places painted in code on a 320x180 buffer: the scene on rows 0..151, the plain inventory band below.
// Every hotspot is drawn from its own rect (src/game/data/places.ts) and only while it is visible in the given
// state, so the art, the touch areas and the story cannot drift apart. Characters are not painted here: the
// renderer draws their sprites at their rects.
import { visibleHotspots } from '../game/core';
import { HOTSPOTS } from '../game/data/places';
import { GameState, PlaceId } from '../game/types';
import { INDOOR_BACKDROPS, INDOOR_PROPS } from './indoor';
import { INDOOR2_BACKDROPS, INDOOR2_PROPS } from './indoor2';
import { Backdrop, band, H, mix, on, Prop, rnd, SH, W } from './kit';
import { C } from './palette';
import { OUTDOOR_BACKDROPS, OUTDOOR_PROPS } from './outdoor';
import { OUTDOOR2_BACKDROPS, OUTDOOR2_PROPS } from './outdoor2';
import { Color, PixelBuffer } from './pixels';

export { paintTitle, paintTown, paintView } from './views';

const BACKDROPS: Partial<Record<PlaceId, Backdrop>> = { ...OUTDOOR_BACKDROPS, ...INDOOR_BACKDROPS, ...OUTDOOR2_BACKDROPS, ...INDOOR2_BACKDROPS };
const PROPS: Record<string, Prop> = { ...OUTDOOR_PROPS, ...INDOOR_PROPS, ...OUTDOOR2_PROPS, ...INDOOR2_PROPS };

// The story flags each scene depends on (besides the `taken.*` flags of its own takeable hotspots).
export const VISUAL_FLAGS: Record<PlaceId, readonly string[]> = {
  street: [],
  // The glint under the wardrobe (E03), the chest open (E04).
  home: ['e03', 'e04', 'got_battery'],
  // The key glinting at the bottom of the fountain, until it is fished out (E17); from chapter 2 on (E20), the
  // businessman's stand is gone and the caretaker's crate stands by the fountain; the band pasted on the billboard
  // counts the days to Pognon's presentation (orange from E20, red from E34).
  centre: ['e17', 'e20', 'e34'],
  // The oven lit, the chouquette tray filled (E06).
  bakery: ['e06'],
  // The "on a break" card on the desk, the archives door open (E07).
  mairie: ['e07'],
  // The stepladder against the cabinet (E08), drawer 21 left ajar (E09).
  archives: ['e08', 'e09'],
  // The moss scrubbed off (E11); the sluice open, the trough drained, the lower line and the two stones (E15).
  // After chapter 3 (E45) the passage behind the sluice shows.
  // Chapter 4: the padlock opened, its chain dropped on the paving.
  lavoir: ['e11', 'e15', 'e45', 'lavoir_open'],
  mediaOut: [],
  mediaIn: [],
  // The professor's locker open (E14).
  music: ['e14'],
  // The notice board scrubbed: the old drawing (E16).
  school: ['e16'],
  // The belfry door open, once the old key has turned in it.
  // From chapter 2 on (E20), the heap of leaves raked in the morning.
  church: ['belfry_open', 'e20'],
  // The pigeon gone, the stone slid aside (E18).
  belfry: ['pigeon_gone', 'e18'],
  // The kiosk shutter up (E29).
  park: ['e29'],
  // The white queen back on the board (E21), the drawer of the table open (E32), Bernard gone from the bush
  // (E34), Gérard's thermos lent.
  chess: ['e21', 'e32', 'e34', 'got_thermos'],
  // The duck gone from the pontoon, the case fished out (E30).
  lake: ['duck_gone', 'e30'],
  // The stone turned (E33), the fragment taken from under it (E34).
  island: ['e33', 'e34'],
  // The keys gone from the magpie's nest on the lamp post.
  bellevue: ['got_keys'],
  // The power back: the scoreboard and the floodlights lit (E37).
  stadium: ['e37'],
  // The key fallen from the hoop (E38), the trophy cabinet open, the sticker scrubbed off the cup (E39), the
  // electric cabinet open.
  gym: ['e38', 'trophies_open', 'e39', 'elec_open'],
  // The belts hung in the order of the grades (E40).
  dojo: ['e40'],
  // The minute hand back on the clock, the clock set: the plaque open (E42).
  bruyeres: ['hand_on', 'e42'],
  // The stage door open; the evening of the vote (E51).
  xeraco: ['stage_open', 'e51'],
  // The briefcase open (E44).
  // The model of the Pognon Palace carried into the hall (E51).
  backroom: ['e44', 'e51'],
  // The three valves turned in order: the water out of the gallery (E47).
  gallery: ['e47'],
  // The three fragments in their sockets, the door of the guardians open (E49).
  guardians: ['socket.tower', 'socket.board', 'socket.star', 'e49'],
  // The pedestal turned (E50), the deed taken and the stairs behind the gate found.
  chamber: ['e50', 'deedFound', 'shut'],
  // The right tunnel marked once the way is known.
  junction: ['oriented'],
  // The stones brought down.
  rubble: ['rubble_clear'],
  // The trapdoor opened by Monsieur Bémol (E51).
  crypt: ['e51'],
  hall: [],
};

// The `taken.*` flags that change a scene: one per takeable hotspot of the place. A thing shown only from some point of
// the story and gone once taken counts through its `show.*` part of the key instead (taken, it looks as before it came).
const takenFlags = (place: PlaceId): string[] => HOTSPOTS.filter((h) => h.place === place && h.take && !(h.if && !h.keep)).map((h) => `taken.${h.id}`);

// Cache key of the painted scene: equal keys mean identical images.
export function sceneKey(s: GameState): string {
  const flags = [...VISUAL_FLAGS[s.place], ...takenFlags(s.place)].filter((f) => on(s, f));
  // A takeable thing that appears later in the story (chapter 2 or 3 objects in the town of chapter 1) while it is shown.
  const later = visibleHotspots(s).filter((h) => h.take && h.if && !on(s, `taken.${h.id}`)).map((h) => `show.${h.id}`);
  return [s.place, ...flags, ...later, ...(isNight(s) ? ['night'] : [])].join('|');
}

// The night of chapter 4 (E45 to E51): the town is seen by night, under the stars outside and by a dim light inside.
// The places under the ground have their own gloom, and the hall is only open the next evening.
const NO_NIGHT: readonly PlaceId[] = ['gallery', 'junction', 'rubble', 'guardians', 'chamber', 'crypt', 'hall'];
const INDOORS: readonly PlaceId[] = ['home', 'bakery', 'mairie', 'archives', 'mediaIn', 'music', 'belfry', 'gym', 'dojo', 'backroom'];
export const isNight = (s: GameState) => on(s, 'night') && !NO_NIGHT.includes(s.place);
const NIGHT = mix(C.dusk0, C.black, 0.45);
const SKY: ReadonlySet<Color> = new Set<Color>([C.sky0, C.sky1, C.sky2, C.sky3]);
const GLOWS: ReadonlySet<Color> = new Set<Color>([C.lamp, C.lampGlow, C.fire2]);
function nightfall(b: PixelBuffer, indoor: boolean) {
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < W; x++) {
      const c = b.get(x, y);
      if (GLOWS.has(c)) continue;
      if (SKY.has(c)) b.set(x, y, rnd(x, y, 91) < 0.006 ? C.white : mix(NIGHT, C.dusk0, (y / SH) * 0.9));
      else b.set(x, y, mix(c, NIGHT, indoor ? 0.34 : 0.6));
    }
  }
}

export function paintScene(s: GameState): PixelBuffer {
  const b = new PixelBuffer(W, H);
  BACKDROPS[s.place]?.(b, s);
  for (const h of visibleHotspots(s)) {
    if (h.kind === 'character') continue;
    PROPS[h.id]?.(b, h.rect, s);
  }
  if (isNight(s)) nightfall(b, INDOORS.includes(s.place));
  band(b);
  return b;
}

// The ids of the hotspots that have a painter (every thing and exit must have one; checked by the tests).
export const PAINTED_HOTSPOTS: readonly string[] = Object.keys(PROPS);
