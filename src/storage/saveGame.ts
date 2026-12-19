// The single saved game (PRD "Persistence"). A missing, corrupted or unknown save reads as "no save".
import AsyncStorage from '@react-native-async-storage/async-storage';

import { deserialize, serialize } from '../game/save';
import { GameState } from '../game/types';
import { reportError } from '../telemetry/telemetry';

export const SAVE_KEY = 'game.save.v1';

export async function loadGame(): Promise<GameState | null> {
  try {
    return deserialize(await AsyncStorage.getItem(SAVE_KEY));
  } catch (error) {
    reportError(error, 'load_game');
    return null;
  }
}

export async function saveGame(state: GameState): Promise<void> {
  try {
    await AsyncStorage.setItem(SAVE_KEY, serialize(state));
  } catch (error) {
    reportError(error, 'save_game');
  }
}

export async function clearGame(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SAVE_KEY);
  } catch (error) {
    reportError(error, 'clear_game');
  }
}
