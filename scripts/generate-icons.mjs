#!/usr/bin/env node
// Generates the launcher icon, the adaptive icon layers and the splash image: the bell wall of the church above
// the lake, under an adventurer's magnifying glass, in pixel art (64x64 drawn here, scaled up with nearest
// neighbour). No dependency: PNG written with zlib. Usage: node scripts/generate-icons.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets');

const rgb = (hex) => [(hex >> 16) & 0xff, (hex >> 8) & 0xff, hex & 0xff, 255];
const SKY0 = rgb(0x2f4a8a);
const SKY1 = rgb(0x5a78b8);
const SKY2 = rgb(0xf0a868);
const SUN = rgb(0xffe08a);
const BRICK = rgb(0xc86a4a);
const BRICK_DARK = rgb(0x9a4a34);
const BELL = rgb(0xe0b040);
const ARCH = rgb(0x2a1e2e);
const WATER0 = rgb(0x1f5f8a);
const WATER1 = rgb(0x3f8fb8);
const SHORE = rgb(0x3e7a3a);
const GOLD = rgb(0xd4a23a);
const GLASS = rgb(0xa8d0e8);
const INK = rgb(0x120e18);
const WHITE = [255, 255, 255, 255];
const CLEAR = [0, 0, 0, 0];

function canvas(n, fill) {
  const px = Array.from({ length: n * n }, () => [...fill]);
  const set = (x, y, c) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < n && y < n) px[y * n + x] = [...c];
  };
  const rect = (x, y, w, h, c) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  };
  return { n, px, set, rect };
}

function ring(c, cx, cy, r0, r1, color) {
  for (let y = -r1; y <= r1; y++)
    for (let x = -r1; x <= r1; x++) {
      const d = x * x + y * y;
      if (d <= r1 * r1 + r1 * 0.6 && d >= r0 * r0) c.set(cx + x, cy + y, color);
    }
}

// Dusk sky over the lake.
function backdrop(c) {
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) c.set(x, y, y < 16 ? SKY0 : y < 30 ? ((x + y) % 2 ? SKY0 : SKY1) : y < 40 ? ((x + y) % 2 ? SKY1 : SKY2) : SKY2);
  ring(c, 50, 14, 0, 5, SUN);
  c.rect(0, 44, 64, 3, SHORE);
  for (let y = 47; y < 64; y++) for (let x = 0; x < 64; x++) c.set(x, y, (x + y * 3) % 7 < 2 ? WATER1 : WATER0);
}

// The bell wall: a brick gable with three arches and their bells, its foot at (cx, base), about s pixels wide.
// mono draws a white silhouette with the arches cut out.
function bellWall(c, cx, base, s, mono) {
  const w = s;
  const h = Math.round(s * 1.1);
  const x0 = cx - Math.floor(w / 2);
  const y0 = base - h;
  const gable = Math.round(s * 0.35);
  for (let j = 0; j < gable; j++) c.rect(x0 + (gable - j), y0 - gable + j, w - 2 * (gable - j), 1, mono ? WHITE : BRICK);
  c.rect(x0, y0, w, h, mono ? WHITE : BRICK);
  if (!mono) for (let y = y0 + 1; y < base; y += 3) for (let x = x0 + ((y / 3) % 2 ? 1 : 3); x < x0 + w; x += 5) c.set(x, y, BRICK_DARK);
  const aw = Math.max(3, Math.round(w * 0.22));
  const ah = Math.round(aw * 1.6);
  const arches = [
    [cx - Math.round(w * 0.3), y0 + Math.round(h * 0.2)],
    [cx + Math.round(w * 0.3), y0 + Math.round(h * 0.2)],
    [cx, y0 - Math.round(gable * 0.45)],
  ];
  for (const [ax, ay] of arches) {
    c.rect(ax - Math.floor(aw / 2), ay, aw, ah, mono ? CLEAR : ARCH);
    if (!mono) {
      c.rect(ax - 1, ay + 1, 2, ah - 3, BELL);
      c.rect(ax - Math.floor(aw / 2) + 1, ay + ah - 3, aw - 2, 1, BELL);
    }
  }
  const dw = Math.max(4, Math.round(w * 0.3));
  c.rect(cx - Math.floor(dw / 2), base - Math.round(h * 0.3), dw, Math.round(h * 0.3), mono ? CLEAR : ARCH);
}

function magnifier(c, cx, cy, r, mono) {
  ring(c, cx, cy, 0, r - 2, mono ? CLEAR : GLASS);
  ring(c, cx, cy, r - 2, r, mono ? WHITE : GOLD);
  for (let i = 0; i < r; i++) for (let k = -1; k <= 1; k++) c.set(cx + r * 0.7 + i + k, cy + r * 0.7 + i, mono ? WHITE : INK);
  if (!mono) c.set(cx - r / 2, cy - r / 2, WHITE);
}

function png(c, size) {
  const scale = size / c.n;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) raw.set(c.px[Math.floor(y / scale) * c.n + Math.floor(x / scale)], y * (size * 4 + 1) + 1 + x * 4);
  }
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let v = n;
    for (let k = 0; k < 8; k++) v = v & 1 ? 0xedb88320 ^ (v >>> 1) : v >>> 1;
    return v >>> 0;
  });
  const crc = (buf) => {
    let v = 0xffffffff;
    for (const b of buf) v = crcTable[(v ^ b) & 0xff] ^ (v >>> 8);
    return (v ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const write = (name, c, size) => {
  fs.writeFileSync(path.join(ASSETS, name), png(c, size));
  console.log(`${name} ${size}x${size}`);
};

// Legacy icon: full square, sky and lake, bell wall and magnifier.
const icon = canvas(64, SKY0);
backdrop(icon);
bellWall(icon, 26, 46, 26, false);
magnifier(icon, 44, 42, 9, false);
write('icon.png', icon, 1024);

// Adaptive icon: background layer, foreground within the 66% safe zone, monochrome silhouette.
const bg = canvas(64, SKY0);
backdrop(bg);
write('android-icon-background.png', bg, 512);
const fg = canvas(64, CLEAR);
bellWall(fg, 28, 45, 18, false);
magnifier(fg, 39, 39, 7, false);
write('android-icon-foreground.png', fg, 512);
const mono = canvas(64, CLEAR);
bellWall(mono, 28, 45, 18, true);
magnifier(mono, 39, 39, 7, true);
write('android-icon-monochrome.png', mono, 512);

// Splash image (shown centred on the background colour) and web favicon.
const splash = canvas(64, CLEAR);
bellWall(splash, 26, 46, 26, false);
magnifier(splash, 44, 42, 9, false);
write('splash-icon.png', splash, 512);
write('favicon.png', icon, 48);
