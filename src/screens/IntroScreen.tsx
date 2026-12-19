import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { storyText } from '../content';
import { INTRO_CARDS } from '../game/data/story';
import { useI18n } from '../i18n/I18nProvider';
import { Picture } from '../render/Scene';
import { Button } from '../ui/Button';
import { Screen } from '../ui/Screen';
import { font, spacing } from '../ui/theme';

// The opening cards of a new game (CUT01), one at a time.
export function IntroScreen({ onDone }: { onDone: () => void }) {
  const { t, language } = useI18n();
  const { width, height } = useWindowDimensions();
  const [card, setCard] = useState(0);
  const last = card === INTRO_CARDS.length - 1;
  return (
    <Screen testID="intro-screen">
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Picture name="title" width={width} height={height} />
      </View>
      <View style={styles.body}>
        <View testID={`intro-card-${card + 1}`} style={styles.card}>
          <Text style={styles.text}>{storyText(language, INTRO_CARDS[card])}</Text>
        </View>
      </View>
      <View style={styles.button}>
        <Button label={last ? t.intro.start : t.intro.next} onPress={() => (last ? onDone() : setCard(card + 1))} testID="intro-next" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { width: '84%', maxWidth: 640, backgroundColor: 'rgba(16,12,24,0.88)', borderColor: '#f2c14e', borderWidth: 2, borderRadius: 12, padding: spacing.lg },
  text: { color: '#f6f1e7', fontSize: font.body + 1, lineHeight: 26, textAlign: 'center' },
  button: { alignSelf: 'center', width: 260 },
});
