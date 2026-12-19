#!/usr/bin/env node
// Synthesises the game's 8-bit sound effects into assets/audio/*.wav (mono, 16-bit PCM). No samples, no third-party
// audio: every sound is computed here, so the files carry no external licence.
// Deterministic (seeded noise): re-running it produces identical files. Usage: node scripts/generate-audio.mjs
// The synthesis toolkit is taken over from Mini Mansion; the sound list (SOUNDS) is filled by the sound task.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'audio');

// ---------- toolkit: oscillators, noise, envelopes, filter ----------
const SEED = 4747;
let seed = SEED;
// White noise in [-1, 1] from a seeded generator (reset before each file).
export const noise = () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return (seed / 0x7fffffff) * 2 - 1;
};

// Oscillators: f in Hz, t in seconds.
export const square = (f, t, duty = 0.5) => ((f * t) % 1 < duty ? 0.5 : -0.5);
export const triangle = (f, t) => 2 * Math.abs(2 * ((f * t) % 1) - 1) - 1;
export const sine = (f, t) => Math.sin(2 * Math.PI * f * t);

// Samples of fn(t, p): t in seconds, p the progress from 0 to 1.
export function render(rate, seconds, fn) {
  const n = Math.round(seconds * rate);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = fn(i / rate, i / n);
  return out;
}

// A one-pole low-pass filter (muffles noise into thuds and rumbles).
export function lowpass(samples, k) {
  let y = 0;
  return samples.map((x) => (y += k * (x - y)));
}

// Sums sounds, each starting at its offset in seconds: mix(rate, [0, a], [0.2, b]).
export function mix(rate, ...parts) {
  const length = parts.reduce((n, [at, samples]) => Math.max(n, Math.round(at * rate) + samples.length), 0);
  const out = new Float32Array(length);
  for (const [at, samples] of parts) {
    const start = Math.round(at * rate);
    samples.forEach((v, i) => (out[start + i] += v));
  }
  return out;
}

// Frequency of a note name: NOTE('A4') = 440, NOTE('C#5'), NOTE('Bb3').
export const NOTE = (name) => {
  const m = /^([A-G])(#|b)?(\d)$/.exec(name);
  if (!m) throw new Error(`NOTE: bad note name "${name}"`);
  const base = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 440 * 2 ** ((base + (Number(m[3]) - 4) * 12) / 12);
};

// A sequence of eighth notes ('-' holds the previous note, '.' is a rest) as a function of time.
export function voice(seq, bpm, wave, gain) {
  const eighth = 60 / bpm / 2;
  const notes = [];
  seq.split(/\s+/).filter(Boolean).forEach((tok, i) => {
    if (tok === '-' && notes.length) notes[notes.length - 1].len += 1;
    else if (tok !== '.' && tok !== '-') notes.push({ f: NOTE(tok), start: i, len: 1 });
  });
  return (t) => {
    const idx = t / eighth;
    for (const n of notes) {
      if (idx >= n.start && idx < n.start + n.len) {
        const local = (idx - n.start) / n.len;
        const env = Math.min(1, local * 40) * (local > 0.8 ? (1 - local) / 0.2 : 1) * (0.75 + 0.25 * (1 - local));
        return wave(n.f, t) * env * gain;
      }
    }
    return 0;
  };
}

// Several voices played together for `bars` bars of 8 eighth notes: voices are [sequence, wave, gain].
export function song(rate, bpm, bars, voices) {
  const seconds = (bars * 8 * 60) / bpm / 2;
  const fns = voices.map(([seq, wave, gain]) => voice(seq, bpm, wave, gain));
  return render(rate, seconds, (t) => fns.reduce((s, fn) => s + fn(t), 0));
}

// ---------- WAV writing ----------
export function normalize(samples, peak) {
  const max = samples.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1;
  return samples.map((v) => (v / max) * peak);
}

export function toWav(samples, rate) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

// ---------- sounds ----------
export const SFX_RATE = 22050;

// name -> { make: () => samples, rate?: Hz (default SFX_RATE), peak?: 0..1 (default 0.9) }; one <name>.wav each.
// Example: take: { make: () => render(SFX_RATE, 0.18, (t, p) => square(p < 0.5 ? 784 : 1175, t, 0.25) * (1 - p)) },
const SOUNDS = {};

function main() {
  const names = Object.keys(SOUNDS);
  if (names.length === 0) {
    console.log('No sound defined yet: nothing written.');
    return;
  }
  fs.mkdirSync(OUT, { recursive: true });
  for (const name of names) {
    const { make, rate = SFX_RATE, peak = 0.9 } = SOUNDS[name];
    seed = SEED;
    const file = path.join(OUT, `${name}.wav`);
    fs.writeFileSync(file, toWav(normalize(make(), peak), rate));
    console.log(`${name}.wav ${fs.statSync(file).size} bytes`);
  }
}

main();
