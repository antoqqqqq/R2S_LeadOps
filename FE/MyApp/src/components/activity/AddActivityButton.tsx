import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

type Props = { onPress: () => void };

export function AddActivityButton({ onPress }: Props) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.button}>
      <Text style={styles.icon}>＋</Text>
      <Text style={styles.label}>Thêm hoạt động</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: colors.primary },
  icon: { color: colors.surface, fontSize: 18, fontWeight: '700' },
  label: { color: colors.surface, fontSize: font.small, fontWeight: '700' },
});
