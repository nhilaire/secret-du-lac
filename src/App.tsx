import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { sounds } from './audio/sound';
import { isStoryOver, newGame } from './game/core';
import { GameState } from './game/types';
import { LanguageSetting } from './i18n';
import { I18nProvider } from './i18n/I18nProvider';
import { AboutScreen } from './screens/AboutScreen';
import { ConsentScreen } from './screens/ConsentScreen';
import { GameScreen } from './screens/GameScreen';
import { HomeScreen } from './screens/HomeScreen';
import { IntroScreen } from './screens/IntroScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { loadLanguageSetting, saveLanguageSetting } from './storage/languageSetting';
import { clearGame, loadGame, saveGame } from './storage/saveGame';
import { loadSoundSetting, saveSoundSetting } from './storage/soundSetting';
import { Consent, loadConsent, saveConsent } from './telemetry/consentStore';
import { applyConsent, reportError, track } from './telemetry/telemetry';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { colors } from './ui/theme';

type Route = 'home' | 'intro' | 'game' | 'settings' | 'about';

export default function App() {
  const [consent, setConsentState] = useState<Consent | 'loading'>('loading');
  const [route, setRoute] = useState<Route>('home');
  const [languageSetting, setLanguageSetting] = useState<LanguageSetting>('auto');
  const [soundOn, setSoundOn] = useState(true);
  // The saved game: what « Continuer » resumes. `run` changes with every new game so that the game screen restarts.
  const [save, setSave] = useState<GameState | null>(null);
  const saveRef = useRef<GameState | null>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [storedConsent, storedLanguage, storedGame, storedSound] = await Promise.all([loadConsent(), loadLanguageSetting(), loadGame(), loadSoundSetting()]);
      // Not awaited: the first screen must not wait for Firebase (the choice applies at once inside applyConsent).
      if (storedConsent !== 'unknown') void applyConsent(storedConsent === 'granted');
      sounds.setEnabled(storedSound);
      if (alive) {
        saveRef.current = storedGame;
        setSave(storedGame);
        setSoundOn(storedSound);
        setLanguageSetting(storedLanguage);
        setConsentState(storedConsent);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const decide = useCallback(async (granted: boolean) => {
    const value = granted ? 'granted' : 'denied';
    try {
      await saveConsent(value);
      await applyConsent(granted);
    } catch (error) {
      reportError(error, 'apply_consent');
    } finally {
      setConsentState(value); // never leave the player on the consent screen
    }
  }, []);

  const changeLanguage = useCallback(async (value: LanguageSetting) => {
    setLanguageSetting(value);
    await saveLanguageSetting(value);
  }, []);

  const toggleSound = useCallback((on: boolean) => {
    sounds.setEnabled(on);
    setSoundOn(on);
    void saveSoundSetting(on);
  }, []);

  // Every change of the game is written at once (PRD "Persistence").
  const keep = useCallback((state: GameState) => {
    saveRef.current = state;
    void saveGame(state);
  }, []);

  const startNew = useCallback(async () => {
    const state = newGame();
    await clearGame();
    keep(state);
    setSave(state);
    setRun((n) => n + 1);
    track('game_start', {});
    setRoute('intro');
  }, [keep]);

  const toHome = useCallback(
    (state: GameState) => {
      keep(state);
      setSave(state);
      setRoute('home');
    },
    [keep],
  );

  const back = useCallback(() => setRoute('home'), []);
  // A finished story cannot be resumed: only a new game is offered, and nothing is lost by starting it.
  const resumable = save !== null && !isStoryOver(save);

  let content: React.ReactNode;
  if (consent === 'loading') {
    content = (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  } else if (consent === 'unknown') {
    content = <ConsentScreen onDecision={decide} />;
  } else if (route === 'intro') {
    content = <IntroScreen onDone={() => setRoute('game')} />;
  } else if (route === 'game' && save && resumable) {
    content = <GameScreen key={run} initialState={save} onChange={keep} onHome={toHome} />;
  } else if (route === 'about') {
    content = <AboutScreen onBack={back} />;
  } else if (route === 'settings') {
    content = (
      <SettingsScreen telemetryEnabled={consent === 'granted'} onToggleTelemetry={decide} soundOn={soundOn} onToggleSound={toggleSound} hasSave={resumable} onRestart={startNew} onBack={back} />
    );
  } else {
    content = <HomeScreen hasSave={resumable} onNew={startNew} onContinue={() => setRoute('game')} onSettings={() => setRoute('settings')} onAbout={() => setRoute('about')} />;
  }

  return (
    <I18nProvider setting={languageSetting} onChange={changeLanguage}>
      <ErrorBoundary>{content}</ErrorBoundary>
    </I18nProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
});
