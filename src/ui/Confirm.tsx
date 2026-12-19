import { StyleSheet, Text, View } from 'react-native';

import { Button } from './Button';
import { colors, font, spacing } from './theme';

// A yes / no question over the current screen.
export function Confirm({ question, yes, no, onYes, onNo }: { question: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  return (
    <View testID="confirm" style={[StyleSheet.absoluteFill, styles.shade]}>
      <View style={styles.box}>
        <Text style={styles.question}>{question}</Text>
        <View style={styles.row}>
          <View style={styles.cell}>
            <Button label={no} onPress={onNo} variant="secondary" testID="confirm-no" />
          </View>
          <View style={styles.cell}>
            <Button label={yes} onPress={onYes} testID="confirm-yes" />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shade: { backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center' },
  box: { width: '70%', maxWidth: 520, backgroundColor: colors.background, borderColor: colors.accent, borderWidth: 2, borderRadius: 14, padding: spacing.lg, gap: spacing.md },
  question: { color: colors.text, fontSize: font.body, lineHeight: 24, textAlign: 'center' },
  row: { flexDirection: 'row', gap: spacing.md },
  cell: { flex: 1 },
});
