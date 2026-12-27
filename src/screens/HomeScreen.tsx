import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useI18n } from '../i18n/I18nProvider';
import { Picture } from '../render/Scene';
import { Button } from '../ui/Button';
import { Confirm } from '../ui/Confirm';
import { Screen } from '../ui/Screen';
import { font, spacing } from '../ui/theme';

type Props = { hasSave: boolean; onNew: () => void; onContinue: () => void; onSettings: () => void; onAbout: () => void };

// Home: the full title over the lake, « Continuer » only when an unfinished game is saved, and a confirmation before
// a new game replaces it.
export function HomeScreen({ hasSave, onNew, onContinue, onSettings, onAbout }: Props) {
  const { t } = useI18n();
  const { width, height } = useWindowDimensions();
  const [asking, setAsking] = useState(false);
  return (
    <Screen testID="home-screen">
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Picture name="title" width={width} height={height} />
      </View>
      <View style={styles.hero}>
        <Text style={styles.title} accessibilityRole="header">
          {t.home.title}
        </Text>
      </View>
      <View style={styles.row}>
        {hasSave && (
          <View style={styles.cell}>
            <Button label={t.home.continue} onPress={onContinue} testID="home-continue" />
          </View>
        )}
        <View style={styles.cell}>
          <Button label={t.home.new} onPress={() => (hasSave ? setAsking(true) : onNew())} variant={hasSave ? 'secondary' : 'primary'} testID="home-new" />
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.cell}>
          <Button label={t.home.settings} onPress={onSettings} variant="secondary" testID="home-settings" />
        </View>
        <View style={styles.cell}>
          <Button label={t.home.about} onPress={onAbout} variant="secondary" testID="home-about" />
        </View>
      </View>
      {asking && (
        <Confirm
          question={t.home.confirmNew}
          yes={t.common.yes}
          no={t.common.no}
          onNo={() => setAsking(false)}
          onYes={() => {
            setAsking(false);
            onNew();
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { color: '#ffffff', fontSize: font.title, fontWeight: '800', textAlign: 'center', textShadowColor: '#000000', textShadowRadius: 8, textShadowOffset: { width: 0, height: 2 } },
  row: { flexDirection: 'row', gap: spacing.md, alignSelf: 'center', width: '80%', maxWidth: 620 },
  cell: { flex: 1 },
});
