// The sound setting (on by default), kept between launches.
import AsyncStorage from '@react-native-async-storage/async-storage';

import { reportError } from '../telemetry/telemetry';

export const SOUND_KEY = 'settings.sound.v1';

export async function loadSoundSetting(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(SOUND_KEY)) !== 'off';
  } catch (error) {
    reportError(error, 'load_sound');
    return true;
  }
}

export async function saveSoundSetting(on: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch (error) {
    reportError(error, 'save_sound');
  }
}
