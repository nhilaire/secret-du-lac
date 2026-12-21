#!/usr/bin/env node
// Synthesises the game's sound effects into assets/audio/*.wav (mono, 16-bit PCM). No samples, no third-party
// audio: every sound is computed here, so the files carry no external licence.
// Deterministic (seeded noise): re-running it produces identical files. Usage: node scripts/generate-audio.mjs
// The synthesis toolkit is taken over from Mini Mansion; SOUNDS holds one entry per SoundId of src/game/types.ts.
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
// Tonal sounds (piano, bells) use TONE_RATE: their partials stay under 8 kHz and the files are a quarter smaller.
export const TONE_RATE = 16000;

// The seven white keys of the piano puzzle (piano0 = do ... piano6 = si) and the prime of the three church bells.
export const PIANO_NOTES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'];
export const BELL_NOTES = { bellL: 'C4', bellM: 'G4', bellS: 'D5' };

const expDecay = (t, perSecond) => Math.exp(-t * perSecond);
// Fades the last `tail` (fraction of the sound) to zero so that no file ends on a click.
const fadeOut = (p, tail = 0.15) => (p > 1 - tail ? (1 - p) / tail : 1);
// Noise with the rumble removed: clicks and hisses.
const hiss = (samples, k) => {
  const low = lowpass(samples, k);
  return samples.map((x, i) => x - low[i]);
};

// A struck string: a fundamental that dominates, slightly stretched harmonics that die faster the higher they are.
function pianoNote(f) {
  const partials = [1, 0.42, 0.22, 0.11, 0.06, 0.03];
  return render(TONE_RATE, 0.7, (t, p) => {
    let s = 0;
    partials.forEach((a, i) => {
      const n = i + 1;
      s += a * sine(f * n * Math.sqrt(1 + 0.0004 * n * n), t) * expDecay(t, 3.2 + 2.4 * i);
    });
    const hammer = sine(f * 7.1, t) * 0.08 * expDecay(t, 90);
    return (s + hammer) * Math.min(1, t / 0.004) * fadeOut(p, 0.2);
  });
}

// A church bell: inharmonic partials around the prime (hum, prime, tierce, quint, nominal...), each with its own
// decay; the prime is doubled a hair apart so that the bell beats. `size` > 1 rings longer (bigger bell).
function bell(f, size) {
  // [ratio to the prime, gain, decay per second]
  const partials = [
    [0.5, 0.35, 1.3],
    [1, 1, 2.0],
    [1.19, 0.45, 2.6],
    [1.5, 0.22, 3.2],
    [2, 0.5, 3.4],
    [2.51, 0.24, 4.6],
    [3.01, 0.16, 5.8],
    [4.17, 0.1, 7.5],
  ];
  return render(TONE_RATE, 1.5, (t, p) => {
    let s = 0;
    for (const [ratio, gain, decay] of partials) s += gain * sine(f * ratio, t) * expDecay(t, decay / size);
    s += 0.35 * sine(f + 1.3, t) * expDecay(t, 2.0 / size);
    const clapper = sine(f * 5.43, t) * 0.25 * expDecay(t, 45);
    return (s + clapper) * Math.min(1, t / 0.002) * fadeOut(p, 0.25);
  });
}

// A dull knock: a low sine that drops plus a muffled noise burst (footstep, door, drawer hitting its stop).
function thud(rate, seconds, f, noiseGain) {
  const body = render(rate, seconds, (t) => sine(f * (1 - 0.25 * Math.min(1, t / seconds)), t) * expDecay(t, 28));
  const burst = lowpass(render(rate, seconds, (t) => noise() * expDecay(t, 40)), 0.18);
  return body.map((v, i) => v + burst[i] * noiseGain);
}

// A small metallic tick: high inharmonic partials and a hiss, a few milliseconds long.
function metalClick(rate, seconds, base) {
  const ring = render(rate, seconds, (t) => (sine(base, t) + 0.7 * sine(base * 1.58, t) + 0.5 * sine(base * 2.27, t)) * expDecay(t, 55));
  const tick = hiss(render(rate, seconds, (t) => noise() * expDecay(t, 160)), 0.5);
  return ring.map((v, i) => v * 0.5 + tick[i] * 0.8);
}

// A sine whose frequency moves: fAt(t, p) in Hz is integrated into a phase, so that glides and warbles stay smooth.
// shape(phase in turns) defaults to a sine; gain(t, p) is the envelope.
function glide(rate, seconds, fAt, gain, shape = (turns) => Math.sin(2 * Math.PI * turns)) {
  let turns = 0;
  return render(rate, seconds, (t, p) => {
    turns += fAt(t, p) / rate;
    return shape(turns) * gain(t, p);
  });
}

// A two-pole resonator: keeps a band of `width` Hz around f (noise becomes a breath, a voice, a rattle).
function resonate(samples, rate, f, width) {
  const r = Math.exp((-Math.PI * width) / rate);
  const a = 2 * r * Math.cos((2 * Math.PI * f) / rate);
  let y1 = 0;
  let y2 = 0;
  return samples.map((x) => {
    const y = x + a * y1 - r * r * y2;
    y2 = y1;
    y1 = y;
    return y;
  });
}

// Removes the mean, so that no file carries a DC offset.
function centre(samples) {
  const mean = samples.reduce((s, v) => s + v, 0) / (samples.length || 1);
  return samples.map((v) => v - mean);
}

// A struck metal bar: inharmonic partials [ratio, gain, decay per second] over the base frequency.
function metalRing(rate, seconds, f, partials) {
  return render(rate, seconds, (t, p) => {
    let s = 0;
    for (const [ratio, gain, decay] of partials) s += gain * sine(f * ratio, t) * expDecay(t, decay);
    return s * Math.min(1, t / 0.001) * fadeOut(p, 0.2);
  });
}

export const SOUNDS = {
  // A soft footstep on a path: one short muffled knock.
  step: { make: () => thud(SFX_RATE, 0.11, 95, 1.6), peak: 0.8 },
  // Item picked up: a two-note rising blip.
  take: { make: () => render(SFX_RATE, 0.18, (t, p) => (square(p < 0.45 ? 784 : 1175, t, 0.25) + 0.5 * triangle(p < 0.45 ? 784 : 1175, t)) * (1 - p)), peak: 0.7 },
  // A door: the latch, a short creak of the hinges, then the leaf closing.
  door: {
    make: () =>
      mix(
        SFX_RATE,
        [0, metalClick(SFX_RATE, 0.05, 1500).map((v) => v * 0.5)],
        [0.04, render(SFX_RATE, 0.26, (t, p) => square(150 + 90 * p + 8 * sine(31, t), t, 0.3) * 0.35 * Math.sin(Math.PI * p) * (0.6 + 0.4 * sine(23, t)))],
        [0.31, thud(SFX_RATE, 0.2, 72, 1.2).map((v) => v * 1.3)],
      ),
  },
  // A wooden drawer: wood sliding on wood (rumbling noise that swells), then the knock at the end of the run.
  drawer: {
    make: () => {
      const slide = lowpass(render(SFX_RATE, 0.34, (t, p) => noise() * Math.sin(Math.PI * Math.min(1, p * 1.15)) ** 0.7 * (0.65 + 0.35 * sine(38, t))), 0.22);
      return mix(SFX_RATE, [0, slide.map((v) => v * 1.4)], [0.33, thud(SFX_RATE, 0.13, 135, 0.9)]);
    },
  },
  // A padlock: two metal clicks, the shackle then the body.
  padlock: {
    make: () => mix(SFX_RATE, [0, metalClick(SFX_RATE, 0.07, 2350)], [0.09, metalClick(SFX_RATE, 0.12, 1760).map((v) => v * 0.8)]),
  },
  // Water poured: a hiss whose colour wobbles, with a string of small rising bubbles.
  water: {
    make: () => {
      const seconds = 0.7;
      let y = 0;
      const pour = render(SFX_RATE, seconds, (t, p) => {
        const k = 0.2 + 0.12 * sine(6, t) + 0.06 * sine(17, t);
        y += k * (noise() - y);
        return y * Math.sin(Math.PI * p) ** 0.6;
      });
      const parts = [[0, pour]];
      for (let i = 0; i < 9; i++) {
        const at = 0.04 + i * 0.065 + (noise() + 1) * 0.012;
        const f = 520 + (noise() + 1) * 420;
        parts.push([at, render(SFX_RATE, 0.06, (t, p) => sine(f * (1 + 0.9 * p), t) * Math.sin(Math.PI * p) * 0.55)]);
      }
      return mix(SFX_RATE, ...parts);
    },
    peak: 0.8,
  },
  // Puzzle solved: a happy rising arpeggio, the last note held.
  success: {
    make: () => {
      const note = (name, seconds) => render(SFX_RATE, seconds, (t, p) => (triangle(NOTE(name), t) + 0.25 * square(NOTE(name), t, 0.5)) * Math.min(1, t / 0.005) * expDecay(t, 4) * fadeOut(p, 0.3));
      return mix(SFX_RATE, [0, note('C5', 0.16)], [0.11, note('E5', 0.16)], [0.22, note('G5', 0.16)], [0.33, note('C6', 0.45)]);
    },
    peak: 0.75,
  },
  // Not that: two soft low notes going down (no buzzer).
  wrong: {
    make: () => {
      const note = (f, seconds) => render(SFX_RATE, seconds, (t, p) => (triangle(f, t) + 0.3 * sine(f * 2, t)) * Math.min(1, t / 0.008) * Math.sin(Math.PI * Math.min(1, p + 0.35)) ** 0.8);
      return mix(SFX_RATE, [0, note(NOTE('G3'), 0.15)], [0.14, note(NOTE('D3'), 0.22)]);
    },
    peak: 0.75,
  },
  // A chess piece put down on stone: a dry clack (the felt-less wooden base, two short resonances) and its tick.
  piece: {
    make: () => {
      const seconds = 0.12;
      const wood = render(SFX_RATE, seconds, (t, p) => (sine(940, t) * expDecay(t, 75) + 0.6 * sine(1530, t) * expDecay(t, 110) + 0.5 * sine(260 * (1 - 0.2 * p), t) * expDecay(t, 55)) * fadeOut(p, 0.2));
      const tick = hiss(render(SFX_RATE, seconds, (t) => noise() * expDecay(t, 220)), 0.45);
      const stone = resonate(render(SFX_RATE, seconds, (t) => noise() * expDecay(t, 90)), SFX_RATE, 2100, 900);
      // Half a millisecond of attack: the file starts from silence.
      return wood.map((v, i) => (v + tick[i] * 0.9 + stone[i] * 0.05 * fadeOut(i / wood.length, 0.2)) * Math.min(1, i / 11));
    },
    peak: 0.8,
  },
  // The shutter of an instant camera: the release click, the shutter closing, then the motor pushing the print out.
  shutter: {
    make: () => {
      const motorSeconds = 0.39;
      const env = (t, p) => Math.min(1, t / 0.03) * fadeOut(p, 0.25);
      // The motor spins up and holds; its gears add a rattle on top of the hum.
      const hum = glide(SFX_RATE, motorSeconds, (t, p) => 150 + 110 * Math.min(1, p * 3) + 6 * sine(27, t), (t, p) => env(t, p) * 0.5, (turns) => 2 * (turns % 1) - 1);
      const whine = glide(SFX_RATE, motorSeconds, (t, p) => 4 * (150 + 110 * Math.min(1, p * 3)), (t, p) => env(t, p) * 0.18, (turns) => 2 * Math.abs(2 * (turns % 1) - 1) - 1);
      const gears = resonate(render(SFX_RATE, motorSeconds, (t, p) => noise() * env(t, p) * (0.55 + 0.45 * square(46, t))), SFX_RATE, 2600, 1400);
      const motor = lowpass(hum.map((v, i) => v + whine[i] + gears[i] * 0.05), 0.55);
      return mix(SFX_RATE, [0, metalClick(SFX_RATE, 0.035, 3100)], [0.05, metalClick(SFX_RATE, 0.05, 2200).map((v) => v * 0.75)], [0.11, motor.map((v) => v * 0.8)]);
    },
    peak: 0.8,
  },
  // A referee whistle: a bright tone that the pea chops into a trill, with the breath around it.
  whistle: {
    make: () => {
      const seconds = 0.6;
      const env = (t, p) => Math.min(1, t / 0.012) * fadeOut(p, 0.12);
      // The pea: about 38 warbles a second, a little faster as the blow settles; it bends the pitch and cuts the level.
      const pea = (t, p) => sine(34 + 6 * Math.min(1, p * 4), t);
      const pitch = (t, p) => 2750 * (1 - 0.06 * expDecay(t, 60)) + 170 * pea(t, p);
      const level = (t, p) => env(t, p) * (0.62 + 0.38 * pea(t, p));
      const tone = glide(SFX_RATE, seconds, pitch, level);
      const second = glide(SFX_RATE, seconds, (t, p) => 1.07 * pitch(t, p), (t, p) => 0.45 * level(t, p));
      const octave = glide(SFX_RATE, seconds, (t, p) => 2 * pitch(t, p), (t, p) => 0.16 * level(t, p));
      const breath = resonate(render(SFX_RATE, seconds, (t, p) => noise() * env(t, p)), SFX_RATE, 2900, 1800);
      return tone.map((v, i) => v + second[i] + octave[i] + breath[i] * 0.035);
    },
    peak: 0.6,
  },
  // A basketball on a metal rim: the rubbery bounce of the ball, the rim that rings, then a second, weaker touch.
  rim: {
    make: () => {
      // The ball: a low note that drops fast, with the slap of rubber.
      const bounce = (seconds, f) => {
        const body = glide(SFX_RATE, seconds, (t) => f * (0.55 + 0.45 * expDecay(t, 22)), (t, p) => expDecay(t, 20) * Math.min(1, t / 0.002) * fadeOut(p, 0.3));
        const slap = lowpass(render(SFX_RATE, seconds, (t) => noise() * expDecay(t, 70)), 0.3);
        return body.map((v, i) => v + slap[i] * 0.7);
      };
      // The rim: a steel ring, far from harmonic, the low partials lasting longest.
      const dong = (seconds, gain) =>
        metalRing(SFX_RATE, seconds, 587, [
          [1, 1, 7],
          [1.007, 0.5, 7],
          [2.32, 0.55, 10],
          [3.86, 0.3, 14],
          [5.71, 0.16, 20],
        ]).map((v) => v * gain);
      return mix(SFX_RATE, [0, bounce(0.2, 210).map((v) => v * 1.1)], [0.006, dong(0.494, 0.6)], [0.23, bounce(0.14, 240).map((v) => v * 0.45)], [0.235, dong(0.265, 0.22)]);
    },
  },
  // An old iron valve turning: the wheel sticks and slips (a low, uneven creak ringing in the metal), then squeaks.
  valve: {
    make: () => {
      const seconds = 0.6;
      const swell = (p) => Math.sin(Math.PI * Math.min(1, p * 1.05)) ** 0.6;
      // Stick-slip: narrow pulses whose rate wanders between about 45 and 95 a second.
      const slip = glide(SFX_RATE, seconds, (t, p) => 48 + 34 * p + 12 * sine(5.3, t) + 7 * sine(13, t), (t, p) => swell(p) * (0.7 + 0.3 * sine(9, t)), (turns) => (turns % 1 < 0.12 ? 1 : -0.14));
      const creak = centre(resonate(slip, SFX_RATE, 410, 160)).map((v, i) => v * 0.05 + slip[i] * 0.25);
      const iron = centre(resonate(slip, SFX_RATE, 1180, 220)).map((v) => v * 0.02);
      const squeak = glide(SFX_RATE, 0.26, (t, p) => 1350 + 420 * p + 40 * sine(31, t), (t, p) => Math.sin(Math.PI * p) ** 1.5 * (0.6 + 0.4 * sine(47, t)), (turns) => 2 * Math.abs(2 * (turns % 1) - 1) - 1);
      const grit = lowpass(render(SFX_RATE, seconds, (t, p) => noise() * swell(p)), 0.12);
      return mix(SFX_RATE, [0, creak.map((v, i) => (v + iron[i] + grit[i] * 0.25) * fadeOut(i / creak.length, 0.15))], [0.3, squeak.map((v) => v * 0.16)]);
    },
    peak: 0.8,
  },
  // The murmur of an audience in a hall: a dozen blurred "voices" (noise in a narrow band, each with its own slow
  // rhythm) over the rumble of the room, swelling then fading. Nothing intelligible.
  hall: {
    make: () => {
      const seconds = 1.45;
      const n = Math.round(seconds * TONE_RATE);
      const out = new Float32Array(n);
      for (let v = 0; v < 12; v++) {
        const f = 240 + (noise() + 1) * 330;
        const beat = 2.4 + (noise() + 1) * 1.7;
        const phase = (noise() + 1) * Math.PI;
        const gain = 0.6 + (noise() + 1) * 0.2;
        const breath = render(TONE_RATE, seconds, (t) => noise() * (0.25 + 0.75 * Math.abs(Math.sin(Math.PI * beat * t + phase)) ** 1.5));
        const voiced = resonate(breath, TONE_RATE, f, 90 + 0.12 * f);
        const upper = resonate(breath, TONE_RATE, f * 2.6, 260);
        for (let i = 0; i < n; i++) out[i] += gain * (voiced[i] + 0.22 * upper[i]);
      }
      const room = lowpass(render(TONE_RATE, seconds, () => noise()), 0.03);
      const level = out.reduce((m, x) => Math.max(m, Math.abs(x)), 0) || 1;
      const murmur = lowpass(out.map((x, i) => x / level + room[i] * 0.5), 0.5);
      return centre(murmur).map((x, i) => x * Math.sin(Math.PI * (i / n)) ** 0.7);
    },
    rate: TONE_RATE,
    peak: 0.6,
  },
  bellL: { make: () => bell(NOTE(BELL_NOTES.bellL), 1.5), rate: TONE_RATE },
  bellS: { make: () => bell(NOTE(BELL_NOTES.bellS), 0.8), rate: TONE_RATE },
  bellM: { make: () => bell(NOTE(BELL_NOTES.bellM), 1.1), rate: TONE_RATE },
  ...Object.fromEntries(PIANO_NOTES.map((name, i) => [`piano${i}`, { make: () => pianoNote(NOTE(name)), rate: TONE_RATE, peak: 0.85 }])),
};

// The bytes of one sound's WAV file (the noise generator restarts for each sound: same bytes on every call).
export function synthesize(name) {
  const { make, rate = SFX_RATE, peak = 0.9 } = SOUNDS[name];
  seed = SEED;
  return toWav(normalize(make(), peak), rate);
}

// node scripts/generate-audio.mjs [--out <folder>]: writes every sound (default folder: assets/audio).
function main(argv) {
  const at = argv.indexOf('--out');
  const out = at >= 0 && argv[at + 1] ? path.resolve(argv[at + 1]) : OUT;
  fs.mkdirSync(out, { recursive: true });
  let total = 0;
  for (const name of Object.keys(SOUNDS)) {
    const file = path.join(out, `${name}.wav`);
    fs.writeFileSync(file, synthesize(name));
    const size = fs.statSync(file).size;
    total += size;
    console.log(`${name}.wav ${size} bytes`);
  }
  console.log(`${Object.keys(SOUNDS).length} files, ${total} bytes`);
}

// Only when run as a script: importing this module synthesises nothing.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
