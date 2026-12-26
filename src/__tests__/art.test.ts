// T-14: the pixel art drawn in code (places, town map, title, document close-ups, item icons, cast) and its
// consistency with the touch areas and the story (AC-20).
import { heroFrame, personFrame, SPECS, spriteSet, walkSet } from '../art/cast';
import { allItemIcons, itemIcon } from '../art/items';
import { C } from '../art/palette';
import { drawPerson, SPRITE_H, SPRITE_W } from '../art/people';
import { ENDING_SPRITES } from '../art/ending';
import { CLEAR, PixelBuffer } from '../art/pixels';
import { PAINTED_HOTSPOTS, paintScene, paintTitle, paintTown, paintView, sceneKey, VISUAL_FLAGS } from '../art/scenes';
import { apply, isVisible, newGame, verbsOf, visibleHotspots } from '../game/core';
import { FLOOR_BOTTOM, HOTSPOTS, PLACES } from '../game/data/places';
import { SOLUTION } from '../game/solution';
import { GameState, Hotspot, ItemId, PlaceId, Rect, ViewId } from '../game/types';

const ITEMS: ItemId[] = [
  'envelope',
  'photo',
  'letter',
  'hanger',
  'magnet',
  'hook',
  'chestKey',
  'loupe',
  'compass',
  'stepladder',
  'flowerpot',
  'flyer',
  'coin',
  'string',
  'baguette',
  'inkpad',
  'magnetLine',
  'chouquettes',
  'plan',
  'brush',
  'bucket',
  'bucketFull',
  'bucketSoapy',
  'soap',
  'oilCan',
  'oilCanFull',
  'valveOil',
  'pawn',
  'fork',
  'scoreA',
  'scoreB',
  'readerCard',
  'score',
  'oldKey',
  'note1',
  'note2',
  'note3',
  'note4',
  'fragmentTower',
  'planFull',
  // Chapter 2
  'seeds',
  'queen',
  'pebble',
  'report',
  'camera',
  'snapshot',
  'ribbon',
  'rake',
  'pole',
  'rakeRibbon',
  'poleRibbon',
  'longRake',
  'kioskKeys',
  'piece1',
  'piece2',
  'piece3',
  'photoPartial',
  'oldPhoto',
  'brassPawn',
  'chessNote',
  'fragmentBoard',
  'iceStick',
  'pinecone',
  'lifebuoy',
  'glove',
  'limeBlossom',
  'megaphone',
  // Chapter 3
  'thermos',
  'thermosHot',
  'tea',
  'badge',
  'colander',
  'whistle',
  'elecKey',
  'fuse',
  'minuteHand',
  'ball',
  'trophyKey',
  'registerPhoto',
  'fragmentStar',
  'dossier',
  'torch',
  'cone',
  'resin',
  'judoFlyer',
  'goldPen',
  // Chapter 4 and the epilogue
  'torchLit',
  'torchHalf',
  'battery',
  'padlockKey',
  'deed',
  'petition',
];

// A state standing in `place` with the given flags (as if the player had got there).
const at = (place: PlaceId, flags: string[] = []): GameState => ({ ...newGame(), place, flags });
// The earliest state in which a hotspot is visible: the flags its condition asks for, nothing else.
const seeing = (h: Hotspot): GameState => at(h.place, [...(h.if?.flags ?? [])]);

const same = (a: PixelBuffer, b: PixelBuffer) => a.w === b.w && a.h === b.h && a.data.every((v, i) => v === b.data[i]);
const sameIn = (a: PixelBuffer, b: PixelBuffer, r: Rect) => {
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (a.get(x, y) !== b.get(x, y)) return false;
  return true;
};
const colorsIn = (b: PixelBuffer, r: Rect) => {
  const seen = new Set<number>();
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) seen.add(b.get(x, y));
  return seen;
};
const opaquePixels = (b: PixelBuffer) => {
  let n = 0;
  for (let i = 3; i < b.data.length; i += 4) if (b.data[i] !== 0) n++;
  return n;
};
// FNV-1a over the RGBA bytes: a cheap fingerprint of an image.
const fingerprint = (b: PixelBuffer) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < b.data.length; i++) h = Math.imul(h ^ b.data[i], 16777619);
  return h >>> 0;
};

// The 44 dp minimum of AC-20 at the smallest scale: a 360 dp-high landscape phone shows the 180 px scene at x2.
const MIN_TOUCH = 22;

describe('scenes and touch areas (AC-20)', () => {
  it('every place has at least 4 hotspots, of which at least 2 do more than a look line', () => {
    for (const place of PLACES) {
      const spots = HOTSPOTS.filter((h) => h.place === place.id);
      // More than a look: a second verb (take, use, talk) in a state where the hotspot is visible, or an exit.
      const active = spots.filter((h) => h.kind === 'exit' || verbsOf(seeing(h), h).length > 1);
      expect([place.id, spots.length >= 4, active.length >= 2]).toEqual([place.id, true, true]);
    }
  });

  it('every hotspot offers at least 44x44 dp (22x22 logical px) and lies inside the 320x152 scene', () => {
    expect(FLOOR_BOTTOM).toBe(152);
    for (const h of HOTSPOTS) {
      const { x, y, w, h: height } = h.rect;
      expect([h.id, w >= MIN_TOUCH, height >= MIN_TOUCH]).toEqual([h.id, true, true]);
      expect([h.id, x >= 0, y >= 0, x + w <= 320, y + height <= FLOOR_BOTTOM]).toEqual([h.id, true, true, true, true]);
    }
  });

  // Touch areas are stacked in the order of the list: a later hotspot lies on top of an earlier one.
  it('no hotspot has its centre under the touch area of another one shown with it', () => {
    const covered: string[] = [];
    for (const place of PLACES) {
      const late = HOTSPOTS.filter((h) => h.take && !h.keep).map((h) => `taken.${h.id}`);
      for (const s of [at(place.id), at(place.id, [...Object.values(VISUAL_FLAGS).flat(), ...late]), ...HOTSPOTS.filter((h) => h.place === place.id).map(seeing)]) {
        const shown = visibleHotspots(s);
        shown.forEach((h, i) => {
          const cx = h.rect.x + h.rect.w / 2;
          const cy = h.rect.y + h.rect.h / 2;
          for (const above of shown.slice(i + 1)) {
            const r = above.rect;
            if (cx >= r.x && cx < r.x + r.w && cy >= r.y && cy < r.y + r.h) covered.push(`${h.id} under ${above.id}`);
          }
        });
      }
    }
    expect([...new Set(covered)]).toEqual([]);
  });

  it('every thing and exit has its own painter; characters are left to the renderer', () => {
    for (const h of HOTSPOTS) expect([h.id, PAINTED_HOTSPOTS.includes(h.id)]).toEqual([h.id, h.kind !== 'character']);
  });

  it('every visible hotspot is painted inside its rect, at the start and at the end of the story', () => {
    for (const place of PLACES) {
      const late = [...Object.values(VISUAL_FLAGS).flat(), ...HOTSPOTS.filter((h) => h.take && !h.keep).map((h) => `taken.${h.id}`)];
      for (const s of [at(place.id), at(place.id, late), ...HOTSPOTS.filter((h) => h.place === place.id).map(seeing)]) {
        const image = paintScene(s);
        expect([image.w, image.h]).toEqual([320, 180]);
        for (const h of visibleHotspots(s)) expect([h.id, colorsIn(image, h.rect).size > 1]).toEqual([h.id, true]);
      }
    }
  });

  it('floors cover the walkable area and the inventory band is plain', () => {
    for (const place of PLACES) {
      const image = paintScene(at(place.id));
      for (const p of [...place.walk, ...Object.values(place.entry)]) expect([place.id, image.get(p.x, Math.min(p.y, FLOOR_BOTTOM - 1)) !== CLEAR]).toEqual([place.id, true]);
      expect(colorsIn(image, { x: 0, y: FLOOR_BOTTOM, w: 320, h: 1 }).size).toBe(1);
      expect([...colorsIn(image, { x: 0, y: FLOOR_BOTTOM + 1, w: 320, h: 180 - FLOOR_BOTTOM - 1 })]).toEqual([C.band]);
      // No transparent pixel anywhere.
      expect(opaquePixels(image)).toBe(320 * 180);
    }
  });

  it('painting is deterministic and the 31 scenes all differ', () => {
    const prints = PLACES.map((p) => fingerprint(paintScene(at(p.id))));
    expect(PLACES.map((p) => fingerprint(paintScene(at(p.id))))).toEqual(prints);
    expect(new Set(prints).size).toBe(31);
    expect(Object.keys(VISUAL_FLAGS).sort()).toEqual(PLACES.map((p) => p.id).sort());
  });

  it('a taken object disappears from the scene, and a hidden hotspot is not painted', () => {
    for (const h of HOTSPOTS.filter((x) => x.take)) {
      const before = seeing(h);
      const after = { ...before, flags: [...before.flags, `taken.${h.id}`] };
      expect([h.id, isVisible(before, h), isVisible(after, h)]).toEqual([h.id, true, h.keep === true]);
      expect([h.id, sameIn(paintScene(before), paintScene(after), h.rect)]).toEqual([h.id, false]);
      expect(sceneKey(before)).not.toBe(sceneKey(after));
    }
    // Hotspots that only exist under a condition: the scene differs inside their rect when the condition flips.
    for (const h of HOTSPOTS.filter((x) => x.if && x.kind !== 'character')) {
      const shown = seeing(h);
      const hidden = at(h.place, h.if?.flags?.length ? [] : [...(h.if?.not ?? [])]);
      expect([h.id, isVisible(shown, h), isVisible(hidden, h)]).toEqual([h.id, true, false]);
      expect([h.id, sameIn(paintScene(shown), paintScene(hidden), h.rect)]).toEqual([h.id, false]);
    }
  });

  it('every visual flag changes its scene, and a locked exit looks different once open', () => {
    for (const place of PLACES) {
      const base = paintScene(at(place.id));
      for (const flag of VISUAL_FLAGS[place.id]) expect([flag, same(base, paintScene(at(place.id, [flag])))]).toEqual([flag, false]);
    }
    // An exit opened by a flag (one opened by an object carried looks the same: the passage under the wash-house).
    for (const h of HOTSPOTS.filter((x) => x.kind === 'exit' && x.openIf?.flags?.length)) {
      const shown = h.if?.flags ?? [];
      const open = at(h.place, [...shown, ...(h.openIf?.flags ?? [])]);
      expect([h.id, sameIn(paintScene(at(h.place, [...shown])), paintScene(open), h.rect)]).toEqual([h.id, false]);
    }
  });

  it('sceneKey is equal exactly when the image is equal, along the whole solution', () => {
    const byKey = new Map<string, number>();
    let s = newGame();
    const check = (state: GameState) => {
      const key = sceneKey(state);
      const print = fingerprint(paintScene(state));
      // Equal keys: identical image.
      if (byKey.has(key)) expect([key, byKey.get(key)]).toEqual([key, print]);
      byKey.set(key, print);
    };
    check(s);
    for (const action of SOLUTION) {
      s = apply(s, action).state;
      check(s);
    }
    expect(s.flags).toContain('e20');
    // Different keys: different images.
    expect(new Set(byKey.values()).size).toBe(byKey.size);
    // The solution walks through every place and changes most of them at least once.
    expect(new Set([...byKey.keys()].map((k) => k.split('|')[0])).size).toBe(31);
    expect(byKey.size).toBeGreaterThan(30);
  });
});

describe('town map, title and document close-ups', () => {
  it('the town map shows an outlined landmark around every pin', () => {
    const town = paintTown();
    expect([town.w, town.h, opaquePixels(town)]).toEqual([320, 180, 320 * 180]);
    const pinned = PLACES.filter((p) => p.pin);
    expect(pinned.map((p) => p.id).sort()).toEqual(['bellevue', 'bruyeres', 'centre', 'church', 'lavoir', 'mediaOut', 'music', 'park', 'school', 'stadium', 'street', 'xeraco']);
    const looks = pinned.map((p) => {
      const pin = p.pin as { x: number; y: number };
      const box = { x: pin.x - 8, y: pin.y - 7, w: 17, h: 15 };
      const colors = colorsIn(town, box);
      expect([p.id, colors.size >= 4, colors.has(C.outline)]).toEqual([p.id, true, true]);
      // The landmark as drawn, to compare them all.
      const pixels: number[] = [];
      for (let y = box.y; y < box.y + box.h; y++) for (let x = box.x; x < box.x + box.w; x++) pixels.push(town.get(x, y));
      return pixels.join(',');
    });
    expect(new Set(looks).size).toBe(pinned.length);
    expect(same(town, paintTown())).toBe(true);
  });

  it('the title backdrop is a full 320x180 picture with a calm upper middle for the title', () => {
    const title = paintTitle();
    expect([title.w, title.h, opaquePixels(title)]).toEqual([320, 180, 320 * 180]);
    // Only the sky gradient there: a handful of colours, against dozens in the whole picture.
    expect(colorsIn(title, { x: 80, y: 8, w: 160, h: 50 }).size).toBeLessThanOrEqual(4);
    expect(colorsIn(title, { x: 0, y: 0, w: 320, h: 180 }).size).toBeGreaterThan(12);
  });

  it('paintView gives a 200x130 close-up for the documents and null for the interactive views', () => {
    const drawn: ViewId[] = ['photo', 'plan', 'planFull', 'inscription', 'drawing', 'score', 'poster', 'oldPhoto', 'tactics', 'grades', 'register', 'diploma'];
    const prints = drawn.map((v) => {
      const b = paintView(v) as PixelBuffer;
      expect([v, b.w, b.h, opaquePixels(b)]).toEqual([v, 200, 130, 200 * 130]);
      expect(colorsIn(b, { x: 0, y: 0, w: 200, h: 130 }).size).toBeGreaterThan(5);
      return fingerprint(b);
    });
    expect(new Set(prints).size).toBe(drawn.length);
    for (const v of ['cabinet', 'piano', 'padlock', 'ropes', 'letter', 'chess', 'stone', 'belts', 'clock', 'briefcase', 'rings', 'report', 'chessNote', 'deed'] as ViewId[]) expect(paintView(v)).toBeNull();
  });
});

describe('item icons', () => {
  it('has a non-empty 16x16 icon for each of the 92 items, all different', () => {
    const icons = allItemIcons();
    expect(Object.keys(icons).sort()).toEqual([...ITEMS].sort());
    expect(ITEMS).toHaveLength(92);
    for (const item of ITEMS) {
      const icon = itemIcon(item);
      expect([item, icon.w, icon.h, opaquePixels(icon) > 20]).toEqual([item, 16, 16, true]);
      expect(itemIcon(item)).toBe(icon);
    }
    expect(new Set(ITEMS.map((i) => fingerprint(itemIcon(i)))).size).toBe(92);
  });
});

describe('cast', () => {
  it('draws the hero and the fourteen characters in all poses at 24x48, feet on the ground', () => {
    expect(Object.keys(SPECS).sort()).toEqual(['archibald', 'baker', 'balai', 'bemol', 'bernard', 'gazon', 'gerard', 'hero', 'loulou', 'niveau', 'pognon', 'sifflet', 'tampon', 'tatami', 'zoe']);
    for (const [id, spec] of Object.entries(SPECS)) {
      for (const dir of ['down', 'up', 'side'] as const) {
        for (const frame of [-2, -1, 0, 1, 2, 3]) {
          const b = drawPerson(spec, { dir, frame });
          expect([id, b.w, b.h, opaquePixels(b) > 100]).toEqual([id, SPRITE_W, SPRITE_H, true]);
          expect([id, Array.from({ length: SPRITE_W }, (_, x) => b.get(x, SPRITE_H - 1)).some((c) => c !== CLEAR)]).toEqual([id, true]);
        }
      }
    }
    expect([SPRITE_W, SPRITE_H]).toEqual([24, 48]);
    for (const dir of ['down', 'up', 'side'] as const) {
      const looks = Object.values(SPECS).map((s) => fingerprint(drawPerson(s, { dir, frame: -1 })));
      expect([dir, new Set(looks).size]).toEqual([dir, 15]);
    }
  });

  it('the hero walks in 4 different frames per direction; left is the mirrored side view', () => {
    const hero = walkSet(SPECS.hero);
    for (const dir of ['down', 'up', 'side'] as const) {
      expect(hero.walk[dir]).toHaveLength(4);
      expect(same(hero.walk[dir][0], hero.walk[dir][1])).toBe(false);
      expect(same(hero.walk[dir][0], hero.walk[dir][2])).toBe(false);
    }
    expect(heroFrame(hero, 'left', 1, false)).toEqual({ image: hero.walk.side[1], flip: true });
    expect(heroFrame(hero, 'right', -1, false)).toEqual({ image: hero.stand.side, flip: false });
    expect(heroFrame(hero, 'up', 5, false).image).toBe(hero.walk.up[1]);
    expect(heroFrame(hero, 'down', -1, true).image).toBe(hero.talk);
  });

  it('inhabitants blink, talk and sleep: asleep differs from awake', () => {
    const set = spriteSet(SPECS.archibald);
    expect(personFrame(set, { talking: true, clock: 0 })).toBe(set.talk);
    expect(personFrame(set, { talking: true, clock: 140 })).toBe(set.idle[0]);
    expect(personFrame(set, { talking: false, clock: 0 })).toBe(set.idle[1]);
    expect(personFrame(set, { talking: false, clock: 1000 })).toBe(set.idle[0]);
    const asleep = personFrame(set, { talking: false, clock: 0, asleep: true });
    expect(asleep).toBe(set.asleep[0]);
    expect(personFrame(set, { talking: true, clock: 1300, asleep: true })).toBe(set.asleep[1]);
    for (const awake of [set.idle[0], set.talk]) expect(same(asleep, awake)).toBe(false);
    expect(same(set.idle[0], set.idle[1])).toBe(false);
    expect(same(set.idle[0], set.talk)).toBe(false);
  });
});

describe('the sprites of the ending animation (AC-95)', () => {
  it.each(['pedalo', 'ducks'] as const)('the %s is painted at its declared size on a clear background, and swims across the whole lake picture', (id) => {
    const sp = ENDING_SPRITES[id];
    const b = sp.paint();
    expect([b.w, b.h]).toEqual([sp.w, sp.h]);
    let painted = 0;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.get(x, y) !== CLEAR) painted++;
    expect(painted).toBeGreaterThan(40);
    expect(painted).toBeLessThan(b.w * b.h * 0.7);
    expect(b.get(0, 0)).toBe(CLEAR);
    // It enters from one side of the 320 pixel wide picture and leaves by the other, over the water (below the shore).
    expect(Math.min(sp.from, sp.to)).toBeLessThanOrEqual(-sp.w);
    expect(Math.max(sp.from, sp.to)).toBeGreaterThanOrEqual(320);
    expect(sp.y).toBeGreaterThan(110);
    expect(sp.y + sp.h).toBeLessThan(180);
  });
});
