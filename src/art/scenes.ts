// The 13 places painted in code on a 320x180 buffer: the scene on rows 0..151, the plain inventory band below.
// Every hotspot is drawn from its own rect (src/game/data/places.ts) and only while it is visible in the given
// state, so the art, the touch areas and the story cannot drift apart. Characters are not painted here: the
// renderer draws their sprites at their rects.
import { visibleHotspots } from '../game/core';
import { HOTSPOTS } from '../game/data/places';
import { GameState, PlaceId } from '../game/types';
import { INDOOR_BACKDROPS, INDOOR_PROPS } from './indoor';
import { Backdrop, band, H, on, Prop, W } from './kit';
import { OUTDOOR_BACKDROPS, OUTDOOR_PROPS } from './outdoor';
import { PixelBuffer } from './pixels';

export { paintTitle, paintTown, paintView } from './views';

const BACKDROPS: Partial<Record<PlaceId, Backdrop>> = { ...OUTDOOR_BACKDROPS, ...INDOOR_BACKDROPS };
const PROPS: Record<string, Prop> = { ...OUTDOOR_PROPS, ...INDOOR_PROPS };

// The story flags each scene depends on (besides the `taken.*` flags of its own takeable hotspots).
export const VISUAL_FLAGS: Record<PlaceId, readonly string[]> = {
  street: [],
  // The glint under the wardrobe (E03), the chest open (E04).
  home: ['e03', 'e04'],
  // The key glinting at the bottom of the fountain, until it is fished out (E17).
  centre: ['e17'],
  // The oven lit, the chouquette tray filled (E06).
  bakery: ['e06'],
  // The "on a break" card on the desk, the archives door open (E07).
  mairie: ['e07'],
  // The stepladder against the cabinet (E08), drawer 21 left ajar (E09).
  archives: ['e08', 'e09'],
  // The moss scrubbed off (E11); the sluice open, the trough drained, the lower line and the two stones (E15).
  lavoir: ['e11', 'e15'],
  mediaOut: [],
  mediaIn: [],
  // The professor's locker open (E14).
  music: ['e14'],
  // The notice board scrubbed: the old drawing (E16).
  school: ['e16'],
  // The belfry door open, once the old key has turned in it.
  church: ['belfry_open'],
  // The pigeon gone, the stone slid aside (E18).
  belfry: ['pigeon_gone', 'e18'],
};

// The `taken.*` flags that change a scene: one per takeable hotspot of the place.
const takenFlags = (place: PlaceId): string[] => HOTSPOTS.filter((h) => h.place === place && h.take).map((h) => `taken.${h.id}`);

// Cache key of the painted scene: equal keys mean identical images.
export function sceneKey(s: GameState): string {
  const flags = [...VISUAL_FLAGS[s.place], ...takenFlags(s.place)].filter((f) => on(s, f));
  return [s.place, ...flags].join('|');
}

export function paintScene(s: GameState): PixelBuffer {
  const b = new PixelBuffer(W, H);
  BACKDROPS[s.place]?.(b, s);
  for (const h of visibleHotspots(s)) {
    if (h.kind === 'character') continue;
    PROPS[h.id]?.(b, h.rect, s);
  }
  band(b);
  return b;
}

// The ids of the hotspots that have a painter (every thing and exit must have one; checked by the tests).
export const PAINTED_HOTSPOTS: readonly string[] = Object.keys(PROPS);
