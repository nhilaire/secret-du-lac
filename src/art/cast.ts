// The cast: one spec per person (the hero Nico, the seven inhabitants of chapters 1 and 2, and Zoé for later) and
// the sprite sets the renderer uses. Everyone has a distinct colour and silhouette; M. Pognon and his henchman wear
// his loud gold and purple (PRD "Look, sound and feel").
import { CharacterId, Facing } from '../game/types';
import { C } from './palette';
import { drawPerson, PersonSpec, Pose } from './people';
import { PixelBuffer } from './pixels';

export type CastId = 'hero' | CharacterId | 'zoe';

export const SPECS: Record<CastId, PersonSpec> = {
  // Nico: curious teenager, red cap, teal hoodie, jeans, white sneakers, a backpack for everything he picks up.
  hero: { height: 40, skin: C.skin, hair: C.hairChestnut, hairStyle: 'cap', cap: C.red, top: C.teal, topShade: C.tealDark, bottom: C.blueDark, shoes: C.white, backpack: C.orange },
  // M. Pognon: golden suit, purple tie, slick black hair, thin moustache. A cartoon villain with a wide smile.
  pognon: { height: 44, wide: 1, skin: C.skin, hair: C.hairBlack, hairStyle: 'slick', mustache: C.hairBlack, top: C.gold2, topShade: C.gold1, shirt: C.white, tie: C.purple1, pocket: C.purple2, bottom: C.gold1, shoes: C.purple0 },
  // Bernard: his tall clumsy henchman, purple work overalls over a white shirt, and the tie his boss insists on.
  bernard: { height: 48, skin: C.skinShade, hair: C.hairBrown, hairStyle: 'bald', top: C.white, topShade: C.stone4, bib: C.purple1, tie: C.gold2, bottom: C.purple1, shoes: C.wood1 },
  // The baker: round, blond bun, white apron over a rose blouse.
  baker: { height: 41, wide: 1, skin: C.skin, hair: C.hairBlond, hairStyle: 'bun', top: C.pink, topShade: C.red, apron: C.white, skirt: true, bottom: C.brick1, shoes: C.wood2 },
  // Madame Tampon: strict clerk, grey bun, glasses, navy cardigan, long skirt.
  tampon: { height: 42, skin: C.skin, hair: C.hairGrey, hairStyle: 'bun', glasses: true, top: C.blueDark, topShade: C.ink, shirt: C.white, skirt: true, bottom: C.stone1, shoes: C.black },
  // Professor Archibald: white messy hair, glasses on the forehead, a pencil behind each ear, moss-green cardigan.
  archibald: { height: 41, skin: C.skin, hair: C.hairWhite, hairStyle: 'messy', glassesUp: true, pencils: C.yellow, mustache: C.hairWhite, top: C.green2, topShade: C.green1, shirt: C.cream, bottom: C.wood3, shoes: C.wood1 },
  // M. Bémol: music teacher, thin, red bow tie, black waistcoat over a white shirt.
  bemol: { height: 45, skin: C.skinShade, hair: C.hairRed, hairStyle: 'spiky', top: C.iron0, topShade: C.black, shirt: C.white, bowTie: C.red, bottom: C.iron1, shoes: C.black },
  // M. Balai: school caretaker, blue work coat, grey moustache, flat cap.
  balai: { height: 43, wide: 1, skin: C.skinDark, hair: C.hairGrey, hairStyle: 'cap', cap: C.stone1, mustache: C.hairGrey, top: C.blue, topShade: C.blueDark, shirt: C.cream, bottom: C.stone1, shoes: C.wood1 },
  // Zoé: a kid with a ponytail, yellow striped tee, green shorts (used later).
  zoe: { height: 35, skin: C.skinShade, hair: C.hairBlack, hairStyle: 'ponytail', top: C.yellow, topShade: C.orange, stripes: C.white, bottom: C.green2, shoes: C.red },
};

// An inhabitant standing in a scene: [idle, blink], the talking mouth and the sleeping face.
export interface SpriteSet {
  idle: PixelBuffer[];
  talk: PixelBuffer;
  asleep: PixelBuffer[];
}

// The hero's frames by direction: standing + 4 walk frames. Left is drawn mirrored from right.
export interface WalkSet {
  stand: Record<'down' | 'up' | 'side', PixelBuffer>;
  walk: Record<'down' | 'up' | 'side', PixelBuffer[]>;
  talk: PixelBuffer;
}

export function walkSet(spec: PersonSpec): WalkSet {
  const dirs = ['down', 'up', 'side'] as const;
  const pose = (dir: Pose['dir'], frame: number, talk = false) => drawPerson(spec, { dir, frame, talk });
  return {
    stand: { down: pose('down', -1), up: pose('up', -1), side: pose('side', -1) },
    walk: Object.fromEntries(dirs.map((d) => [d, [0, 1, 2, 3].map((f) => pose(d, f))])) as WalkSet['walk'],
    talk: pose('down', -1, true),
  };
}

export function spriteSet(spec: PersonSpec): SpriteSet {
  return {
    idle: [drawPerson(spec, { dir: 'down', frame: -1 }), drawPerson(spec, { dir: 'down', frame: -2 })],
    talk: drawPerson(spec, { dir: 'down', frame: -1, talk: true }),
    // Snoring: mouth open, then shut.
    asleep: [drawPerson(spec, { dir: 'down', frame: -1, asleep: true }), drawPerson(spec, { dir: 'down', frame: -2 })],
  };
}

// Which frame of the hero to draw, and whether to mirror it. `frame` is -1 when standing, 0..3 while walking.
export function heroFrame(set: WalkSet, facing: Facing, frame: number, talking: boolean): { image: PixelBuffer; flip: boolean } {
  const dir = facing === 'left' || facing === 'right' ? 'side' : facing;
  const flip = facing === 'left';
  if (frame < 0) return { image: talking && dir === 'down' ? set.talk : set.stand[dir], flip };
  return { image: set.walk[dir][frame % 4], flip };
}

// Which frame of an inhabitant to draw at a given animation time: sleeping, talking mouth, or blinking.
export function personFrame(set: SpriteSet, opts: { talking: boolean; clock: number; asleep?: boolean }): PixelBuffer {
  const { talking, clock, asleep } = opts;
  // A slow snore: 1.2 s mouth open, 1.2 s mouth shut.
  if (asleep) return set.asleep[Math.floor(clock / 1200) % 2];
  if (talking) return Math.floor(clock / 140) % 2 === 0 ? set.talk : set.idle[0];
  // Blink for 150 ms every 3.2 s.
  return clock % 3200 < 150 ? set.idle[1] : set.idle[0];
}
