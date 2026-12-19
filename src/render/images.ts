// Turns pixel buffers into Skia images once and caches them. Drawing code is visual only (proven by screenshots).
// Generic helpers only: what is drawn (places, characters, items) is decided by the callers, which should build
// their images lazily (when a place is first shown) to keep the cold start short.
import { AlphaType, ColorType, SkImage, Skia } from '@shopify/react-native-skia';

import { PixelBuffer } from '../art/pixels';

export function toSkImage(buf: PixelBuffer): SkImage | null {
  const data = Skia.Data.fromBytes(buf.data);
  return Skia.Image.MakeImage({ width: buf.w, height: buf.h, alphaType: AlphaType.Unpremul, colorType: ColorType.RGBA_8888 }, data, buf.w * 4);
}

const keyed = new Map<string, SkImage | null>();
const buffers = new Map<PixelBuffer, SkImage | null>();
const flipped = new Map<PixelBuffer, PixelBuffer>();

// The image stored under `key`; `make` paints the buffer the first time only.
export function cachedImage(key: string, make: () => PixelBuffer): SkImage | null {
  if (!keyed.has(key)) keyed.set(key, toSkImage(make()));
  return keyed.get(key) ?? null;
}

// The image of a buffer that the caller keeps alive (sprites, icons): one conversion per buffer.
export function imageOf(buf: PixelBuffer): SkImage | null {
  if (!buffers.has(buf)) buffers.set(buf, toSkImage(buf));
  return buffers.get(buf) ?? null;
}

// The horizontally mirrored copy of a buffer (a character facing left), computed once.
export function flippedOf(buf: PixelBuffer): PixelBuffer {
  let f = flipped.get(buf);
  if (!f) {
    f = buf.flipped();
    flipped.set(buf, f);
  }
  return f;
}
