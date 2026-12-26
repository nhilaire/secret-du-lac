// The Skia scene: the place, its characters, Nico and the inventory bar, in logical pixels scaled with
// nearest-neighbour sampling (crisp pixel art). Visual only: proven by Maestro screenshots.
import { Canvas, FilterMode, Group, Image, MipmapMode, Rect } from '@shopify/react-native-skia';
import { memo } from 'react';
import { StyleSheet } from 'react-native';

import { heroFrame, personFrame, SPECS, SpriteSet, spriteSet, WalkSet, walkSet } from '../art/cast';
import { itemIcon } from '../art/items';
import { C } from '../art/palette';
import { PixelBuffer } from '../art/pixels';
import { paintScene, paintTitle, paintTown, paintView, sceneKey } from '../art/scenes';
import { hasFlag, visibleHotspots } from '../game/core';
import { inventoryPage, slotRect, SLOTS } from '../game/layout';
import { CharacterId, Facing, GameState, ItemId, Point, Speaker, ViewId } from '../game/types';
import { cachedImage, flippedOf, imageOf } from './images';
import { SCENE_H, SCENE_W, SceneTransform } from './transform';

const VIEW_W = 200;
const VIEW_H = 130;

const SAMPLING = { filter: FilterMode.Nearest, mipmap: MipmapMode.None } as const;
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;

export interface HeroPose {
  pos: Point;
  facing: Facing;
  // Walk frame, or -1 when standing.
  frame: number;
}

let heroSet: WalkSet | null = null;
const personSets: Partial<Record<CharacterId, SpriteSet>> = {};
const heroSprites = () => (heroSet ??= walkSet(SPECS.hero));
const personSprites = (id: CharacterId) => (personSets[id] ??= spriteSet(SPECS[id]));
const icons: Partial<Record<ItemId, PixelBuffer>> = {};
const iconOf = (item: ItemId) => (icons[item] ??= itemIcon(item));

function Sprite({ buf, x, y }: { buf: PixelBuffer; x: number; y: number }) {
  const image = imageOf(buf);
  if (!image) return null;
  return <Image image={image} x={Math.round(x)} y={Math.round(y)} width={buf.w} height={buf.h} sampling={SAMPLING} />;
}

interface Props {
  state: GameState;
  hero: HeroPose;
  transform: SceneTransform;
  width: number;
  height: number;
  speaker: Speaker | null;
  selected: ItemId | null;
  page: number;
  // Animation clock in ms (blinks, talking mouths).
  clock: number;
}

function SceneView({ state, hero, transform, width, height, speaker, selected, page, clock }: Props) {
  const background = cachedImage(`scene:${sceneKey(state)}`, () => paintScene(state));
  const people = visibleHotspots(state)
    .filter((h) => h.kind === 'character' && h.who)
    .map((h) => {
      const who = h.who as CharacterId;
      const asleep = who === 'archibald' && !hasFlag(state, 'e12');
      return { key: who as string, y: h.rect.y + h.rect.h, x: h.rect.x, top: h.rect.y, buf: personFrame(personSprites(who), { talking: speaker === who, clock, asleep }) };
    });
  const frame = heroFrame(heroSprites(), hero.facing, hero.frame, speaker === 'hero' && Math.floor(clock / 140) % 2 === 0);
  const heroBuf = frame.flip ? flippedOf(frame.image) : frame.image;
  const drawables = [...people, { key: 'hero', y: hero.pos.y, x: hero.pos.x - heroBuf.w / 2, top: hero.pos.y - heroBuf.h, buf: heroBuf }].sort((a, b) => a.y - b.y);
  const inv = inventoryPage(state.inventory, page);
  const more = slotRect(SLOTS - 1);

  return (
    <Canvas style={[StyleSheet.absoluteFill, { width, height }]} pointerEvents="none">
      <Rect x={0} y={0} width={width} height={height} color="#000000" />
      <Group transform={[{ translateX: transform.offsetX }, { translateY: transform.offsetY }, { scale: transform.scale }]}>
        {background && <Image image={background} x={0} y={0} width={SCENE_W} height={SCENE_H} sampling={SAMPLING} />}
        {drawables.map((d) => (
          <Sprite key={d.key} buf={d.buf} x={d.x} y={d.top} />
        ))}
        {inv.items.map((item, i) => {
          const r = slotRect(i);
          return (
            <Group key={item}>
              <Rect x={r.x} y={r.y} width={r.w} height={r.h} color={hex(selected === item ? C.gold : C.wood1)} />
              <Rect x={r.x + 1} y={r.y + 1} width={r.w - 2} height={r.h - 2} color={hex(C.wood2)} />
              <Sprite buf={iconOf(item)} x={r.x + 4} y={r.y + 4} />
            </Group>
          );
        })}
        {inv.pages > 1 && (
          <Group>
            <Rect x={more.x} y={more.y} width={more.w} height={more.h} color={hex(C.gold)} />
            <Rect x={more.x + 1} y={more.y + 1} width={more.w - 2} height={more.h - 2} color={hex(C.wood1)} />
            {Array.from({ length: 8 }, (_, i) => (
              <Rect key={i} x={more.x + 8 + i} y={more.y + 4 + i} width={1} height={16 - 2 * i} color={hex(C.gold)} />
            ))}
          </Group>
        )}
      </Group>
    </Canvas>
  );
}

export const Scene = memo(SceneView);

// A full painted picture (town map, title backdrop, close view of a document) fitted in a box, crisp.
const PICTURES = {
  town: paintTown,
  title: paintTitle,
} as const;

// A small painted sprite on its own canvas, for the pictures that move over a full-screen picture (the ending).
export function SpriteCanvas({ id, paint, w, h, scale }: { id: string; paint: () => PixelBuffer; w: number; h: number; scale: number }) {
  const image = cachedImage(`sprite:${id}`, paint);
  if (!image) return null;
  return (
    <Canvas style={{ width: w * scale, height: h * scale }} pointerEvents="none">
      <Image image={image} x={0} y={0} width={w * scale} height={h * scale} sampling={SAMPLING} />
    </Canvas>
  );
}

export function Picture({ name, view, width, height }: { name?: keyof typeof PICTURES; view?: ViewId; width: number; height: number }) {
  const image = name ? cachedImage(`picture:${name}`, PICTURES[name]) : view ? cachedImage(`view:${view}`, () => paintView(view) ?? new PixelBuffer(1, 1)) : null;
  if (!image) return null;
  // Known sizes of the painted pictures: full scenes are 320x180, close views 200x130.
  const iw = name ? SCENE_W : VIEW_W;
  const ih = name ? SCENE_H : VIEW_H;
  const scale = Math.min(width / iw, height / ih);
  const w = iw * scale;
  const h = ih * scale;
  return (
    <Canvas style={{ width, height }} pointerEvents="none">
      <Image image={image} x={(width - w) / 2} y={(height - h) / 2} width={w} height={h} sampling={SAMPLING} />
    </Canvas>
  );
}
