import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { LANGUAGE_NAMES, LANGUAGES, LanguageSetting } from '../i18n';
import { useI18n } from '../i18n/I18nProvider';
import { Button } from '../ui/Button';
import { Confirm } from '../ui/Confirm';
import { Screen } from '../ui/Screen';
import { colors, font, spacing } from '../ui/theme';

type Props = {
  telemetryEnabled: boolean;
  onToggleTelemetry: (granted: boolean) => void;
  soundOn: boolean;
  onToggleSound: (on: boolean) => void;
  hasSave: boolean;
  onRestart: () => void;
  onBack: () => void;
};

// Language, sound, anonymous statistics and « Recommencer l'aventure » (with a confirmation).
export function SettingsScreen({ telemetryEnabled, onToggleTelemetry, soundOn, onToggleSound, hasSave, onRestart, onBack }: Props) {
  const { t, setting, setSetting } = useI18n();
  const [asking, setAsking] = useState(false);
  const choices: { value: LanguageSetting; label: string }[] = [{ value: 'auto', label: t.settings.languageAuto }, ...LANGUAGES.map((language) => ({ value: language, label: LANGUAGE_NAMES[language] }))];

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => sub?.remove();
  }, [onBack]);

  return (
    <Screen testID="settings-screen">
      <Text style={styles.title} accessibilityRole="header">
        {t.settings.title}
      </Text>
      <ScrollView contentContainerStyle={styles.body}>
        {LANGUAGES.length > 1 && (
          <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={t.settings.language}>
            <Text style={styles.label}>{t.settings.language}</Text>
            <View style={styles.choices}>
              {choices.map(({ value, label }) => {
                const selected = value === setting;
                return (
                  <Pressable
                    key={value}
                    testID={`settings-language-${value}`}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={label}
                    onPress={() => setSetting(value)}
                    style={[styles.choice, selected && styles.choiceSelected]}
                  >
                    <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
        <View style={styles.row}>
          <Text style={[styles.label, styles.rowText]}>{t.settings.sound}</Text>
          <Switch value={soundOn} onValueChange={onToggleSound} accessibilityLabel={t.settings.sound} testID="settings-sound" trackColor={{ true: colors.accent, false: colors.background }} />
        </View>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.label}>{t.settings.stats}</Text>
            <Text style={styles.help}>{t.settings.statsHelp}</Text>
          </View>
          <Switch value={telemetryEnabled} onValueChange={onToggleTelemetry} accessibilityLabel={t.settings.stats} testID="settings-telemetry" trackColor={{ true: colors.accent, false: colors.background }} />
        </View>
        <View testID={telemetryEnabled ? 'stats-on' : 'stats-off'} collapsable={false} pointerEvents="none" style={{ width: 2, height: 2 }} />
        {hasSave && <Button label={t.settings.restart} onPress={() => setAsking(true)} variant="secondary" testID="settings-restart" />}
        <Button label={t.settings.back} onPress={onBack} variant="secondary" testID="settings-back" />
      </ScrollView>
      {asking && (
        <Confirm
          question={t.settings.confirmRestart}
          yes={t.common.yes}
          no={t.common.no}
          onNo={() => setAsking(false)}
          onYes={() => {
            setAsking(false);
            onRestart();
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: font.heading, fontWeight: '800' },
  body: { gap: spacing.sm, paddingBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: 14, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minHeight: 56 },
  rowText: { flex: 1, gap: spacing.xs },
  label: { color: colors.text, fontSize: font.body, fontWeight: '600' },
  help: { color: colors.muted, fontSize: font.small },
  group: { gap: spacing.sm, backgroundColor: colors.surface, borderRadius: 14, padding: spacing.md },
  choices: { flexDirection: 'row', gap: spacing.sm },
  choice: { flex: 1, minHeight: 44, borderRadius: 10, paddingHorizontal: spacing.md, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: colors.background },
  choiceSelected: { borderColor: colors.accent },
  choiceText: { color: colors.muted, fontSize: font.body },
  choiceTextSelected: { color: colors.text, fontWeight: '700' },
});
