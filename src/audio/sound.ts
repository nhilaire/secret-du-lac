// Sound effects (assets/audio, synthesised by scripts/generate-audio.mjs) behind the sound setting (AC-52).
// No music. Players are created lazily, one per sound; failures are ignored (no sound is better than a crash).
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

import { SoundId } from '../game/types';

export const SFX: Record<SoundId, number> = {
  step: require('../../assets/audio/step.wav'),
  take: require('../../assets/audio/take.wav'),
  door: require('../../assets/audio/door.wav'),
  drawer: require('../../assets/audio/drawer.wav'),
  padlock: require('../../assets/audio/padlock.wav'),
  water: require('../../assets/audio/water.wav'),
  success: require('../../assets/audio/success.wav'),
  wrong: require('../../assets/audio/wrong.wav'),
  piece: require('../../assets/audio/piece.wav'),
  shutter: require('../../assets/audio/shutter.wav'),
  whistle: require('../../assets/audio/whistle.wav'),
  rim: require('../../assets/audio/rim.wav'),
  valve: require('../../assets/audio/valve.wav'),
  hall: require('../../assets/audio/hall.wav'),
  bellL: require('../../assets/audio/bellL.wav'),
  bellS: require('../../assets/audio/bellS.wav'),
  bellM: require('../../assets/audio/bellM.wav'),
  piano0: require('../../assets/audio/piano0.wav'),
  piano1: require('../../assets/audio/piano1.wav'),
  piano2: require('../../assets/audio/piano2.wav'),
  piano3: require('../../assets/audio/piano3.wav'),
  piano4: require('../../assets/audio/piano4.wav'),
  piano5: require('../../assets/audio/piano5.wav'),
  piano6: require('../../assets/audio/piano6.wav'),
};

export const SOUND_IDS = Object.keys(SFX) as SoundId[];

// Steps repeat all along a walk: they stay in the background.
export const STEP_VOLUME = 0.35;
export const SFX_VOLUME = 1;

// What the board needs from an audio player (expo-audio's AudioPlayer fits).
export interface SoundPlayer {
  play(): void;
  pause(): void;
  seekTo(seconds: number): Promise<void>;
  volume: number;
  remove?(): void;
}

export class SoundBoard {
  private players = new Map<SoundId, SoundPlayer>();
  private enabled = true;

  constructor(private create: (id: SoundId) => SoundPlayer) {}

  isEnabled(): boolean {
    return this.enabled;
  }

  // The sound setting. Switching off also cuts what is still ringing (a bell lasts 1.5 s).
  setEnabled(on: boolean): void {
    this.enabled = on;
    if (on) return;
    for (const p of this.players.values()) {
      try {
        p.pause();
      } catch {
        // ignore: sound is optional
      }
    }
  }

  // Plays the sound from its start; true when it was started. Silent when the sound is off; never throws.
  play(id: SoundId): boolean {
    if (!this.enabled) return false;
    try {
      let p = this.players.get(id);
      if (!p) {
        p = this.create(id);
        p.volume = id === 'step' ? STEP_VOLUME : SFX_VOLUME;
        this.players.set(id, p);
      }
      Promise.resolve(p.seekTo(0)).catch(() => {});
      p.play();
      return true;
    } catch {
      return false;
    }
  }

  // Frees the native players (they are created again on the next play).
  release(): void {
    for (const p of this.players.values()) {
      try {
        p.pause();
        p.remove?.();
      } catch {
        // ignore: sound is optional
      }
    }
    this.players.clear();
  }
}

let modeSet = false;
function ensureMode() {
  if (modeSet) return;
  modeSet = true;
  // Mix with other audio; play whatever the ringer mode (the in-game setting is the mute).
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
}

export const sounds = new SoundBoard((id) => {
  ensureMode();
  return createAudioPlayer(SFX[id]);
});
