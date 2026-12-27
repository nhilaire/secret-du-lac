import AsyncStorage from '@react-native-async-storage/async-storage';
import { logEvent, setAnalyticsCollectionEnabled } from '@react-native-firebase/analytics';
import { setCrashlyticsCollectionEnabled } from '@react-native-firebase/crashlytics';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import App from '../App';
import { apply, hasFlag, newGame } from '../game/core';
import { deserialize, serialize } from '../game/save';
import { SOLUTION } from '../game/solution';
import { GameState } from '../game/types';
import { DICTIONARIES, FALLBACK_LANGUAGE } from '../i18n';
import { deviceLanguageTags } from '../i18n/deviceLocale';
import { SAVE_KEY } from '../storage/saveGame';

const refused = () => AsyncStorage.setItem('telemetry.consent.v1', 'denied');
const withSave = () => AsyncStorage.setItem(SAVE_KEY, serialize({ ...newGame(), flags: ['tut_walked'], playMs: 61000 }));

// render/fireEvent are awaited: asynchronous in React Native Testing Library 14+, harmless before.
// The phone is French unless a test says otherwise (jest.setup.js mocks deviceLanguageTags).
describe('App', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    jest.mocked(deviceLanguageTags).mockReturnValue(['fr-FR']);
  });

  it('asks for consent in French on a French phone, then shows the home screen with the full title (AC-01)', async () => {
    await render(<App />);
    expect(await screen.findByText('Avant de commencer')).toBeTruthy();
    await fireEvent.press(screen.getByText('Refuser'));
    expect(await screen.findByText('Nouvelle partie')).toBeTruthy();
    expect(screen.getByText('Bruguières\u00a0: Le Secret du Lac')).toBeTruthy();
    expect(await AsyncStorage.getItem('telemetry.consent.v1')).toBe('denied');
  });

  it('speaks English on an English phone (AC-02)', async () => {
    jest.mocked(deviceLanguageTags).mockReturnValue(['en-US']);
    await render(<App />);
    expect(await screen.findByText('Before you start')).toBeTruthy();
    await fireEvent.press(screen.getByText('Accept'));
    expect(await screen.findByText('Bruguières: The Secret of the Lake')).toBeTruthy();
  });

  it('uses the fallback language on a phone in an unsupported language (AC-02)', async () => {
    jest.mocked(deviceLanguageTags).mockReturnValue(['it-IT']);
    await refused();
    await render(<App />);
    expect(await screen.findByTestId('home-screen')).toBeTruthy();
    expect(screen.getByText(DICTIONARIES[FALLBACK_LANGUAGE].home.new)).toBeTruthy();
  });

  it('switches language from the settings at once and remembers the choice (AC-03)', async () => {
    await refused();
    await render(<App />);
    await fireEvent.press(await screen.findByText('Paramètres'));
    await fireEvent.press(screen.getByTestId('settings-language-en'));
    expect(await screen.findByText('Settings')).toBeTruthy();
    expect(await AsyncStorage.getItem('settings.language.v1')).toBe('en');

    await screen.unmount();
    await render(<App />);
    expect(await screen.findByText('New game')).toBeTruthy();
    await fireEvent.press(screen.getByText('Settings'));
    await fireEvent.press(screen.getByTestId('settings-language-auto'));
    expect(await screen.findByText('Paramètres')).toBeTruthy();
  });

  it('keeps the statistics choice made in the settings (AC-06)', async () => {
    await refused();
    await render(<App />);
    await fireEvent.press(await screen.findByText('Paramètres'));
    await fireEvent(screen.getByTestId('settings-telemetry'), 'valueChange', true);
    expect(await screen.findByTestId('settings-screen')).toBeTruthy();
    expect(await AsyncStorage.getItem('telemetry.consent.v1')).toBe('granted');
    // Applied at once, without restarting.
    expect(jest.mocked(setAnalyticsCollectionEnabled).mock.calls.at(-1)?.[1]).toBe(true);
    expect(jest.mocked(setCrashlyticsCollectionEnabled).mock.calls.at(-1)?.[1]).toBe(true);
    expect(screen.getByTestId('stats-on')).toBeTruthy();
    await fireEvent(screen.getByTestId('settings-telemetry'), 'valueChange', false);
    expect(await AsyncStorage.getItem('telemetry.consent.v1')).toBe('denied');
    expect(jest.mocked(setAnalyticsCollectionEnabled).mock.calls.at(-1)?.[1]).toBe(false);
    expect(jest.mocked(setCrashlyticsCollectionEnabled).mock.calls.at(-1)?.[1]).toBe(false);
    expect(screen.getByTestId('stats-off')).toBeTruthy();
  });

  it('keeps the sound choice made in the settings', async () => {
    await refused();
    await render(<App />);
    await fireEvent.press(await screen.findByText('Paramètres'));
    await fireEvent(screen.getByTestId('settings-sound'), 'valueChange', false);
    expect(await AsyncStorage.getItem('settings.sound.v1')).toBe('off');
  });

  it('shows the About screen: story, passionate developer, fiction notice, data, version (AC-48)', async () => {
    await refused();
    await render(<App />);
    await fireEvent.press(await screen.findByText('À propos'));
    expect(screen.getByTestId('about-screen')).toBeTruthy();
    expect(screen.getByText("L'histoire de ce jeu")).toBeTruthy();
    expect(screen.getByText(/jeux d\u2019aventure de mon enfance/)).toBeTruthy();
    expect(screen.getByText(/développeur indépendant passionné/)).toBeTruthy();
    expect(screen.getByText(/bugs/)).toBeTruthy();
    expect(screen.getByText(/personnages sont inventés/)).toBeTruthy();
    expect(screen.getByText(/^Version [0-9]+[.][0-9]+[.][0-9]+$/)).toBeTruthy();
  });

  it('without a save: new game only, which plays the intro cards then the game, and saves at once (AC-09)', async () => {
    await refused();
    await render(<App />);
    expect(await screen.findByTestId('home-new')).toBeTruthy();
    expect(screen.queryByTestId('home-continue')).toBeNull();
    await fireEvent.press(screen.getByTestId('home-new'));
    expect(await screen.findByTestId('intro-card-1')).toBeTruthy();
    expect(await AsyncStorage.getItem(SAVE_KEY)).toBe(serialize(newGame()));
    for (let i = 0; i < 4; i++) await fireEvent.press(screen.getByTestId('intro-next'));
    expect(await screen.findByTestId('game-screen')).toBeTruthy();
    expect(screen.getByTestId('place-home')).toBeTruthy();
    // Consent refused: starting a game sends nothing.
    expect(logEvent).not.toHaveBeenCalled();
  });

  it('with a save: Continue resumes it; a new game asks first and No keeps the save (AC-09, AC-10)', async () => {
    await refused();
    await withSave();
    await render(<App />);
    expect(await screen.findByTestId('home-continue')).toBeTruthy();
    const saved = await AsyncStorage.getItem(SAVE_KEY);

    await fireEvent.press(screen.getByTestId('home-new'));
    expect(screen.getByText(/Tu as une partie en cours/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('confirm-no'));
    expect(screen.queryByTestId('confirm')).toBeNull();
    expect(await AsyncStorage.getItem(SAVE_KEY)).toBe(saved);

    await fireEvent.press(screen.getByTestId('home-new'));
    await fireEvent.press(screen.getByTestId('confirm-yes'));
    expect(await screen.findByTestId('intro-screen')).toBeTruthy();
    expect(await AsyncStorage.getItem(SAVE_KEY)).toBe(serialize(newGame()));
  });

  it('a finished story cannot be continued: new game only, started without a question; an ending left half-way can (AC-09)', async () => {
    await refused();
    const over = { ...newGame(), flags: ['e55'], playMs: 61000 };
    await AsyncStorage.setItem(SAVE_KEY, serialize(over));
    await render(<App />);
    expect(await screen.findByTestId('home-new')).toBeTruthy();
    expect(screen.queryByTestId('home-continue')).toBeNull();
    // Nothing to restart from the settings either.
    await fireEvent.press(screen.getByTestId('home-settings'));
    expect(screen.queryByTestId('settings-restart')).toBeNull();
    await fireEvent.press(screen.getByTestId('settings-back'));
    await fireEvent.press(await screen.findByTestId('home-new'));
    expect(screen.queryByTestId('confirm')).toBeNull();
    expect(await screen.findByTestId('intro-screen')).toBeTruthy();
    expect(await AsyncStorage.getItem(SAVE_KEY)).toBe(serialize(newGame()));
    await screen.unmount();

    // The app was closed during the ending: the last screen is still to be seen.
    await AsyncStorage.setItem(SAVE_KEY, serialize({ ...over, scenes: ['end5'] }));
    await render(<App />);
    expect(await screen.findByTestId('home-continue')).toBeTruthy();
  });

  it('restarting from the settings asks first (AC-10)', async () => {
    await refused();
    await withSave();
    await render(<App />);
    await fireEvent.press(await screen.findByTestId('home-settings'));
    await fireEvent.press(screen.getByTestId('settings-restart'));
    expect(screen.getByText(/La partie en cours sera effacée/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('confirm-yes'));
    expect(await screen.findByTestId('intro-screen')).toBeTruthy();
  });

  it('pause then quit goes back to Home, where the game can be continued (AC-14)', async () => {
    await refused();
    await withSave();
    await render(<App />);
    await fireEvent.press(await screen.findByTestId('home-continue'));
    expect(await screen.findByTestId('game-screen')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('game-pause'));
    await fireEvent.press(screen.getByTestId('pause-quit'));
    expect(await screen.findByTestId('home-continue')).toBeTruthy();
    const kept = JSON.parse((await AsyncStorage.getItem(SAVE_KEY)) as string);
    expect(kept.flags).toEqual(['tut_walked']);
    expect(kept.playMs).toBeGreaterThanOrEqual(61000);
  });

  it('with consent accepted, a new game sends game_start once', async () => {
    await AsyncStorage.setItem('telemetry.consent.v1', 'granted');
    await render(<App />);
    await fireEvent.press(await screen.findByTestId('home-new'));
    expect(await screen.findByTestId('intro-screen')).toBeTruthy();
    expect(jest.mocked(logEvent).mock.calls.filter((c) => c[1] === 'game_start')).toHaveLength(1);
  });

  it('does not ask again once the player has chosen', async () => {
    await refused();
    await render(<App />);
    expect(await screen.findByText('Nouvelle partie')).toBeTruthy();
    expect(screen.queryByText('Avant de commencer')).toBeNull();
  });

  // AC-11: the state in the storage is the state of the game after an item, a change of place and the end of a
  // dialogue, read straight from the storage, the player never going through « Quitter ».
  describe('every change reaches the storage at once (AC-11)', () => {
    const stored = async () => deserialize(await AsyncStorage.getItem(SAVE_KEY)) as GameState;
    const wait = (ms: number) => act(async () => void jest.advanceTimersByTime(ms));
    const readLines = async () => {
      while (screen.queryByTestId('line-banner')) {
        await wait(1100);
        await fireEvent.press(screen.getByTestId('line-tap'));
      }
    };
    const resume = async (state: GameState) => {
      await refused();
      await AsyncStorage.setItem(SAVE_KEY, serialize(state));
      jest.useFakeTimers();
      await render(<App />);
      await fireEvent.press(await screen.findByTestId('home-continue'));
      expect(await screen.findByTestId('game-screen')).toBeTruthy();
    };
    afterEach(async () => {
      try {
        await screen.unmount();
      } catch {
        // already unmounted by the test
      }
      jest.useRealTimers();
    });

    it('an item taken and a change of place are in the storage without quitting', async () => {
      await resume(newGame());
      await fireEvent.press(screen.getByTestId('hs-home.magnet'));
      await fireEvent.press(screen.getByTestId('verb-take'));
      await wait(4000);
      expect(screen.getByTestId('inv-magnet')).toBeTruthy();
      expect((await stored()).inventory).toEqual(['magnet']);
      await wait(5000); // the line said while taking goes away by itself

      await fireEvent.press(screen.getByTestId('exit-home.door'));
      await wait(12000);
      expect(screen.getByTestId('place-street')).toBeTruthy();
      const kept = await stored();
      expect([kept.place, kept.inventory]).toEqual(['street', ['magnet']]);
    });

    it('what a dialogue changed is in the storage once it is over, without quitting', async () => {
      let s = newGame();
      for (const a of SOLUTION) {
        s = apply(s, a).state;
        if (hasFlag(s, 'e05')) break;
      }
      s = apply(s, { type: 'travel', place: 'centre' }).state;
      while (s.scenes.length) s = apply(s, { type: 'sceneDone' }).state;
      s = apply(s, { type: 'moved', pos: { x: 162, y: 134 }, facing: 'right' }).state;
      await resume(s);
      expect((await stored()).heard).toEqual([]);
      await fireEvent.press(screen.getByTestId('hs-centre.pognon'));
      await fireEvent.press(screen.getByTestId('verb-talk'));
      await wait(200);
      await readLines();
      await fireEvent.press(screen.getByTestId('topic-palace'));
      await readLines();
      await fireEvent.press(screen.getByTestId('topic-bye'));
      expect(screen.queryByTestId('dialogue')).toBeNull();
      await wait(0);
      const kept = await stored();
      expect([kept.place, kept.heard]).toEqual(['centre', ['pognon.palace']]);
    });
  });
});
