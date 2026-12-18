import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing, tones } from '../../theme';

type Props = {
  count: number;
  onPress: () => void;
};

export function OverdueAlert({ count, onPress }: Props) {
  if (count === 0) return null;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.alert}>
      <View style={styles.icon}><Text style={styles.iconText}>!</Text></View>
      <View style={styles.copy}>
        <Text style={styles.title}>{count} lịch chăm sóc đã quá hạn</Text>
        <Text style={styles.message}>Ưu tiên xử lý các công việc đang tồn đọng.</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: tones.warning.border,
    backgroundColor: tones.warning.bg,
  },
  icon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  iconText: { color: tones.warning.fg, fontSize: font.body, fontWeight: '800' },
  copy: { flex: 1, gap: 2 },
  title: { color: tones.warning.fg, fontSize: font.body, fontWeight: '700' },
  message: { color: tones.warning.fg, fontSize: font.small },
  chevron: { color: tones.warning.fg, fontSize: 24 },
});
