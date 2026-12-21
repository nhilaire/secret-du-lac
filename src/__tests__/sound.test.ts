// T-15: synthesised sound effects behind the sound setting (AC-52) and the catalogue of WAV files.
import { createAudioPlayer } from 'expo-audio';

import { SFX, SFX_VOLUME, SOUND_IDS, SoundBoard, sounds, STEP_VOLUME } from '../audio/sound';
import { SoundId } from '../game/types';

// The few Node APIs this test uses, typed here: the app has no Node type definitions.
interface Bytes {
  length: number;
  toString(encoding: string, start?: number, end?: number): string;
  readUInt16LE(offset: number): number;
  readUInt32LE(offset: number): number;
  readInt16LE(offset: number): number;
  equals(other: Bytes): boolean;
}
interface NodeFs {
  readFileSync(file: string): Bytes;
  readFileSync(file: string, encoding: 'utf8'): string;
  readdirSync(dir: string): string[];
  mkdtempSync(prefix: string): string;
  rmSync(target: string, options: { recursive: boolean; force: boolean }): void;
}
const fs: NodeFs = jest.requireActual('fs');
const os: { tmpdir(): string } = jest.requireActual('os');
const path: { join(...parts: string[]): string } = jest.requireActual('path');
const { execFileSync }: { execFileSync(file: string, args: string[], options: { stdio: 'pipe' }): unknown } = jest.requireActual('child_process');

const AUDIO = path.join(process.cwd(), 'assets', 'audio');
const SCRIPT = path.join(process.cwd(), 'scripts', 'generate-audio.mjs');

// Every SoundId, written out: a sound added to the type without a file fails the typecheck or this list.
const ALL: Record<SoundId, true> = {
  step: true, take: true, door: true, drawer: true, padlock: true, water: true, success: true, wrong: true,
  piece: true, shutter: true, whistle: true, rim: true, valve: true, hall: true,
  bellL: true, bellS: true, bellM: true,
  piano0: true, piano1: true, piano2: true, piano3: true, piano4: true, piano5: true, piano6: true,
};
const IDS = Object.keys(ALL) as SoundId[];

// Equal temperament, A4 = 440 Hz: the white keys do..si and the prime of each bell.
const PIANO_HZ = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88];
const BELL_HZ = { bellL: 261.63, bellM: 392.0, bellS: 587.33 };

interface Wav {
  bytes: Bytes;
  channels: number;
  rate: number;
  bits: number;
  samples: Int16Array;
}

function readWav(id: SoundId, dir = AUDIO): Wav {
  const bytes = fs.readFileSync(path.join(dir, `${id}.wav`));
  expect([id, bytes.toString('latin1', 0, 4), bytes.toString('latin1', 8, 16), bytes.toString('latin1', 36, 40)]).toEqual([id, 'RIFF', 'WAVEfmt ', 'data']);
  expect([id, bytes.readUInt32LE(4), bytes.readUInt16LE(20)]).toEqual([id, bytes.length - 8, 1]);
  const dataLength = bytes.readUInt32LE(40);
  expect([id, dataLength]).toEqual([id, bytes.length - 44]);
  const samples = new Int16Array(dataLength / 2);
  for (let i = 0; i < samples.length; i++) samples[i] = bytes.readInt16LE(44 + i * 2);
  return { bytes, channels: bytes.readUInt16LE(22), rate: bytes.readUInt32LE(24), bits: bytes.readUInt16LE(34), samples };
}

// The strongest frequency between 100 and 1500 Hz (Goertzel power, 1 Hz steps) over the first 0.6 s.
function dominantHz({ samples, rate }: Wav): number {
  const n = Math.min(samples.length, Math.round(rate * 0.6));
  let best = 0;
  let bestPower = -1;
  for (let f = 100; f <= 1500; f++) {
    const coeff = 2 * Math.cos((2 * Math.PI * f) / rate);
    let s1 = 0;
    let s2 = 0;
    for (let i = 0; i < n; i++) {
      const s0 = samples[i] + coeff * s1 - s2;
      s2 = s1;
      s1 = s0;
    }
    const power = s1 * s1 + s2 * s2 - coeff * s1 * s2;
    if (power > bestPower) {
      bestPower = power;
      best = f;
    }
  }
  return best;
}

function fakePlayer() {
  return { play: jest.fn(), pause: jest.fn(), seekTo: jest.fn(() => Promise.resolve()), remove: jest.fn(), volume: 1 };
}

describe('sound (AC-52)', () => {
  describe('the sound setting', () => {
    it('plays a sound from its start when the sound is on', () => {
      const p = fakePlayer();
      const create = jest.fn(() => p);
      const board = new SoundBoard(create);
      expect(board.isEnabled()).toBe(true);
      expect(board.play('take')).toBe(true);
      expect(create).toHaveBeenCalledWith('take');
      expect(p.seekTo).toHaveBeenCalledWith(0);
      expect(p.play).toHaveBeenCalledTimes(1);
    });

    it('plays nothing when the sound is off, and plays again once it is back on', () => {
      const p = fakePlayer();
      const create = jest.fn(() => p);
      const board = new SoundBoard(create);
      board.setEnabled(false);
      expect(board.isEnabled()).toBe(false);
      for (const id of IDS) expect([id, board.play(id)]).toEqual([id, false]);
      expect(create).not.toHaveBeenCalled();
      expect(p.play).not.toHaveBeenCalled();
      board.setEnabled(true);
      expect(board.isEnabled()).toBe(true);
      expect(board.play('door')).toBe(true);
      expect(p.play).toHaveBeenCalledTimes(1);
    });

    it('switching the sound off cuts what is still ringing', () => {
      const p = fakePlayer();
      const board = new SoundBoard(() => p);
      board.play('bellL');
      board.setEnabled(false);
      expect(p.pause).toHaveBeenCalledTimes(1);
    });

    it('creates each player once, lazily, and rewinds it on every play', () => {
      const players: Partial<Record<SoundId, ReturnType<typeof fakePlayer>>> = {};
      const create = jest.fn((id: SoundId) => (players[id] = fakePlayer()));
      const board = new SoundBoard(create);
      expect(create).not.toHaveBeenCalled();
      board.play('piano0');
      board.play('piano0');
      board.play('piano3');
      expect(create.mock.calls.map((c) => c[0])).toEqual(['piano0', 'piano3']);
      expect(players.piano0?.seekTo).toHaveBeenCalledTimes(2);
      expect(players.piano0?.play).toHaveBeenCalledTimes(2);
    });

    it('steps are quieter than every other sound', () => {
      const players: Partial<Record<SoundId, ReturnType<typeof fakePlayer>>> = {};
      const board = new SoundBoard((id) => (players[id] = fakePlayer()));
      for (const id of IDS) board.play(id);
      expect(STEP_VOLUME).toBeLessThan(SFX_VOLUME);
      for (const id of IDS) expect([id, players[id]?.volume]).toEqual([id, id === 'step' ? STEP_VOLUME : SFX_VOLUME]);
    });

    it('never throws when the audio fails', () => {
      const noPlayer = new SoundBoard(() => {
        throw new Error('no audio');
      });
      expect(noPlayer.play('door')).toBe(false);
      const broken = {
        ...fakePlayer(),
        play: jest.fn(() => {
          throw new Error('play failed');
        }),
        pause: jest.fn(() => {
          throw new Error('pause failed');
        }),
      };
      const board = new SoundBoard(() => broken);
      expect(board.play('take')).toBe(false);
      expect(() => board.setEnabled(false)).not.toThrow();
      expect(() => board.release()).not.toThrow();
    });

    it('a rewind that fails later does not surface either', async () => {
      const p = { ...fakePlayer(), seekTo: jest.fn(() => Promise.reject(new Error('seek failed'))) };
      const board = new SoundBoard(() => p);
      expect(board.play('water')).toBe(true);
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      expect(p.play).toHaveBeenCalledTimes(1);
    });

    it('release frees the players, which are created again on the next play', () => {
      const made: ReturnType<typeof fakePlayer>[] = [];
      const board = new SoundBoard(() => {
        const p = fakePlayer();
        made.push(p);
        return p;
      });
      board.play('take');
      board.release();
      expect(made[0].remove).toHaveBeenCalledTimes(1);
      board.play('take');
      expect(made).toHaveLength(2);
    });

    it('the app board uses expo-audio, one player per sound, created on the first play only', () => {
      const create = jest.mocked(createAudioPlayer);
      create.mockClear();
      expect(sounds.isEnabled()).toBe(true);
      sounds.setEnabled(false);
      expect(sounds.play('success')).toBe(false);
      expect(create).not.toHaveBeenCalled();
      sounds.setEnabled(true);
      expect(sounds.play('success')).toBe(true);
      expect(sounds.play('success')).toBe(true);
      expect(create).toHaveBeenCalledTimes(1);
      expect(create).toHaveBeenCalledWith(SFX.success);
      const player = create.mock.results[0].value as ReturnType<typeof fakePlayer>;
      expect(player.play).toHaveBeenCalledTimes(2);
      sounds.release();
    });
  });

  describe('the catalogue', () => {
    it('has one sound per SoundId, and no other file in assets/audio', () => {
      expect([...SOUND_IDS].sort()).toEqual([...IDS].sort());
      expect(fs.readdirSync(AUDIO).sort()).toEqual(IDS.map((id) => `${id}.wav`).sort());
      const src = fs.readFileSync(path.join(process.cwd(), 'src', 'audio', 'sound.ts'), 'utf8');
      for (const id of IDS) expect(src).toContain(`${id}: require('../../assets/audio/${id}.wav')`);
    });

    it('every file is a valid mono 16-bit PCM WAV, short, audible and small', () => {
      let total = 0;
      for (const id of IDS) {
        const wav = readWav(id);
        const seconds = wav.samples.length / wav.rate;
        const peak = wav.samples.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
        expect([id, wav.channels, wav.bits]).toEqual([id, 1, 16]);
        expect([id, wav.rate === 16000 || wav.rate === 22050]).toEqual([id, true]);
        expect([id, seconds >= 0.05 && seconds <= 1.5]).toEqual([id, true]);
        expect([id, peak > 16000 && peak < 32767]).toEqual([id, true]);
        expect([id, wav.bytes.length > 2000 && wav.bytes.length < 70000]).toEqual([id, true]);
        // No click at the end: the last sample is close to silence.
        expect([id, Math.abs(wav.samples[wav.samples.length - 1]) < 1500]).toEqual([id, true]);
        total += wav.bytes.length;
      }
      expect(total).toBeLessThan(600 * 1024);
    });

    it('all the sounds differ', () => {
      const seen = new Set(IDS.map((id) => readWav(id).bytes.toString('base64')));
      expect(seen.size).toBe(IDS.length);
    });

    it('the seven piano keys are the white keys do..si, rising from piano0 to piano6', () => {
      const hz = PIANO_HZ.map((_, i) => dominantHz(readWav(`piano${i}` as SoundId)));
      hz.forEach((f, i) => {
        expect([i, Math.abs(f - PIANO_HZ[i]) <= 3]).toEqual([i, true]);
        if (i > 0) expect(f).toBeGreaterThan(hz[i - 1] + 10);
      });
    });

    it('the three bells are pitched large < medium < small, ring long and are not pure tones', () => {
      const pitch = { bellL: dominantHz(readWav('bellL')), bellM: dominantHz(readWav('bellM')), bellS: dominantHz(readWav('bellS')) };
      for (const id of ['bellL', 'bellM', 'bellS'] as const) {
        expect([id, Math.abs(pitch[id] - BELL_HZ[id]) <= 3]).toEqual([id, true]);
        const wav = readWav(id);
        expect(wav.samples.length / wav.rate).toBeGreaterThanOrEqual(1.2);
        // Still ringing after one second.
        const late = wav.samples.slice(wav.rate, Math.round(wav.rate * 1.1)).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
        expect([id, late > 600]).toEqual([id, true]);
      }
      expect(pitch.bellL).toBeLessThan(pitch.bellM - 50);
      expect(pitch.bellM).toBeLessThan(pitch.bellS - 50);
    });

    it('the sounds of the second chapter have their length, carry no DC offset and never clip', () => {
      // [shortest, longest] in seconds: a clack, a camera, a whistle, a rim, a valve, the murmur of a hall.
      const SECONDS: Partial<Record<SoundId, [number, number]>> = {
        piece: [0.08, 0.16],
        shutter: [0.4, 0.6],
        whistle: [0.5, 0.7],
        rim: [0.4, 0.6],
        valve: [0.5, 0.7],
        hall: [1.2, 1.5],
      };
      for (const id of Object.keys(SECONDS) as SoundId[]) {
        const wav = readWav(id);
        const seconds = wav.samples.length / wav.rate;
        const [min, max] = SECONDS[id] ?? [0, 0];
        expect([id, seconds >= min && seconds <= max]).toEqual([id, true]);
        const mean = wav.samples.reduce((s, v) => s + v, 0) / wav.samples.length;
        expect([id, Math.abs(mean) < 200]).toEqual([id, true]);
        expect([id, wav.samples.some((v) => v >= 32767 || v <= -32767)]).toEqual([id, false]);
      }
    });

    it('the whistle is bright and the murmur of the hall is low and swells before it fades', () => {
      const zeroCrossingsHz = (wav: Wav) => {
        let n = 0;
        for (let i = 1; i < wav.samples.length; i++) if (wav.samples[i] >= 0 !== wav.samples[i - 1] >= 0) n++;
        return (n / 2) * (wav.rate / wav.samples.length);
      };
      const rms = (wav: Wav, from: number, to: number) => {
        const part = wav.samples.slice(Math.round(from * wav.samples.length), Math.round(to * wav.samples.length));
        return Math.sqrt(part.reduce((s, v) => s + v * v, 0) / part.length);
      };
      expect(zeroCrossingsHz(readWav('whistle'))).toBeGreaterThan(2000);
      const hall = readWav('hall');
      expect(zeroCrossingsHz(hall)).toBeLessThan(900);
      expect(rms(hall, 0.4, 0.6)).toBeGreaterThan(2 * rms(hall, 0, 0.1));
      expect(rms(hall, 0.4, 0.6)).toBeGreaterThan(2 * rms(hall, 0.9, 1));
    });

    it('the generator is deterministic: a second run writes the same bytes as the files of the repository', () => {
      const out = fs.mkdtempSync(path.join(os.tmpdir(), 'secret-du-lac-audio-'));
      try {
        execFileSync(process.execPath, [SCRIPT, '--out', out], { stdio: 'pipe' });
        expect(fs.readdirSync(out).sort()).toEqual(IDS.map((id) => `${id}.wav`).sort());
        for (const id of IDS) {
          const again = fs.readFileSync(path.join(out, `${id}.wav`));
          expect([id, again.equals(fs.readFileSync(path.join(AUDIO, `${id}.wav`)))]).toEqual([id, true]);
        }
      } finally {
        fs.rmSync(out, { recursive: true, force: true });
      }
    });
  });
});
